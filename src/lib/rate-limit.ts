import "server-only";
import crypto from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/**
 * Limitador de tentativas e marcas de uso único, gravados no banco
 * (`auth_limites`).
 *
 * Até 16/12/2026 o limitador vivia na memória do processo: zerava a cada
 * publicação e, com mais de uma instância, cada uma contava só a sua parte.
 * No banco, a conta vale para todas e a operação é atômica (um único
 * `INSERT … ON CONFLICT … RETURNING`), então duas tentativas simultâneas não
 * leem o mesmo valor.
 *
 * Complementa o bloqueio por conta (`login_failures`, ver
 * `modules/bloqueio-de-login.ts`): este conta por endereço, por usuário na
 * 2ª etapa, por token do app — inclusive contra e-mails que nem existem.
 */

/** A chave vira um resumo quando é longa: IP v6 + prefixo cabem, mas não confiamos no tamanho. */
function normalizar(chave: string): string {
  return chave.length <= 120 ? chave : `${chave.slice(0, 40)}#${crypto.createHash("sha256").update(chave).digest("hex")}`;
}

type Linha = { contagem: number; espera: number };

/**
 * Soma uma tentativa e diz se o limite foi estourado.
 * @param chave identificador do balde (ex.: `login:<ip>`)
 * @param limite tentativas permitidas dentro da janela
 * @param janelaMs duração da janela, contada da primeira tentativa
 */
export async function consumir(chave: string, limite: number, janelaMs: number): Promise<{ bloqueado: boolean; esperaSeg: number }> {
  const k = normalizar(chave);
  const janela = `${Math.max(1, Math.round(janelaMs))} milliseconds`;
  const r = await db.execute<Linha>(sql`
    insert into auth_limites (chave, contagem, expira_em)
    values (${k}, 1, now() + ${janela}::interval)
    on conflict (chave) do update set
      contagem  = case when auth_limites.expira_em <= now() then 1 else auth_limites.contagem + 1 end,
      expira_em = case when auth_limites.expira_em <= now() then now() + ${janela}::interval else auth_limites.expira_em end
    returning contagem, greatest(1, ceil(extract(epoch from (expira_em - now()))))::int as espera
  `);
  const linha = (r as unknown as Linha[])[0];
  const bloqueado = Number(linha?.contagem ?? 0) > limite;
  return { bloqueado, esperaSeg: bloqueado ? Number(linha?.espera ?? 1) : 0 };
}

/** Quantas tentativas o balde já tem dentro da janela, sem somar nenhuma. */
export async function contagem(chave: string): Promise<{ total: number; esperaSeg: number }> {
  const r = await db.execute<Linha>(sql`
    select contagem, greatest(1, ceil(extract(epoch from (expira_em - now()))))::int as espera
    from auth_limites where chave = ${normalizar(chave)} and expira_em > now()
  `);
  const linha = (r as unknown as Linha[])[0];
  return { total: Number(linha?.contagem ?? 0), esperaSeg: Number(linha?.espera ?? 0) };
}

/**
 * Zera o balde. Não apaga a linha: só a dá por vencida, e a próxima
 * tentativa recomeça do 1.
 */
export async function liberar(chave: string): Promise<void> {
  await db.execute(sql`update auth_limites set expira_em = now(), contagem = 0 where chave = ${normalizar(chave)}`);
}

/**
 * Marca de uso único: devolve `true` na PRIMEIRA vez que a chave é usada
 * dentro da validade e `false` em qualquer repetição — inclusive em duas
 * chamadas simultâneas, que o banco serializa pela chave primária.
 *
 * Serve ao desafio da 2ª etapa (um cookie copiado não abre duas sessões) e
 * ao código do autenticador (o mesmo código não entra duas vezes).
 */
export async function usarUmaVez(chave: string, validadeMs: number): Promise<boolean> {
  const k = normalizar(chave);
  const validade = `${Math.max(1, Math.round(validadeMs))} milliseconds`;
  const r = await db.execute<{ chave: string }>(sql`
    insert into auth_limites (chave, contagem, expira_em)
    values (${k}, 1, now() + ${validade}::interval)
    on conflict (chave) do update set contagem = 1, expira_em = now() + ${validade}::interval
      where auth_limites.expira_em <= now()
    returning chave
  `);
  return (r as unknown as unknown[]).length === 1;
}
