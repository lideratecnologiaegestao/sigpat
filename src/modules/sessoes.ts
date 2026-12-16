import "server-only";
import { and, eq, isNull, ne } from "drizzle-orm";
import { sessions } from "@/db/schema";
import type { Tx } from "@/db/context";
import { revogarInstalacoesDaPessoa } from "@/modules/rede-revogacao";

/**
 * Encerra as sessões abertas de uma pessoa (a linha fica, marcada como
 * encerrada — nada é apagado).
 *
 * `exceto` preserva a sessão de quem está fazendo a mudança: ao ligar o
 * autenticador, quem ligou continua dentro; os outros navegadores saem.
 */
export async function revogarSessoesDaPessoa(
  tx: Tx, userId: number, porQuem: number | null, exceto?: string | null,
): Promise<number> {
  const r = await tx.update(sessions)
    .set({ deletedAt: new Date(), deletedBy: porQuem, updatedAt: new Date(), updatedBy: porQuem })
    .where(and(
      eq(sessions.userId, userId),
      isNull(sessions.deletedAt),
      ...(exceto ? [ne(sessions.id, exceto)] : []),
    ))
    .returning({ id: sessions.id });
  return r.length;
}

/**
 * Mudança crítica na conta (senha, autenticador, desativação): caem as
 * sessões do navegador e os tokens do app SIGPAT Rede, na mesma transação da
 * mudança — quem trocou a senha porque desconfiou de alguém espera que o
 * acesso desse alguém caia junto.
 */
export async function revogarAcessosDaPessoa(
  tx: Tx, userId: number, porQuem: number | null, opcoes: { manterSessao?: string | null } = {},
): Promise<{ sessoes: number; instalacoes: number }> {
  const sessoes = await revogarSessoesDaPessoa(tx, userId, porQuem, opcoes.manterSessao);
  const instalacoes = await revogarInstalacoesDaPessoa(tx, userId, porQuem);
  return { sessoes, instalacoes };
}
