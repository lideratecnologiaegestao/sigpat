import {
  pgTable, bigint, varchar, text, jsonb, timestamp, char, index, uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Esquema do **banco de auditoria** (`sigpat_auditoria`), separado do banco
 * principal. Desenho em `docs/20`.
 *
 * Este arquivo NÃO entra em `src/db/schema/index.ts`: o drizzle-kit do banco
 * principal não deve enxergá-lo. As migrações dele vivem em
 * `src/db/auditoria/migrations` e são geradas por `drizzle.auditoria.config.ts`.
 *
 * A trilha é somente inclusão de verdade: o papel da aplicação só tem INSERT e
 * SELECT, e os gatilhos da migração `0001` recusam UPDATE, DELETE e TRUNCATE
 * até para o dono.
 */
export const auditLog = pgTable("audit_log", {
  /** O mesmo id da fila do banco principal: o reenvio não duplica (`ON CONFLICT (id)`). */
  id: bigint("id", { mode: "number" }).primaryKey(),
  /** Ordem de chegada a este banco. A cadeia de hash (AUD-06) segue esta ordem. */
  ordemChegada: bigint("ordem_chegada", { mode: "number" }).notNull().generatedAlwaysAsIdentity(),
  organizationId: bigint("organization_id", { mode: "number" }),
  tableName: varchar("table_name", { length: 120 }).notNull(),
  recordId: bigint("record_id", { mode: "number" }),
  /**
   * Texto, e não o enum do banco principal: um valor novo lá (um evento novo)
   * não pode exigir migração casada aqui, senão o envio pararia no primeiro
   * registro com o valor novo.
   */
  action: varchar("action", { length: 32 }).notNull(),
  oldData: jsonb("old_data"),
  newData: jsonb("new_data"),
  changedFields: text("changed_fields").array(),
  actorId: bigint("actor_id", { mode: "number" }),
  actorIp: varchar("actor_ip", { length: 64 }),
  actorUserAgent: text("actor_user_agent"),
  requestId: varchar("request_id", { length: 64 }),
  /** Quando a alteração aconteceu no banco principal. */
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  /** Quando chegou aqui. A diferença para `occurred_at` é o atraso da fila. */
  recebidoEm: timestamp("recebido_em", { withTimezone: true }).notNull().defaultNow(),
  /** Cadeia de hash (AUD-06). Nulas até lá. */
  hashAnterior: char("hash_anterior", { length: 64 }),
  hash: char("hash", { length: 64 }),
}, (t) => [
  uniqueIndex("audit_log_ordem_chegada_uq").on(t.ordemChegada),
  index("audit_log_table_record_idx").on(t.tableName, t.recordId, t.occurredAt),
  index("audit_log_org_idx").on(t.organizationId, t.occurredAt),
  index("audit_log_actor_idx").on(t.actorId, t.occurredAt),
]);
