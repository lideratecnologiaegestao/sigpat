import "server-only";
import { and, eq } from "drizzle-orm";
import { hash, verify } from "@node-rs/argon2";
import QRCode from "qrcode";
import { db } from "@/db";
import { users } from "@/db/schema";
import { revogarInstalacoesDaPessoa } from "@/modules/rede-revogacao";
import { withAudit, type AuditContext } from "@/db/context";
import {
  gerarSegredo, conferirTotp, urlOtpauth,
  gerarCodigosDeRecuperacao, normalizarCodigoDeRecuperacao,
} from "@/lib/totp";

/**
 * Verificação em duas etapas por aplicativo autenticador, por usuário.
 *
 * Convive com a conferência por conta simples da organização (`twoFactorMath`),
 * que é outra coisa: aquela vale para todo mundo da entidade e não exige
 * celular; esta é individual e forte. Quando as duas estão ligadas, a do
 * aplicativo prevalece — não faz sentido pedir as duas.
 */

export type SituacaoDoSegundoFator = {
  ativo: boolean;
  confirmadoEm: Date | null;
  codigosRestantes: number;
};

export async function situacaoDoSegundoFator(userId: number): Promise<SituacaoDoSegundoFator> {
  const [u] = await db.select({
    ativo: users.twoFactorEnabled,
    confirmadoEm: users.twoFactorConfirmedAt,
    codigos: users.twoFactorBackupCodes,
  }).from(users).where(eq(users.id, userId));

  return {
    ativo: Boolean(u?.ativo),
    confirmadoEm: u?.confirmadoEm ?? null,
    codigosRestantes: u?.codigos?.length ?? 0,
  };
}

/**
 * Primeira etapa do cadastro: gera o segredo e devolve o QR.
 *
 * O segredo é gravado antes da confirmação, mas com `twoFactorEnabled` ainda
 * falso — sem isso a página teria de carregá-lo num campo escondido do
 * formulário, e um segredo de autenticação não faz esse trajeto.
 */
export async function iniciarCadastro(ctx: AuditContext, userId: number, email: string) {
  const segredo = gerarSegredo();
  await withAudit(ctx, async (tx) => {
    await tx.update(users)
      .set({ twoFactorSecret: segredo, twoFactorEnabled: false, twoFactorConfirmedAt: null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
    // autenticador novo: os computadores do app SIGPAT Rede entram de novo (FR-07)
    await revogarInstalacoesDaPessoa(tx, userId, ctx.userId ?? null);
  });

  const uri = urlOtpauth(segredo, email);
  const qr = await QRCode.toDataURL(uri, { margin: 1, width: 220 });
  return { segredo, uri, qr };
}

/**
 * Segunda etapa: confere um código do aplicativo e liga a verificação.
 * Devolve os códigos de recuperação **uma única vez** — o banco guarda só o
 * hash deles.
 */
export async function confirmarCadastro(ctx: AuditContext, userId: number, codigo: string) {
  const [u] = await db.select({ segredo: users.twoFactorSecret })
    .from(users).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  if (!u?.segredo) throw new Error("Comece o cadastro pelo QR Code antes de confirmar.");
  if (!conferirTotp(u.segredo, codigo)) {
    throw new Error("Código incorreto. Confira a hora do celular e tente o código atual.");
  }

  const codigos = gerarCodigosDeRecuperacao();
  const hashes = await Promise.all(codigos.map((c) => hash(normalizarCodigoDeRecuperacao(c))));

  await withAudit(ctx, async (tx) => {
    await tx.update(users).set({
      twoFactorEnabled: true,
      twoFactorConfirmedAt: new Date(),
      twoFactorBackupCodes: hashes,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  });

  return codigos;
}

/** Desliga a verificação. Exige a senha — senão, quem pegasse a sessão aberta desligaria. */
export async function desativar(ctx: AuditContext, userId: number, senha: string) {
  const [u] = await db.select({ passwordHash: users.passwordHash })
    .from(users).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  if (!u) throw new Error("Usuário não encontrado.");
  const ok = await verify(u.passwordHash, senha).catch(() => false);
  if (!ok) throw new Error("Senha incorreta.");

  await withAudit(ctx, async (tx) => {
    await tx.update(users).set({
      twoFactorEnabled: false, twoFactorSecret: null,
      twoFactorConfirmedAt: null, twoFactorBackupCodes: null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
    // sem autenticador, o app SIGPAT Rede não entra — e o que já estava dentro sai (FR-07)
    await revogarInstalacoesDaPessoa(tx, userId, ctx.userId ?? null);
  });
}

/** Gera um lote novo de códigos de recuperação, invalidando os anteriores. */
export async function renovarCodigos(ctx: AuditContext, userId: number) {
  const codigos = gerarCodigosDeRecuperacao();
  const hashes = await Promise.all(codigos.map((c) => hash(normalizarCodigoDeRecuperacao(c))));
  await withAudit(ctx, async (tx) => {
    await tx.update(users)
      .set({ twoFactorBackupCodes: hashes, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  });
  return codigos;
}

/**
 * Confere o que foi digitado na entrada: primeiro como código do aplicativo,
 * depois como código de recuperação. O de recuperação é **consumido** — usar
 * duas vezes o mesmo papel seria o mesmo que não ter segunda etapa.
 */
export async function conferirNaEntrada(userId: number, digitado: string): Promise<boolean> {
  const [u] = await db.select({
    segredo: users.twoFactorSecret,
    ativo: users.twoFactorEnabled,
    codigos: users.twoFactorBackupCodes,
    orgId: users.organizationId,
  }).from(users).where(eq(users.id, userId));
  if (!u?.ativo || !u.segredo) return false;

  if (conferirTotp(u.segredo, digitado)) return true;

  const tentativa = normalizarCodigoDeRecuperacao(digitado);
  if (tentativa.length < 8 || !u.codigos?.length) return false;

  for (const guardado of u.codigos) {
    const bate = await verify(guardado, tentativa).catch(() => false);
    if (!bate) continue;
    const restantes = u.codigos.filter((c) => c !== guardado);
    await withAudit({ userId, orgId: u.orgId, requestId: "2fa:recuperacao" }, async (tx) => {
      await tx.update(users)
        .set({ twoFactorBackupCodes: restantes, updatedAt: new Date(), updatedBy: userId })
        .where(eq(users.id, userId));
    });
    return true;
  }
  return false;
}
