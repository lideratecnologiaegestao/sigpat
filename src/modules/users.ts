import "server-only";
import { and, asc, eq, isNull } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { db } from "@/db";
import { users, userRoles, roles, locations, departments } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { exigirSenhaValida } from "@/lib/politica-de-senha";
import { revogarAcessosDaPessoa } from "@/modules/sessoes";

export async function createUser(
  ctx: AuditContext,
  data: {
    name: string; email: string; username?: string | null; password: string; roleId?: number | null;
    locationId?: number | null; departmentId?: number | null;
  },
) {
  const email = data.email.trim().toLowerCase();
  exigirSenhaValida(data.password, { email });
  const passwordHash = await hash(data.password);
  return withAudit(ctx, async (tx) => {
    // O índice único cobre isto, mas o erro do banco não é legível na tela.
    // A conferência é dentro da organização: o mesmo endereço pode ter conta
    // em outra entidade da mesma instalação.
    const [repetido] = await tx.select({ id: users.id }).from(users)
      .where(and(eq(users.organizationId, ctx.orgId!), eq(users.email, email)));
    if (repetido) throw new Error("Já existe um usuário com este e-mail nesta organização.");

    const [u] = await tx.insert(users).values({
      organizationId: ctx.orgId!,
      name: data.name,
      email,
      username: data.username || null,
      passwordHash,
      activated: true,
      createdBy: ctx.userId ?? null,
      updatedBy: ctx.userId ?? null,
    }).returning({ id: users.id });
    if (data.roleId) {
      // o papel precisa ser da mesma organização — senão o id vindo do formulário
      // permitiria vincular o usuário a um papel de outra organização
      const [role] = await tx.select({ id: roles.id }).from(roles)
        .where(and(eq(roles.id, data.roleId), eq(roles.organizationId, ctx.orgId!), isNull(roles.deletedAt)));
      if (!role) throw new Error("Papel não encontrado nesta organização.");
      await conferirAreaDoVinculo(tx, ctx.orgId!, data.locationId ?? null, data.departmentId ?? null);
      await tx.insert(userRoles).values({
        userId: u.id, roleId: data.roleId,
        locationId: data.locationId ?? null, departmentId: data.departmentId ?? null,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      });
    }
    return u.id;
  });
}

export async function setUserActivated(ctx: AuditContext, id: number, activated: boolean) {
  return withAudit(ctx, async (tx) => {
    const r = await tx.update(users).set({ activated, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, id), eq(users.organizationId, ctx.orgId!)))
      .returning({ id: users.id });
    // conta desativada sai de todo lugar — e reativar não ressuscita sessão antiga
    if (!activated && r.length) await revogarAcessosDaPessoa(tx, id, ctx.userId ?? null);
  });
}

export async function softDeleteUser(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    const r = await tx.update(users).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, activated: false, updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, id), eq(users.organizationId, ctx.orgId!)))
      .returning({ id: users.id });
    if (r.length) await revogarAcessosDaPessoa(tx, id, ctx.userId ?? null);
  });
}

// ------------------------------------------------------------ vínculos

type Leitor = Pick<typeof db, "select">;

/**
 * A unidade e o setor do vínculo precisam ser desta organização: o id vem do
 * formulário, e sem esta conferência apontaria para a área de outra entidade.
 */
async function conferirAreaDoVinculo(tx: Leitor, orgId: number, locationId: number | null, departmentId: number | null) {
  if (locationId != null) {
    const [l] = await tx.select({ id: locations.id }).from(locations)
      .where(and(eq(locations.id, locationId), eq(locations.organizationId, orgId), isNull(locations.deletedAt)));
    if (!l) throw new Error("Unidade não encontrada nesta organização.");
  }
  if (departmentId != null) {
    const [d] = await tx.select({ id: departments.id }).from(departments)
      .where(and(eq(departments.id, departmentId), eq(departments.organizationId, orgId), isNull(departments.deletedAt)));
    if (!d) throw new Error("Setor não encontrado nesta organização.");
  }
}

/** Os papéis do usuário, com a unidade e o setor de cada vínculo. */
export async function vinculosDoUsuario(orgId: number, userId: number) {
  return db.select({
    roleId: userRoles.roleId, papel: roles.name,
    locationId: userRoles.locationId, unidade: locations.name,
    departmentId: userRoles.departmentId, setor: departments.name,
  })
    .from(userRoles)
    .innerJoin(roles, and(eq(roles.id, userRoles.roleId), eq(roles.organizationId, orgId), isNull(roles.deletedAt)))
    .leftJoin(locations, eq(locations.id, userRoles.locationId))
    .leftJoin(departments, eq(departments.id, userRoles.departmentId))
    .where(and(eq(userRoles.userId, userId), isNull(userRoles.deletedAt)))
    .orderBy(asc(roles.name));
}

/**
 * Põe o usuário num papel, com unidade e setor opcionais (docs/21, 4.2). Se ele
 * já está no papel (ou esteve), o vínculo é atualizado/revivido: a chave única
 * é usuário × papel.
 */
export async function salvarVinculo(ctx: AuditContext, userId: number, data: {
  roleId: number; locationId: number | null; departmentId: number | null;
}) {
  const org = ctx.orgId!;
  return withAudit(ctx, async (tx) => {
    const [u] = await tx.select({ id: users.id }).from(users)
      .where(and(eq(users.id, userId), eq(users.organizationId, org), isNull(users.deletedAt)));
    if (!u) throw new Error("Usuário não encontrado nesta organização.");
    const [r] = await tx.select({ id: roles.id }).from(roles)
      .where(and(eq(roles.id, data.roleId), eq(roles.organizationId, org), isNull(roles.deletedAt)));
    if (!r) throw new Error("Papel não encontrado nesta organização.");
    await conferirAreaDoVinculo(tx, org, data.locationId, data.departmentId);

    const [ja] = await tx.select({ id: userRoles.id }).from(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, data.roleId)));
    if (ja) {
      await tx.update(userRoles).set({
        locationId: data.locationId, departmentId: data.departmentId,
        deletedAt: null, deletedBy: null, updatedAt: new Date(), updatedBy: ctx.userId ?? null,
      }).where(eq(userRoles.id, ja.id));
      return;
    }
    await tx.insert(userRoles).values({
      userId, roleId: data.roleId, locationId: data.locationId, departmentId: data.departmentId,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}

/** Tira o usuário do papel (exclusão lógica, como tudo no SIGPAT). */
export async function removerVinculo(ctx: AuditContext, userId: number, roleId: number) {
  const org = ctx.orgId!;
  return withAudit(ctx, async (tx) => {
    const [u] = await tx.select({ id: users.id }).from(users)
      .where(and(eq(users.id, userId), eq(users.organizationId, org)));
    if (!u) throw new Error("Usuário não encontrado nesta organização.");
    await tx.update(userRoles).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null })
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId), isNull(userRoles.deletedAt)));
  });
}
