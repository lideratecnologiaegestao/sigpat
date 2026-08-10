import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, roleScopes, maintenanceSchedules } from "@/db/schema";
import { buscarBens } from "@/modules/busca-bens";
import { createSchedule, planosDoItem, completeSchedule, softDeleteSchedule } from "@/modules/maintenance";
import { escopoDe, ESCOPO_TOTAL } from "@/modules/escopo";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("busca de bens", () => {
  let c: Cenario;
  const ids: Record<string, number> = {};

  beforeAll(async () => {
    c = await criarCenario("Igreja da Busca");
    const criar = async (tag: string, nome: string, local: number, serie?: string) => {
      const [a] = await db.insert(assets).values({
        organizationId: c.org.id, assetTag: tag, name: nome, serial: serie ?? null,
        locationId: local, departmentId: c.deptos.louvor.id,
        categoryId: c.categorias.instrumentos.id, statusId: c.status.disponivel.id,
      }).returning({ id: assets.id });
      ids[tag] = a.id;
    };
    await criar("BX-0001", "Mesa de som digital", c.locais.filialA.id, "SN-ABC-123");
    await criar("BX-0002", "Ar-condicionado split", c.locais.filialA.id);
    await criar("BX-0010", "Projetor multimídia", c.locais.filialB.id);
    await criar("BX-0011", "Caixa acústica", c.locais.filialAA.id);
  });

  it("acha pelo número de patrimônio", async () => {
    const r = await buscarBens(c.org.id, ESCOPO_TOTAL, { termo: "BX-0002" });
    expect(r.map((x) => x.etiqueta)).toEqual(["BX-0002"]);
  });

  it("acha por trecho do nome e por número de série", async () => {
    expect((await buscarBens(c.org.id, ESCOPO_TOTAL, { termo: "condicionado" })).length).toBe(1);
    expect((await buscarBens(c.org.id, ESCOPO_TOTAL, { termo: "SN-ABC" })).length).toBe(1);
  });

  it("não diferencia maiúscula de minúscula", async () => {
    const r = await buscarBens(c.org.id, ESCOPO_TOTAL, { termo: "bx-0001" });
    expect(r.map((x) => x.etiqueta)).toEqual(["BX-0001"]);
  });

  it("a unidade do cabeçalho restringe a busca", async () => {
    // só os locais da Filial A entram
    const r = await buscarBens(c.org.id, ESCOPO_TOTAL, {}, [c.locais.filialA.id]);
    expect(r.map((x) => x.etiqueta).sort()).toEqual(["BX-0001", "BX-0002"]);
  });

  it("sem unidade, procura em toda a abrangência", async () => {
    const r = await buscarBens(c.org.id, ESCOPO_TOTAL, {});
    expect(r.length).toBe(4);
  });

  it("nunca ultrapassa a abrangência do grupo, nem com a unidade aberta", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só Filial B");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id,
    });
    const escopo = await escopoDe(sessao);

    const r = await buscarBens(c.org.id, escopo, {});
    expect(r.map((x) => x.etiqueta)).toEqual(["BX-0010"]);

    // pedir explicitamente um local de fora não amplia nada
    const forcado = await buscarBens(c.org.id, escopo, { localId: c.locais.filialA.id });
    expect(forcado).toEqual([]);
  });

  it("filtra por categoria e por local", async () => {
    expect((await buscarBens(c.org.id, ESCOPO_TOTAL, { localId: c.locais.filialAA.id }))
      .map((x) => x.etiqueta)).toEqual(["BX-0011"]);
    expect((await buscarBens(c.org.id, ESCOPO_TOTAL, { categoriaId: c.categorias.informatica.id })))
      .toEqual([]);
  });

  it("marca o que está em uso — quem escolhe precisa saber antes de clicar", async () => {
    await db.update(assets).set({ assignedToType: "user", assignedToId: 1 })
      .where(eq(assets.id, ids["BX-0001"]));
    const r = await buscarBens(c.org.id, ESCOPO_TOTAL, { termo: "BX-0001" });
    expect(r[0].emUso).toBe(true);

    const livres = await buscarBens(c.org.id, ESCOPO_TOTAL, { somenteLivres: true });
    expect(livres.map((x) => x.etiqueta)).not.toContain("BX-0001");
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("planos de manutenção periódica", () => {
  let c: Cenario;
  let bemId: number;

  beforeAll(async () => {
    c = await criarCenario("Igreja da Preventiva");
    const [a] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "PV-0001", name: "Ar-condicionado do templo",
      locationId: c.locais.matriz.id, statusId: c.status.disponivel.id,
    }).returning({ id: assets.id });
    bemId = a.id;
  });

  it("um bem tem vários planos, cada um com o seu tipo", async () => {
    await createSchedule(c.ctx, {
      itemId: bemId, title: "Limpeza dos filtros", maintenanceType: "limpeza",
      intervalType: "months", intervalValue: 6,
    });
    await createSchedule(c.ctx, {
      itemId: bemId, title: "Revisão do compressor", maintenanceType: "preventive",
      intervalType: "months", intervalValue: 12,
    });

    const planos = await planosDoItem(c.org.id, bemId);
    expect(planos).toHaveLength(2);
    expect(planos.map((p) => p.tipo).sort()).toEqual(["limpeza", "preventive"]);
    expect(planos.map((p) => p.intervaloValor).sort((a, b) => a - b)).toEqual([6, 12]);
  });

  it("sem data informada, a primeira já nasce agendada", async () => {
    const [plano] = await planosDoItem(c.org.id, bemId);
    expect(plano.proxima).toBeTruthy();
    expect(new Date(plano.proxima!).getTime()).toBeGreaterThan(Date.now());
  });

  it("a data informada é respeitada", async () => {
    const emJulho = new Date("2027-07-10T12:00:00");
    const id = await createSchedule(c.ctx, {
      itemId: bemId, title: "Calibração", intervalType: "months", intervalValue: 12,
      nextDueAt: emJulho,
    });
    const plano = (await planosDoItem(c.org.id, bemId)).find((p) => p.id === id);
    expect(plano!.proxima!.toISOString().slice(0, 10)).toBe("2027-07-10");
  });

  it("dar por feita registra a ordem e agenda a próxima", async () => {
    const [plano] = await planosDoItem(c.org.id, bemId);
    await completeSchedule(c.ctx, plano.id);

    const depois = (await planosDoItem(c.org.id, bemId)).find((p) => p.id === plano.id)!;
    expect(depois.ultima).toBeTruthy();
    expect(new Date(depois.proxima!).getTime()).toBeGreaterThan(Date.now());
  });

  it("remover é desativar — o histórico do plano não se perde", async () => {
    const [plano] = await planosDoItem(c.org.id, bemId);
    await softDeleteSchedule(c.ctx, plano.id);

    expect((await planosDoItem(c.org.id, bemId)).map((p) => p.id)).not.toContain(plano.id);
    const [linha] = await db.select({ id: maintenanceSchedules.id, apagado: maintenanceSchedules.deletedAt })
      .from(maintenanceSchedules).where(and(eq(maintenanceSchedules.id, plano.id)));
    expect(linha).toBeTruthy();
    expect(linha.apagado).toBeTruthy();
  });
});
