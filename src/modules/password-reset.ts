import "server-only";
import crypto from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { db } from "@/db";
import { passwordResets, users, organizations } from "@/db/schema";
import { registrarEvento } from "@/db/evento";
import { revogarAcessosDaPessoa } from "@/modules/sessoes";
import { withAudit } from "@/db/context";
import { exigirSenhaValida } from "@/lib/politica-de-senha";

/** Validade do link enviado por e-mail. */
export const VALIDADE_MIN = 30;

const digest = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export type PedidoDeRecuperacao = {
  token: string;
  user: { id: number; name: string; email: string; organizationId: number };
  organizacao: string | null;
};

/**
 * Cria um pedido de redefinição por conta e devolve os tokens em claro (só
 * existem aqui e no e-mail).
 *
 * Devolve uma **lista** porque o e-mail é único por organização: quem serve na
 * igreja e na escola tem duas contas com o mesmo endereço, e as duas precisam
 * poder ser recuperadas. Cada mensagem diz de qual organização é o link.
 *
 * Lista vazia quando não há conta ativa — quem chama deve responder a mesma
 * coisa nos dois casos, para não revelar quais e-mails existem.
 */
export async function criarPedido(email: string, ip: string | null): Promise<PedidoDeRecuperacao[]> {
  const contas = (await db.select({
    id: users.id, name: users.name, email: users.email, organizationId: users.organizationId,
    deletedAt: users.deletedAt, activated: users.activated,
    organizacao: organizations.name,
  })
    .from(users)
    // organização desativada não recebe link (V2-AUTH-02): ninguém entraria com ele
    .innerJoin(organizations, and(eq(organizations.id, users.organizationId), isNull(organizations.deletedAt)))
    .where(eq(users.email, email.trim().toLowerCase())))
    .filter((u) => !u.deletedAt && u.activated);

  const pedidos: PedidoDeRecuperacao[] = [];
  for (const u of contas) {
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

    pedidos.push({
      token,
      user: { id: u.id, name: u.name, email: u.email, organizationId: u.organizationId },
      organizacao: u.organizacao,
    });
  }
  return pedidos;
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

  const [u] = await db.select({ orgId: users.organizationId, email: users.email }).from(users).where(eq(users.id, pedido.userId));
  exigirSenhaValida(novaSenha, { email: u?.email });
  const passwordHash = await hash(novaSenha);

  const usado = await withAudit({ userId: pedido.userId, orgId: u?.orgId ?? null, ip, requestId: "reset:use" }, async (tx) => {
    // Queima o link ANTES de trocar a senha, e só se ninguém o queimou: dois
    // envios simultâneos do mesmo link não passam os dois.
    const queimado = await tx.update(passwordResets)
      .set({ usedAt: new Date(), updatedAt: new Date(), updatedBy: pedido.userId })
      .where(and(eq(passwordResets.id, pedido.id), isNull(passwordResets.usedAt)))
      .returning({ id: passwordResets.id });
    if (!queimado.length) return false;
    await tx.update(users)
      .set({ passwordHash, updatedAt: new Date(), updatedBy: pedido.userId })
      .where(eq(users.id, pedido.userId));
    // senha nova: caem as sessões abertas e os computadores do app SIGPAT Rede
    await revogarAcessosDaPessoa(tx, pedido.userId, pedido.userId);
    // registra explicitamente para a trilha, já que a troca de senha é evento sensível
    await registrarEvento(tx, {
      organizationId: u?.orgId ?? null, tableName: "users", recordId: pedido.userId,
      action: "UPDATE", newData: { evento: "senha redefinida por link de recuperação" },
      actorId: pedido.userId, actorIp: ip,
    });
    return true;
  });
  return usado;
}
