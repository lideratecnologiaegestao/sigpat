import {
  pgTable, bigint, bigserial, varchar, text, jsonb, timestamp, index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { auditActionEnum } from "./enums";
import { pk, trail, orgId } from "./_shared";
import { organizations, users } from "./org";

/**
 * Trilha **antiga**, no banco principal. Desde a AUD-04 não recebe mais nada:
 * a gravação vai para a `audit_outbox` e a leitura vem do banco de auditoria
 * separado (`docs/20`). Na publicação da AUD-05, `npm run db:auditoria:copiar-antiga`
 * copia as linhas com os mesmos ids, confere e a renomeia para
 * `audit_log_ate_AAAAMMDD` — nunca é apagada.
 *
 * A declaração fica aqui mesmo depois da renomeação: tirá-la faria o
 * drizzle-kit gerar um `DROP TABLE audit_log`. Nenhum código lê esta tabela; só
 * os testes, num banco novo, onde ela continua com o nome original.
 *
 * A sequência dela (`audit_log_id_seq`) continua viva: é ela que numera a fila,
 * para que os ids novos nunca colidam com os antigos no banco de auditoria. Na
 * renomeação, deixa de pertencer à tabela (`OWNED BY NONE`).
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
 * Fila para o **banco de auditoria separado** (`docs/20`).
 *
 * Todo registro da trilha nasce aqui, na mesma transação da alteração: o
 * gatilho `fn_audit_log_change()` e `registrarEvento()` gravam nesta tabela.
 * Se a transação volta atrás, o registro some junto; se confirma, está na fila.
 * O processo `npm run auditoria:envio` copia a fila para o banco de auditoria e
 * só então tira as linhas daqui: o registro deixa a fila porque já está no
 * lugar definitivo, não porque foi descartado.
 *
 * Não é tabela de domínio nem é auditada — senão a auditoria da auditoria não
 * teria fim.
 */
export const auditOutbox = pgTable("audit_outbox", {
  /**
   * Da mesma sequência da `audit_log` antiga: os ids novos continuam depois dos
   * antigos, e a cópia da AUD-05 não colide. No banco de auditoria, o mesmo id
   * faz o reenvio não duplicar.
   */
  id: bigint("id", { mode: "number" }).primaryKey().default(sql`nextval('audit_log_id_seq')`),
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
  /** Hora da transação, como era na trilha antiga. */
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  /** Quando entrou na fila; o item mais antigo mede o atraso do envio. */
  enfileiradoEm: timestamp("enfileirado_em", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Tentativas de entrada recusadas, para o **bloqueio por conta**.
 *
 * Até a AUD-04 o bloqueio contava os `LOGIN_FAIL` da trilha. A trilha agora
 * mora em outro banco e chega com segundos de atraso; nesse intervalo um
 * ataque faria várias tentativas sem bloqueio. Esta tabela fica no banco
 * principal e é gravada na mesma transação do evento `LOGIN_FAIL`, que continua
 * indo para a auditoria.
 *
 * Somente inclusão, como tudo no SIGPAT: nada é apagado, e o INSERT é auditado.
 */
export const loginFailures = pgTable("login_failures", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  actorIp: varchar("actor_ip", { length: 64 }),
  actorUserAgent: text("actor_user_agent"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  ...trail(),
}, (t) => [index("login_failures_user_idx").on(t.userId, t.occurredAt)]);
