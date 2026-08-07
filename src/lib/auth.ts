import "server-only";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getSession, type SessionPayload } from "./session";
import type { AuditContext } from "@/db/context";

export async function requireUser(): Promise<SessionPayload> {
  const s = await getSession();
  if (!s) redirect("/login");
  return s;
}

/** Monta o contexto de auditoria a partir da sessão + cabeçalhos da requisição. */
export async function auditContextFrom(
  s: SessionPayload,
  extra?: Partial<AuditContext>,
): Promise<AuditContext> {
  const h = await headers();
  return {
    userId: s.userId,
    orgId: s.orgId,
    isSuperAdmin: s.isSuperAdmin,
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    userAgent: h.get("user-agent") ?? null,
    requestId: h.get("x-request-id") ?? crypto.randomUUID(),
    ...extra,
  };
}
