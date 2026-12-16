import { describe, it, expect, beforeAll } from "vitest";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { auditOutbox, users } from "@/db/schema";
import { codigoAgora } from "@/lib/totp";
import { decifrar, contextoTotp } from "@/lib/cifra-segredo";
import { iniciarCadastro, confirmarCadastro, conferirNaEntrada } from "@/modules/two-factor";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * SEC-40: a semente do 2FA vai cifrada para o banco, e nenhuma credencial
 * (semente, hash de senha, códigos de recuperação) chega à trilha — lá ela
 * aparece como "[sigiloso]", com a mudança registrada em `changed_fields`.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("credenciais fora da trilha (SEC-40)", () => {
  let c: Cenario;

  const registrosDe = (userId: number) => db.select().from(auditOutbox)
    .where(and(eq(auditOutbox.tableName, "users"), eq(auditOutbox.recordId, userId)))
    .orderBy(desc(auditOutbox.id));

  beforeAll(async () => {
    c = await criarCenario("Sigilo na Trilha");
  });

  it("a semente é gravada cifrada e ligada à pessoa", async () => {
    const u = await criarUsuarioComPapel(c.org.id, "Com 2FA");
    const ctx = { ...c.ctx, userId: u.usuario.id };
    const { segredo } = await iniciarCadastro(ctx, u.usuario.id, u.usuario.email);

    const [linha] = await db.select({ s: users.twoFactorSecret }).from(users).where(eq(users.id, u.usuario.id));
    expect(linha.s).toMatch(/^v1:/);
    expect(linha.s).not.toContain(segredo);
    expect(decifrar(linha.s!, contextoTotp(u.usuario.id))).toBe(segredo);
    expect(() => decifrar(linha.s!, contextoTotp(u.usuario.id + 1))).toThrow();

    // e o código do aplicativo continua valendo
    await confirmarCadastro(ctx, u.usuario.id, codigoAgora(segredo));
    expect(await conferirNaEntrada(u.usuario.id, codigoAgora(segredo, Date.now() + 30_000))).toBe(true);
  });

  it("a trilha não recebe semente, hash de senha nem códigos de recuperação", async () => {
    const u = await criarUsuarioComPapel(c.org.id, "Trilha Limpa");
    const ctx = { ...c.ctx, userId: u.usuario.id };
    const { segredo } = await iniciarCadastro(ctx, u.usuario.id, u.usuario.email);
    await confirmarCadastro(ctx, u.usuario.id, codigoAgora(segredo));

    const [conta] = await db.select({ ph: users.passwordHash, s: users.twoFactorSecret, cod: users.twoFactorBackupCodes })
      .from(users).where(eq(users.id, u.usuario.id));
    const registros = await registrosDe(u.usuario.id);
    expect(registros.length).toBeGreaterThanOrEqual(3); // criação, cadastro, confirmação

    for (const r of registros) {
      const texto = JSON.stringify([r.oldData, r.newData]);
      expect(texto).not.toContain(segredo);
      expect(texto).not.toContain(conta.s!);
      expect(texto).not.toContain(conta.ph);
      for (const h of conta.cod ?? []) expect(texto).not.toContain(h);
    }

    // a mudança continua visível: o campo consta como alterado, o valor não
    const cadastro = registros.find((r) => r.changedFields?.includes("two_factor_secret"));
    expect(cadastro).toBeTruthy();
    expect((cadastro!.newData as Record<string, unknown>).two_factor_secret).toBe("[sigiloso]");
    expect((cadastro!.oldData as Record<string, unknown>).two_factor_secret).toBeNull();

    const confirmacao = registros.find((r) => r.changedFields?.includes("two_factor_backup_codes"));
    expect((confirmacao!.newData as Record<string, unknown>).two_factor_backup_codes).toBe("[sigiloso]");
    // e o que não é credencial segue inteiro
    expect((confirmacao!.newData as Record<string, unknown>).two_factor_enabled).toBe(true);
    expect((confirmacao!.newData as Record<string, unknown>).email).toBe(u.usuario.email);
  });

  it("a semente antiga, em texto puro, ainda entra até a migração cifrá-la", async () => {
    const u = await criarUsuarioComPapel(c.org.id, "Formato Antigo");
    const ctx = { ...c.ctx, userId: u.usuario.id };
    const { segredo } = await iniciarCadastro(ctx, u.usuario.id, u.usuario.email);
    await confirmarCadastro(ctx, u.usuario.id, codigoAgora(segredo));
    await db.update(users).set({ twoFactorSecret: segredo }).where(eq(users.id, u.usuario.id));
    expect(await conferirNaEntrada(u.usuario.id, codigoAgora(segredo, Date.now() + 30_000))).toBe(true);
  });
});
