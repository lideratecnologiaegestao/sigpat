/**
 * Cópia da trilha antiga para o banco de auditoria (`docs/20`, seção 4.6; AUD-05).
 *
 *   npm run db:auditoria:copiar-antiga
 *
 * A `audit_log` do banco principal não recebe nada desde a AUD-04 (o gatilho
 * `trg_audit_desviar` manda qualquer INSERT para a fila). Este comando:
 *   1. trava a tabela antiga contra escrita, numa transação do banco principal;
 *   2. copia as linhas para o banco de auditoria **com os mesmos ids**, em lotes,
 *      sem passar o conteúdo pelo JavaScript (`transporte.ts`);
 *   3. confere linha a linha: a impressão digital (`md5`) de cada id tem de ser
 *      igual nos dois bancos, e a quantidade também;
 *   4. só então renomeia a tabela para `audit_log_ate_AAAAMMDD`. Ela **não é
 *      apagada**: fica só para leitura, com os gatilhos que recusam UPDATE,
 *      DELETE e TRUNCATE.
 *
 * Se a conferência falhar, nada é renomeado e o comando sai com erro, dizendo
 * quais ids divergem. As linhas que já entraram no banco de auditoria ficam
 * (são cópias fiéis, e a trilha de lá é somente inclusão); rodar de novo
 * reaproveita o que já está lá (`ON CONFLICT (id) DO NOTHING`).
 *
 * Rodar de novo depois de pronto não faz nada: diz em que tabela a trilha
 * antiga ficou.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import type { db as Db } from "../index";
import {
  IMPRESSAO, gravarNaAuditoria, impressoesNaAuditoria, montarLote, nomeDeTabela,
} from "./transporte";

export type ResultadoDaCopia =
  | { situacao: "ja-feita"; tabela: string }
  | { situacao: "copiada"; linhas: number; novas: number; md5: string; tabela: string; sequencia: string | null };

export type OpcoesDaCopia = {
  /** Tabela de origem. Só os testes usam outra. */
  tabela?: string;
  /** Nome final. Padrão: `<tabela>_ate_AAAAMMDD`, no dia de Cuiabá. */
  novoNome?: string;
  lote?: number;
  registrar?: (m: string) => void;
};

/** AAAAMMDD no fuso de Cuiabá, onde a operação acontece. */
function hojeEmCuiaba(): string {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Cuiaba", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const v = (t: string) => p.find((x) => x.type === t)!.value;
  return `${v("year")}${v("month")}${v("day")}`;
}

