/**
 * V2-RBAC-03 e 04 (17/12/2026), no núcleo do RBAC (`src/lib/rbac.ts`):
 *  - 03: vínculo usuário × papel de OUTRA organização não concede nada;
 *  - 04: uma recusa (`deny`) vence o `recurso:manage` concedido.
 * Medido em 17/12: zero vínculos cruzados e zero recusas em HML e produção —
 * as duas regras são defesa, não correção de dado existente.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, userRoles } from "@/db/schema";
import { aplicarRecusas, can, loadPermissions } from "@/lib/rbac";
import { podeAbrir } from "@/lib/rotas";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/** Ids das permissões; cria a que faltar no catálogo (o teste não depende da ordem dos arquivos). */
async function idsDe(chaves: string[]) {
  const ids: number[] = [];
  for (const k of chaves) {
    const [resource, action] = k.split(":");
    let [p] = await db.select({ id: permissions.id }).from(permissions)
      .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
    if (!p) [p] = await db.insert(permissions).values({ resource, action, label: k }).returning({ id: permissions.id });
    ids.push(p.id);
  }
  return ids;
}

describe("aplicarRecusas (sem banco)", () => {
  const catalogo = async (r: string) => (r === "asset" ? ["view", "create", "update", "delete", "manage"] : []);

  it("a recusa tira a ação e o manage não a devolve", async () => {
    const r = await aplicarRecusas(new Set(["asset:manage", "person:view"]), new Set(["asset:delete"]), catalogo);
    expect(r.has("asset:manage")).toBe(false);
    expect(r.has("asset:delete")).toBe(false);
    expect([...r].sort()).toEqual(["asset:create", "asset:update", "asset:view", "person:view"]);
  });

  it("recusar o manage recusa o recurso inteiro", async () => {
    const r = await aplicarRecusas(new Set(["asset:view", "asset:update", "person:view"]), new Set(["asset:manage"]), catalogo);
    expect([...r]).toEqual(["person:view"]);
  });

  it("sem manage, a recusa só tira a própria ação", async () => {
    const r = await aplicarRecusas(new Set(["asset:view", "asset:delete"]), new Set(["asset:delete"]), catalogo);
    expect([...r]).toEqual(["asset:view"]);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("RBAC: recusa e organização do papel", () => {
  let a: Cenario;
  let b: Cenario;

  beforeAll(async () => {
    a = await criarCenario("RBAC A");
    b = await criarCenario("RBAC B");
  });

  it("a recusa vence o manage no can() e na guarda das telas", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(a.org.id, "Patrimônio");
    // as ações que o manage expande precisam estar no catálogo
    await idsDe(["asset:view", "asset:update"]);
    const [manage, apagar] = await idsDe(["asset:manage", "asset:delete"]);
    await db.insert(rolePermissions).values([
      { roleId: papel.id, permissionId: manage, effect: "allow" },
      { roleId: papel.id, permissionId: apagar, effect: "deny" },
    ]);
    expect(await can(sessao, "asset:delete")).toBe(false);
    expect(await can(sessao, "asset:update")).toBe(true);
    expect(await can(sessao, "asset:view")).toBe(true);
    // a tela que pede asset:restore continua aberta; o manage não está mais no conjunto
    const conjunto = await loadPermissions(sessao.userId);
    expect(conjunto.has("asset:manage")).toBe(false);
    expect(podeAbrir("/ativos", conjunto)).toBe(true);
  });

  it("papel de outra organização não concede nada, mesmo vinculado direto no banco", async () => {
    const { sessao } = await criarUsuarioComPapel(a.org.id, "Sem nada");
    const alheio = await criarUsuarioComPapel(b.org.id, "Administrador alheio");
    const ids = await idsDe(["asset:manage", "user:manage", "org:manage"]);
    await db.insert(rolePermissions).values(ids.map((permissionId) => ({ roleId: alheio.papel.id, permissionId, effect: "allow" as const })));
    expect(await can(alheio.sessao, "org:manage")).toBe(true); // na própria organização vale

    await db.insert(userRoles).values({ userId: sessao.userId, roleId: alheio.papel.id });
    const vinculo = await db.select({ id: userRoles.id }).from(userRoles)
      .where(and(eq(userRoles.userId, sessao.userId), inArray(userRoles.roleId, [alheio.papel.id])));
    expect(vinculo).toHaveLength(1);

    expect(await can(sessao, "org:manage")).toBe(false);
    expect(await can(sessao, "asset:view")).toBe(false);
    expect((await loadPermissions(sessao.userId)).size).toBe(0);
  });
});
