import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, asc, isNull } from "drizzle-orm";
import { db } from "@/db";
import { roles, permissions, rolePermissions } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Button, Card } from "@/components/ui";
import { savePermissionsAction } from "../actions";
import { ChevronLeft } from "lucide-react";

const ACTION_LABEL: Record<string, string> = {
  view: "Ver", create: "Criar", update: "Editar", delete: "Desativar", restore: "Restaurar",
  checkout: "Entregar", checkin: "Devolver", export: "Exportar", audit: "Auditar", manage: "Gerenciar",
};

export default async function PapelPermissoesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const roleId = Number(id);

  const [role] = await db.select().from(roles).where(and(eq(roles.id, roleId), eq(roles.organizationId, s.orgId)));
  if (!role) notFound();

  const [allPerms, current] = await Promise.all([
    db.select().from(permissions).orderBy(asc(permissions.resource), asc(permissions.action)),
    db.select({ pid: rolePermissions.permissionId }).from(rolePermissions)
      .where(and(eq(rolePermissions.roleId, roleId), isNull(rolePermissions.deletedAt))),
  ]);
  const checked = new Set(current.map((c) => c.pid));

  // agrupa por recurso
  const byResource = new Map<string, typeof allPerms>();
  for (const p of allPerms) {
    if (!byResource.has(p.resource)) byResource.set(p.resource, []);
    byResource.get(p.resource)!.push(p);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config/papeis" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Papéis
        </Link>
        <h1 className="text-xl font-bold">Permissões — {role.name}</h1>
        <p className="text-sm text-muted-foreground">Marque o que este papel pode fazer.</p>
      </div>

      <form action={savePermissionsAction}>
        <input type="hidden" name="roleId" value={roleId} />
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Recurso</th>
                  <th scope="col" className="px-3 py-2 font-medium">Permissões</th>
                </tr>
              </thead>
              <tbody>
                {[...byResource.entries()].map(([resource, perms]) => (
                  <tr key={resource} className="border-b last:border-0 align-top">
                    <td className="px-3 py-2 font-medium capitalize">{resource}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {perms.map((p) => (
                          <label key={p.id} className="inline-flex items-center gap-1.5 text-sm">
                            <input type="checkbox" name="perm" value={p.id} defaultChecked={checked.has(p.id)} className="h-4 w-4" />
                            {ACTION_LABEL[p.action] ?? p.action}
                          </label>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="mt-4"><Button type="submit">Salvar permissões</Button></div>
      </form>
    </div>
  );
}
