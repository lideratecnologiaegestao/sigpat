/**
 * V2-RBAC-02 (17/12/2026): criar e desativar organização e gravar a identidade
 * visual são operações da PLATAFORMA. A action já passa por exigirPlataforma;
 * aqui se prova que a função de domínio recusa sozinha um contexto de
 * organização — mesmo do Administrador dela.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appSettings, organizations } from "@/db/schema";
import { createOrganization, softDeleteOrganization } from "@/modules/organizations";
import { getBranding, setBranding } from "@/modules/branding";
import { criarCenario, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("operações da plataforma", () => {
  let a: Cenario;
  let b: Cenario;

  beforeAll(async () => {
    a = await criarCenario("Plataforma A");
    b = await criarCenario("Plataforma B");
  });

  it("contexto de organização não cria organização", async () => {
    const antes = (await db.select({ id: organizations.id }).from(organizations)).length;
    await expect(createOrganization({ ...a.ctx, isSuperAdmin: false }, { name: "Intrusa" }))
      .rejects.toThrow(/plataforma/);
    await expect(createOrganization(a.ctx, { name: "Intrusa" })).rejects.toThrow(/plataforma/);
    expect((await db.select({ id: organizations.id }).from(organizations)).length).toBe(antes);
  });

  it("contexto de organização não desativa outra organização", async () => {
    await expect(softDeleteOrganization(a.ctx, b.org.id)).rejects.toThrow(/plataforma/);
    const [linha] = await db.select({ ativa: organizations.isActive, apagada: organizations.deletedAt })
      .from(organizations).where(eq(organizations.id, b.org.id));
    expect(linha.ativa).toBe(true);
    expect(linha.apagada).toBeNull();
  });

  it("contexto de organização não altera a identidade visual global", async () => {
    const antes = await getBranding();
    await expect(setBranding(a.ctx, { entidade: "Sequestro da tela de entrada" })).rejects.toThrow(/plataforma/);
    expect(await getBranding()).toEqual(antes);
  });

  it("a plataforma continua operando: identidade visual e desativação", async () => {
    const plataforma = { ...a.ctx, isSuperAdmin: true };
    const antes = await getBranding();
    await setBranding(plataforma, { chamada: "Teste da plataforma" });
    expect((await getBranding()).chamada).toBe("Teste da plataforma");
    await setBranding(plataforma, { chamada: antes.chamada });

    const c = await criarCenario("Plataforma C");
    await softDeleteOrganization(plataforma, c.org.id);
    const [linha] = await db.select({ ativa: organizations.isActive }).from(organizations)
      .where(eq(organizations.id, c.org.id));
    expect(linha.ativa).toBe(false);
    expect(await db.select().from(appSettings).where(eq(appSettings.key, "branding"))).toHaveLength(1);
  });
});
