import {
  pgTable, bigint, varchar, text, integer, numeric, timestamp, boolean, index, uniqueIndex, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations } from "./org";
import { grupoContaEnum, naturezaSaldoEnum } from "./enums";

/**
 * Plano de contas da entidade.
 * Hierárquico: contas sintéticas agrupam, e só as analíticas
 * (`permiteLancamento`) recebem vínculo de bem.
 */
export const contasContabeis = pgTable("contas_contabeis", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  parentId: bigint("parent_id", { mode: "number" }).references((): AnyPgColumn => contasContabeis.id),
  codigo: varchar("codigo", { length: 32 }).notNull(),
  nome: varchar("nome", { length: 200 }).notNull(),
  grupo: grupoContaEnum("grupo").notNull().default("outro"),
  natureza: naturezaSaldoEnum("natureza").notNull().default("devedora"),
  permiteLancamento: boolean("permite_lancamento").notNull().default(false),
  /** Taxa anual de depreciação sugerida para os bens desta conta (%). */
  taxaDepreciacaoAnual: numeric("taxa_depreciacao_anual", { precision: 5, scale: 2 }),
  /**
   * Índice de correção do grupo. Serve de padrão para todo bem lançado nesta
   * conta — sem ele, um bem sem categoria jamais seria reavaliado.
   * A categoria, quando informa o seu, tem precedência.
   */
  indiceId: bigint("indice_id", { mode: "number" }),
  /** Conta de depreciação acumulada correspondente. */
  contaDepreciacaoId: bigint("conta_depreciacao_id", { mode: "number" }),
  ...trail(),
}, (t) => [
  uniqueIndex("contas_codigo_uq").on(t.organizationId, t.codigo),
  index("contas_org_idx").on(t.organizationId, t.deletedAt),
]);

/** Índice econômico usado para atualizar valores (IPCA, IGP-M, INCC…). */
export const indicesEconomicos = pgTable("indices_economicos", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  codigo: varchar("codigo", { length: 24 }).notNull(),
  nome: varchar("nome", { length: 160 }).notNull(),
  descricao: text("descricao"),
  ativo: boolean("ativo").notNull().default(true),
  ...trail(),
}, (t) => [uniqueIndex("indices_codigo_uq").on(t.organizationId, t.codigo)]);

/**
 * Variação mensal de um índice.
 * Os valores são informados pela entidade — o sistema não busca cotação externa,
 * então quem lança é responsável pela fonte (IBGE, FGV, tabela FIPE…).
 */
export const indiceValores = pgTable("indice_valores", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  indiceId: bigint("indice_id", { mode: "number" }).notNull().references(() => indicesEconomicos.id),
  /** Competência no formato AAAA-MM. */
  competencia: varchar("competencia", { length: 7 }).notNull(),
  /** Variação percentual do mês; negativa é deflação. */
  variacao: numeric("variacao", { precision: 9, scale: 6 }).notNull(),
  fonte: varchar("fonte", { length: 120 }),
  ...trail(),
}, (t) => [uniqueIndex("indice_valores_uq").on(t.indiceId, t.competencia)]);

/**
 * Movimento contábil mensal de um bem.
 *
 * Guarda as DUAS leituras lado a lado, de propósito:
 *  - `valorContabil`  = custo − depreciação acumulada (a figura legal, CPC 27)
 *  - `valorAtualizado` = custo corrigido por índice − depreciação (gerencial,
 *    útil para seguro e reposição; não substitui o valor contábil no Balanço)
 */
export const bemCompetencias = pgTable("bem_competencias", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  /** Qual cadastro `assetId` endereça: asset (bem móvel) ou vehicle (frota). */
  bemTipo: varchar("bem_tipo", { length: 16 }).notNull().default("asset"),
  /**
   * Id do bem no cadastro indicado por `bemTipo`. O nome ficou de quando só
   * havia bens móveis; hoje um veículo também deprecia e é reavaliado aqui.
   */
  assetId: bigint("asset_id", { mode: "number" }).notNull(),
  competencia: varchar("competencia", { length: 7 }).notNull(),

  custoOriginal: numeric("custo_original", { precision: 15, scale: 2 }).notNull().default("0"),
  depreciacaoMes: numeric("depreciacao_mes", { precision: 15, scale: 2 }).notNull().default("0"),
  depreciacaoAcumulada: numeric("depreciacao_acumulada", { precision: 15, scale: 2 }).notNull().default("0"),
  valorContabil: numeric("valor_contabil", { precision: 15, scale: 2 }).notNull().default("0"),

  indiceCodigo: varchar("indice_codigo", { length: 24 }),
  variacaoAplicada: numeric("variacao_aplicada", { precision: 9, scale: 6 }),
  custoAtualizado: numeric("custo_atualizado", { precision: 15, scale: 2 }),
  valorAtualizado: numeric("valor_atualizado", { precision: 15, scale: 2 }),

  fechadaEm: timestamp("fechada_em", { withTimezone: true }).notNull().defaultNow(),
  ...trail(),
}, (t) => [
  uniqueIndex("bem_competencias_uq").on(t.bemTipo, t.assetId, t.competencia),
  index("bem_competencias_org_idx").on(t.organizationId, t.competencia),
]);

/** Registro do fechamento de uma competência inteira. */
export const fechamentos = pgTable("fechamentos", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  competencia: varchar("competencia", { length: 7 }).notNull(),
  bensProcessados: integer("bens_processados").notNull().default(0),
  totalDepreciacao: numeric("total_depreciacao", { precision: 15, scale: 2 }).notNull().default("0"),
  totalContabil: numeric("total_contabil", { precision: 15, scale: 2 }).notNull().default("0"),
  totalAtualizado: numeric("total_atualizado", { precision: 15, scale: 2 }).notNull().default("0"),
  observacao: text("observacao"),
  ...trail(),
}, (t) => [uniqueIndex("fechamentos_uq").on(t.organizationId, t.competencia)]);
