/** Seed inicial do SIGPAT. `npm run db:seed` (rode após migrate + triggers). */
process.loadEnvFile(".env");

import { hash } from "@node-rs/argon2";
import { randomBytes } from "node:crypto";

const { db } = await import("./index");
const s = await import("./schema");
const { withAudit } = await import("./context");
const { sql } = await import("drizzle-orm");

/**
 * Recursos do catálogo de permissões.
 * Precisa cobrir tudo que o código exige em `assertCan` — um recurso que falte
 * aqui vira "Sem permissão" para todo mundo que não seja super-admin.
 * Conferido por `npm run db:permissoes`.
 */
const RESOURCES = [
  "asset", "movement", "location", "department", "category", "manufacturer",
  "supplier", "asset_model", "status", "user", "role", "org", "audit", "report",
  "contabil", "vehicle", "real_estate", "kit", "person", "tag", "webhook", "license",
  "trip", "fine", "network",
];
const ACTIONS = ["view", "create", "update", "delete", "restore", "checkout", "checkin", "export", "audit", "manage"];

async function main() {
  const existing = await db.select({ n: sql<number>`count(*)` }).from(s.organizations);
  if (Number(existing[0].n) > 0) {
    console.log("Seed já aplicado (organizações existem). Nada a fazer.");
    return;
  }

  /*
   * Senha do administrador inicial.
   *
   * Não fica escrita no código: um repositório publicado entregaria a senha de
   * toda instalação que não a tivesse trocado. Defina SEED_ADMIN_PASSWORD para
   * escolher a sua; sem isso, o seed gera uma aleatória e a exibe UMA única
   * vez, no fim — anote antes de fechar o terminal.
   */
  const senhaDefinida = process.env.SEED_ADMIN_PASSWORD?.trim();
  if (senhaDefinida && senhaDefinida.length < 8) {
    console.error("SEED_ADMIN_PASSWORD precisa ter ao menos 8 caracteres.");
    process.exit(1);
  }
  const senhaAdmin = senhaDefinida || randomBytes(12).toString("base64url");
  const senhaGerada = !senhaDefinida;
  const emailAdmin = process.env.SEED_ADMIN_EMAIL?.trim() || "admin@lidera.local";

  const adminHash = await hash(senhaAdmin);

  await withAudit({ userId: null, requestId: "seed", ip: "127.0.0.1" }, async (tx) => {
    // Organização
    const [org] = await tx.insert(s.organizations).values({
      name: "Lidera (Demo)", slug: "lidera", type: "company", document: "",
    }).returning();

    // Permissões (catálogo global)
    const permRows = [
      ...RESOURCES.flatMap((resource) =>
        ACTIONS.map((action) => ({ resource, action, label: `${resource}:${action}` }))),
      // a viagem do próprio condutor (PERF-04)
      { resource: "trip", action: "own", label: "trip:own" },
      { resource: "network", action: "execute", label: "network:execute" },
    ];
    const perms = await tx.insert(s.permissions).values(permRows).returning();

    // Papéis
    const roleDefs = [
      { name: "Super-Admin", slug: "super-admin", isSystem: true },
      { name: "Administrador", slug: "admin", isSystem: true },
      { name: "Gestor de Patrimônio", slug: "gestor", isSystem: true },
      { name: "Operador", slug: "operador", isSystem: true },
      { name: "Colaborador", slug: "colaborador", isSystem: true },
      { name: "Auditor", slug: "auditor", isSystem: true },
    ];
    const roles = await tx.insert(s.roles).values(
      roleDefs.map((r) => ({ ...r, organizationId: org.id })),
    ).returning();
    const roleBy = Object.fromEntries(roles.map((r) => [r.slug, r]));

    // Super-Admin e Admin recebem todas as permissões
    for (const slug of ["super-admin", "admin"]) {
      await tx.insert(s.rolePermissions).values(
        perms.map((p) => ({ roleId: roleBy[slug].id, permissionId: p.id, effect: "allow" as const })),
      );
    }
    // Auditor: apenas leitura + auditoria + export
    const auditorPerms = perms.filter((p) => ["view", "audit", "export"].includes(p.action));
    await tx.insert(s.rolePermissions).values(
      auditorPerms.map((p) => ({ roleId: roleBy["auditor"].id, permissionId: p.id, effect: "allow" as const })),
    );

    // Usuário admin
    const [admin] = await tx.insert(s.users).values({
      organizationId: org.id, name: "Administrador", email: emailAdmin,
      username: "admin", passwordHash: adminHash, isSuperAdmin: true, activated: true,
    }).returning();
    await tx.insert(s.userRoles).values({ userId: admin.id, roleId: roleBy["super-admin"].id });

    // Status labels
    const status = await tx.insert(s.statusLabels).values([
      { organizationId: org.id, name: "Disponível", type: "deployable", color: "#16a34a", defaultLabel: true, showInNav: true },
      { organizationId: org.id, name: "Em uso", type: "deployable", color: "#2563eb", showInNav: true },
      { organizationId: org.id, name: "Manutenção", type: "pending", color: "#d97706", showInNav: true },
      { organizationId: org.id, name: "Baixado", type: "archived", color: "#dc2626" },
    ]).returning();

    // Categorias
    const cats = await tx.insert(s.categories).values([
      { organizationId: org.id, name: "Informática", kind: "asset" },
      { organizationId: org.id, name: "Mobiliário", kind: "asset" },
      { organizationId: org.id, name: "Equipamentos", kind: "asset" },
    ]).returning();

    // Fabricante + modelo
    const [mf] = await tx.insert(s.manufacturers).values({ organizationId: org.id, name: "Genérico" }).returning();
    const [model] = await tx.insert(s.assetModels).values({
      organizationId: org.id, name: "Notebook Padrão", categoryId: cats[0].id, manufacturerId: mf.id, requiresSerial: true,
    }).returning();

    // Estrutura de locais: Matriz (filial) > Sala 101
    const [matriz] = await tx.insert(s.locations).values({
      organizationId: org.id, name: "Matriz", type: "branch", code: "MTZ",
    }).returning();
    const [sala] = await tx.insert(s.locations).values({
      organizationId: org.id, name: "Sala 101", type: "room", parentId: matriz.id,
    }).returning();

    // Departamento
    const [ti] = await tx.insert(s.departments).values({
      organizationId: org.id, name: "TI", locationId: matriz.id,
    }).returning();

    // Alguns ativos de exemplo
    const disponivel = status.find((x) => x.name === "Disponível")!;
    await tx.insert(s.assets).values([
      { organizationId: org.id, assetTag: "SIGPAT-0001", name: "Notebook Dell 01", serial: "SN-A1", modelId: model.id, statusId: disponivel.id, locationId: sala.id, departmentId: ti.id },
      { organizationId: org.id, assetTag: "SIGPAT-0002", name: "Notebook Dell 02", serial: "SN-A2", modelId: model.id, statusId: disponivel.id, locationId: sala.id, departmentId: ti.id },
      { organizationId: org.id, assetTag: "SIGPAT-0003", name: "Projetor Epson", modelId: model.id, statusId: disponivel.id, locationId: sala.id, departmentId: ti.id },
    ]);

    console.log(`✓ org #${org.id}, ${perms.length} permissões, ${roles.length} papéis, admin #${admin.id}`);
  });

  console.log("\n✔ seed concluído.");
  console.log(`  Usuário: ${emailAdmin}`);
  if (senhaGerada) {
    console.log(`  Senha:   ${senhaAdmin}`);
    console.log("\n  ⚠ Senha gerada agora e exibida só desta vez. Anote e troque no primeiro acesso.");
    console.log("    Para definir a sua, use SEED_ADMIN_PASSWORD antes de rodar o seed.");
  } else {
    console.log("  Senha:   a definida em SEED_ADMIN_PASSWORD");
  }
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
