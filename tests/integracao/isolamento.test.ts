import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, people, indicesEconomicos, indiceValores, inventorySessions, inventoryCounts, maintenances,
} from "@/db/schema";
import { recusaDeArea } from "@/lib/guarda";
import { exigirDestinatario, existeNaOrganizacao } from "@/lib/da-organizacao";
import { escopoDe } from "@/modules/escopo";
import { checkoutAsset } from "@/modules/assets";
import { lancarIndice } from "@/modules/contabil";
import { countByTag } from "@/modules/inventory-sessions";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Isolamento entre organizações, sempre com DUAS organizações: o registro da
 * outra não é encontrado, não é gravado e não é lido
 * (docs/security/MULTI_TENANT_SECURITY.md; SEC-10, 12, 13, 14, 17).
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("isolamento entre organizações", () => {
  let a: Cenario;
  let b: Cenario;
  let bemA: number;
  let bemB: number;
  let pessoaB: number;
  let sessaoB: number;
  let adminA: Awaited<ReturnType<typeof criarUsuarioComPapel>>;

  beforeAll(async () => {
    a = await criarCenario("Organização A");
    b = await criarCenario("Organização B");
    // sem recorte: o "irrestrito" que o guarda deixava passar antes de conferir a organização
    adminA = await criarUsuarioComPapel(a.org.id, "Administrador A");

    const [x] = await db.insert(assets).values({
      organizationId: a.org.id, assetTag: `ISO-A-${Date.now()}`, name: "Notebook de A",
      locationId: a.locais.matriz.id, statusId: a.status.disponivel.id,
    }).returning({ id: assets.id });
    bemA = x.id;
    const [y] = await db.insert(assets).values({
      organizationId: b.org.id, assetTag: `ISO-B-${Date.now()}`, name: "Notebook de B",
      locationId: b.locais.matriz.id, statusId: b.status.disponivel.id,
    }).returning({ id: assets.id });
    bemB = y.id;
    const [p] = await db.insert(people).values({
      organizationId: b.org.id, name: "Pessoa de B", document: "000.000.000-00", email: "pessoa-b@teste.local",
    }).returning({ id: people.id });
    pessoaB = p.id;
    const [s] = await db.insert(inventorySessions).values({
      organizationId: b.org.id, name: "Inventário de B",
    }).returning({ id: inventorySessions.id });
    sessaoB = s.id;
  });

  it("SEC-10: o guarda recusa o id de outra organização mesmo para quem não tem recorte", async () => {
    const escopo = await escopoDe(adminA.sessao);
    expect(escopo.irrestrito).toBe(true);
    expect(await recusaDeArea(adminA.sessao, escopo, { tipo: "asset", id: bemB })).toBe("Registro não encontrado.");
    expect(await recusaDeArea(adminA.sessao, escopo, { tipo: "asset", id: bemA })).toBeNull();
    expect(await recusaDeArea(adminA.sessao, escopo, { tipo: "inventory_session", id: sessaoB }))
      .toBe("Registro não encontrado.");
  });

  it("SEC-13: chave estrangeira de outra organização não passa", async () => {
    expect(await existeNaOrganizacao(people, pessoaB, a.org.id)).toBe(false);
    expect(await existeNaOrganizacao(people, pessoaB, b.org.id)).toBe(true);
    expect(await existeNaOrganizacao(people, null, a.org.id)).toBe(true);
    expect(await existeNaOrganizacao(people, -1, a.org.id)).toBe(false);
  });

  it("SEC-14: entregar a uma pessoa de outra organização é recusado (e o bem segue livre)", async () => {
    await expect(checkoutAsset({ ...a.ctx, userId: adminA.usuario.id }, {
      assetId: bemA, toType: "person", toId: pessoaB, signature: "data:image/png;base64,AAAA",
    })).rejects.toThrow(/não foi encontrad[ao] nesta organização/);
    const [bem] = await db.select({ quem: assets.assignedToId }).from(assets).where(eq(assets.id, bemA));
    expect(bem.quem).toBeNull();
  });

  it("SEC-14: tipo de destinatário fora da lista é recusado (inclusive chave do protótipo)", async () => {
    await expect(exigirDestinatario(db, a.org.id, "constructor", 1)).rejects.toThrow(/inválido/);
    await expect(exigirDestinatario(db, a.org.id, "vehicle", 1)).rejects.toThrow(/inválido/);
  });

  it("SEC-12: lançar variação num índice de outra organização é recusado e não altera o de B", async () => {
    const [ib] = await db.insert(indicesEconomicos).values({
      organizationId: b.org.id, codigo: `IPCA-${Date.now()}`, nome: "IPCA de B",
    }).returning({ id: indicesEconomicos.id });
    await lancarIndice(b.ctx, ib.id, "2026-11", 0.5, "B");

    await expect(lancarIndice(a.ctx, ib.id, "2026-11", 99, "ataque")).rejects.toThrow(/não encontrado/);
    const [v] = await db.select({ variacao: indiceValores.variacao }).from(indiceValores)
      .where(and(eq(indiceValores.indiceId, ib.id), eq(indiceValores.competencia, "2026-11")));
    expect(Number(v.variacao)).toBe(0.5);
  });

  it("SEC-17: contagem na sessão de inventário de outra organização é recusada e nada é gravado", async () => {
    const [tag] = await db.select({ t: assets.assetTag }).from(assets).where(eq(assets.id, bemA));
    await expect(countByTag(a.ctx, sessaoB, tag.t!)).rejects.toThrow(/não encontrada nesta organização/);
    const linhas = await db.select().from(inventoryCounts).where(eq(inventoryCounts.sessionId, sessaoB));
    expect(linhas).toHaveLength(0);
  });

  it("SEC-17: inventário encerrado não recebe contagem", async () => {
    const [s] = await db.insert(inventorySessions).values({
      organizationId: a.org.id, name: "Inventário encerrado de A", status: "closed",
    }).returning({ id: inventorySessions.id });
    const [tag] = await db.select({ t: assets.assetTag }).from(assets).where(eq(assets.id, bemA));
    await expect(countByTag(a.ctx, s.id, tag.t!)).rejects.toThrow(/encerrada/);
  });

  it("os joins polimórficos não trazem o bem de outra organização", async () => {
    // uma manutenção "plantada" com o id do bem de B (dado antigo, de antes da correção)
    await db.insert(maintenances).values({
      organizationId: a.org.id, itemType: "asset", itemId: bemB, title: "Plantada",
    });
    const linhas = await db.select({ nome: assets.name }).from(maintenances)
      .leftJoin(assets, and(eq(maintenances.itemType, "asset"), eq(assets.id, maintenances.itemId), eq(assets.organizationId, maintenances.organizationId)))
      .where(eq(maintenances.organizationId, a.org.id));
    expect(linhas.map((l) => l.nome)).not.toContain("Notebook de B");
  });
});
