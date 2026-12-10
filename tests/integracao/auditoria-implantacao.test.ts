import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { and, eq, sql } from "drizzle-orm";
import { db, client } from "@/db";
import { notifications } from "@/db/schema";
import { clienteAuditoria, fecharAuditoria } from "@/db/auditoria";
import { esvaziarFila } from "@/db/auditoria/envio";
import { IMPRESSAO, impressoesNaAuditoria } from "@/db/auditoria/transporte";
import { copiarTrilhaAntiga } from "@/db/auditoria/copiar-trilha-antiga";
import { verificarFilaDaAuditoria, TIPO_ALARME_FILA } from "@/modules/alarme-auditoria";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * AUD-05 (`docs/20`, seções 4.4 e 4.6): o transporte sem perda, a cópia da
 * trilha antiga com conferência e o alarme da fila.
 *
 * A cópia roda em tabelas de teste com a mesma estrutura da `audit_log`: a de
 * verdade é compartilhada pelos outros arquivos de teste e não pode ser
 * renomeada aqui.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO || !process.env.SIGPAT_TESTE_AUDITORIA)("implantação da auditoria", () => {
  let c: Cenario;

  /** Conteúdo que um caminho por objetos JavaScript estragaria. */
  const DADOS_DIFICEIS = `{"valor": 1500.50, "grande": 9007199254740993, "nome": "Sé de São Paulo — \\"aspas\\""}`;
  const HORA_COM_MICROSSEGUNDOS = "2026-12-10 10:00:00.123456+00";

  const proximoId = async () => {
    const [{ id }] = await db.execute<{ id: string }>(sql`select nextval('audit_log_id_seq')::text as id`);
    return id;
  };

  /** Uma tabela com a estrutura da trilha antiga, com linhas, e (se pedido) o desvio ligado. */
  async function trilhaAntigaDeTeste(nome: string, linhas: number, { comDesvio = true } = {}) {
    await db.execute(sql.raw(`drop table if exists "${nome}"`));
    await db.execute(sql.raw(`create table "${nome}" (like audit_log including all)`));
    const ids: string[] = [];
    for (let i = 0; i < linhas; i++) {
      const id = await proximoId();
      ids.push(id);
      await db.execute(sql`
        insert into ${sql.identifier(nome)} (id, organization_id, table_name, record_id, action,
          old_data, new_data, changed_fields, actor_id, actor_ip, actor_user_agent, request_id, occurred_at)
        values (${id}::bigint, ${c.org.id}, 'assets', ${i + 1}, 'UPDATE',
          ${i % 2 ? null : '{"antes": 1.10}'}::text::jsonb, ${DADOS_DIFICEIS}::text::jsonb,
          ${i % 2 ? null : "{nome,valor}"}::text::text[], 4242, '10.0.0.1', 'teste/1.0', ${`req-${i}`},
          ${HORA_COM_MICROSSEGUNDOS}::text::timestamptz + ${`${i} seconds`}::interval)`);
    }
    if (comDesvio) {
      await db.execute(sql.raw(`create trigger trg_audit_desviar before insert on "${nome}"
        for each row execute function fn_audit_desviar_para_fila()`));
    }
    return ids;
  }

  const existe = async (nome: string) => {
    const [{ r }] = await db.execute<{ r: string | null }>(sql`select to_regclass(${nome})::text as r`);
    return r !== null;
  };

  beforeAll(async () => {
    c = await criarCenario("Entidade da Implantação");
    await esvaziarFila();
  });

  afterAll(async () => {
    await fecharAuditoria();
  });

  it("o envio leva a linha idêntica: microssegundos e números do jsonb intactos", async () => {
    const [{ id }] = await db.execute<{ id: string }>(sql`
      insert into audit_outbox (organization_id, table_name, record_id, action, new_data, occurred_at)
      values (${c.org.id}, 'teste', 1, 'UPDATE', ${DADOS_DIFICEIS}::text::jsonb, ${HORA_COM_MICROSSEGUNDOS}::text::timestamptz)
      returning id::text as id`);
    const [{ esperado }] = await db.execute<{ esperado: string }>(
      sql`select ${DADOS_DIFICEIS}::text::jsonb::text as esperado`,
    );

    await esvaziarFila();

    const [chegou] = await clienteAuditoria().unsafe<{ dados: string; hora: string }[]>(
      `select new_data::text as dados, to_char(occurred_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS.US') as hora
       from audit_log where id = $1`, [id]);
    expect(chegou.dados).toBe(esperado);
    expect(chegou.dados).toContain("1500.50");
    expect(chegou.dados).toContain("9007199254740993");
    expect(chegou.hora).toBe("2026-12-10 10:00:00.123456");
  });

  it("a cópia leva a trilha antiga com os mesmos ids, confere e renomeia", async () => {
    const ids = await trilhaAntigaDeTeste("audit_log_teste_copia", 5);

    const r = await copiarTrilhaAntiga(db, {
      tabela: "audit_log_teste_copia", novoNome: "audit_log_teste_copia_ate_20261210", lote: 2,
    });
    expect(r).toMatchObject({ situacao: "copiada", linhas: 5, novas: 5, tabela: "audit_log_teste_copia_ate_20261210" });

    expect(await existe("audit_log_teste_copia")).toBe(false);
    expect(await existe("audit_log_teste_copia_ate_20261210")).toBe(true);

    // Cada linha igual nos dois bancos, pela mesma impressão digital.
    const noPrincipal = await db.execute<{ id: string; h: string }>(sql.raw(
      `select id::text as id, ${IMPRESSAO} as h from audit_log_teste_copia_ate_20261210 order by id`,
    ));
    const naAuditoria = await impressoesNaAuditoria(ids);
    expect(noPrincipal.map((l) => l.id)).toEqual(ids);
    for (const l of noPrincipal) expect(naAuditoria.get(l.id)).toBe(l.h);

    // Só leitura, inclusive contra TRUNCATE.
    await expect(db.execute(sql.raw(`truncate audit_log_teste_copia_ate_20261210`))).rejects.toThrow();
    await expect(db.execute(sql.raw(`delete from audit_log_teste_copia_ate_20261210`))).rejects.toThrow();
  });

  it("rodar a cópia de novo não faz nada e diz onde a trilha antiga ficou", async () => {
    const r = await copiarTrilhaAntiga(db, { tabela: "audit_log_teste_copia" });
    expect(r).toEqual({ situacao: "ja-feita", tabela: "audit_log_teste_copia_ate_20261210" });
  });

  it("linha diferente no banco de auditoria: a cópia acusa e não renomeia", async () => {
    const [id] = await trilhaAntigaDeTeste("audit_log_teste_conflito", 1, { comDesvio: false });
    await clienteAuditoria().unsafe(
      `insert into audit_log (id, organization_id, table_name, action, new_data, occurred_at)
       values ($1, $2, 'assets', 'UPDATE', '{"adulterado": true}', now())`, [id, c.org.id]);
    await db.execute(sql.raw(`create trigger trg_audit_desviar before insert on audit_log_teste_conflito
      for each row execute function fn_audit_desviar_para_fila()`));

    await expect(copiarTrilhaAntiga(db, { tabela: "audit_log_teste_conflito", novoNome: "audit_log_teste_conflito_ate_x" }))
      .rejects.toThrow(new RegExp(`Conferência falhou: 1 linha\\(s\\).*${id}`));
    expect(await existe("audit_log_teste_conflito")).toBe(true);
    expect(await existe("audit_log_teste_conflito_ate_x")).toBe(false);
  });

  it("sem o desvio ligado, a cópia se recusa (a tabela ainda poderia receber)", async () => {
    await trilhaAntigaDeTeste("audit_log_teste_sem_desvio", 1, { comDesvio: false });
    await expect(copiarTrilhaAntiga(db, { tabela: "audit_log_teste_sem_desvio" }))
      .rejects.toThrow("trg_audit_desviar");
    expect(await existe("audit_log_teste_sem_desvio")).toBe(true);
  });

  it("a paginação da cópia segue a ordem numérica dos ids, não a de texto", async () => {
    // Em texto, "1000000000000" vem antes de "999999999999". Paginando pela
    // ordem de texto, com lote 2, o 999999999999 ficaria de fora (achado no HML
    // em 10/12/2026). Ids muito acima da sequência: não colidem com os outros testes.
    const ids = ["999999999999", "1000000000000", "1000000000001", "1000000000002"];
    await db.execute(sql.raw(`drop table if exists audit_log_teste_ordem`));
    await db.execute(sql.raw(`create table audit_log_teste_ordem (like audit_log including all)`));
    for (const id of ids) {
      await db.execute(sql`insert into audit_log_teste_ordem (id, organization_id, table_name, action, occurred_at)
        values (${id}::bigint, ${c.org.id}, 'assets', 'UPDATE', now())`);
    }
    await db.execute(sql.raw(`create trigger trg_audit_desviar before insert on audit_log_teste_ordem
      for each row execute function fn_audit_desviar_para_fila()`));

    const r = await copiarTrilhaAntiga(db, { tabela: "audit_log_teste_ordem", novoNome: "audit_log_teste_ordem_ate_x", lote: 2 });
    expect(r).toMatchObject({ situacao: "copiada", linhas: 4, novas: 4 });
    expect([...(await impressoesNaAuditoria(ids)).keys()].sort()).toEqual([...ids].sort());
  });

  it("o db:triggers continua funcionando depois que a audit_log foi renomeada", async () => {
    const funcoes = readFileSync("src/db/triggers/001_functions.sql", "utf8");
    // Numa transação que volta atrás: a audit_log de verdade é dos outros testes.
    const desfazer = new Error("desfazer");
    await expect(client.begin(async (t) => {
      await t.unsafe(`alter table audit_log rename to audit_log_ate_teste`);
      await t.unsafe(funcoes);
      const [{ r }] = await t.unsafe<{ r: string | null }[]>(`select to_regclass('audit_log')::text as r`);
      expect(r).toBeNull();
      throw desfazer;
    })).rejects.toBe(desfazer);
    expect(await existe("audit_log")).toBe(true);
  });

  it("alarme: item parado há mais de 5 min avisa a organização, uma vez só", async () => {
    await esvaziarFila();
    expect((await verificarFilaDaAuditoria()).alarme).toBe(false);

    await db.execute(sql`
      insert into audit_outbox (organization_id, table_name, action, new_data, enfileirado_em)
      values (${c.org.id}, 'teste', 'UPDATE', '{"parado": true}', now() - interval '10 minutes')`);

    const primeira = await verificarFilaDaAuditoria();
    expect(primeira.alarme).toBe(true);
    expect(primeira.atrasoSegundos).toBeGreaterThanOrEqual(600);
    expect(primeira.organizacoesAvisadas).toBe(1);

    const avisos = await db.select().from(notifications)
      .where(and(eq(notifications.organizationId, c.org.id), eq(notifications.type, TIPO_ALARME_FILA)));
    expect(avisos).toHaveLength(1);
    expect(avisos[0].title).toBe("Trilha de auditoria atrasada");

    // A próxima rodada (5 min depois) não repete o aviso.
    expect((await verificarFilaDaAuditoria()).organizacoesAvisadas).toBe(0);

    // O envio volta: a fila esvazia e o alarme apaga.
    await esvaziarFila();
    expect((await verificarFilaDaAuditoria()).alarme).toBe(false);
  });
});
