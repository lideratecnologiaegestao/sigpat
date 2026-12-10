import {
  pgTable, bigint, bigserial, varchar, text, jsonb, timestamp, index,
} from "drizzle-orm/pg-core";
import { auditActionEnum } from "./enums";

/**
 * Journal imutável (append-only). Preenchido por TRIGGER no banco em toda
 * tabela de domínio — captura qualquer alteração, mesmo fora do app.
 * A aplicação recebe apenas INSERT/SELECT nesta tabela (sem UPDATE/DELETE).
 */
export const auditLog = pgTable("audit_log", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  organizationId: bigint("organization_id", { mode: "number" }),
  tableName: varchar("table_name", { length: 120 }).notNull(),
  recordId: bigint("record_id", { mode: "number" }),
  action: auditActionEnum("action").notNull(),
  oldData: jsonb("old_data"),
  newData: jsonb("new_data"),
  changedFields: text("changed_fields").array(),
  actorId: bigint("actor_id", { mode: "number" }),
  actorIp: varchar("actor_ip", { length: 64 }),
  actorUserAgent: text("actor_user_agent"),
  requestId: varchar("request_id", { length: 64 }),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("audit_log_table_record_idx").on(t.tableName, t.recordId, t.occurredAt),
  index("audit_log_org_idx").on(t.organizationId, t.occurredAt),
  index("audit_log_actor_idx").on(t.actorId, t.occurredAt),
]);

/**
 * Fila para o **banco de auditoria separado** (`docs/20`, AUD-03).
 *
 * Toda linha que entra na `audit_log` entra aqui também, na mesma transação e
 * com o MESMO id (gatilho `trg_audit_enfileirar`, em `triggers/001_functions.sql`).
 * O processo `npm run auditoria:envio` copia a fila para o banco de auditoria e
 * só então tira as linhas daqui: o registro deixa a fila porque já está no
 * lugar definitivo, não porque foi descartado.
 *
 * Não é tabela de domínio nem é auditada — senão a auditoria da auditoria não
 * teria fim. Na AUD-04 a gravação passa a vir direto para cá, e a `audit_log`
 * local deixa de receber.
 */
export const auditOutbox = pgTable("audit_outbox", {
  /** O id da linha da `audit_log`: no banco de auditoria, o reenvio não duplica. */
  id: bigint("id", { mode: "number" }).primaryKey(),
  organizationId: bigint("organization_id", { mode: "number" }),
  tableName: varchar("table_name", { length: 120 }).notNull(),
  recordId: bigint("record_id", { mode: "number" }),
  action: auditActionEnum("action").notNull(),
  oldData: jsonb("old_data"),
  newData: jsonb("new_data"),
  changedFields: text("changed_fields").array(),
  actorId: bigint("actor_id", { mode: "number" }),
  actorIp: varchar("actor_ip", { length: 64 }),
  actorUserAgent: text("actor_user_agent"),
  requestId: varchar("request_id", { length: 64 }),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  /** Quando entrou na fila; o item mais antigo mede o atraso do envio. */
  enfileiradoEm: timestamp("enfileirado_em", { withTimezone: true }).notNull().defaultNow(),
});
