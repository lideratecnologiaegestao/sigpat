import "server-only";
import { exigirDaOrganizacao } from "@/lib/da-organizacao";
import { and, eq, isNull, asc, desc, sql, lte, gte } from "drizzle-orm";
import { db } from "@/db";
import {
  contasContabeis, indicesEconomicos, indiceValores, bemCompetencias, fechamentos,
  assets, categories, organizations, vehicles,
} from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { semearPlanoDeContas } from "@/db/seed-plano";
import { getOrgSettings } from "./org-settings";

export { semearPlanoDeContas };

/** O módulo só age quando ligado nas preferências — desligado, nada muda. */
export async function contabilidadeAtiva(orgId: number) {
  return (await getOrgSettings(orgId)).contabilAtivo;
}

/** Competência no formato AAAA-MM. */
export const comp = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
export const compAnterior = (c: string) => {
  const [a, m] = c.split("-").map(Number);
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
};
const dec = (v: unknown) => Number(v ?? 0);

/** Instala o plano de contas da natureza jurídica da entidade. */
export async function instalarPlanoDeContas(ctx: AuditContext, natureza: string) {
  return withAudit(ctx, (tx) => semearPlanoDeContas(tx, ctx.orgId!, ctx.userId ?? null, natureza));
}

export async function listarContas(orgId: number) {
  return db.select().from(contasContabeis)
    .where(and(eq(contasContabeis.organizationId, orgId), isNull(contasContabeis.deletedAt)))
    .orderBy(asc(contasContabeis.codigo));
}

export async function listarIndices(orgId: number) {
  return db.select({
    id: indicesEconomicos.id, codigo: indicesEconomicos.codigo, nome: indicesEconomicos.nome,
    descricao: indicesEconomicos.descricao, ativo: indicesEconomicos.ativo,
    lancamentos: sql<number>`(select count(*) from indice_valores iv where iv.indice_id = ${indicesEconomicos.id} and iv.deleted_at is null)::int`,
    ultima: sql<string | null>`(select max(iv.competencia) from indice_valores iv where iv.indice_id = ${indicesEconomicos.id} and iv.deleted_at is null)`,
  })
    .from(indicesEconomicos)
    .where(and(eq(indicesEconomicos.organizationId, orgId), isNull(indicesEconomicos.deletedAt)))
    .orderBy(asc(indicesEconomicos.codigo));
}

/** Variações lançadas de um índice, da mais recente para a mais antiga. */
export async function valoresDoIndice(orgId: number, indiceId: number, limite = 24) {
  return db.select().from(indiceValores)
    .where(and(
      eq(indiceValores.organizationId, orgId),
      eq(indiceValores.indiceId, indiceId),
      isNull(indiceValores.deletedAt),
    ))
    .orderBy(desc(indiceValores.competencia)).limit(limite);
}

export async function lancarIndice(ctx: AuditContext, indiceId: number, competencia: string, variacao: number, fonte?: string | null) {
  if (!/^\d{4}-\d{2}$/.test(competencia)) throw new Error("Competência deve estar no formato AAAA-MM.");
  // O índice tem de ser DESTA organização: o id vem do formulário, e a busca
  // abaixo sobrescrevia a variação lançada por outra organização (SEC-12).
  await exigirDaOrganizacao(indicesEconomicos, indiceId, ctx.orgId!, "Índice não encontrado nesta organização.");
  return withAudit(ctx, async (tx) => {
    const [ja] = await tx.select({ id: indiceValores.id }).from(indiceValores)
      .where(and(
        eq(indiceValores.indiceId, indiceId), eq(indiceValores.competencia, competencia),
        eq(indiceValores.organizationId, ctx.orgId!),
      ));
    if (ja) {
      // relançar reativa a variação desativada — a chave única cobre os dois estados
      await tx.update(indiceValores)
        .set({
          variacao: String(variacao), fonte: fonte || null,
          deletedAt: null, deletedBy: null,
          updatedAt: new Date(), updatedBy: ctx.userId ?? null,
        })
        .where(and(eq(indiceValores.id, ja.id), eq(indiceValores.organizationId, ctx.orgId!)));
    } else {
      await tx.insert(indiceValores).values({
        organizationId: ctx.orgId!, indiceId, competencia, variacao: String(variacao), fonte: fonte || null,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      });
    }
  });
}

