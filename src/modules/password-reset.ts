import "server-only";
import crypto from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { db } from "@/db";
import { passwordResets, users, auditLog } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

/** Validade do link enviado por e-mail. */
export const VALIDADE_MIN = 30;

const digest = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

/**
 * Cria um pedido de redefinição e devolve o token em claro (só existe aqui e no e-mail).
 * Devolve null quando o e-mail não corresponde a uma conta ativa — quem chama deve
 * responder a mesma coisa nos dois casos, para não revelar quais e-mails existem.
 */
export async function criarPedido(email: string, ip: string | null): Promise<{ token: string; user: { id: number; name: string; email: string; organizationId: number } } | null> {
  const [u] = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
  if (!u || u.deletedAt || !u.activated) return null;

  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + VALIDADE_MIN * 60_000);

  await withAudit({ userId: u.id, orgId: u.organizationId, ip, requestId: "reset:new" }, async (tx) => {
    // invalida pedidos anteriores ainda abertos: só o link mais recente vale
    await tx.update(passwordResets)
      .set({ usedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(passwordResets.userId, u.id), isNull(passwordResets.usedAt)));

    await tx.insert(passwordResets).values({
      userId: u.id, tokenHash: digest(token), expiresAt, requestedIp: ip,
      createdBy: u.id, updatedBy: u.id,
    });
  });

  return { token, user: { id: u.id, name: u.name, email: u.email, organizationId: u.organizationId } };
}

/** Confere se o token está válido (não usado, não vencido). */
export async function validarToken(token: string) {
  const [row] = await db.select({ id: passwordResets.id, userId: passwordResets.userId })
    .from(passwordResets)
    .where(and(
      eq(passwordResets.tokenHash, digest(token)),
      isNull(passwordResets.usedAt),
      isNull(passwordResets.deletedAt),
      gt(passwordResets.expiresAt, new Date()),
    ));
  return row ?? null;
}

/** Troca a senha e queima o token. Devolve false quando o link não vale mais. */
export async function redefinir(token: string, novaSenha: string, ip: string | null): Promise<boolean> {
  const pedido = await validarToken(token);
  if (!pedido) return false;

  const passwordHash = await hash(novaSenha);
  const [u] = await db.select({ orgId: users.organizationId }).from(users).where(eq(users.id, pedido.userId));

  await withAudit({ userId: pedido.userId, orgId: u?.orgId ?? null, ip, requestId: "reset:use" }, async (tx) => {
    await tx.update(users)
      .set({ passwordHash, updatedAt: new Date(), updatedBy: pedido.userId })
      .where(eq(users.id, pedido.userId));
    await tx.update(passwordResets)
      .set({ usedAt: new Date(), updatedAt: new Date(), updatedBy: pedido.userId })
      .where(eq(passwordResets.id, pedido.id));
    // registra explicitamente para a trilha, já que a troca de senha é evento sensível
    await tx.insert(auditLog).values({
      organizationId: u?.orgId ?? null, tableName: "users", recordId: pedido.userId,
      action: "UPDATE", newData: { evento: "senha redefinida por link de recuperação" },
      actorId: pedido.userId, actorIp: ip,
    });
  });
  return true;
}
