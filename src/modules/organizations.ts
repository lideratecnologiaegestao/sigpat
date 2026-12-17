import "server-only";
import { eq } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { organizations, termTemplates, statusLabels, roles, permissions, rolePermissions, users, userRoles } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { slugify } from "@/lib/utils";
import { DEFAULT_TERM } from "@/lib/term";
import { semearPlanoDeContas } from "@/db/seed-plano";
import { semearTipos } from "@/db/seed-tipos";
import { aplicarPerfis } from "@/db/perfis";
import { exigirContextoDaPlataforma } from "@/lib/da-organizacao";
import { exigirSenhaValida } from "@/lib/politica-de-senha";

/**
 * Papéis que não são perfil: o super-admin (de quem opera a plataforma) e o
 * Administrador, que têm tudo. Os perfis por setor (TI, Gestor de Patrimônio,
 * Agente setorial, Frota, Condutor, Contador, Controle interno, Colaborador…)
 * vêm dos modelos de `src/db/perfis.ts` (PERF-05).
 */
const SYSTEM_ROLES = [
  { name: "Super-Admin", slug: "super-admin" },
  { name: "Administrador", slug: "admin" },
];

const DEFAULT_STATUS = [
  { name: "Disponível", type: "deployable" as const, color: "#16a34a", defaultLabel: true, showInNav: true },
  { name: "Em uso", type: "deployable" as const, color: "#2563eb", showInNav: true },
  { name: "Manutenção", type: "pending" as const, color: "#d97706", showInNav: true },
  { name: "Baixado", type: "archived" as const, color: "#dc2626" },
];

/**
 * Cria uma organização já provisionada: TERMO PADRÃO (automático),
 * status labels, papéis do sistema e permissões.
 */
export async function createOrganization(
  ctx: AuditContext,
  data: {
    name: string; type?: "church" | "school" | "company"; document?: string | null;
    naturezaJuridica?: string; regimeTributario?: string;
    admin?: { name: string; email: string; password: string };
  },
) {
  exigirContextoDaPlataforma(ctx);
  const natureza = (data.naturezaJuridica ?? "outra") as NonNullable<typeof organizations.$inferInsert.naturezaJuridica>;
  const regime = (data.regimeTributario ?? "simples") as NonNullable<typeof organizations.$inferInsert.regimeTributario>;
  if (data.admin?.email) exigirSenhaValida(data.admin.password ?? "", { email: data.admin.email });
  // hash fora da transação (operação CPU-bound)
  const adminHash = data.admin?.email && data.admin.password ? await hash(data.admin.password) : null;

  return withAudit(ctx, async (tx) => {
    // slug único
    const all = await tx.select({ slug: organizations.slug }).from(organizations);
    const used = new Set(all.map((o) => o.slug));
    const base = slugify(data.name) || "org";
    let slug = base, i = 2;
    while (used.has(slug)) slug = `${base}-${i++}`;

    const [org] = await tx.insert(organizations).values({
      name: data.name, slug, type: data.type ?? "company", document: data.document || null,
      naturezaJuridica: natureza, regimeTributario: regime,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: organizations.id });
    const orgId = org.id;

    // Plano de contas da natureza jurídica escolhida. Fica pronto mesmo com a
    // contabilidade desligada — nada é exibido até o interruptor ser ligado,
    // e assim ninguém precisa remontar o plano depois.
    await semearPlanoDeContas(tx, orgId, ctx.userId ?? null, natureza);

    // Listas de classificação, já com as sugestões do tipo de organização:
    // uma igreja nasce com pastor e diácono, uma escola com professor.
    await semearTipos(tx, orgId, ctx.userId ?? null, data.type ?? "company");

    // Termo padrão (provisionamento automático)
    await tx.insert(termTemplates).values({
      organizationId: orgId, key: "termo-padrao", name: "Termo padrão", version: 1, body: DEFAULT_TERM,
      isCurrent: true, isDefault: true, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });

    // Status labels
    await tx.insert(statusLabels).values(
      DEFAULT_STATUS.map((st) => ({ ...st, organizationId: orgId, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null })),
    );

    // Papéis do sistema
    const createdRoles = await tx.insert(roles).values(
      SYSTEM_ROLES.map((r) => ({ ...r, organizationId: orgId, isSystem: true, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null })),
    ).returning({ id: roles.id, slug: roles.slug });

    // Permissões: super-admin + admin = tudo
    const perms = await tx.select({ id: permissions.id, action: permissions.action }).from(permissions);
    const roleBy = Object.fromEntries(createdRoles.map((r) => [r.slug, r.id]));
    const rows: { roleId: number; permissionId: number; effect: "allow" }[] = [];
    for (const slugKey of ["super-admin", "admin"]) {
      for (const p of perms) rows.push({ roleId: roleBy[slugKey], permissionId: p.id, effect: "allow" });
    }
    if (rows.length) await tx.insert(rolePermissions).values(rows);

    // Os perfis por setor nascem prontos, a partir dos modelos (PERF-05)
    await aplicarPerfis(tx, ctx.userId ?? null, orgId);

    // Usuário administrador inicial da organização (opcional)
    if (data.admin && adminHash) {
      const [u] = await tx.insert(users).values({
        organizationId: orgId,
        name: data.admin.name?.trim() || data.admin.email,
        email: data.admin.email,
        passwordHash: adminHash,
        activated: true,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      }).returning({ id: users.id });
      await tx.insert(userRoles).values({ userId: u.id, roleId: roleBy["admin"] });
    }

    return orgId;
  });
}

export async function softDeleteOrganization(ctx: AuditContext, id: number) {
  exigirContextoDaPlataforma(ctx);
  return withAudit(ctx, async (tx) => {
    await tx.update(organizations).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, isActive: false, updatedBy: ctx.userId ?? null })
      .where(eq(organizations.id, id));
  });
}
