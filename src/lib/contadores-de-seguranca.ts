import "server-only";
import { consumir } from "@/lib/rate-limit";

/**
 * Contadores que alimentam os alertas de segurança (V2-AUD-02,
 * `modules/alertas-de-seguranca.ts`). Usam o mesmo balde do limitador
 * (`auth_limites`), com janela fixa: não bloqueiam nada, só contam.
 *
 * Contar nunca derruba quem chamou: se o banco falhar aqui, a recusa ou o erro
 * seguem o caminho de sempre e o alerta perde uma unidade.
 */

export const JANELA_DOS_CONTADORES_MS = 15 * 60_000;
const SEM_TETO = Number.MAX_SAFE_INTEGER;

/** Uma recusa de autorização (tela ou ação) para a pessoa. */
export async function contarRecusa(orgId: number, userId: number): Promise<void> {
  try {
    await consumir(`recusa:${orgId}:${userId}`, SEM_TETO, JANELA_DOS_CONTADORES_MS);
  } catch { /* contar não pode virar outro erro */ }
}

/** Um erro interno (banco, disco, rede, exceção não tratada). */
export async function contarErro(): Promise<void> {
  try {
    await consumir("erro-app", SEM_TETO, JANELA_DOS_CONTADORES_MS);
  } catch { /* idem */ }
}
