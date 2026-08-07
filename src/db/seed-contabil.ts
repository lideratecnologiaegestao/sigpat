/**
 * Provisiona a contabilidade em bases já existentes:
 *  - cria as permissões `contabil:*` e concede a super-admin/admin (e view ao auditor)
 *  - instala o plano de contas de cada organização conforme sua natureza jurídica
 *
 * Idempotente — pode rodar quantas vezes for preciso.
 * `npx tsx src/db/seed-contabil.ts`
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { db } = await import("./index");
const s = await import("./schema");
const { withAudit } = await import("./context");
const { semearPlanoDeContas } = await import("./seed-plano");
const { eq, and, isNull, inArray } = await import("drizzle-orm");

const ACTIONS = ["view", "create", "update", "delete", "restore", "export", "audit", "manage"];

async function main() {
  await withAudit({ userId: null, requestId: "seed-contabil", ip: "127.0.0.1" }, async (tx) => {
    // 1. permissões do recurso "contabil"
    const existentes = await tx.select({ id: s.permissions.id, action: s.permissions.action })
      .from(s.permissions).where(eq(s.permissions.resource, "contabil"));
    const jaTem = new Set(existentes.map((p) => p.action));
    const faltando = ACTIONS.filter((a) => !jaTem.has(a));

    let perms = existentes;
    if (faltando.length) {
      const novas = await tx.insert(s.permissions).values(
        faltando.map((action) => ({ resource: "contabil", action, label: `contabil:${action}` })),
      ).returning({ id: s.permissions.id, action: s.permissions.action });
      perms = [...existentes, ...novas];
      console.log(`  ✓ ${novas.length} permissão(ões) contabil:* criadas`);
    } else {
      console.log("  · permissões contabil:* já existiam");
    }

    // 2. concessões aos papéis de cada organização
    const papeis = await tx.select({ id: s.roles.id, slug: s.roles.slug })
      .from(s.roles)
      .where(and(inArray(s.roles.slug, ["super-admin", "admin", "auditor"]), isNull(s.roles.deletedAt)));

    const concessoesExistentes = await tx.select({ roleId: s.rolePermissions.roleId, permissionId: s.rolePermissions.permissionId })
      .from(s.rolePermissions)
      .where(inArray(s.rolePermissions.permissionId, perms.map((p) => p.id)));
    const chave = (r: number, p: number) => `${r}:${p}`;
    const jaConcedido = new Set(concessoesExistentes.map((c) => chave(c.roleId, c.permissionId)));

    const novasConcessoes: { roleId: number; permissionId: number; effect: "allow" }[] = [];
    for (const papel of papeis) {
      // auditor só enxerga; os demais administram
      const alvo = papel.slug === "auditor" ? perms.filter((p) => ["view", "export", "audit"].includes(p.action)) : perms;
      for (const p of alvo) {
        if (!jaConcedido.has(chave(papel.id, p.id))) novasConcessoes.push({ roleId: papel.id, permissionId: p.id, effect: "allow" });
      }
    }
    if (novasConcessoes.length) {
      await tx.insert(s.rolePermissions).values(novasConcessoes);
      console.log(`  ✓ ${novasConcessoes.length} concessão(ões) aplicadas`);
    } else {
      console.log("  · concessões já estavam aplicadas");
    }

    // 3. plano de contas por organização
    const orgs = await tx.select({ id: s.organizations.id, name: s.organizations.name, natureza: s.organizations.naturezaJuridica })
      .from(s.organizations).where(isNull(s.organizations.deletedAt));
    for (const o of orgs) {
      const r = await semearPlanoDeContas(tx, o.id, null, o.natureza);
      console.log(`  ✓ ${o.name}: plano "${r.plano}" — ${r.criadas} nova(s), ${r.jaExistiam} existente(s), `
        + `${r.renomeadas} realinhada(s), ${r.indices} índice(s), ${r.indicesVinculados} vinculada(s)`);
    }
  });
  console.log("✔ contabilidade provisionada.");
}

await main();
process.exit(0);
