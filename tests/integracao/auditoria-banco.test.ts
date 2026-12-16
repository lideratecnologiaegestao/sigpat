import { describe, it, expect, afterAll } from "vitest";
import { eq, sql } from "drizzle-orm";
import postgres from "postgres";
import { dbAuditoria, fecharAuditoria } from "@/db/auditoria";
import { auditLog } from "@/db/auditoria/schema";
import { falhaDoBanco } from "../erro-do-banco";

/**
 * O banco de auditoria separado (AUD-02, `docs/20`): a trilha só aceita
 * inclusão. O papel da aplicação não tem privilégio para alterar, e nem o dono
 * consegue, porque os gatilhos recusam.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_AUDITORIA)("banco de auditoria", () => {
  let proximo = Date.now() * 1000;
  const novoId = () => ++proximo;

  const registro = (id: number) => ({
    id, organizationId: 1, tableName: "assets", recordId: 42, action: "INSERT",
    newData: { name: "Notebook" }, occurredAt: new Date(),
  });

  const dono = postgres(process.env.SIGPAT_TESTE_AUDITORIA_DONO_URL ?? "postgres://ausente", {
    max: 1, onnotice: () => {},
  });

  afterAll(async () => {
    await fecharAuditoria();
    await dono.end();
  });

  it("a aplicação inclui e lê; o banco marca a chegada e a ordem", async () => {
    const id = novoId();
    await dbAuditoria().insert(auditLog).values(registro(id));
    const [linha] = await dbAuditoria().select().from(auditLog).where(eq(auditLog.id, id));
    expect(linha.tableName).toBe("assets");
    expect(linha.recebidoEm).toBeInstanceOf(Date);
    expect(linha.ordemChegada).toBeGreaterThan(0);
  });

  it("o reenvio do mesmo registro não duplica", async () => {
    const id = novoId();
    for (let i = 0; i < 2; i++) {
      await dbAuditoria().insert(auditLog).values(registro(id)).onConflictDoNothing({ target: auditLog.id });
    }
    const [{ n }] = await dbAuditoria().select({ n: sql<number>`count(*)::int` }).from(auditLog)
      .where(eq(auditLog.id, id));
    expect(n).toBe(1);
  });

  describe.skipIf(!process.env.SIGPAT_TESTE_AUDITORIA_PAPEL)("papel da aplicação", () => {
    it("não altera, não apaga, não esvazia e não cria tabela", async () => {
      const id = novoId();
      await dbAuditoria().insert(auditLog).values(registro(id));
      expect(await falhaDoBanco(
        dbAuditoria().update(auditLog).set({ actorIp: "1.2.3.4" }).where(eq(auditLog.id, id)),
      )).toMatch(/permission denied/i);
      expect(await falhaDoBanco(
        dbAuditoria().delete(auditLog).where(eq(auditLog.id, id)),
      )).toMatch(/permission denied/i);
      expect(await falhaDoBanco(dbAuditoria().execute(sql`truncate audit_log`))).toMatch(/permission denied/i);
      expect(await falhaDoBanco(dbAuditoria().execute(sql`create table invasora (x int)`))).toMatch(/permission denied/i);

      const [linha] = await dbAuditoria().select().from(auditLog).where(eq(auditLog.id, id));
      expect(linha.actorIp).toBeNull();
    });
  });

  it("nem o dono do banco altera, apaga ou esvazia a trilha", async () => {
    const id = novoId();
    await dbAuditoria().insert(auditLog).values(registro(id));
    await expect(dono`update audit_log set action = 'FORJADO' where id = ${id}`)
      .rejects.toThrow(/somente inclusão/i);
    await expect(dono`delete from audit_log where id = ${id}`).rejects.toThrow(/somente inclusão/i);
    await expect(dono`truncate audit_log`).rejects.toThrow(/somente inclusão/i);

    const [linha] = await dono`select action from audit_log where id = ${id}`;
    expect(linha.action).toBe("INSERT");
  });
});
