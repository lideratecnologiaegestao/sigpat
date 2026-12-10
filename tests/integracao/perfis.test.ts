import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, roles, roleScopes } from "@/db/schema";
import { withAudit } from "@/db/context";
import { PERFIS, PERFIL_POR_SLUG, aplicarPerfis, diferencaDoModelo, restaurarModelo } from "@/db/perfis";
import { permissoesQueFaltam, acrescimosQueFaltam } from "@/lib/rbac";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Perfis por setor como MODELOS (PERF-05): criam o que falta, completam só
 * papel de sistema vazio, nunca mexem no que a entidade montou.
 */

const RECURSOS = [
  "asset", "movement", "location", "department", "category", "manufacturer", "supplier", "asset_model",
  "status", "user", "role", "org", "audit", "report", "contabil", "vehicle", "real_estate", "kit",
  "person", "tag", "webhook", "license", "trip", "fine",
];
const ACOES = ["view", "create", "update", "delete", "restore", "checkout", "checkin", "export", "audit", "manage"];

/** O banco de teste nasce sem catálogo: semeia o que falta, como o db:permissoes. */
async function semearCatalogo() {
  const linhas = [
    ...RECURSOS.flatMap((r) => ACOES.map((a) => ({ resource: r, action: a, label: `${r}:${a}` }))),
    { resource: "trip", action: "own", label: "trip:own" },
  ];
  await db.insert(permissions).values(linhas).onConflictDoNothing();
}

async function permissoesDoPapel(roleId: number) {
  const r = await db.select({ resource: permissions.resource, action: permissions.action, effect: rolePermissions.effect })
    .from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(and(eq(rolePermissions.roleId, roleId), isNull(rolePermissions.deletedAt)));
  return new Set(r.filter((x) => x.effect === "allow").map((x) => `${x.resource}:${x.action}`));
}

async function papel(orgId: number, slug: string) {
  const [r] = await db.select().from(roles).where(and(eq(roles.organizationId, orgId), eq(roles.slug, slug)));
  return r;
}

