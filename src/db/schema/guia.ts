import {
  pgTable, bigint, varchar, text, boolean, jsonb, index, uniqueIndex,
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
 * Conferências do guia (FR-04): só acréscimo. Cada linha diz que alguém da
 * organização conferiu (ou desfez a conferência de) uma entrada, para o
 * conteúdo daquele hash. A situação atual é a linha mais nova; o histórico
 * inteiro fica, com quem e quando.
 */
export const kbReviews = pgTable("kb_reviews", {
  id: pk(),
  organizationId: bigint("organization_id", { mode: "number" }).notNull().references(() => organizations.id),
  commandId: bigint("command_id", { mode: "number" }).notNull().references(() => kbCommands.id),
  /** Hash do comando no momento da conferência. */
  contentHash: varchar("content_hash", { length: 64 }).notNull(),
  /** conferido | requer-conferencia */
  status: varchar("status", { length: 24 }).notNull(),
  /** Em que equipamento ou versão foi testado, por exemplo. */
  note: text("note"),
  reviewedBy: bigint("reviewed_by", { mode: "number" }).notNull().references(() => users.id),
  ...trail(),
}, (t) => [
  index("kb_reviews_cmd_idx").on(t.organizationId, t.commandId, t.id),
]);
