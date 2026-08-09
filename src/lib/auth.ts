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

/**
 * Sessão junto da abrangência do usuário.
 *
 * Toda tela que lista ou abre registros deve usar esta, e não `requireUser`:
 * é o escopo que impede alguém do louvor da filial B de enxergar o que é da
 * filial A. Importado aqui por `await` para não puxar o módulo de escopo —
 * e com ele o banco — em quem só precisa da sessão.
 */
export async function requireUserComEscopo() {
  const s = await requireUser();
  const { escopoDe } = await import("@/modules/escopo");
  return { s, escopo: await escopoDe(s) };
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
