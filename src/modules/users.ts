import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { users, userRoles, roles } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export async function createUser(
  ctx: AuditContext,
  data: { name: string; email: string; username?: string | null; password: string; roleId?: number | null },
) {
  const passwordHash = await hash(data.password);
  return withAudit(ctx, async (tx) => {
    const [u] = await tx.insert(users).values({
      organizationId: ctx.orgId!,
      name: data.name,
      email: data.email,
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
      await tx.insert(userRoles).values({
        userId: u.id, roleId: data.roleId, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      });
    }
    return u.id;
  });
}

export async function setUserActivated(ctx: AuditContext, id: number, activated: boolean) {
  return withAudit(ctx, async (tx) => {
    await tx.update(users).set({ activated, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, id), eq(users.organizationId, ctx.orgId!)));
  });
}

export async function softDeleteUser(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(users).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, activated: false, updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, id), eq(users.organizationId, ctx.orgId!)));
  });
}