export type ResultadoFechamento = {
  competencia: string;
  processados: number;
  semDados: number;
  totalDepreciacao: number;
  totalContabil: number;
  totalAtualizado: number;
};

/**
 * Fecha uma competência: calcula depreciação do mês e atualiza o valor
 * gerencial pelos índices.
 *
 * A depreciação é linear (CPC 27), sobre custo menos valor residual, e para
 * quando o bem está totalmente depreciado. A atualização por índice incide
 * sobre o custo corrigido do mês anterior — juros compostos, como o índice manda.
 */
export async function fecharCompetencia(ctx: AuditContext, competencia: string): Promise<ResultadoFechamento> {
  if (!/^\d{4}-\d{2}$/.test(competencia)) throw new Error("Competência deve estar no formato AAAA-MM.");
  const org = ctx.orgId!;
  const cfg = await getOrgSettings(org);
  if (!cfg.contabilAtivo) throw new Error("O módulo contábil está desabilitado nas preferências.");
  const anterior = compAnterior(competencia);
  const fimDoMes = new Date(Number(competencia.slice(0, 4)), Number(competencia.slice(5, 7)), 0, 23, 59, 59);

  // Bens móveis e veículos são apurados juntos: os dois são imobilizado,
  // depreciam pela mesma regra e entram no mesmo relatório. `bemTipo` mantém
  // as duas origens distinguíveis na linha de competência.
  const [moveis, frota] = await Promise.all([
    db.select({
      id: assets.id,
      custo: assets.purchaseCost,
      valorJusto: assets.valorJusto,
      origem: assets.origem,
      vidaUtil: assets.vidaUtilMeses,
      residual: assets.valorResidual,
      inicio: assets.inicioDepreciacao,
      compra: assets.purchaseDate,
      contaId: assets.contaContabilId,
      catConta: categories.contaContabilId,
      catIndice: categories.indiceId,
    })
      .from(assets)
      .leftJoin(categories, eq(categories.id, assets.categoryId))
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt))),
    db.select({
      id: vehicles.id,
      custo: vehicles.purchaseCost,
      valorJusto: vehicles.valorJusto,
      origem: vehicles.origem,
      vidaUtil: vehicles.vidaUtilMeses,
      residual: vehicles.valorResidual,
      inicio: vehicles.inicioDepreciacao,
      compra: vehicles.purchaseDate,
      contaId: vehicles.contaContabilId,
      catConta: categories.contaContabilId,
      catIndice: categories.indiceId,
    })
      .from(vehicles)
      .leftJoin(categories, eq(categories.id, vehicles.categoryId))
      .where(and(eq(vehicles.organizationId, org), isNull(vehicles.deletedAt))),
  ]);
  const bens = [
    ...moveis.map((b) => ({ ...b, bemTipo: "asset" as const })),
    ...frota.map((b) => ({ ...b, bemTipo: "vehicle" as const })),
  ];

  // Índice padrão de cada conta: o bem classificado só pela conta contábil
  // (sem categoria) também precisa ser corrigido.
  const contas = await db.select({ id: contasContabeis.id, indiceId: contasContabeis.indiceId })
    .from(contasContabeis).where(eq(contasContabeis.organizationId, org));
  const indicePorConta = new Map(contas.map((c) => [c.id, c.indiceId]));

  // saldos do mês anterior, para acumular
  const anteriores = await db.select().from(bemCompetencias)
    .where(and(eq(bemCompetencias.organizationId, org), isNull(bemCompetencias.deletedAt), eq(bemCompetencias.competencia, anterior)));
  // a chave carrega o tipo: bem móvel #7 e veículo #7 são coisas diferentes
  const porBem = new Map(anteriores.map((a) => [`${a.bemTipo}:${a.assetId}`, a]));

  // variação de cada índice na competência
  const variacoes = await db.select({
    indiceId: indiceValores.indiceId, codigo: indicesEconomicos.codigo, variacao: indiceValores.variacao,
  })
    .from(indiceValores)
    .innerJoin(indicesEconomicos, eq(indicesEconomicos.id, indiceValores.indiceId))
    .where(and(
      eq(indiceValores.organizationId, org),
      isNull(indiceValores.deletedAt),
      eq(indiceValores.competencia, competencia),
    ));
  const porIndice = new Map(variacoes.map((v) => [v.indiceId, v]));

  const linhas: (typeof bemCompetencias.$inferInsert)[] = [];
  let totalDep = 0, totalCont = 0, totalAtual = 0, semDados = 0;

  for (const b of bens) {
    // doação entra pelo valor justo; compra, pelo custo
    const custo = dec(b.origem === "doacao" ? (b.valorJusto ?? b.custo) : b.custo);
    if (custo <= 0) { semDados++; continue; }

    const inicio = b.inicio ?? b.compra;
    const ant = porBem.get(`${b.bemTipo}:${b.id}`);
    const acumuladaAnterior = dec(ant?.depreciacaoAcumulada);
    const residual = dec(b.residual);

    let depMes = 0;
    if (b.vidaUtil && b.vidaUtil > 0 && inicio && inicio <= fimDoMes) {
      const base = Math.max(0, custo - residual);
      const parcela = base / b.vidaUtil;
      // nunca deprecia além da base: a última parcela é o que sobrou
      depMes = Math.max(0, Math.min(parcela, base - acumuladaAnterior));
    }
    const acumulada = acumuladaAnterior + depMes;
    const contabil = Math.max(residual, custo - acumulada);

    // atualização gerencial por índice: o da categoria manda; sem ele, o da conta
    const contaEfetiva = b.contaId ?? b.catConta;
    const indiceId = b.catIndice ?? (contaEfetiva != null ? indicePorConta.get(contaEfetiva) ?? null : null);
    const idx = cfg.reavaliacaoAutomatica && indiceId ? porIndice.get(indiceId) : undefined;
    const custoAntCorrigido = dec(ant?.custoAtualizado) || custo;
    const variacao = idx ? dec(idx.variacao) : 0;
    const custoAtualizado = custoAntCorrigido * (1 + variacao / 100);
    const proporcao = custo > 0 ? custoAtualizado / custo : 1;
    const valorAtualizado = Math.max(residual * proporcao, custoAtualizado - acumulada * proporcao);

    linhas.push({
      organizationId: org, bemTipo: b.bemTipo, assetId: b.id, competencia,
      custoOriginal: custo.toFixed(2),
      depreciacaoMes: depMes.toFixed(2),
      depreciacaoAcumulada: acumulada.toFixed(2),
      valorContabil: contabil.toFixed(2),
      indiceCodigo: idx?.codigo ?? null,
      variacaoAplicada: idx ? String(variacao) : null,
      custoAtualizado: custoAtualizado.toFixed(2),
      valorAtualizado: valorAtualizado.toFixed(2),
      fechadaEm: new Date(),
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });

    totalDep += depMes; totalCont += contabil; totalAtual += valorAtualizado;
  }

  await withAudit(ctx, async (tx) => {
    // Refazer a competência sobrescreve o cálculo anterior por upsert.
    // Apagar não é opção: a trigger de guarda proíbe hard delete, e a trilha
    // precisa registrar o recálculo como UPDATE.
    const BLOCO = 200;
    for (let i = 0; i < linhas.length; i += BLOCO) {
      await tx.insert(bemCompetencias).values(linhas.slice(i, i + BLOCO))
        .onConflictDoUpdate({
          target: [bemCompetencias.bemTipo, bemCompetencias.assetId, bemCompetencias.competencia],
          set: {
            custoOriginal: sql`excluded.custo_original`,
            depreciacaoMes: sql`excluded.depreciacao_mes`,
            depreciacaoAcumulada: sql`excluded.depreciacao_acumulada`,
            valorContabil: sql`excluded.valor_contabil`,
            indiceCodigo: sql`excluded.indice_codigo`,
            variacaoAplicada: sql`excluded.variacao_aplicada`,
            custoAtualizado: sql`excluded.custo_atualizado`,
            valorAtualizado: sql`excluded.valor_atualizado`,
            fechadaEm: sql`excluded.fechada_em`,
            // reabre a linha se a competência tinha sido desativada
            deletedAt: null,
            deletedBy: null,
            updatedAt: new Date(),
            updatedBy: ctx.userId ?? null,
          },
        });
    }

    // sem filtro de deletedAt de propósito: a chave única cobre ativo+inativo,
    // e refazer o fechamento tem de reviver o registro, não colidir com ele
    const [ja] = await tx.select({ id: fechamentos.id }).from(fechamentos)
      .where(and(eq(fechamentos.organizationId, org), eq(fechamentos.competencia, competencia)));
    const dados = {
      bensProcessados: linhas.length,
      totalDepreciacao: totalDep.toFixed(2),
      totalContabil: totalCont.toFixed(2),
      totalAtualizado: totalAtual.toFixed(2),
      deletedAt: null, deletedBy: null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    };
    if (ja) await tx.update(fechamentos).set(dados).where(and(eq(fechamentos.organizationId, org), eq(fechamentos.id, ja.id)));
    else await tx.insert(fechamentos).values({ organizationId: org, competencia, ...dados, createdBy: ctx.userId ?? null });
  });

  return { competencia, processados: linhas.length, semDados, totalDepreciacao: totalDep, totalContabil: totalCont, totalAtualizado: totalAtual };
}

