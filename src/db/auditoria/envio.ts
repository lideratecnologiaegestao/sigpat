import { min, sql } from "drizzle-orm";
import { db } from "../index";
import { auditOutbox } from "../schema";
import { gravarNaAuditoria, literalDeIds, montarLote } from "./transporte";

/**
 * Envio da fila (`audit_outbox`, banco principal) para o banco de auditoria
 * (`docs/20`, seção 4.3).
 *
 * Um lote por transação no banco principal:
 *   1. trava as linhas mais antigas da fila (`FOR UPDATE SKIP LOCKED`, para dois
 *      processos de envio não pegarem o mesmo lote);
 *   2. grava no banco de auditoria (`ON CONFLICT (id) DO NOTHING`), que confirma
 *      na hora;
 *   3. só então tira as linhas da fila e confirma.
 *
 * Se o processo cair entre 2 e 3, a transação do banco principal volta atrás,
 * as linhas continuam na fila e são reenviadas; o `ON CONFLICT` ignora o que já
 * tinha chegado. Nenhum registro se perde ou duplica.
 *
 * As linhas viajam como texto (`transporte.ts`): o JavaScript não toca no
 * conteúdo, e a trilha chega idêntica ao que foi gravado na fila.
 */

export const LOTE_PADRAO = 500;

export type OpcoesDoLote = {
  limite?: number;
  /** Só para teste: roda entre gravar na auditoria e tirar da fila (simula queda). */
  depoisDeGravarNaAuditoria?: () => void | Promise<void>;
};

/** Envia um lote. Devolve quantas linhas saíram da fila. */
export async function enviarLote({ limite = LOTE_PADRAO, depoisDeGravarNaAuditoria }: OpcoesDoLote = {}) {
  return db.transaction(async (tx) => {
    const travadas = await tx.execute<{ id: string }>(sql`
      select f.id::text as id from audit_outbox f
      order by f.id limit ${limite}
      for update skip locked`);
    if (!travadas.length) return 0;
    const ids = travadas.map((l) => l.id);

    await gravarNaAuditoria(await montarLote(tx, "audit_outbox", ids));

    await depoisDeGravarNaAuditoria?.();

    await tx.execute(sql`delete from audit_outbox where id = any(${literalDeIds(ids)}::text::bigint[])`);
    return ids.length;
  });
}

/** Envia lotes até a fila ficar vazia (ou só com linhas travadas por outro envio). */
export async function esvaziarFila(opcoes: Omit<OpcoesDoLote, "depoisDeGravarNaAuditoria"> = {}) {
  const limite = opcoes.limite ?? LOTE_PADRAO;
  let total = 0;
  for (;;) {
    const n = await enviarLote({ limite });
    total += n;
    if (n < limite) return total;
  }
}

/** Tamanho da fila e idade do item mais antigo, para o painel e o alarme (AUD-05). */
export async function estadoDaFila() {
  const [r] = await db.select({
    itens: sql<number>`count(*)::int`,
    maisAntigo: min(auditOutbox.enfileiradoEm),
  }).from(auditOutbox);
  return {
    itens: r.itens,
    maisAntigo: r.maisAntigo,
    atrasoSegundos: r.maisAntigo ? Math.max(0, Math.round((Date.now() - r.maisAntigo.getTime()) / 1000)) : 0,
  };
}
