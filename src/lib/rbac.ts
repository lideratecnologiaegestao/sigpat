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

/**
 * Permissões que o papel concede e a pessoa não tem.
 *
 * Quem administra usuários não pode pôr alguém num papel mais forte que o seu:
 * bastaria criar uma conta de fachada no papel Equipe de TI para ganhar tudo
 * por tabela. Vazio quer dizer que o papel cabe no acesso de quem o atribui.
 */
export async function permissoesQueFaltam(session: SessionPayload, roleId: number): Promise<string[]> {
  if (session.isSuperAdmin) return [];
  const [doPapel, minhas] = await Promise.all([
    db.select({ resource: permissions.resource, action: permissions.action })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(and(
        eq(rolePermissions.roleId, roleId),
        eq(rolePermissions.effect, "allow"),
        isNull(rolePermissions.deletedAt),
      )),
    loadPermissions(session.userId),
  ]);
  return doPapel
    .map((p) => `${p.resource}:${p.action}`)
    .filter((k) => !minhas.has(k) && !minhas.has(`${k.split(":")[0]}:manage`))
    .sort();
}

/**
 * Das permissões que se quer ACRESCENTAR a um papel, as que a pessoa não tem.
 * Editar o próprio grupo não pode virar atalho para ganhar acesso: só se dá o
 * que se tem. Tirar permissão é sempre livre.
 */
export async function acrescimosQueFaltam(session: SessionPayload, roleId: number, desejadas: string[]): Promise<string[]> {
  if (session.isSuperAdmin) return [];
  const [atuais, minhas] = await Promise.all([
    db.select({ resource: permissions.resource, action: permissions.action })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(and(eq(rolePermissions.roleId, roleId), eq(rolePermissions.effect, "allow"), isNull(rolePermissions.deletedAt))),
    loadPermissions(session.userId),
  ]);
  const ja = new Set(atuais.map((p) => `${p.resource}:${p.action}`));
  return [...new Set(desejadas)]
    .filter((k) => !ja.has(k) && !minhas.has(k) && !minhas.has(`${k.split(":")[0]}:manage`))
    .sort();
}
