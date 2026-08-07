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
