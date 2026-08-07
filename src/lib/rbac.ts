import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { userRoles, rolePermissions, permissions, roles } from "@/db/schema";
import type { SessionPayload } from "./session";

/** Retorna o conjunto de permissões "resource:action" do usuário. Vínculos e concessões revogadas não contam. */
export async function loadPermissions(userId: number): Promise<Set<string>> {
  const rows = await db
    .select({ resource: permissions.resource, action: permissions.action, effect: rolePermissions.effect })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, userRoles.roleId))
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(and(
      eq(userRoles.userId, userId),
      isNull(userRoles.deletedAt),
      isNull(roles.deletedAt),
      isNull(rolePermissions.deletedAt),
    ));

  const allow = new Set<string>();
  const deny = new Set<string>();
  for (const r of rows) {
    const key = `${r.resource}:${r.action}`;
    (r.effect === "deny" ? deny : allow).add(key);
  }
  for (const d of deny) allow.delete(d);
  return allow;
}

export async function can(session: SessionPayload, permission: string): Promise<boolean> {
  if (session.isSuperAdmin) return true;
  const perms = await loadPermissions(session.userId);
  const [resource] = permission.split(":");
  return perms.has(permission) || perms.has(`${resource}:manage`);
}

export async function assertCan(session: SessionPayload, permission: string): Promise<void> {
  if (!(await can(session, permission))) {
    throw new Error(`Sem permissão: ${permission}`);
  }
}
