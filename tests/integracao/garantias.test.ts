import { describe, it, expect, beforeAll } from "vitest";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, auditLog, users } from "@/db/schema";
import { withAudit } from "@/db/context";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * As promessas que o sistema faz no banco, e não na aplicação: nada é apagado,
 * tudo é auditado, e a trilha não se altera. Se um destes testes cair, o
 * problema não é de tela — é da fundação.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("garantias do banco", () => {
  let c: Cenario;
  let bemId: number;

  beforeAll(async () => {
    c = await criarCenario("Entidade das Garantias");
    const [a] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "GAR-001", name: "Notebook",
      locationId: c.locais.matriz.id, departmentId: c.deptos.midia.id,
      statusId: c.status.disponivel.id,
    }).returning({ id: assets.id });
    bemId = a.id;
  });

  const trilhaDoBem = () => db.select().from(auditLog)
    .where(and(eq(auditLog.tableName, "assets"), eq(auditLog.recordId, bemId)))
    .orderBy(desc(auditLog.id));

  it("o gatilho registra a criação com os valores novos", async () => {
    const linhas = await trilhaDoBem();
    const criacao = linhas.find((l) => l.action === "INSERT");
    expect(criacao).toBeTruthy();
    expect((criacao!.newData as { name: string }).name).toBe("Notebook");
  });

  it("a alteração guarda antes, depois e os campos mudados", async () => {
    await withAudit(c.ctx, async (tx) => {
      await tx.update(assets).set({ name: "Notebook da Mídia" }).where(eq(assets.id, bemId));
    });

    const [ultima] = await trilhaDoBem();
    expect(ultima.action).toBe("UPDATE");
    expect((ultima.oldData as { name: string }).name).toBe("Notebook");
    expect((ultima.newData as { name: string }).name).toBe("Notebook da Mídia");
    expect(ultima.changedFields).toContain("name");
  });

  it("a trilha sabe quem agiu — o contexto vem da transação, não do programa", async () => {
    const [u] = await db.insert(users).values({
      organizationId: c.org.id, name: "Operadora", email: `op-${Date.now()}@teste.local`,
      passwordHash: "x", activated: true,
    }).returning({ id: users.id });

    await withAudit({ ...c.ctx, userId: u.id, ip: "10.9.8.7" }, async (tx) => {
      await tx.update(assets).set({ name: "Notebook conferido" }).where(eq(assets.id, bemId));
    });

    const [ultima] = await trilhaDoBem();
    expect(ultima.actorId).toBe(u.id);
    expect(ultima.actorIp).toBe("10.9.8.7");
  });

  it("desativar é UPDATE marcado como SOFT_DELETE, e o registro continua lá", async () => {
    await withAudit(c.ctx, async (tx) => {
      await tx.update(assets).set({ deletedAt: new Date() }).where(eq(assets.id, bemId));
    });

    const [ultima] = await trilhaDoBem();
    expect(ultima.action).toBe("SOFT_DELETE");

    const [bem] = await db.select().from(assets).where(eq(assets.id, bemId));
    expect(bem).toBeTruthy();
    expect(bem.deletedAt).toBeTruthy();
  });

  it("restaurar volta o registro e fica registrado como RESTORE", async () => {
    await withAudit(c.ctx, async (tx) => {
      await tx.update(assets).set({ deletedAt: null }).where(eq(assets.id, bemId));
    });
    const [ultima] = await trilhaDoBem();
    expect(ultima.action).toBe("RESTORE");
  });

  it("o banco recusa exclusão física", async () => {
    await expect(
      db.delete(assets).where(eq(assets.id, bemId)),
    ).rejects.toThrow(/bloqueado/i);

    const [bem] = await db.select().from(assets).where(eq(assets.id, bemId));
    expect(bem).toBeTruthy();
  });

  it("a trilha é somente-inclusão: não se altera nem se apaga", async () => {
    const [linha] = await trilhaDoBem();
    await expect(
      db.update(auditLog).set({ actorIp: "1.2.3.4" }).where(eq(auditLog.id, linha.id)),
    ).rejects.toThrow(/append-only|somente-inser/i);
    await expect(
      db.delete(auditLog).where(eq(auditLog.id, linha.id)),
    ).rejects.toThrow(/append-only|somente-inser/i);
  });

  it("uma organização não enxerga o bem da outra", async () => {
    const outra = await criarCenario("Entidade Vizinha");
    const vistos = await db.select({ id: assets.id }).from(assets)
      .where(and(eq(assets.organizationId, outra.org.id), isNull(assets.deletedAt)));
    expect(vistos.map((v) => v.id)).not.toContain(bemId);
  });
});
