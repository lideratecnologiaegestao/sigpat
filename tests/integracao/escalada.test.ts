import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, roleScopes, users, locations } from "@/db/schema";
import { loadPermissions, recusaDeAlvoMaisForte, recusaDePapelMaisForte } from "@/lib/rbac";
import { setRolePermissions } from "@/modules/roles";
import { removerRecorte } from "@/modules/escopo";
import { createRow, updateRow } from "@/config/crud";
import { getResource } from "@/config/registry";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Escalada de privilégio pela configuração (achados 7, 8 e 9 da auditoria das
 * actions; docs/security/SECURITY_AUDIT.md SEC-33 a SEC-35).
 */

async function idDa(chave: string) {
  const [resource, action] = chave.split(":");
  let [p] = await db.select({ id: permissions.id }).from(permissions)
    .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
  if (!p) [p] = await db.insert(permissions).values({ resource, action, label: chave }).returning({ id: permissions.id });
  return p.id;
}

async function conceder(roleId: number, chaves: string[], effect: "allow" | "deny" = "allow") {
  for (const chave of chaves) await db.insert(rolePermissions).values({ roleId, permissionId: await idDa(chave), effect });
}

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("escalada pela configuração", () => {
  let a: Cenario;
  let b: Cenario;
  let gestor: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let ti: Awaited<ReturnType<typeof criarUsuarioComPapel>>;

  beforeAll(async () => {
    a = await criarCenario("Escalada A");
    b = await criarCenario("Escalada B");
    gestor = await criarUsuarioComPapel(a.org.id, "Gestor");
    await conceder(gestor.papel.id, ["user:update", "user:delete", "role:update", "asset:view"]);
    ti = await criarUsuarioComPapel(a.org.id, "TI");
    await conceder(ti.papel.id, ["user:update", "user:delete", "role:update", "asset:view", "org:manage", "audit:view"]);
  });

  it("SEC-33: quem tem menos não mexe em conta mais forte nem na da plataforma", async () => {
    expect(await recusaDeAlvoMaisForte(gestor.sessao, ti.usuario.id)).toMatch(/acessos que você não tem/);
    // o contrário é permitido: o TI cobre tudo o que o gestor tem
    expect(await recusaDeAlvoMaisForte(ti.sessao, gestor.usuario.id)).toBeNull();

    const su = await criarUsuarioComPapel(a.org.id, "Plataforma");
    await db.update(users).set({ isSuperAdmin: true }).where(eq(users.id, su.usuario.id));
    expect(await recusaDeAlvoMaisForte(ti.sessao, su.usuario.id)).toMatch(/administração da plataforma/);

    const deB = await criarUsuarioComPapel(b.org.id, "Usuário de B");
    expect(await recusaDeAlvoMaisForte(ti.sessao, deB.usuario.id)).toMatch(/não encontrado/);
  });

  it("SEC-33: o papel mais forte não é editado por quem tem menos", async () => {
    expect(await recusaDePapelMaisForte(gestor.sessao, ti.papel.id)).toMatch(/acessos que você não tem/);
    expect(await recusaDePapelMaisForte(ti.sessao, gestor.papel.id)).toBeNull();
  });

  it("SEC-34: salvar as permissões não revoga uma recusa (revogar recusa é conceder)", async () => {
    const u = await criarUsuarioComPapel(a.org.id, "Com recusa");
    await conceder(u.papel.id, ["asset:manage"]);
    await conceder(u.papel.id, ["asset:delete"], "deny");
    expect((await loadPermissions(u.usuario.id)).has("asset:delete")).toBe(false);

    // o formulário manda só as caixas marcadas (a recusa não é caixa)
    await setRolePermissions({ ...a.ctx, userId: ti.usuario.id }, u.papel.id, [await idDa("asset:manage")]);
    const recusa = await db.select({ id: rolePermissions.id }).from(rolePermissions)
      .where(and(eq(rolePermissions.roleId, u.papel.id), eq(rolePermissions.effect, "deny"), isNull(rolePermissions.deletedAt)));
    expect(recusa).toHaveLength(1);
    expect((await loadPermissions(u.usuario.id)).has("asset:delete")).toBe(false);

    // nem marcar a caixa por cima da recusa a transforma em concessão
    await setRolePermissions({ ...a.ctx, userId: ti.usuario.id }, u.papel.id, [await idDa("asset:manage"), await idDa("asset:delete")]);
    expect((await loadPermissions(u.usuario.id)).has("asset:delete")).toBe(false);
  });

  it("SEC-35: o recorte só sai do grupo a que pertence", async () => {
    const outro = await criarUsuarioComPapel(a.org.id, "Outro grupo");
    const [rec] = await db.insert(roleScopes).values({
      organizationId: a.org.id, roleId: gestor.papel.id, locationId: a.locais.filialA.id,
    }).returning({ id: roleScopes.id });
    await expect(removerRecorte({ ...a.ctx, userId: ti.usuario.id }, rec.id, outro.papel.id)).rejects.toThrow(/não encontrado/);
    const [ainda] = await db.select({ del: roleScopes.deletedAt }).from(roleScopes).where(eq(roleScopes.id, rec.id));
    expect(ainda.del).toBeNull();
  });

  it("SEC-13/achado 8: local pai de outra organização ou em ciclo é recusado", async () => {
    const locais = getResource("locais")!;
    const ctx = { ...a.ctx, userId: ti.usuario.id };
    await expect(createRow(locais, ctx, { name: "Sala com pai de B", parentId: b.locais.matriz.id }))
      .rejects.toThrow(/não encontrado/);
    // Matriz › Filial A › Filial AA: pôr a Matriz debaixo da Filial AA fecha um ciclo
    await expect(updateRow(locais, ctx, a.locais.matriz.id, { name: "Matriz", parentId: a.locais.filialAA.id }))
      .rejects.toThrow(/não pode ser o próprio registro/);
    await expect(updateRow(locais, ctx, a.locais.filialB.id, { name: "Filial B", parentId: a.locais.filialB.id }))
      .rejects.toThrow(/não pode ser o próprio registro/);
    const [m] = await db.select({ pai: locations.parentId }).from(locations).where(eq(locations.id, a.locais.matriz.id));
    expect(m.pai).toBeNull();
    // mover para um pai legítimo continua funcionando
    await updateRow(locais, ctx, a.locais.filialB.id, { name: "Filial B", parentId: a.locais.filialA.id });
    const [fb] = await db.select({ pai: locations.parentId }).from(locations).where(eq(locations.id, a.locais.filialB.id));
    expect(fb.pai).toBe(a.locais.filialA.id);
  });
});