export type Periodicidade = "mensal" | "bimestral" | "semestral" | "anual";

export const PERIODICIDADES: { valor: Periodicidade; rotulo: string }[] = [
  { valor: "mensal", rotulo: "Mensal" },
  { valor: "bimestral", rotulo: "Bimestral" },
  { valor: "semestral", rotulo: "Semestral" },
  { valor: "anual", rotulo: "Anual" },
];

const MES_CURTO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/**
 * Pontos de corte de um ano conforme a periodicidade.
 * Cada ponto é o ÚLTIMO mês do período — é nele que o saldo acumulado fecha.
 */
export function pontosDoAno(ano: number, p: Periodicidade) {
  const meses = p === "mensal" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    : p === "bimestral" ? [2, 4, 6, 8, 10, 12]
    : p === "semestral" ? [6, 12]
    : [12];
  return meses.map((m) => {
    const competencia = `${ano}-${String(m).padStart(2, "0")}`;
    const rotulo = p === "mensal" ? `${MES_CURTO[m - 1]}/${String(ano).slice(2)}`
      : p === "bimestral" ? `${m / 2}º bim`
      : p === "semestral" ? `${m / 6}º sem`
      : String(ano);
    // primeiro mês do período, para somar a depreciação do intervalo
    const largura = p === "mensal" ? 1 : p === "bimestral" ? 2 : p === "semestral" ? 6 : 12;
    const inicio = `${ano}-${String(m - largura + 1).padStart(2, "0")}`;
    return { competencia, rotulo, inicio };
  });
}

