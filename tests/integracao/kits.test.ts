import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { accessories, accessoryCheckouts, consumables, people, assets } from "@/db/schema";
import { criarKit, adicionarItem, emprestarKit, devolverKit, consumoDeEstoqueDoKit, disponibilidadeDoKit } from "@/modules/kits";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * Kit e estoque. Antes desta ligação o conjunto saía levando baterias e cabos,
 * e o saldo continuava dizendo que estavam na prateleira.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("kit e o estoque", () => {
  let c: Cenario;
  let kitId: number;
  let acessorioId: number;
  let consumivelId: number;
  let pessoaId: number;

  beforeAll(async () => {
    c = await criarCenario("Igreja do Kit");

    const [acc] = await db.insert(accessories).values({
      organizationId: c.org.id, name: "Bateria recarregável", qty: 4,
      locationId: c.locais.matriz.id,
    }).returning({ id: accessories.id });
    acessorioId = acc.id;

    const [con] = await db.insert(consumables).values({
      organizationId: c.org.id, name: "Pilha AA", qty: 10, unit: "un",
      locationId: c.locais.matriz.id,
    }).returning({ id: consumables.id });
    consumivelId = con.id;

    const [bem] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "KIT-MIC-1", name: "Microfone sem fio",
      locationId: c.locais.matriz.id, departmentId: c.deptos.louvor.id,
      statusId: c.status.disponivel.id,
    }).returning({ id: assets.id });

    const [p] = await db.insert(people).values({
      organizationId: c.org.id, name: "Responsável do Louvor", type: "colaborador",
    }).returning({ id: people.id });
    pessoaId = p.id;

    kitId = await criarKit(c.ctx, { name: "Kit de som", codigo: "KIT-SOM" });
    await adicionarItem(c.ctx, { kitId, itemType: "asset", itemId: bem.id, qty: 1, unidade: "un", obrigatorio: true });
    await adicionarItem(c.ctx, { kitId, itemType: "accessory", itemId: acessorioId, qty: 2, unidade: "un", obrigatorio: true });
    await adicionarItem(c.ctx, { kitId, itemType: "consumable", itemId: consumivelId, qty: 4, unidade: "un", obrigatorio: true });
  });

  const saldoConsumivel = async () => {
    const [r] = await db.select({ qty: consumables.qty }).from(consumables).where(eq(consumables.id, consumivelId));
    return r.qty;
  };
  const acessoriosEmUso = async () => {
    const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(accessoryCheckouts).where(and(
      eq(accessoryCheckouts.accessoryId, acessorioId),
      isNull(accessoryCheckouts.checkedInAt),
      isNull(accessoryCheckouts.deletedAt),
    ));
    return Number(r.n);
  };

  it("enxerga o que o conjunto tira do estoque", async () => {
    const consumo = await consumoDeEstoqueDoKit(c.org.id, kitId);
    expect(consumo.acessorios).toEqual([
      expect.objectContaining({ itemId: acessorioId, qty: 2, livre: 4 }),
    ]);
    expect(consumo.consumiveis).toEqual([
      expect.objectContaining({ itemId: consumivelId, qty: 4, saldo: 10 }),
    ]);
    expect(consumo.faltando).toEqual([]);
  });

  it("o empréstimo dá baixa nos consumíveis e entrega os acessórios", async () => {
    await emprestarKit(c.ctx, { kitId, toType: "person", toId: pessoaId });

    expect(await saldoConsumivel()).toBe(6);   // 10 − 4
    expect(await acessoriosEmUso()).toBe(2);   // uma entrega por unidade
  });

  it("a devolução traz os acessórios de volta, e o consumível não volta", async () => {
    await devolverKit(c.ctx, { kitId });

    expect(await acessoriosEmUso()).toBe(0);
    // A saída do consumível é definitiva — é o que o distingue do acessório.
    expect(await saldoConsumivel()).toBe(6);
  });

  it("recusa o empréstimo quando falta saldo, antes de mexer em qualquer item", async () => {
    await db.update(consumables).set({ qty: 1 }).where(eq(consumables.id, consumivelId));

    const sit = await disponibilidadeDoKit(c.org.id, kitId);
    expect(sit.disponivel).toBe(false);
    expect(sit.estoque.faltando.join(" ")).toMatch(/Pilha AA/);

    await expect(emprestarKit(c.ctx, { kitId, toType: "person", toId: pessoaId }))
      .rejects.toThrow(/saldo de estoque/i);

    // nada foi tocado: o conjunto sai inteiro ou não sai
    expect(await saldoConsumivel()).toBe(1);
    expect(await acessoriosEmUso()).toBe(0);
  });
});