async function idDaPermissao(chave: string) {
  const [resource, action] = chave.split(":");
  const [p] = await db.select({ id: permissions.id }).from(permissions)
    .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
  return p.id;
}

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("perfis por setor", () => {
  let c: Cenario;

  beforeAll(async () => {
    await semearCatalogo();
    c = await criarCenario("Entidade dos Perfis");

    // o que a entidade já tinha antes dos modelos chegarem:
    await db.insert(roles).values({
      organizationId: c.org.id, name: "Gestor (vazio)", slug: "gestor", isSystem: true,
    });
    const [operadorMontado] = await db.insert(roles).values({
      organizationId: c.org.id, name: "Operador da casa", slug: "operador", isSystem: true,
    }).returning();
    await db.insert(rolePermissions).values({ roleId: operadorMontado.id, permissionId: await idDaPermissao("asset:view") });
    await db.insert(roles).values({
      organizationId: c.org.id, name: "Condutor (apagado)", slug: "condutor", isSystem: true, deletedAt: new Date(),
    });
    await db.insert(roles).values({
      organizationId: c.org.id, name: "Contador da casa", slug: "contador", isSystem: false,
    });

    await withAudit(c.ctx, (tx) => aplicarPerfis(tx, null, c.org.id));
  });

  it("cria os perfis que faltam, com as permissões do modelo", async () => {
    const frota = await papel(c.org.id, "gestor-frota");
    expect(frota?.isSystem).toBe(true);
    const p = await permissoesDoPapel(frota.id);
    expect(p.has("trip:manage")).toBe(true);
    expect(p.has("fine:manage")).toBe(true);
    expect(p.has("asset:update")).toBe(false);

    const ti = await permissoesDoPapel((await papel(c.org.id, "ti")).id);
    expect(ti.has("org:manage")).toBe(true);      // TI administra tudo
    expect(ti.has("trip:own")).toBe(true);
  });

  it("completa o papel de sistema vazio", async () => {
    const p = await permissoesDoPapel((await papel(c.org.id, "gestor")).id);
    expect(p.has("asset:manage")).toBe(true);
    expect(p.has("contabil:view")).toBe(true);
  });

  it("não toca no papel que a entidade montou, no apagado, nem no que não é de sistema", async () => {
    expect([...await permissoesDoPapel((await papel(c.org.id, "operador")).id)]).toEqual(["asset:view"]);
    const apagado = await papel(c.org.id, "condutor");
    expect(apagado.deletedAt).not.toBeNull();
    expect((await permissoesDoPapel(apagado.id)).size).toBe(0);
    expect((await permissoesDoPapel((await papel(c.org.id, "contador")).id)).size).toBe(0);
  });

  it("o Agente setorial nasce vendo tudo e sem alterar nada — a escrita vem do setor do vínculo", async () => {
    const org2 = await criarCenario("Entidade nova");
    await withAudit(org2.ctx, (tx) => aplicarPerfis(tx, null, org2.org.id));
    const agente = await papel(org2.org.id, "operador");
    const recortes = await db.select().from(roleScopes)
      .where(and(eq(roleScopes.roleId, agente.id), isNull(roleScopes.deletedAt)));
    expect(recortes).toHaveLength(1);
    expect(recortes[0]).toMatchObject({ somenteLeitura: true, locationId: null, departmentId: null });
    // e os nove perfis estão lá
    for (const p of PERFIS) expect(await papel(org2.org.id, p.slug), p.slug).toBeTruthy();
  });

  it("rodar de novo não cria nem completa nada", async () => {
    const r = await withAudit(c.ctx, (tx) => aplicarPerfis(tx, null, c.org.id));
    expect(r).toEqual({ criados: 0, completados: 0 });
  });

  it("restaurar o modelo: mostra a diferença e deixa igual, inclusive tirando a recusa", async () => {
    const operador = await papel(c.org.id, "operador");
    await db.insert(rolePermissions).values([
      { roleId: operador.id, permissionId: await idDaPermissao("org:manage") },
      { roleId: operador.id, permissionId: await idDaPermissao("asset:checkout"), effect: "deny" },
    ]);
    const perfil = PERFIL_POR_SLUG.get("operador")!;
    const antes = await diferencaDoModelo(db, operador.id, perfil);
    expect(antes.sobram).toContain("org:manage");
    expect(antes.faltam).toContain("asset:update");
    expect(antes.recusas).toEqual(["asset:checkout"]);

    await withAudit(c.ctx, (tx) => restaurarModelo(tx, c.org.id, operador.id, perfil, null));
    const depois = await diferencaDoModelo(db, operador.id, perfil);
    expect(depois).toEqual({ faltam: [], sobram: [], recusas: [] });
    expect((await permissoesDoPapel(operador.id)).has("asset:checkout")).toBe(true);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("ninguém dá o que não tem", () => {
  it("papel mais forte que o de quem atribui é recusado; tirar é livre", async () => {
    await semearCatalogo();
    const c = await criarCenario("Entidade da Escalada");
    const quem = await criarUsuarioComPapel(c.org.id, "Administra usuários");
    for (const k of ["user:view", "user:update", "asset:view", "role:update"]) {
      await db.insert(rolePermissions).values({ roleId: quem.papel.id, permissionId: await idDaPermissao(k) });
    }
    const { papel: forte } = await criarUsuarioComPapel(c.org.id, "Forte");
    for (const k of ["asset:view", "org:manage"]) {
      await db.insert(rolePermissions).values({ roleId: forte.id, permissionId: await idDaPermissao(k) });
    }

    expect(await permissoesQueFaltam(quem.sessao, forte.id)).toEqual(["org:manage"]);
    // acrescentar ao próprio grupo: só o que já tem; o que o grupo já tinha não conta
    expect(await acrescimosQueFaltam(quem.sessao, quem.papel.id, ["asset:view", "org:manage"])).toEqual(["org:manage"]);
    expect(await acrescimosQueFaltam(quem.sessao, forte.id, ["org:manage"])).toEqual([]);
    // super-admin dá qualquer coisa
    expect(await permissoesQueFaltam({ ...quem.sessao, isSuperAdmin: true }, forte.id)).toEqual([]);
  });
});