/**
 * Relatório de bens com valores atuais, na periodicidade pedida.
 * Cada linha é o saldo acumulado no fim do período; a depreciação é a do
 * intervalo, não a do mês isolado.
 */
export async function relatorioValores(orgId: number, ano: number, p: Periodicidade) {
  const pontos = pontosDoAno(ano, p);

  const linhas = await Promise.all(pontos.map(async (pt) => {
    const [saldo] = await db.select({
      bens: sql<number>`count(*)::int`,
      custo: sql<number>`coalesce(sum(${bemCompetencias.custoOriginal}),0)::float`,
      depAcum: sql<number>`coalesce(sum(${bemCompetencias.depreciacaoAcumulada}),0)::float`,
      contabil: sql<number>`coalesce(sum(${bemCompetencias.valorContabil}),0)::float`,
      atualizado: sql<number>`coalesce(sum(${bemCompetencias.valorAtualizado}),0)::float`,
    }).from(bemCompetencias)
      .where(and(eq(bemCompetencias.organizationId, orgId), isNull(bemCompetencias.deletedAt), eq(bemCompetencias.competencia, pt.competencia)));

    const [periodo] = await db.select({
      depreciacao: sql<number>`coalesce(sum(${bemCompetencias.depreciacaoMes}),0)::float`,
    }).from(bemCompetencias)
      .where(and(
        eq(bemCompetencias.organizationId, orgId),
        isNull(bemCompetencias.deletedAt),
        gte(bemCompetencias.competencia, pt.inicio),
        lte(bemCompetencias.competencia, pt.competencia),
      ));

    return {
      ...pt,
      fechado: (saldo?.bens ?? 0) > 0,
      bens: saldo?.bens ?? 0,
      custo: saldo?.custo ?? 0,
      depAcum: saldo?.depAcum ?? 0,
      contabil: saldo?.contabil ?? 0,
      atualizado: saldo?.atualizado ?? 0,
      depreciacaoPeriodo: periodo?.depreciacao ?? 0,
    };
  }));

  // detalhamento por conta no último período já fechado
  const ultimoFechado = [...linhas].reverse().find((l) => l.fechado);
  const detalhe = ultimoFechado ? await posicaoImobilizado(orgId, ultimoFechado.competencia) : null;

  return { ano, periodicidade: p, linhas, ultimoFechado: ultimoFechado?.competencia ?? null, detalhe };
}

