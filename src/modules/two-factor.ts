import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { hash, verify } from "@node-rs/argon2";
import QRCode from "qrcode";
import { db } from "@/db";
import { users } from "@/db/schema";
import { revogarInstalacoesDaPessoa } from "@/modules/rede-revogacao";
import { revogarAcessosDaPessoa } from "@/modules/sessoes";
import { withAudit, type AuditContext } from "@/db/context";
import { consumir, usarUmaVez } from "@/lib/rate-limit";
import {
  gerarSegredo, conferirTotp, passoDoTotp, urlOtpauth,
  gerarCodigosDeRecuperacao, normalizarCodigoDeRecuperacao,
} from "@/lib/totp";
import { cifrar, decifrar, contextoTotp } from "@/lib/cifra-segredo";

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
  // Recomeçar o cadastro com a verificação LIGADA a desligaria sem pedir a
  // senha — o caminho que `desativar` fecha. A tela só oferece o botão a quem
  // não tem, mas a ação do servidor pode ser chamada direto.
  const [atual] = await db.select({ ativo: users.twoFactorEnabled })
    .from(users).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  if (!atual) throw new Error("Usuário não encontrado.");
  if (atual.ativo) throw new Error("A verificação já está ativa. Para trocar de aplicativo, desative-a com a senha e cadastre de novo.");

  const segredo = gerarSegredo();
  await withAudit(ctx, async (tx) => {
    await tx.update(users)
      .set({ twoFactorSecret: cifrar(segredo, contextoTotp(userId)), twoFactorEnabled: false, twoFactorConfirmedAt: null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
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
export async function confirmarCadastro(ctx: AuditContext, userId: number, codigo: string, sessaoAtual: string | null = null) {
  const [u] = await db.select({ segredo: users.twoFactorSecret })
    .from(users).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  if (!u?.segredo) throw new Error("Comece o cadastro pelo QR Code antes de confirmar.");
  if (!conferirTotp(decifrar(u.segredo, contextoTotp(userId)), codigo)) {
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
    // as sessões abertas SEM o autenticador saem; quem ligou continua dentro
    await revogarAcessosDaPessoa(tx, userId, ctx.userId ?? null, { manterSessao: sessaoAtual });
  });

  return codigos;
}

/** Desliga a verificação. Exige a senha — senão, quem pegasse a sessão aberta desligaria. */
export async function desativar(ctx: AuditContext, userId: number, senha: string, sessaoAtual: string | null = null) {
  await conferirSenhaAtual(ctx, userId, senha);

  await withAudit(ctx, async (tx) => {
    await tx.update(users).set({
      twoFactorEnabled: false, twoFactorSecret: null,
      twoFactorConfirmedAt: null, twoFactorBackupCodes: null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
    // sem autenticador, o app SIGPAT Rede não entra — e o que já estava dentro sai
    // (FR-07); os outros navegadores também saem, só fica quem desligou
    await revogarAcessosDaPessoa(tx, userId, ctx.userId ?? null, { manterSessao: sessaoAtual });
  });
}

/**
 * Confere a senha atual antes de uma mudança na própria segurança.
 * Limitada a 5 tentativas em 15 minutos: sem o teto, quem estivesse com a
 * sessão aberta de outra pessoa adivinharia a senha por aqui, sem o bloqueio
 * da tela de acesso.
 */
async function conferirSenhaAtual(ctx: AuditContext, userId: number, senha: string) {
  const lim = await consumir(`senha-atual:${userId}`, 5, 15 * 60_000);
  if (lim.bloqueado) throw new Error(`Muitas tentativas. Aguarde ${Math.ceil(lim.esperaSeg / 60)} minuto(s).`);
  const [u] = await db.select({ passwordHash: users.passwordHash })
    .from(users).where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  if (!u) throw new Error("Usuário não encontrado.");
  const ok = await verify(u.passwordHash, senha).catch(() => false);
  if (!ok) throw new Error("Senha incorreta.");
}

/**
 * Gera um lote novo de códigos de recuperação, invalidando os anteriores.
 * Pede a senha: um lote novo é uma porta de entrada nova.
 */
export async function renovarCodigos(ctx: AuditContext, userId: number, senha: string) {
  await conferirSenhaAtual(ctx, userId, senha);
  const codigos = gerarCodigosDeRecuperacao();
  const hashes = await Promise.all(codigos.map((c) => hash(normalizarCodigoDeRecuperacao(c))));
  await withAudit(ctx, async (tx) => {
    await tx.update(users)
      .set({ twoFactorBackupCodes: hashes, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  });
  return codigos;
}

/** Um código do autenticador vale uma vez: a marca dura a janela aceita (±1 passo) com folga. */
const VALIDADE_MARCA_TOTP_MS = 3 * 60_000;

/**
 * Confere o que foi digitado na entrada: primeiro como código do aplicativo,
 * depois como código de recuperação.
 *
 * - O código do aplicativo é de USO ÚNICO por pessoa e passo de 30 s: o mesmo
 *   código, visto ou interceptado, não abre uma segunda sessão.
 * - O de recuperação é **consumido** — e a retirada é condicional no banco
 *   (`… where codes @> [código]`), para duas entradas simultâneas com o mesmo
 *   papel não passarem as duas.
 */
export async function conferirNaEntrada(userId: number, digitado: string): Promise<boolean> {
  const [u] = await db.select({
    segredo: users.twoFactorSecret,
    ativo: users.twoFactorEnabled,
    codigos: users.twoFactorBackupCodes,
    orgId: users.organizationId,
  }).from(users).where(eq(users.id, userId));
  if (!u?.ativo || !u.segredo) return false;

  // Semente que não abre (chave trocada, dado adulterado) recusa o código —
  // nunca o aceita: falhar fechado.
  let semente: string;
  try { semente = decifrar(u.segredo, contextoTotp(userId)); }
  catch { return false; }
  const passo = passoDoTotp(semente, digitado);
  if (passo !== null) return usarUmaVez(`totp:${userId}:${passo}`, VALIDADE_MARCA_TOTP_MS);

  const tentativa = normalizarCodigoDeRecuperacao(digitado);
  if (tentativa.length < 8 || !u.codigos?.length) return false;

  for (const guardado of u.codigos) {
    const bate = await verify(guardado, tentativa).catch(() => false);
    if (!bate) continue;
    const retirado = await withAudit({ userId, orgId: u.orgId, requestId: "2fa:recuperacao" }, async (tx) => {
      const r = await tx.update(users)
        .set({
          twoFactorBackupCodes: sql`coalesce(${users.twoFactorBackupCodes}, '[]'::jsonb) - ${guardado}::text`,
          updatedAt: new Date(), updatedBy: userId,
        })
        .where(and(eq(users.id, userId), sql`${users.twoFactorBackupCodes} @> ${JSON.stringify([guardado])}::jsonb`))
        .returning({ id: users.id });
      return r.length === 1;
    });
    return retirado;
  }
  return false;
}
