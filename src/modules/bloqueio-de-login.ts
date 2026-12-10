import "server-only";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginFailures } from "@/db/schema";
import { registrarEvento } from "@/db/evento";

/**
 * Bloqueio de entrada por conta: depois de `MAX_FALHAS_CONTA` senhas erradas
 * em `JANELA_CONTA_MIN` minutos, a conta fica bloqueada até a janela passar.
 *
 * A contagem vem de `login_failures`, no banco principal, e não da trilha: a
 * trilha mora no banco de auditoria e chega com segundos de atraso. Nesse
 * intervalo um ataque faria várias tentativas sem bloqueio (`docs/20`, seção 3).
 * O bloqueio também não depende do envio da fila nem do banco de auditoria
 * estar no ar.
 */
export const MAX_FALHAS_CONTA = 5;
export const JANELA_CONTA_MIN = 15;

/** Falhas da conta dentro da janela. */
export async function falhasRecentes(userId: number): Promise<number> {
  const desde = new Date(Date.now() - JANELA_CONTA_MIN * 60_000);
  const [{ falhas }] = await db
    .select({ falhas: sql<number>`count(*)::int` })
    .from(loginFailures)
    .where(and(eq(loginFailures.userId, userId), gt(loginFailures.occurredAt, desde)));
  return falhas;
}

/**
 * Registra uma senha errada: a linha que conta para o bloqueio e o evento
 * `LOGIN_FAIL` da trilha, na mesma transação — ou ficam os dois, ou nenhum.
 */
export async function registrarFalha(
  conta: { id: number; organizationId: number }, ip: string | null, agente: string | null,
) {
  await db.transaction(async (tx) => {
    await tx.insert(loginFailures).values({
      organizationId: conta.organizationId, userId: conta.id, actorIp: ip, actorUserAgent: agente,
    });
    await registrarEvento(tx, {
      organizationId: conta.organizationId, tableName: "users", recordId: conta.id, action: "LOGIN_FAIL",
      actorId: conta.id, actorIp: ip, actorUserAgent: agente,
    });
  });
}
