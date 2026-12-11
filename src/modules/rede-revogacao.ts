import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { netInstallations } from "@/db/schema";
import type { Tx } from "@/db/context";

/**
 * Derruba todos os computadores de uma pessoa no app SIGPAT Rede (FR-07).
 *
 * O token do app nasceu da senha e do autenticador daquele momento. Quando um
 * dos dois muda — senha redefinida, autenticador recadastrado ou desligado —, o
 * token antigo não pode seguir valendo: quem trocou a senha porque desconfiou
 * de alguém espera que o acesso desse alguém caia junto. O app entra de novo.
 *
 * Roda dentro da transação de quem troca a credencial, para a troca e a
 * revogação irem juntas para a trilha. Módulo à parte para o 2º fator não
 * depender da API do app (e vice-versa).
 */
export async function revogarInstalacoesDaPessoa(tx: Tx, userId: number, porQuem: number | null): Promise<number> {
  const r = await tx.update(netInstallations)
    .set({ revokedAt: new Date(), revokedBy: porQuem, updatedAt: new Date(), updatedBy: porQuem })
    .where(and(
      eq(netInstallations.userId, userId), isNull(netInstallations.revokedAt), isNull(netInstallations.deletedAt),
    ))
    .returning({ id: netInstallations.id });
  return r.length;
}
