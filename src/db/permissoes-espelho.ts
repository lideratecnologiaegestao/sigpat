import { and, eq, isNull, inArray } from "drizzle-orm";
import { permissions, rolePermissions } from "./schema";
import type { Tx } from "./context";

/**
 * Espelho único de concessões quando um recurso nasce de outro (PERF-04: a
 * frota virou `vehicle` + `trip` + `fine`).
 *
 * Cada papel recebe no recurso novo o que já tinha no de origem — mesma ação,
 * mesmo efeito, inclusive `deny` —, para ninguém perder o que fazia no dia da
 * divisão. Só roda para recursos que acabaram de entrar no catálogo: depois
 * disso, o que a entidade tirar do recurso novo fica tirado.
 *
 * Fora do script de sincronização para poder ser testado com recursos de
 * mentira, sem tocar no catálogo real.
 */
export async function espelharRecursosNovos(
  tx: Tx,
  nascidosDe: Record<string, string>,
  recursosNovos: Set<string>,
): Promise<number> {
  const espelhar = Object.entries(nascidosDe).filter(([novo]) => recursosNovos.has(novo));
  if (!espelhar.length) return 0;

  const catalogo = await tx.select({ id: permissions.id, resource: permissions.resource, action: permissions.action })
    .from(permissions)
    .where(inArray(permissions.resource, espelhar.map(([novo]) => novo)));
  const idDe = new Map(catalogo.map((p) => [`${p.resource}:${p.action}`, p.id]));

  const daOrigem = await tx.select({
    roleId: rolePermissions.roleId, effect: rolePermissions.effect,
    resource: permissions.resource, action: permissions.action,
  }).from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(and(
      inArray(permissions.resource, [...new Set(espelhar.map(([, origem]) => origem))]),
      isNull(rolePermissions.deletedAt),
    ));

  const linhas = espelhar.flatMap(([novo, origem]) => daOrigem
    .filter((c) => c.resource === origem && idDe.has(`${novo}:${c.action}`))
    .map((c) => ({ roleId: c.roleId, permissionId: idDe.get(`${novo}:${c.action}`)!, effect: c.effect })));

  // blocos de 500: o driver tem limite de parâmetros por instrução
  for (let i = 0; i < linhas.length; i += 500) {
    await tx.insert(rolePermissions).values(linhas.slice(i, i + 500)).onConflictDoNothing();
  }
  return linhas.length;
}
