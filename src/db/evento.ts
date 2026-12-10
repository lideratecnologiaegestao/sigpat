import { db } from "./index";
import { auditOutbox } from "./schema";

/**
 * Registra na trilha um evento que **não vem de gatilho**: entrada, entrada
 * recusada, troca de senha, mudança do conjunto de permissões, backup e a
 * consulta à própria trilha.
 *
 * Grava na fila (`audit_outbox`) do banco principal, como o gatilho
 * `fn_audit_log_change()`. Passe a transação (`tx`) quando houver uma: o evento
 * fica na mesma transação da alteração e some junto se ela voltar atrás. O
 * envio leva a fila ao banco de auditoria separado (`docs/20`).
 *
 * É o único caminho da aplicação para a trilha. Ninguém grava na `audit_log`
 * do banco principal, que deixou de receber na AUD-04.
 */
export type Evento = Omit<typeof auditOutbox.$inferInsert, "id" | "occurredAt" | "enfileiradoEm">;

type Executor = Pick<typeof db, "insert">;

export async function registrarEvento(executor: Executor, evento: Evento): Promise<number> {
  const [linha] = await executor.insert(auditOutbox).values(evento).returning({ id: auditOutbox.id });
  return linha.id;
}
