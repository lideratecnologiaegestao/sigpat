import { sql } from "drizzle-orm";
import { db } from "./index";

export type AuditContext = {
  userId?: number | null;
  orgId?: number | null;
  ip?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
  isSuperAdmin?: boolean;
  allowPurge?: boolean;
};

/** A transação que `withAudit` entrega — exportada para funções auxiliares. */
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Executa uma função dentro de uma transação, injetando o contexto do ator
 * via SET LOCAL. As triggers de auditoria leem esses valores com current_setting().
 * É assim que a trilha sabe QUEM/DE ONDE fez cada alteração.
 */
export async function withAudit<T>(ctx: AuditContext, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select
      set_config('app.current_user_id', ${ctx.userId != null ? String(ctx.userId) : ""}, true),
      set_config('app.current_org_id',  ${ctx.orgId != null ? String(ctx.orgId) : ""}, true),
      set_config('app.client_ip',       ${ctx.ip ?? ""}, true),
      set_config('app.user_agent',      ${ctx.userAgent ?? ""}, true),
      set_config('app.request_id',      ${ctx.requestId ?? ""}, true),
      set_config('app.is_super_admin',  ${ctx.isSuperAdmin ? "on" : "off"}, true),
      set_config('app.allow_purge',     ${ctx.allowPurge ? "on" : "off"}, true)
    `);
    return fn(tx);
  });
}
