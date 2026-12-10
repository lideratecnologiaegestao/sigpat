import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLog as trilhaLocal, auditOutbox, tagScans } from "@/db/schema";
import { dbAuditoria, fecharAuditoria } from "@/db/auditoria";
import { auditLog as trilhaSeparada } from "@/db/auditoria/schema";
import { enviarLote, esvaziarFila, estadoDaFila } from "@/db/auditoria/envio";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * A fila para o banco de auditoria separado (`docs/20`): todo registro da trilha
 * nasce na fila, na mesma transação da alteração, e o envio leva a fila ao
 * banco de auditoria sem perder nem duplicar registro, mesmo caindo no meio.
 * Desde a AUD-04 a trilha antiga (`audit_log` do banco principal) não recebe.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO || !process.env.SIGPAT_TESTE_AUDITORIA)("fila da auditoria", () => {
  let c: Cenario;
  let seq = 0;

  /** Uma leitura de etiqueta: tabela somente inclusão, auditada no INSERT. */
  const lerEtiqueta = (executor: Pick<typeof db, "insert"> = db) =>
    executor.insert(tagScans)
      .values({ organizationId: c.org.id, code: `FILA-${Date.now()}-${++seq}` })
      .returning({ id: tagScans.id, code: tagScans.code });

  const filaDaLeitura = (id: number) => db.select().from(auditOutbox)
    .where(and(eq(auditOutbox.tableName, "tag_scans"), eq(auditOutbox.recordId, id)));

  const contar = async (tabela: typeof auditOutbox | typeof trilhaLocal) => {
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(tabela);
    return n;
  };

  beforeAll(async () => {
    c = await criarCenario("Entidade da Fila");
    await esvaziarFila(); // o que os outros arquivos de teste deixaram na fila
  });

  afterAll(async () => {
    await fecharAuditoria();
  });

  it("o gatilho grava direto na fila, e a trilha antiga não recebe", async () => {
    const naTrilhaAntiga = await contar(trilhaLocal);
    const [leitura] = await lerEtiqueta();

    const [registro] = await filaDaLeitura(leitura.id);
    expect(registro.action).toBe("INSERT");
    expect(registro.organizationId).toBe(c.org.id);
    expect((registro.newData as { code: string }).code).toBe(leitura.code);
    expect(registro.occurredAt).toBeInstanceOf(Date);
    expect(await contar(trilhaLocal)).toBe(naTrilhaAntiga);
  });

  it("os ids da fila saem da sequência da trilha antiga, e não colidem com os dela", async () => {
    const [{ ultimo }] = await db.execute<{ ultimo: string }>(
      sql`select last_value::text as ultimo from audit_log_id_seq`,
    );
    const [leitura] = await lerEtiqueta();
    const [registro] = await filaDaLeitura(leitura.id);
    expect(registro.id).toBeGreaterThan(Number(ultimo));
    const [{ agora }] = await db.execute<{ agora: string }>(
      sql`select last_value::text as agora from audit_log_id_seq`,
    );
    expect(Number(agora)).toBeGreaterThanOrEqual(registro.id);
  });

  it("um INSERT que ainda chegue à trilha antiga é desviado para a fila com o mesmo id", async () => {
    const naTrilhaAntiga = await contar(trilhaLocal);
    const [{ id }] = await db.execute<{ id: string }>(sql`select nextval('audit_log_id_seq')::text as id`);
    await db.insert(trilhaLocal).values({
      id: Number(id), organizationId: c.org.id, tableName: "teste", action: "UPDATE",
      newData: { origem: "código antigo" },
    });

    expect(await contar(trilhaLocal)).toBe(naTrilhaAntiga);
    const [desviado] = await db.select().from(auditOutbox).where(eq(auditOutbox.id, Number(id)));
    expect(desviado.tableName).toBe("teste");
    expect(desviado.newData).toEqual({ origem: "código antigo" });
  });

  it("transação desfeita não deixa nada na fila", async () => {
    const naFila = await contar(auditOutbox);
    await expect(db.transaction(async (tx) => {
      await lerEtiqueta(tx);
      throw new Error("desfaz");
    })).rejects.toThrow("desfaz");
    expect(await contar(auditOutbox)).toBe(naFila);
  });

  it("o envio leva a fila ao banco de auditoria e a esvazia", async () => {
    await lerEtiqueta();
    await lerEtiqueta();
    const ids = (await db.select({ id: auditOutbox.id }).from(auditOutbox)).map((l) => l.id);
    expect(ids.length).toBeGreaterThanOrEqual(2);

    expect(await esvaziarFila()).toBe(ids.length);
    expect(await contar(auditOutbox)).toBe(0);
    expect((await estadoDaFila()).itens).toBe(0);

    const chegaram = await dbAuditoria().select().from(trilhaSeparada).where(inArray(trilhaSeparada.id, ids));
    expect(chegaram.map((l) => l.id).sort((a, b) => a - b)).toEqual([...ids].sort((a, b) => a - b));
    expect(chegaram.every((l) => l.recebidoEm instanceof Date)).toBe(true);
  });

  it("uma queda entre gravar na auditoria e tirar da fila não perde nem duplica", async () => {
    await lerEtiqueta();
    const ids = (await db.select({ id: auditOutbox.id }).from(auditOutbox)).map((l) => l.id);

    await expect(enviarLote({
      depoisDeGravarNaAuditoria: () => { throw new Error("queda simulada"); },
    })).rejects.toThrow("queda simulada");

    // Já chegou ao banco de auditoria, mas continua na fila.
    const fila = await db.select({ id: auditOutbox.id }).from(auditOutbox).where(inArray(auditOutbox.id, ids));
    expect(fila.length).toBe(ids.length);

    // O reenvio esvazia a fila sem duplicar.
    await esvaziarFila();
    expect(await contar(auditOutbox)).toBe(0);
    const [{ n }] = await dbAuditoria().select({ n: sql<number>`count(*)::int` }).from(trilhaSeparada)
      .where(inArray(trilhaSeparada.id, ids));
    expect(n).toBe(ids.length);
  });

  it("dois envios ao mesmo tempo não mandam a mesma linha duas vezes", async () => {
    for (let i = 0; i < 6; i++) await lerEtiqueta();
    const antes = await contar(auditOutbox);
    const [a, b] = await Promise.all([enviarLote({ limite: 4 }), enviarLote({ limite: 4 })]);
    // SKIP LOCKED: cada envio pega linhas diferentes; juntos não passam do que havia.
    expect(a + b).toBeLessThanOrEqual(antes);
    await esvaziarFila();
    expect(await contar(auditOutbox)).toBe(0);
  });
});