/** Competência fechada mais recente, ou null se nenhuma foi fechada. */
export async function ultimaCompetenciaFechada(orgId: number) {
  const [f] = await db.select({ competencia: fechamentos.competencia }).from(fechamentos)
    .where(and(eq(fechamentos.organizationId, orgId), isNull(fechamentos.deletedAt)))
    .orderBy(desc(fechamentos.competencia)).limit(1);
  return f?.competencia ?? null;
}

/** Anos que já têm algum fechamento, para o seletor do relatório. */
export async function anosComFechamento(orgId: number) {
  const rows = await db.select({
    ano: sql<string>`distinct left(${fechamentos.competencia}, 4)`,
  }).from(fechamentos)
    .where(and(eq(fechamentos.organizationId, orgId), isNull(fechamentos.deletedAt)))
    .orderBy(desc(sql`left(${fechamentos.competencia}, 4)`));
  return rows.map((r) => Number(r.ano)).filter((n) => Number.isFinite(n));
}

/** Competências fechadas, da mais recente para a mais antiga. */
export async function listarFechamentos(orgId: number) {
  return db.select().from(fechamentos)
    .where(and(eq(fechamentos.organizationId, orgId), isNull(fechamentos.deletedAt)))
    .orderBy(desc(fechamentos.competencia)).limit(60);
}

/**
 * Posição do imobilizado numa competência, agrupada por conta contábil.
 * É o formato que o contador usa para conferir com o Balanço.
 */
