import {
  pgTable, varchar, text, boolean, integer, index,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations } from "./org";

/**
 * Cadastro de termos de responsabilidade — VERSIONADO.
 * Cada edição cria uma nova linha (version + 1) e marca a anterior como não-corrente.
 * Nada é apagado: todas as versões permanecem como histórico.
 */
export const termTemplates = pgTable("term_templates", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  key: varchar("key", { length: 120 }).notNull(),   // identificador estável do termo (agrupa versões)
  name: varchar("name", { length: 200 }).notNull(),
  version: integer("version").notNull().default(1),
  body: text("body").notNull(),
  isCurrent: boolean("is_current").notNull().default(true),
  isDefault: boolean("is_default").notNull().default(false),
  ...trail(),
}, (t) => [index("term_templates_org_key_idx").on(t.organizationId, t.key, t.version)]);
