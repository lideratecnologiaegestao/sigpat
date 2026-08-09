import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, bemCompetencias, contasContabeis, indicesEconomicos, indiceValores } from "@/db/schema";
import { withAudit } from "@/db/context";
import { semearPlanoDeContas } from "@/db/seed-plano";
import { fecharCompetencia } from "@/modules/contabil";
import { criarCenario, ligarContabilidade, type Cenario } from "../fabrica";

/**
 * Fechamento contábil. O que se prova aqui:
 *  - a depreciação linear bate com a conta feita à mão;
 *  - refazer o mês recalcula em vez de duplicar;
 *  - valor contábil e valor atualizado são grandezas diferentes — misturá-las
 *    produziria um balanço irregular (Lei 11.638/07).
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("fechamento de competência", () => {
  let c: Cenario;
  let bemId: number;
  let contaId: number;

  const COMPETENCIA = "2026-03";
  const CUSTO = 12_000;
  const VIDA_MESES = 60;      // 5 anos
  const RESIDUAL = 0;
  const DEPRECIACAO_MES = (CUSTO - RESIDUAL) / VIDA_MESES; // 200,00

  beforeAll(async () => {
    c = await criarCenario("Instituto Contábil");
    await ligarContabilidade(c.org.id);

    await withAudit(c.ctx, async (tx) => {
      await semearPlanoDeContas(tx, c.org.id, null, "associacao");
    });

    // Conta analítica do imobilizado com taxa de depreciação — é a que um bem
    // depreciável recebe.
    const [conta] = await db.select({ id: contasContabeis.id }).from(contasContabeis)
      .where(and(
        eq(contasContabeis.organizationId, c.org.id),
        eq(contasContabeis.permiteLancamento, true),
        isNotNull(contasContabeis.taxaDepreciacaoAnual),
        isNull(contasContabeis.deletedAt),
      ));
    contaId = conta.id;

    const [a] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "CONT-001", name: "Mesa de som",
      locationId: c.locais.matriz.id, departmentId: c.deptos.louvor.id,
      categoryId: c.categorias.instrumentos.id, statusId: c.status.disponivel.id,
      contaContabilId: contaId,
      purchaseCost: String(CUSTO),
      purchaseDate: new Date("2026-01-10T12:00:00"),
      inicioDepreciacao: new Date("2026-01-01T12:00:00"),
      vidaUtilMeses: VIDA_MESES,
      valorResidual: String(RESIDUAL),
    }).returning({ id: assets.id });
    bemId = a.id;
  });

  const linha = async (competencia: string) => {
    const [l] = await db.select().from(bemCompetencias).where(and(
      eq(bemCompetencias.organizationId, c.org.id),
      eq(bemCompetencias.assetId, bemId),
      eq(bemCompetencias.bemTipo, "asset"),
      eq(bemCompetencias.competencia, competencia),
      isNull(bemCompetencias.deletedAt),
    ));
    return l;
  };

  it("recusa competência fora do formato AAAA-MM", async () => {
    await expect(fecharCompetencia(c.ctx, "março/2026")).rejects.toThrow(/AAAA-MM/);
  });

  it("deprecia linearmente a partir do custo e da vida útil", async () => {
    const r = await fecharCompetencia(c.ctx, "2026-01");
    expect(r.processados).toBeGreaterThan(0);

    const l = await linha("2026-01");
    expect(Number(l.depreciacaoMes)).toBeCloseTo(DEPRECIACAO_MES, 2);
    expect(Number(l.valorContabil)).toBeCloseTo(CUSTO - DEPRECIACAO_MES, 2);
  });

  it("acumula mês a mês", async () => {
    await fecharCompetencia(c.ctx, "2026-02");
    await fecharCompetencia(c.ctx, COMPETENCIA);

    const l = await linha(COMPETENCIA);
    expect(Number(l.depreciacaoAcumulada)).toBeCloseTo(DEPRECIACAO_MES * 3, 2);
    expect(Number(l.valorContabil)).toBeCloseTo(CUSTO - DEPRECIACAO_MES * 3, 2);
  });

  it("refazer o mês recalcula em vez de duplicar", async () => {
    const antes = await db.select({ id: bemCompetencias.id }).from(bemCompetencias).where(and(
      eq(bemCompetencias.organizationId, c.org.id),
      eq(bemCompetencias.assetId, bemId),
      eq(bemCompetencias.competencia, COMPETENCIA),
      isNull(bemCompetencias.deletedAt),
    ));
    expect(antes).toHaveLength(1);

    await fecharCompetencia(c.ctx, COMPETENCIA);

    const depois = await db.select({ id: bemCompetencias.id }).from(bemCompetencias).where(and(
      eq(bemCompetencias.organizationId, c.org.id),
      eq(bemCompetencias.assetId, bemId),
      eq(bemCompetencias.competencia, COMPETENCIA),
      isNull(bemCompetencias.deletedAt),
    ));
    expect(depois).toHaveLength(1);
  });

  it("o valor atualizado sobe com o índice, e o contábil não", async () => {
    // 10% no mês em cima da conta do bem: um índice generoso de propósito,
    // para a diferença aparecer sem margem de dúvida.
    const [idx] = await db.select({ id: indicesEconomicos.id }).from(indicesEconomicos)
      .where(and(eq(indicesEconomicos.organizationId, c.org.id), eq(indicesEconomicos.codigo, "IPCA")));
    await db.update(contasContabeis).set({ indiceId: idx.id }).where(eq(contasContabeis.id, contaId));
    await db.insert(indiceValores).values({
      organizationId: c.org.id, indiceId: idx.id, competencia: "2026-04", variacao: "10",
    });

    await fecharCompetencia(c.ctx, "2026-04");
    const l = await linha("2026-04");

    const contabilEsperado = CUSTO - DEPRECIACAO_MES * 4;
    expect(Number(l.valorContabil)).toBeCloseTo(contabilEsperado, 2);
    // A correção é gerencial e mora em campo próprio: a lei brasileira não
    // admite reavaliação espontânea na escrituração.
    expect(Number(l.valorAtualizado)).toBeGreaterThan(Number(l.valorContabil));
  });

  it("não fecha com o módulo contábil desligado", async () => {
    const outra = await criarCenario("Sem contabilidade");
    await expect(fecharCompetencia(outra.ctx, "2026-01")).rejects.toThrow(/desabilitado/i);
  });
});