export async function posicaoImobilizado(orgId: number, competencia: string) {
  const onde = and(
    eq(bemCompetencias.organizationId, orgId),
    isNull(bemCompetencias.deletedAt),
    eq(bemCompetencias.competencia, competencia),
  );
  const colunas = {
    custo: bemCompetencias.custoOriginal,
    depMes: bemCompetencias.depreciacaoMes,
    depAcum: bemCompetencias.depreciacaoAcumulada,
    contabil: bemCompetencias.valorContabil,
    atualizado: bemCompetencias.valorAtualizado,
  };

  // Dois SELECTs porque cada tipo de bem mora numa tabela diferente; o innerJoin
  // também descarta a linha cujo bem foi desativado depois do fechamento.
  const [dosMoveis, daFrota] = await Promise.all([
    db.select({
      ...colunas,
      bemTipo: bemCompetencias.bemTipo, assetId: bemCompetencias.assetId,
      nome: assets.name, tag: assets.assetTag, origem: assets.origem,
      contaAsset: assets.contaContabilId, contaCategoria: categories.contaContabilId,
    })
      .from(bemCompetencias)
      .innerJoin(assets, eq(assets.id, bemCompetencias.assetId))
      .leftJoin(categories, eq(categories.id, assets.categoryId))
      .where(and(onde, eq(bemCompetencias.bemTipo, "asset"))),
    db.select({
      ...colunas,
      bemTipo: bemCompetencias.bemTipo, assetId: bemCompetencias.assetId,
      nome: sql<string>`concat_ws(' ', ${vehicles.brand}, ${vehicles.model}, '—', ${vehicles.plate})`,
      tag: vehicles.assetTag, origem: vehicles.origem,
      contaAsset: vehicles.contaContabilId, contaCategoria: categories.contaContabilId,
    })
      .from(bemCompetencias)
      .innerJoin(vehicles, eq(vehicles.id, bemCompetencias.assetId))
      .leftJoin(categories, eq(categories.id, vehicles.categoryId))
      .where(and(onde, eq(bemCompetencias.bemTipo, "vehicle"))),
  ]);
  const linhas = [...dosMoveis, ...daFrota];

  const contas = await listarContas(orgId);
  const porId = new Map(contas.map((c) => [c.id, c]));

  const grupos = new Map<string, {
    codigo: string; nome: string; itens: typeof linhas;
    custo: number; depMes: number; depAcum: number; contabil: number; atualizado: number;
  }>();

  for (const l of linhas) {
    const contaId = l.contaAsset ?? l.contaCategoria;
    const conta = contaId ? porId.get(contaId) : undefined;
    const chave = conta?.codigo ?? "sem-conta";
    if (!grupos.has(chave)) {
      grupos.set(chave, {
        codigo: conta?.codigo ?? "—", nome: conta?.nome ?? "Sem conta contábil",
        itens: [], custo: 0, depMes: 0, depAcum: 0, contabil: 0, atualizado: 0,
      });
    }
    const g = grupos.get(chave)!;
    g.itens.push(l);
    g.custo += dec(l.custo); g.depMes += dec(l.depMes); g.depAcum += dec(l.depAcum);
    g.contabil += dec(l.contabil); g.atualizado += dec(l.atualizado);
  }

  const lista = [...grupos.values()].sort((a, b) => a.codigo.localeCompare(b.codigo));
  const totais = lista.reduce((t, g) => ({
    custo: t.custo + g.custo, depMes: t.depMes + g.depMes, depAcum: t.depAcum + g.depAcum,
    contabil: t.contabil + g.contabil, atualizado: t.atualizado + g.atualizado,
  }), { custo: 0, depMes: 0, depAcum: 0, contabil: 0, atualizado: 0 });

  return { grupos: lista, totais, itens: linhas.length };
}

/**
 * Prestação de contas do período: a evolução do imobilizado entre a competência
 * inicial e a final, que é o que se leva à assembleia ou ao conselho.
 */
