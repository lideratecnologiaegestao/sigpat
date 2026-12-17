/** V2-AUTH-01 nas funções de domínio: criar conta e redefinir pelo link. */
import { describe, it, expect, beforeAll } from "vitest";
import { createUser } from "@/modules/users";
import { criarPedido, redefinir } from "@/modules/password-reset";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("política de senha no domínio (V2-AUTH-01)", () => {
  let c: Cenario;
  beforeAll(async () => { c = await criarCenario("Senha"); });

  it("criar conta com senha fraca é recusado, antes de gravar", async () => {
    await expect(createUser(c.ctx, { name: "Fraca", email: "fraca@teste.local", password: "123456" }))
      .rejects.toThrow(/12 caracteres/);
    await expect(createUser(c.ctx, { name: "Comum", email: "comum@teste.local", password: "administrador" }))
      .rejects.toThrow(/mais usadas/);
    await expect(createUser(c.ctx, { name: "Boa", email: "boa@teste.local", password: "frase longa de verdade" }))
      .resolves.toBeGreaterThan(0);
  });

  it("redefinir com senha fraca é recusado e o link continua valendo", async () => {
    const u = await criarUsuarioComPapel(c.org.id, "Redefine");
    const pedido = (await criarPedido(u.usuario.email, "10.9.9.9")).find((p) => p.user.id === u.usuario.id)!;
    await expect(redefinir(pedido.token, "curta", "10.9.9.9")).rejects.toThrow(/12 caracteres/);
    await expect(redefinir(pedido.token, `${u.usuario.email}-2026`, "10.9.9.9")).rejects.toThrow(/e-mail/);
    expect(await redefinir(pedido.token, "uma frase nova e longa", "10.9.9.9")).toBe(true);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("recuperação em organização desativada (V2-AUTH-02)", () => {
  it("não gera link para conta de organização desativada", async () => {
    const { db } = await import("@/db");
    const { organizations } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");
    const d = await criarCenario("Senha Desativada");
    const u = await criarUsuarioComPapel(d.org.id, "Sem link");
    expect((await criarPedido(u.usuario.email, "10.9.9.8")).some((p) => p.user.id === u.usuario.id)).toBe(true);
    await db.update(organizations).set({ deletedAt: new Date(), isActive: false }).where(eq(organizations.id, d.org.id));
    expect((await criarPedido(u.usuario.email, "10.9.9.8")).some((p) => p.user.id === u.usuario.id)).toBe(false);
  });
});
