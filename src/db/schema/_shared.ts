import { bigint, bigserial, timestamp, varchar } from "drizzle-orm/pg-core";

/** PK padrão: bigint auto-incremento. */
export const pk = () => bigserial("id", { mode: "number" }).primaryKey();

/**
 * Colunas de trilha presentes em TODA tabela de domínio.
 * Função (não objeto) para gerar builders novos por tabela.
 * `deletedAt`/`deletedBy` = soft-delete universal ("nada é apagado").
 */
export const trail = () => ({
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: bigint("created_by", { mode: "number" }),
  updatedBy: bigint("updated_by", { mode: "number" }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  deletedBy: bigint("deleted_by", { mode: "number" }),
});

/** Referência a organização (bigint). FK aplicada nas tabelas. */
export const orgId = () => bigint("organization_id", { mode: "number" }).notNull();

/**
 * Resumo do último inventário, gravado no próprio bem.
 * Fica desnormalizado de propósito: a lista de bens precisa mostrar "conferido em"
 * sem varrer o histórico de contagens a cada linha. O histórico completo continua
 * em inventory_counts.
 */
export const lastInventory = () => ({
  lastInventoryAt: timestamp("last_inventory_at", { withTimezone: true }),
  lastInventoryBy: bigint("last_inventory_by", { mode: "number" }),
  lastInventorySessionId: bigint("last_inventory_session_id", { mode: "number" }),
  lastInventoryCondition: varchar("last_inventory_condition", { length: 16 }),
  lastInventoryLocationId: bigint("last_inventory_location_id", { mode: "number" }),
});
