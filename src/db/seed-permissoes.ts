/**
 * Sincroniza o catálogo de permissões com o que o código realmente exige.
 *
 * Um recurso novo (frota, contabilidade, kits…) nasce inútil se ninguém além do
 * super-admin puder usá-lo. Este script cria as permissões que faltam e concede
 * aos papéis do sistema em todas as organizações.
 *
 * Idempotente — pode rodar sempre que um módulo novo entrar.
 * `npm run db:permissoes`
 */
export {}; // sem isto o arquivo não é módulo e o top-level await não compila
process.loadEnvFile(".env");

const { db } = await import("./index");
const s = await import("./schema");
const { withAudit } = await import("./context");
const { eq, and, isNull, inArray } = await import("drizzle-orm");

const RESOURCES = [
  "asset", "movement", "location", "department", "category", "manufacturer",
  "supplier", "asset_model", "status", "user", "role", "org", "audit", "report",
  "contabil", "vehicle", "real_estate", "kit", "person", "tag", "webhook", "license",
];
const ACTIONS = [
  "view", "create", "update", "delete", "restore",
  "checkout", "checkin", "export", "audit", "manage",
];

/** Só leitura e conferência — é o que o papel Auditor precisa. */
const ACOES_AUDITOR = ["view", "export", "audit"];

async function main() {
  await withAudit({ userId: null, requestId: "seed-permissoes", ip: "127.0.0.1" }, async (tx) => {
    // 1. permissões que faltam no catálogo global
    const existentes = await tx.select({
      id: s.permissions.id, resource: s.permissions.resource, action: s.permissions.action,
    }).from(s.permissions);
    const chave = (r: string, a: string) => `${r}:${a}`;
    const jaTem = new Set(existentes.map((p) => chave(p.resource, p.action)));

    const faltando = RESOURCES.flatMap((resource) =>
      ACTIONS.filter((action) => !jaTem.has(chave(resource, action)))
        .map((action) => ({ resource, action, label: `${resource}:${action}` })),
    );

    let todas = existentes;
    if (faltando.length) {
      const novas = await tx.insert(s.permissions).values(faltando)
        .returning({ id: s.permissions.id, resource: s.permissions.resource, action: s.permissions.action });
      todas = [...existentes, ...novas];
      const porRecurso = new Map<string, number>();
      for (const f of faltando) porRecurso.set(f.resource, (porRecurso.get(f.resource) ?? 0) + 1);
      console.log(`  ✓ ${novas.length} permissão(ões) criada(s):`);
      for (const [r, n] of [...porRecurso].sort()) console.log(`      ${r}: ${n}`);
    } else {
      console.log("  · catálogo de permissões já completo");
    }

    // 2. concessões aos papéis do sistema, em cada organização
    const papeis = await tx.select({ id: s.roles.id, slug: s.roles.slug, orgId: s.roles.organizationId })
      .from(s.roles)
      .where(and(
        inArray(s.roles.slug, ["super-admin", "admin", "auditor"]),
        isNull(s.roles.deletedAt),
      ));

    const concedidas = await tx.select({
      roleId: s.rolePermissions.roleId, permissionId: s.rolePermissions.permissionId,
    }).from(s.rolePermissions).where(isNull(s.rolePermissions.deletedAt));
    const jaConcedido = new Set(concedidas.map((c) => `${c.roleId}:${c.permissionId}`));

    const novas: { roleId: number; permissionId: number; effect: "allow" }[] = [];
    for (const papel of papeis) {
      const alvo = papel.slug === "auditor"
        ? todas.filter((p) => ACOES_AUDITOR.includes(p.action))
        : todas;
      for (const p of alvo) {
        if (!jaConcedido.has(`${papel.id}:${p.id}`)) {
          novas.push({ roleId: papel.id, permissionId: p.id, effect: "allow" });
        }
      }
    }

    if (novas.length) {
      // blocos de 500: o driver tem limite de parâmetros por instrução
      const BLOCO = 500;
      for (let i = 0; i < novas.length; i += BLOCO) {
        await tx.insert(s.rolePermissions).values(novas.slice(i, i + BLOCO))
          .onConflictDoUpdate({
            target: [s.rolePermissions.roleId, s.rolePermissions.permissionId],
            // revive concessão que tenha sido revogada antes
            set: { effect: "allow", deletedAt: null, deletedBy: null, updatedAt: new Date() },
          });
      }
      console.log(`  ✓ ${novas.length} concessão(ões) aplicada(s) em ${papeis.length} papel(éis)`);
    } else {
      console.log("  · concessões já estavam aplicadas");
    }
  });
  console.log("✔ permissões sincronizadas.");
}

await main();
process.exit(0);