export async function prestacaoDeContas(orgId: number, de: string, ate: string) {
  const [inicio, fim, movimento] = await Promise.all([
    db.select({
      contabil: sql<number>`coalesce(sum(${bemCompetencias.valorContabil}),0)::float`,
      atualizado: sql<number>`coalesce(sum(${bemCompetencias.valorAtualizado}),0)::float`,
    }).from(bemCompetencias)
      .where(and(eq(bemCompetencias.organizationId, orgId), isNull(bemCompetencias.deletedAt), eq(bemCompetencias.competencia, compAnterior(de)))),
    db.select({
      contabil: sql<number>`coalesce(sum(${bemCompetencias.valorContabil}),0)::float`,
      atualizado: sql<number>`coalesce(sum(${bemCompetencias.valorAtualizado}),0)::float`,
      custo: sql<number>`coalesce(sum(${bemCompetencias.custoOriginal}),0)::float`,
      depAcum: sql<number>`coalesce(sum(${bemCompetencias.depreciacaoAcumulada}),0)::float`,
      bens: sql<number>`count(*)::int`,
    }).from(bemCompetencias)
      .where(and(eq(bemCompetencias.organizationId, orgId), isNull(bemCompetencias.deletedAt), eq(bemCompetencias.competencia, ate))),
    db.select({
      depreciacao: sql<number>`coalesce(sum(${bemCompetencias.depreciacaoMes}),0)::float`,
    }).from(bemCompetencias)
      .where(and(
        eq(bemCompetencias.organizationId, orgId),
        isNull(bemCompetencias.deletedAt),
        gte(bemCompetencias.competencia, de),
        lte(bemCompetencias.competencia, ate),
      )),
  ]);

  // aquisições do período, por origem — bens móveis e veículos somados
  const [aqMoveis, aqFrota] = await Promise.all([
    db.select({
      origem: assets.origem,
      quantidade: sql<number>`count(*)::int`,
      valor: sql<number>`coalesce(sum(coalesce(${assets.valorJusto}, ${assets.purchaseCost})),0)::float`,
    })
      .from(assets)
      .where(and(
        eq(assets.organizationId, orgId), isNull(assets.deletedAt),
        sql`to_char(${assets.purchaseDate}, 'YYYY-MM') between ${de} and ${ate}`,
      ))
      .groupBy(assets.origem),
    db.select({
      origem: vehicles.origem,
      quantidade: sql<number>`count(*)::int`,
      valor: sql<number>`coalesce(sum(coalesce(${vehicles.valorJusto}, ${vehicles.purchaseCost})),0)::float`,
    })
      .from(vehicles)
      .where(and(
        eq(vehicles.organizationId, orgId), isNull(vehicles.deletedAt),
        sql`to_char(${vehicles.purchaseDate}, 'YYYY-MM') between ${de} and ${ate}`,
      ))
      .groupBy(vehicles.origem),
  ]);
  const porOrigem = new Map<string, { origem: string; quantidade: number; valor: number }>();
  for (const a of [...aqMoveis, ...aqFrota]) {
    const at = porOrigem.get(a.origem) ?? { origem: a.origem, quantidade: 0, valor: 0 };
    at.quantidade += a.quantidade; at.valor += a.valor;
    porOrigem.set(a.origem, at);
  }
  const aquisicoes = [...porOrigem.values()];

  return {
    de, ate,
    saldoInicial: { contabil: inicio[0]?.contabil ?? 0, atualizado: inicio[0]?.atualizado ?? 0 },
    saldoFinal: {
      contabil: fim[0]?.contabil ?? 0, atualizado: fim[0]?.atualizado ?? 0,
      custo: fim[0]?.custo ?? 0, depAcum: fim[0]?.depAcum ?? 0, bens: fim[0]?.bens ?? 0,
    },
    depreciacaoPeriodo: movimento[0]?.depreciacao ?? 0,
    aquisicoes,
  };
}

/** Bens que impedem um fechamento completo, por faltar dado contábil. */
export async function pendenciasContabeis(orgId: number) {
  const [moveis, frota] = await Promise.all([
    db.select({
      semCusto: sql<number>`count(*) filter (where coalesce(${assets.purchaseCost}, ${assets.valorJusto}) is null)::int`,
      semVidaUtil: sql<number>`count(*) filter (where ${assets.vidaUtilMeses} is null)::int`,
      semConta: sql<number>`count(*) filter (where ${assets.contaContabilId} is null and ${categories.contaContabilId} is null)::int`,
      total: sql<number>`count(*)::int`,
    })
      .from(assets)
      .leftJoin(categories, eq(categories.id, assets.categoryId))
      .where(and(eq(assets.organizationId, orgId), isNull(assets.deletedAt))),
    db.select({
      semCusto: sql<number>`count(*) filter (where coalesce(${vehicles.purchaseCost}, ${vehicles.valorJusto}) is null)::int`,
      semVidaUtil: sql<number>`count(*) filter (where ${vehicles.vidaUtilMeses} is null)::int`,
      semConta: sql<number>`count(*) filter (where ${vehicles.contaContabilId} is null and ${categories.contaContabilId} is null)::int`,
      total: sql<number>`count(*)::int`,
    })
      .from(vehicles)
      .leftJoin(categories, eq(categories.id, vehicles.categoryId))
      .where(and(eq(vehicles.organizationId, orgId), isNull(vehicles.deletedAt))),
  ]);
  const a = moveis[0] ?? { semCusto: 0, semVidaUtil: 0, semConta: 0, total: 0 };
  const v = frota[0] ?? { semCusto: 0, semVidaUtil: 0, semConta: 0, total: 0 };
  return {
    semCusto: a.semCusto + v.semCusto,
    semVidaUtil: a.semVidaUtil + v.semVidaUtil,
    semConta: a.semConta + v.semConta,
    total: a.total + v.total,
    veiculos: v,
  };
}