export async function copiarTrilhaAntiga(banco: typeof Db, opcoes: OpcoesDaCopia = {}): Promise<ResultadoDaCopia> {
  const tabela = nomeDeTabela(opcoes.tabela ?? "audit_log");
  const novoNome = nomeDeTabela(opcoes.novoNome ?? `${tabela}_ate_${hojeEmCuiaba()}`);
  const tamanhoDoLote = opcoes.lote ?? 1000;
  const registrar = opcoes.registrar ?? (() => {});

  const [{ existe }] = await banco.execute<{ existe: string | null }>(
    sql`select to_regclass(${tabela})::text as existe`,
  );
  if (!existe) {
    const [antiga] = await banco.execute<{ nome: string }>(sql`
      select tablename as nome from pg_tables
      where schemaname = current_schema() and tablename like ${`${tabela}\\_ate\\_%`}
      order by tablename desc limit 1`);
    if (antiga) return { situacao: "ja-feita", tabela: antiga.nome };
    throw new Error(`A tabela ${tabela} não existe, e não há ${tabela}_ate_* neste banco.`);
  }

  return banco.transaction(async (tx) => {
    // EXCLUSIVE: leitura continua liberada, escrita espera até o fim. Nada deveria
    // escrever (o desvio da AUD-04 está lá), mas a conferência não pode correr
    // com a tabela mudando.
    await tx.execute(sql`lock table ${sql.identifier(tabela)} in exclusive mode`);

    const [desvio] = await tx.execute<{ ligado: boolean }>(sql`
      select tgenabled <> 'D' as ligado from pg_trigger
      where tgrelid = ${tabela}::regclass and tgname = 'trg_audit_desviar'`);
    if (!desvio?.ligado) {
      throw new Error(`A ${tabela} não tem o gatilho trg_audit_desviar ligado: rode "npm run db:triggers" antes da cópia.`);
    }

    const resumoPrincipal = createHash("md5");
    const resumoAuditoria = createHash("md5");
    let linhas = 0;
    let novas = 0;
    let depoisDe = "0";
    const divergentes: string[] = [];

    for (;;) {
      // `t.id`, e não `id`: o `order by id` pegaria o apelido em TEXTO e
      // ordenaria "1, 10, 100, …, 99" — a paginação pularia linhas.
      const pedaco = await tx.execute<{ id: string; h: string }>(sql`
        select t.id::text as id, ${sql.raw(IMPRESSAO)} as h from ${sql.identifier(tabela)} t
        where t.id > ${depoisDe}::bigint
        order by t.id limit ${tamanhoDoLote}`);
      if (!pedaco.length) break;
      const ids = pedaco.map((l) => l.id);

      novas += await gravarNaAuditoria(await montarLote(tx, tabela, ids));
      const naAuditoria = await impressoesNaAuditoria(ids);

      for (const { id, h } of pedaco) {
        const la = naAuditoria.get(id);
        resumoPrincipal.update(`${id}:${h}\n`);
        resumoAuditoria.update(`${id}:${la ?? "ausente"}\n`);
        if (la !== h) divergentes.push(id);
      }
      linhas += pedaco.length;
      depoisDe = ids[ids.length - 1];
      registrar(`  ${linhas} linha(s) copiadas e conferidas`);
    }

    const md5Principal = resumoPrincipal.digest("hex");
    const md5Auditoria = resumoAuditoria.digest("hex");
    if (divergentes.length || md5Principal !== md5Auditoria) {
      throw new Error(
        `Conferência falhou: ${divergentes.length} linha(s) diferem entre os dois bancos `
        + `(ids ${divergentes.slice(0, 20).join(", ")}${divergentes.length > 20 ? ", …" : ""}). `
        + "Nada foi renomeado.",
      );
    }

    const [seq] = await tx.execute<{ nome: string | null }>(
      sql`select pg_get_serial_sequence(${tabela}, 'id') as nome`,
    );

    await tx.execute(sql`alter table ${sql.identifier(tabela)} rename to ${sql.identifier(novoNome)}`);
    // A sequência numera a fila (o `id` da audit_outbox): ela não pode morrer
    // junto com a tabela antiga se um dia alguém a apagar por engano.
    if (seq?.nome) await tx.execute(sql.raw(`alter sequence ${seq.nome} owned by none`));
    // Só leitura, garantido aqui e não suposto: UPDATE e DELETE pelo gatilho de
    // linha (o db:triggers já o põe na audit_log, mas não custa refazer), e o
    // TRUNCATE, que não dispara gatilho de linha, pelo de comando.
    await tx.execute(sql`drop trigger if exists trg_audit_immutable on ${sql.identifier(novoNome)}`);
    await tx.execute(sql`
      create trigger trg_audit_immutable before update or delete on ${sql.identifier(novoNome)}
      for each row execute function fn_audit_immutable()`);
    await tx.execute(sql`
      create trigger trg_audit_sem_truncate before truncate on ${sql.identifier(novoNome)}
      for each statement execute function fn_audit_immutable()`);
    await tx.execute(sql.raw(
      `comment on table "${novoNome}" is 'Trilha de auditoria anterior à AUD-05, copiada para o banco de auditoria (mesmos ids, md5 ${md5Principal}). Só leitura; nunca apagar.'`,
    ));

    return { situacao: "copiada", linhas, novas, md5: md5Principal, tabela: novoNome, sequencia: seq?.nome ?? null };
  });
}

async function main() {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const { db, client } = await import("../index");
  const { fecharAuditoria } = await import("./index");
  try {
    const r = await copiarTrilhaAntiga(db, { registrar: console.log });
    if (r.situacao === "ja-feita") {
      console.log(`✔ nada a fazer: a trilha antiga já foi copiada e está em ${r.tabela}.`);
    } else {
      console.log(`✔ ${r.linhas} linha(s) conferidas nos dois bancos (${r.novas} copiadas agora), md5 ${r.md5}.`);
      console.log(`  tabela antiga renomeada para ${r.tabela}; a sequência ${r.sequencia ?? "(nenhuma)"} segue numerando a fila.`);
    }
  } finally {
    await fecharAuditoria().catch(() => {});
    await client.end().catch(() => {});
  }
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("src/db/auditoria/copiar-trilha-antiga.ts")) {
  main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
}
