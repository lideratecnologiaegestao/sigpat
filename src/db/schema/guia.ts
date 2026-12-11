import {
  pgTable, bigint, varchar, text, boolean, jsonb, index, uniqueIndex, check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { pk, trail } from "./_shared";
import { organizations, users } from "./org";

/** Detalhes de uma entrada do guia, como vêm do conteúdo (src/conteudo/guia). */
export interface DetalhesDoGuia {
  sintaxe?: string;
  parametros?: { nome: string; descricao: string }[];
  exemplos?: { comando: string; descricao: string }[];
  saida?: string;
  privilegios?: string;
  compatibilidade?: string;
  pacote?: string;
  avisos?: string[];
  conferir?: string;
  diferencas?: string;
  relacionados?: string[];
  documentacao?: string;
  /** Onde se digita: no terminal ou dentro do cliente do banco (mysql>, psql). */
  onde?: string;
  /** De onde vem a sintaxe (tradução, documentação do fabricante) e a dúvida que resta. */
  premissa?: string;
  /** Tópico do núcleo de redes (FR-05) que a entrada cobre. */
  nucleo?: string;
}

/**
 * Guia de consulta de comandos (FR-04, docs/16 §17).
 *
 * Uma linha por comando. As do SISTEMA (`organization_id` nulo) vêm do conteúdo
 * do repositório pelo `npm run db:guia`, iguais para todas as organizações; a
 * organização pode ter as suas (origem "equipe" ou "importado"). Ninguém altera
 * uma entrada do sistema pela tela: ela muda só pela publicação.
 *
 * `content_hash` é o resumo do comando e do modelo. A conferência vale para o
 * hash conferido: se o comando muda, a entrada volta a "requer conferência".
 */
export const kbCommands = pgTable("kb_commands", {
  id: pk(),
  /** Nulo = entrada do sistema, vista por todas as organizações. */
  organizationId: bigint("organization_id", { mode: "number" }).references(() => organizations.id),
  /** Chave estável: "linux:b-help", "sql:pg-connect". Casa a entrada do repositório com a linha. */
  key: varchar("key", { length: 128 }).notNull(),
  /** linux | sql | switch */
  kind: varchar("kind", { length: 16 }).notNull(),
  /** linux, mysql, postgresql, sql (geral); na FR-05, as plataformas de rede. */
  platform: varchar("platform", { length: 32 }).notNull(),
  category: varchar("category", { length: 48 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  command: text("command").notNull(),
  /** Modelo com parâmetros {{VLAN}}, {{INTERFACE}}… (o app preenche na FR-10). */
  template: text("template"),
  description: text("description").notNull(),
  details: jsonb("details").$type<DetalhesDoGuia>().notNull().default({}),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  /** info | change | danger | critical (src/lib/rede/risco.ts). */
  risk: varchar("risk", { length: 16 }).notNull(),
  /** Comando simples, para quem está começando: aparece antes na busca. */
  basic: boolean("basic").notNull().default(false),
  /** sistema | equipe | importado */
  source: varchar("source", { length: 16 }).notNull(),
  contentHash: varchar("content_hash", { length: 64 }).notNull(),
  ...trail(),
}, (t) => [
  uniqueIndex("kb_commands_sistema_uq").on(t.key).where(sql`organization_id IS NULL`),
  uniqueIndex("kb_commands_org_uq").on(t.organizationId, t.key).where(sql`organization_id IS NOT NULL`),
  index("kb_commands_kind_idx").on(t.kind, t.platform),
]);

/**
 * Guias de aprendizado do Manual de TI (FR-06): textos curtos, por assunto e
 * nível, na marcação simples de src/conteudo/guia/aprender.ts. Mesma regra do
 * guia de comandos: os do sistema (`organization_id` nulo) vêm do repositório
 * pelo `npm run db:guia`; `content_hash` resume título e texto.
 */
export const kbGuides = pgTable("kb_guides", {
  id: pk(),
  organizationId: bigint("organization_id", { mode: "number" }).references(() => organizations.id),
  /** Chave estável: "guia:net-vlan". */
  key: varchar("key", { length: 128 }).notNull(),
  /** inicio | redes | switch | monitoramento | linux | banco | problemas | glossario */
  section: varchar("section", { length: 24 }).notNull(),
  /** iniciante | basico | experiente */
  level: varchar("level", { length: 16 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  /** sistema | equipe */
  source: varchar("source", { length: 16 }).notNull(),
  contentHash: varchar("content_hash", { length: 64 }).notNull(),
  ...trail(),
}, (t) => [
  uniqueIndex("kb_guides_sistema_uq").on(t.key).where(sql`organization_id IS NULL`),
  uniqueIndex("kb_guides_org_uq").on(t.organizationId, t.key).where(sql`organization_id IS NOT NULL`),
]);

/** Um passo de roteiro: o comando (com o modelo, quando há) e, nas redes, a entrada do guia de onde veio. */
export interface PassoDoRoteiro {
  titulo: string;
  comando: string;
  modelo?: string;
  nota?: string;
  /** info | change | danger | critical */
  risco: string;
  /** Esperar antes do próximo passo (ex.: deixar o equipamento PoE desligado). */
  esperaSegundos?: number;
  /** Chave da entrada do guia de comandos (kb_commands.key) que o passo usa. */
  entrada?: string;
}

/**
 * Roteiros do Manual de TI (FR-06): o passo a passo de uma tarefa numa
 * plataforma ("passar a porta para outra VLAN — Huawei"). Os de rede são
 * montados do núcleo (FR-05): cada passo é a entrada do guia daquela
 * plataforma. `change` marca o roteiro de MUDANÇA (algum passo altera algo);
 * `risk` é o maior risco entre os passos.
 */
export const kbScenarios = pgTable("kb_scenarios", {
  id: pk(),
  organizationId: bigint("organization_id", { mode: "number" }).references(() => organizations.id),
  /** Chave estável: "roteiro:switch:porta-vlan:cisco-ios", "roteiro:linux:disk-full". */
  key: varchar("key", { length: 128 }).notNull(),
  /** switch | linux */
  kind: varchar("kind", { length: 16 }).notNull(),
  platform: varchar("platform", { length: 32 }).notNull(),
  /** A tarefa, igual em todas as plataformas ("porta-vlan"): junta o mesmo roteiro de fabricantes diferentes. */
  task: varchar("task", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  steps: jsonb("steps").$type<PassoDoRoteiro[]>().notNull().default([]),
  risk: varchar("risk", { length: 16 }).notNull(),
  change: boolean("change").notNull().default(false),
  /** sistema | equipe */
  source: varchar("source", { length: 16 }).notNull(),
  contentHash: varchar("content_hash", { length: 64 }).notNull(),
  ...trail(),
}, (t) => [
  uniqueIndex("kb_scenarios_sistema_uq").on(t.key).where(sql`organization_id IS NULL`),
  uniqueIndex("kb_scenarios_org_uq").on(t.organizationId, t.key).where(sql`organization_id IS NOT NULL`),
  index("kb_scenarios_kind_idx").on(t.kind, t.platform),
]);

/**
 * Conferências do Manual de TI (FR-04; guias e roteiros na FR-06): só
 * acréscimo. Cada linha diz que alguém da organização conferiu (ou desfez a
 * conferência de) um comando, um guia ou um roteiro — exatamente um dos três —
 * para o conteúdo daquele hash. A situação atual é a linha mais nova; o
 * histórico inteiro fica, com quem e quando.
 */
export const kbReviews = pgTable("kb_reviews", {
  id: pk(),
  organizationId: bigint("organization_id", { mode: "number" }).notNull().references(() => organizations.id),
  commandId: bigint("command_id", { mode: "number" }).references(() => kbCommands.id),
  guideId: bigint("guide_id", { mode: "number" }).references(() => kbGuides.id),
  scenarioId: bigint("scenario_id", { mode: "number" }).references(() => kbScenarios.id),
  /** Hash do conteúdo no momento da conferência. */
  contentHash: varchar("content_hash", { length: 64 }).notNull(),
  /** conferido | requer-conferencia */
  status: varchar("status", { length: 24 }).notNull(),
  /** Em que equipamento ou versão foi testado, por exemplo. */
  note: text("note"),
  reviewedBy: bigint("reviewed_by", { mode: "number" }).notNull().references(() => users.id),
  ...trail(),
}, (t) => [
  index("kb_reviews_cmd_idx").on(t.organizationId, t.commandId, t.id),
  index("kb_reviews_guia_idx").on(t.organizationId, t.guideId, t.id),
  index("kb_reviews_roteiro_idx").on(t.organizationId, t.scenarioId, t.id),
  check("kb_reviews_um_alvo", sql`num_nonnulls(${t.commandId}, ${t.guideId}, ${t.scenarioId}) = 1`),
]);
