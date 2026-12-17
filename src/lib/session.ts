import "server-only";
import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { organizations, sessions, users } from "@/db/schema";
import { withAudit } from "@/db/context";
import { selar, abrirSelo } from "./selo";

const COOKIE = "sigpat_session";
const VALIDADE_DIAS = 7;
const VALIDADE_MS = VALIDADE_DIAS * 24 * 60 * 60_000;

export type SessionPayload = {
  userId: number;
  orgId: number;
  /**
   * Superadministração EFETIVA: a conta é da plataforma E tem o autenticador
   * ligado (V2-MFA-01). Sem o autenticador, a conta da plataforma age como um
   * usuário comum da própria organização até cadastrá-lo.
   */
  isSuperAdmin: boolean;
  name: string;
  email: string;
  /** Conta da plataforma ainda sem autenticador: a tela de segurança avisa. */
  superAdminSemMfa?: boolean;
};

/**
 * Sessão = cookie assinado + linha em `sessions`.
 *
 * Até 16/12/2026 a sessão era só o cookie: valia 7 dias para quem a tivesse,
 * mesmo depois de sair, de trocar a senha ou de a conta ser desativada — e o
 * `isSuperAdmin` vinha do próprio cookie, então rebaixar alguém não tinha
 * efeito até ele expirar. Agora o cookie aponta para uma linha (`sid`) e cada
 * requisição confere, no banco, que a linha está viva e que a conta continua
 * ativa; nome, e-mail e superadministração são lidos da conta, não do cookie.
 *
 * O `sid` é um número aleatório de 62 bits: a tabela é auditada, e o gatilho
 * da trilha lê o `id` como número. Saber o `sid` não basta para entrar — o
 * cookie ainda precisa da assinatura do `AUTH_SECRET`.
 */
function novoSid(): string {
  return (crypto.randomBytes(8).readBigUInt64BE() >> 2n).toString();
}

export async function createSession(
  p: SessionPayload,
  meta: { ip?: string | null; userAgent?: string | null } = {},
) {
  const sid = novoSid();
  await withAudit({ userId: p.userId, orgId: p.orgId, ip: meta.ip ?? null, userAgent: meta.userAgent ?? null, requestId: "sessao:entrar" },
    async (tx) => {
      await tx.insert(sessions).values({
        id: sid, userId: p.userId, organizationId: p.orgId,
        ip: meta.ip?.slice(0, 64) ?? null, userAgent: meta.userAgent?.slice(0, 500) ?? null,
        expiresAt: Date.now() + VALIDADE_MS,
        createdBy: p.userId, updatedBy: p.userId,
      });
    });

  const token = await selar({ sid, userId: p.userId, orgId: p.orgId }, "sessao", `${VALIDADE_DIAS}d`);
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: VALIDADE_MS / 1000,
  });
}

type Selo = { sid: string; userId: number; orgId: number };

async function abrirToken(t: string | undefined): Promise<Selo | null> {
  if (!t) return null;
  // Só o selo de SESSÃO abre a sessão: o da etapa do 2º fator também traz
  // userId e orgId, e aceitá-lo aqui pulava o código do autenticador.
  const p = await abrirSelo(t, "sessao");
  // selo antigo, sem `sid`, não vale: não há linha para revogar
  if (!p || typeof p.sid !== "string" || typeof p.userId !== "number" || typeof p.orgId !== "number") return null;
  return { sid: p.sid, userId: p.userId, orgId: p.orgId };
}

async function lerSelo(): Promise<Selo | null> {
  const c = await cookies();
  return abrirToken(c.get(COOKIE)?.value);
}

/** O identificador da sessão atual (para revogar "as outras"). */
export async function sessaoAtualId(): Promise<string | null> {
  return (await lerSelo())?.sid ?? null;
}

/** Nome do cookie, para o middleware ler sem `next/headers`. */
export const COOKIE_DA_SESSAO = COOKIE;

/**
 * A sessão de um token, conferida no banco: a linha viva e não vencida, a
 * conta ativa e a organização não desativada. Usada pelo middleware (que não
 * tem `cookies()`) e por `getSession`.
 */
export async function sessaoDoToken(token: string | undefined): Promise<SessionPayload | null> {
  const selo = await abrirToken(token);
  if (!selo) return null;

  const [r] = await db.select({
    userId: users.id, orgId: users.organizationId, contaDaPlataforma: users.isSuperAdmin,
    name: users.name, email: users.email,
    mfa: users.twoFactorEnabled, segredo: users.twoFactorSecret,
  })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    // organização desativada não tem mais ninguém dentro
    .innerJoin(organizations, and(eq(organizations.id, users.organizationId), isNull(organizations.deletedAt)))
    .where(and(
      eq(sessions.id, selo.sid),
      eq(sessions.userId, selo.userId),
      eq(sessions.organizationId, selo.orgId),
      isNull(sessions.deletedAt),
      gt(sessions.expiresAt, Date.now()),
      eq(users.organizationId, selo.orgId),
      isNull(users.deletedAt),
      eq(users.activated, true),
    ));
  if (!r) return null;
  // MFA obrigatório para a plataforma (V2-MFA-01): sem o autenticador ligado,
  // nada de plataforma — nem tela, nem ação, nem rota de API, porque todas
  // leem o `isSuperAdmin` daqui. A conta não fica trancada: a tela de
  // segurança é livre e é lá que o autenticador se cadastra.
  const comMfa = r.mfa === true && !!r.segredo;
  const sessao: SessionPayload = {
    userId: r.userId, orgId: r.orgId, name: r.name, email: r.email,
    isSuperAdmin: r.contaDaPlataforma && comMfa,
  };
  if (r.contaDaPlataforma && !comMfa) sessao.superAdminSemMfa = true;
  return sessao;
}

/**
 * A sessão da requisição, conferida no banco. Uma consulta por requisição:
 * o `cache` do React reaproveita o resultado entre o layout, a página e as
 * ações da mesma renderização.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const c = await cookies();
  return sessaoDoToken(c.get(COOKIE)?.value);
});

/** Sai: a linha da sessão é encerrada (não apagada) e o cookie, removido. */
export async function destroySession(meta: { ip?: string | null; userAgent?: string | null } = {}) {
  const selo = await lerSelo();
  if (selo) {
    await withAudit({ userId: selo.userId, orgId: selo.orgId, ip: meta.ip ?? null, userAgent: meta.userAgent ?? null, requestId: "sessao:sair" },
      async (tx) => {
        await tx.update(sessions)
          .set({ deletedAt: new Date(), deletedBy: selo.userId, updatedAt: new Date(), updatedBy: selo.userId })
          .where(and(eq(sessions.id, selo.sid), eq(sessions.userId, selo.userId), isNull(sessions.deletedAt)));
      });
  }
  const c = await cookies();
  c.delete(COOKIE);
}
