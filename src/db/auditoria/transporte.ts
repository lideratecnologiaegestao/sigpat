import { sql } from "drizzle-orm";
import type { db } from "../index";
import { clienteAuditoria } from "./index";

/**
 * Transporte **sem perda** de linhas da trilha, do banco principal para o banco
 * de auditoria (`docs/20`). Usado pelo envio da fila e pela cópia da trilha
 * antiga (AUD-05).
 *
 * O lote atravessa como TEXTO: o banco principal monta o JSON, e o banco de
 * auditoria o desmonta com `jsonb_to_recordset`. O JavaScript nunca interpreta
 * as linhas. Até a AUD-05 o envio passava por objetos JS, e isso alterava a
 * trilha:
 *   - `occurred_at` virava `Date` e perdia os microssegundos;
 *   - o `jsonb` era lido e regravado: `1500.50` chegava como `1500.5`, e um
 *     inteiro acima de 2^53 chegaria arredondado.
 * A auditoria é cópia fiel, e a conferência da cópia (`IMPRESSAO`) prova isso.
 */

/** Tabelas de origem possíveis: a fila e a trilha antiga (ou a de teste da cópia). */
const NOME_VALIDO = /^[a-z_][a-z0-9_]{0,62}$/;

export type Executor = Pick<typeof db, "execute">;

/** Literal de array do Postgres a partir de ids (só dígitos: vai como um parâmetro). */
export function literalDeIds(ids: readonly (string | number)[]): string {
  const limpos = ids.map(String);
  if (limpos.some((id) => !/^\d+$/.test(id))) throw new Error("id inválido no lote da auditoria");
  return `{${limpos.join(",")}}`;
}

export function nomeDeTabela(nome: string): string {
  if (!NOME_VALIDO.test(nome)) throw new Error(`Nome de tabela inválido: ${nome}`);
  return nome;
}

/**
 * Impressão digital de uma linha da trilha, igual nos dois bancos quando o
 * conteúdo é igual. `action` é enum no principal e texto na auditoria; a hora
 * vai fixa em UTC com microssegundos, para não depender do fuso da sessão.
 */
export const IMPRESSAO = `md5(row(id, organization_id, table_name, record_id, action::text,
  old_data, new_data, changed_fields, actor_id, actor_ip, actor_user_agent, request_id,
  to_char(occurred_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS.US'))::text)`;

/** Monta, no banco principal, o lote em JSON (texto) com as linhas dos ids pedidos. */
export async function montarLote(executor: Executor, tabela: string, ids: readonly (string | number)[]): Promise<string> {
  const [r] = await executor.execute<{ lote: string }>(sql`
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'organization_id', organization_id, 'table_name', table_name,
      'record_id', record_id, 'action', action::text, 'old_data', old_data,
      'new_data', new_data, 'changed_fields', changed_fields, 'actor_id', actor_id,
      'actor_ip', actor_ip, 'actor_user_agent', actor_user_agent,
      'request_id', request_id, 'occurred_at', occurred_at
    ) order by id), '[]'::jsonb)::text as lote
    from ${sql.identifier(nomeDeTabela(tabela))}
    where id = any(${literalDeIds(ids)}::text::bigint[])`);
  return r.lote;
}

/**
 * Grava o lote no banco de auditoria. O que já estiver lá (mesmo id) é
 * ignorado: o reenvio depois de uma queda não duplica. Devolve quantas linhas
 * entraram agora.
 */
export async function gravarNaAuditoria(lote: string): Promise<number> {
  const r = await clienteAuditoria().unsafe(`
    insert into audit_log (id, organization_id, table_name, record_id, action, old_data,
      new_data, changed_fields, actor_id, actor_ip, actor_user_agent, request_id, occurred_at)
    select id, organization_id, table_name, record_id, action, old_data,
      new_data, changed_fields, actor_id, actor_ip, actor_user_agent, request_id, occurred_at
    from jsonb_to_recordset($1::text::jsonb) as r(
      id bigint, organization_id bigint, table_name varchar(120), record_id bigint,
      action varchar(32), old_data jsonb, new_data jsonb, changed_fields text[],
      actor_id bigint, actor_ip varchar(64), actor_user_agent text, request_id varchar(64),
      occurred_at timestamptz)
    order by id
    on conflict (id) do nothing`, [lote]);
  return r.count;
}

/** Impressões das linhas dos ids pedidos, no banco de auditoria. */
export async function impressoesNaAuditoria(ids: readonly (string | number)[]): Promise<Map<string, string>> {
  const linhas = await clienteAuditoria().unsafe<{ id: string; h: string }[]>(
    `select id::text as id, ${IMPRESSAO} as h from audit_log where id = any($1::text::bigint[])`,
    [literalDeIds(ids)],
  );
  return new Map(linhas.map((l) => [l.id, l.h]));
}