/** Aplica a conta e o índice sugeridos a todas as categorias que ainda não têm. */
export async function vincularCategoriasPadrao(ctx: AuditContext) {
  const org = ctx.orgId!;
  const [contas, cats] = await Promise.all([listarContas(org), db.select().from(categories)
    .where(and(eq(categories.organizationId, org), isNull(categories.deletedAt)))]);

  const analiticas = contas.filter((c) => c.permiteLancamento && c.grupo === "imobilizado");
  // casa pelo nome: "Móveis e Utensílios" ↔ categoria "Mobiliário"
  // A segunda opção cobre o plano da outra natureza jurídica: uma empresa não
  // tem "Equipamentos de Som e Imagem", uma igreja não tem "Máquinas e Equipamentos".
  const mapa: Record<string, string[]> = {
    "Informática": ["Computadores e Periféricos"],
    "Mobiliário": ["Móveis e Utensílios"],
    "Equipamentos": ["Máquinas e Equipamentos", "Equipamentos de Som e Imagem"],
    "Eletrodomésticos": ["Máquinas e Equipamentos", "Instalações"],
    "Climatização": ["Instalações"],
    "Áudio e Vídeo": ["Equipamentos de Som e Imagem", "Máquinas e Equipamentos"],
    "Instrumentos musicais": ["Instrumentos Musicais", "Máquinas e Equipamentos"],
    "Equipamentos escolares": ["Móveis e Utensílios"],
    "Segurança": ["Instalações"],
    "Ferramentas e manutenção": ["Ferramentas", "Máquinas e Equipamentos"],
    "Cozinha e refeitório": ["Máquinas e Equipamentos", "Equipamentos de Som e Imagem"],
    "Veículos": ["Veículos"],
    "Imóveis": ["Edificações", "Templos e Edificações"],
  };

  const escolhida = new Map<number, number>(); // categoria → conta
  for (const c of cats) {
    if (c.contaContabilId) { escolhida.set(c.id, c.contaContabilId); continue; }
    if (c.parentId) continue; // subcategoria herda do pai, tratada depois
    const alvos = mapa[c.name] ?? [];
    const conta = alvos.map((a) => analiticas.find((x) => x.nome === a)).find(Boolean);
    if (conta) escolhida.set(c.id, conta.id);
  }
  // subcategoria sem conta própria segue a da categoria mãe: sem isso, um bem
  // classificado direto na subcategoria cairia em "sem conta contábil"
  for (const c of cats) {
    if (c.contaContabilId || !c.parentId) continue;
    const doPai = escolhida.get(c.parentId);
    if (doPai) escolhida.set(c.id, doPai);
  }

  let vinculadas = 0;
  await withAudit(ctx, async (tx) => {
    for (const c of cats) {
      if (c.contaContabilId) continue;
      const contaId = escolhida.get(c.id);
      if (!contaId) continue;
      await tx.update(categories)
        .set({ contaContabilId: contaId, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(and(eq(categories.organizationId, org), eq(categories.id, c.id)));
      vinculadas++;
    }
  });
  return vinculadas;
}

/** Categorias com o vínculo contábil, para a tela do plano de contas. */
export async function categoriasComVinculo(orgId: number) {
  return db.select({
    id: categories.id, nome: categories.name, kind: categories.kind, parentId: categories.parentId,
    contaId: categories.contaContabilId, indiceId: categories.indiceId,
    bens: sql<number>`(select count(*) from assets a where a.category_id = ${categories.id} and a.deleted_at is null)::int`,
  })
    .from(categories)
    .where(and(eq(categories.organizationId, orgId), isNull(categories.deletedAt)))
    .orderBy(asc(categories.name));
}

/** Natureza e regime da entidade, para a tela de configuração. */
export async function dadosDaEntidade(orgId: number) {
  const [o] = await db.select({
    id: organizations.id, name: organizations.name, document: organizations.document,
    natureza: organizations.naturezaJuridica, regime: organizations.regimeTributario,
  }).from(organizations).where(eq(organizations.id, orgId));
  return o ?? null;
}
