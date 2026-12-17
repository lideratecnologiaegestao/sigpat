import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, people, consumables, licenses, licenseSeats, movements, captureSessions } from "@/db/schema";
import { createAsset, updateAsset, checkoutAsset } from "@/modules/assets";
import { stockMove } from "@/modules/inventory";
import { assignSeat, createLicense, MAX_ASSENTOS } from "@/modules/licenses";
import { abrirCaptura, receberFoto } from "@/modules/capture";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Condições de corrida (SEC-30), teto de assentos (SEC-31), chaves estrangeiras
 * do bem (SEC-13) e limite da captura por QR (SEC-25), com DUAS organizações e
 * pedidos simultâneos de verdade (Promise.allSettled sobre a mesma linha).
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("concorrência e chaves de apoio", () => {
  let a: Cenario;
  let b: Cenario;
  let ctxA: Cenario["ctx"];

  beforeAll(async () => {
    a = await criarCenario("Concorrência A");
    b = await criarCenario("Concorrência B");
    const admin = await criarUsuarioComPapel(a.org.id, "Administrador");
    ctxA = { ...a.ctx, userId: admin.usuario.id };
  });

  const novoBem = async (nome: string) => {
    const [x] = await db.insert(assets).values({
      organizationId: a.org.id, assetTag: `CC-${nome}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: nome, locationId: a.locais.matriz.id, statusId: a.status.disponivel.id,
    }).returning({ id: assets.id });
    return x.id;
  };

  it("SEC-30: duas saídas simultâneas não deixam o saldo errado", async () => {
    const [c] = await db.insert(consumables).values({
      organizationId: a.org.id, name: "Papel A4", qty: 10,
    }).returning({ id: consumables.id });
    const r = await Promise.allSettled([
      stockMove(ctxA, { consumableId: c.id, type: "out", qty: 8 }),
      stockMove(ctxA, { consumableId: c.id, type: "out", qty: 8 }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const recusa = r.find((x) => x.status === "rejected") as PromiseRejectedResult;
    expect(String(recusa.reason)).toMatch(/Saldo insuficiente/);
    const [depois] = await db.select({ qty: consumables.qty }).from(consumables).where(eq(consumables.id, c.id));
    expect(depois.qty).toBe(2);
  });

  it("SEC-30: duas entregas simultâneas do mesmo bem — só uma passa", async () => {
    const bem = await novoBem("Projetor");
    const ps = await db.insert(people).values([
      { organizationId: a.org.id, name: "Pessoa 1" },
      { organizationId: a.org.id, name: "Pessoa 2" },
    ]).returning({ id: people.id });
    const r = await Promise.allSettled(ps.map((p) =>
      checkoutAsset(ctxA, { assetId: bem, toType: "person", toId: p.id })));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(String((r.find((x) => x.status === "rejected") as PromiseRejectedResult).reason)).toMatch(/já está entregue/);
    const movs = await db.select({ id: movements.id }).from(movements)
      .where(and(eq(movements.itemType, "asset"), eq(movements.itemId, bem), eq(movements.movementType, "checkout")));
    expect(movs).toHaveLength(1);
  });

  it("SEC-30: dois pedidos simultâneos não pegam o mesmo assento", async () => {
    const lic = await createLicense(ctxA, { name: "Office", seats: 2 });
    const b1 = await novoBem("Estação 1");
    const b2 = await novoBem("Estação 2");
    const r = await Promise.all([
      assignSeat(ctxA, { licenseId: lic, toType: "asset", toId: b1 }),
      assignSeat(ctxA, { licenseId: lic, toType: "asset", toId: b2 }),
    ]);
    expect(new Set(r).size).toBe(2);
    const ocupados = await db.select({ id: licenseSeats.id }).from(licenseSeats)
      .where(and(eq(licenseSeats.licenseId, lic), isNotNull(licenseSeats.assignedToId)));
    expect(ocupados).toHaveLength(2);
  });

  it("SEC-31: licença com assentos demais é recusada sem gravar", async () => {
    await expect(createLicense(ctxA, { name: "Gigante", seats: MAX_ASSENTOS + 1 })).rejects.toThrow(/Máximo/);
    await expect(createLicense(ctxA, { name: "Infinita", seats: Infinity })).rejects.toThrow(/Máximo/);
    const linhas = await db.select({ id: licenses.id }).from(licenses)
      .where(and(eq(licenses.organizationId, a.org.id), eq(licenses.name, "Gigante")));
    expect(linhas).toHaveLength(0);
  });

  it("SEC-13: bem com categoria, local ou situação de outra organização é recusado", async () => {
    await expect(createAsset(ctxA, { name: "Com categoria de B", categoryId: b.categorias.informatica.id }))
      .rejects.toThrow(/Categoria não encontrad/);
    await expect(createAsset(ctxA, { name: "Com local de B", locationId: b.locais.matriz.id }))
      .rejects.toThrow(/Local não encontrad/);
    const meu = await createAsset(ctxA, { name: "Tudo de A", categoryId: a.categorias.informatica.id, locationId: a.locais.matriz.id });
    await expect(updateAsset(ctxA, meu, { name: "Tudo de A", statusId: b.status.disponivel.id }))
      .rejects.toThrow(/Situação não encontrad/);
    const [bem] = await db.select({ status: assets.statusId }).from(assets).where(eq(assets.id, meu));
    expect(bem.status).not.toBe(b.status.disponivel.id);
  });

  it("SEC-25: o QR Code aceita poucos envios, e a foto única não entra duas vezes", async () => {
    const token = await abrirCaptura(a.org.id, `loans/${await novoBem("Câmera")}`, null, ctxA.userId ?? null);
    // GIF mínimo válido: o conteúdo é conferido pelos bytes
    const gif = () => new File([Buffer.from("GIF89a\x01\x00\x01\x00\x00\x00\x00;", "latin1")], "f.gif", { type: "image/gif" });
    const r = await Promise.allSettled([receberFoto(token, gif()), receberFoto(token, gif())]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const [s] = await db.select({ usado: captureSessions.usedAt }).from(captureSessions).where(eq(captureSessions.token, token));
    expect(s.usado).not.toBeNull();
  });

  it("V2-ARQ-02: estourado o teto de envios, o QR Code para de aceitar", async () => {
    // sem roteiro: teto = 1 + folga de 5. Até 16/12 o teste do limitador era
    // `!objeto` — nunca bloqueava, e o QR aceitava envios sem fim por 15 min.
    const token = await abrirCaptura(a.org.id, `loans/${await novoBem("Câmera 2")}`, null, ctxA.userId ?? null);
    const gif = () => new File([Buffer.from("GIF89a\x01\x00\x01\x00\x00\x00\x00;", "latin1")], "f.gif", { type: "image/gif" });
    await receberFoto(token, gif());
    for (let i = 0; i < 5; i++) await expect(receberFoto(token, gif())).rejects.toThrow(/já recebeu/);
    await expect(receberFoto(token, gif())).rejects.toThrow(/Limite de envios/);
  });
});
