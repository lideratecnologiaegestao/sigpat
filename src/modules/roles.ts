import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { roles, rolePermissions } from "@/db/schema";
import { registrarEvento } from "@/db/evento";
import { withAudit, type AuditContext } from "@/db/context";
import { slugify } from "@/lib/utils";

export async function createRole(ctx: AuditContext, name: string) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.insert(roles).values({
      organizationId: ctx.orgId!, name, slug: slugify(name), createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: roles.id });
    return r.id;
  });
}

/**
 * Substitui o conjunto de permissões do papel e registra na auditoria.
 * O papel precisa pertencer à organização do ator — sem isso, um administrador
 * poderia alterar as permissões de um papel de outra organização passando o id no formulário.
 * Concessões removidas são desativadas (nunca apagadas) e reconceder revive a mesma linha,
 * respeitando o índice único (role_id, permission_id).
 */
export async function setRolePermissions(ctx: AuditContext, roleId: number, permissionIds: number[]) {
  return withAudit(ctx, async (tx) => {
    const [role] = await tx.select({ id: roles.id }).from(roles)
      .where(and(eq(roles.id, roleId), eq(roles.organizationId, ctx.orgId!), isNull(roles.deletedAt)));
    if (!role) throw new Error("Papel não encontrado nesta organização.");

    const now = new Date();
    const existing = await tx.select({
      id: rolePermissions.id, permissionId: rolePermissions.permissionId,
      deletedAt: rolePermissions.deletedAt, effect: rolePermissions.effect,
    }).from(rolePermissions).where(eq(rolePermissions.roleId, roleId));

    // Uma RECUSA (`deny`) ativa não é uma caixa do formulário: salvar sem ela
    // a revogava, e revogar uma recusa é CONCEDER (achado 9). Recusas ficam
    // como estão, e o formulário não concede por cima delas.
    const recusadas = new Set(existing.filter((p) => !p.deletedAt && p.effect === "deny").map((p) => p.permissionId));
    const before = existing.filter((p) => !p.deletedAt && p.effect === "allow").map((p) => p.permissionId);
    const wanted = [...new Set(permissionIds)].filter((pid) => !recusadas.has(pid));
    const known = new Map(existing.map((p) => [p.permissionId, p]));

    // revoga o que saiu da seleção
    const revoke = existing.filter((p) => !p.deletedAt && p.effect === "allow" && !wanted.includes(p.permissionId)).map((p) => p.id);
    if (revoke.length) {
      await tx.update(rolePermissions)
        .set({ deletedAt: now, deletedBy: ctx.userId ?? null, updatedAt: now, updatedBy: ctx.userId ?? null })
        .where(inArray(rolePermissions.id, revoke));
    }

    // revive concessões antes revogadas
    const revive = wanted.filter((pid) => known.get(pid)?.deletedAt).map((pid) => known.get(pid)!.id);
    if (revive.length) {
      await tx.update(rolePermissions)
        .set({ deletedAt: null, deletedBy: null, effect: "allow", updatedAt: now, updatedBy: ctx.userId ?? null })
        .where(inArray(rolePermissions.id, revive));
    }

    // concede as inéditas
    const fresh = wanted.filter((pid) => !known.has(pid));
    if (fresh.length) {
      await tx.insert(rolePermissions).values(fresh.map((pid) => ({
        roleId, permissionId: pid, effect: "allow" as const,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      })));
    }

    // toca o papel (gera trilha) + registra a mudança do conjunto, com o estado anterior
    await tx.update(roles).set({ updatedAt: now, updatedBy: ctx.userId ?? null })
      .where(and(eq(roles.id, roleId), eq(roles.organizationId, ctx.orgId!)));
    await registrarEvento(tx, {
      organizationId: ctx.orgId!, tableName: "role_permissions", recordId: roleId, action: "UPDATE",
      oldData: { permissionIds: before }, newData: { permissionIds: wanted }, actorId: ctx.userId ?? null,
    });
  });
}
