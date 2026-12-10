import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLog as trilhaLocal, auditOutbox, tagScans } from "@/db/schema";
import { dbAuditoria, fecharAuditoria } from "@/db/auditoria";
import { auditLog as trilhaSeparada } from "@/db/auditoria/schema";
import { enviarLote, esvaziarFila, estadoDaFila } from "@/db/auditoria/envio";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * A fila para o banco de auditoria separado (AUD-03, `docs/20`): o que entra na
 * trilha entra na fila na mesma transação, e o envio leva a fila ao banco de
 * auditoria sem perder nem duplicar registro, mesmo caindo no meio.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO || !process.env.SIGPAT_TESTE_AUDITORIA)("fila da auditoria", () => {
  let c: Cenario;
  let seq = 0;

  /** Uma leitura de etiqueta: tabela somente inclusão, agora auditada no INSERT. */
  const lerEtiqueta = (executor: Pick<typeof db, "insert"> = db) =>
    executor.insert(tagScans)
      .values({ organizationId: c.org.id, code: `FILA-${Date.now()}-${++seq}` })
      .returning({ id: tagScans.id, code: tagScans.code });

  const trilhaDaLeitura = (id: number) => db.select().from(trilhaLocal)
    .where(and(eq(trilhaLocal.tableName, "tag_scans"), eq(trilhaLocal.recordId, id)));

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

  it("tabela somente inclusão é auditada no INSERT, e a linha entra na fila com o mesmo id", async () => {
    const [leitura] = await lerEtiqueta();
    const [registro] = await trilhaDaLeitura(leitura.id);
    expect(registro.action).toBe("INSERT");
    expect((registro.newData as { code: string }).code).toBe(leitura.code);

    const [naFila] = await db.select().from(auditOutbox).where(eq(auditOutbox.id, registro.id));
    expect(naFila).toBeTruthy();
    expect(naFila.tableName).toBe("tag_scans");
    expect(naFila.recordId).toBe(leitura.id);
    expect(naFila.newData).toEqual(registro.newData);
  });

  it("transação desfeita não deixa nada na trilha nem na fila", async () => {
    const naFila = await contar(auditOutbox);
    const naTrilha = await contar(trilhaLocal);
    await expect(db.transaction(async (tx) => {
      await lerEtiqueta(tx);
      throw new Error("desfaz");
    })).rejects.toThrow("desfaz");
    expect(await contar(auditOutbox)).toBe(naFila);
    expect(await contar(trilhaLocal)).toBe(naTrilha);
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
