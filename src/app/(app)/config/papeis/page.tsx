import Link from "next/link";
import { and, eq, isNull, asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { roles, rolePermissions } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { createRoleAction } from "./actions";
import { ChevronLeft } from "lucide-react";

export default async function PapeisPage() {
  const s = await requireUser();
  const rows = await db
    .select({ id: roles.id, name: roles.name, isSystem: roles.isSystem, perms: sql<number>`count(${rolePermissions.id})` })
    .from(roles)
    .leftJoin(rolePermissions, and(eq(rolePermissions.roleId, roles.id), isNull(rolePermissions.deletedAt)))
    .where(and(eq(roles.organizationId, s.orgId), isNull(roles.deletedAt)))
    .groupBy(roles.id)
    .orderBy(asc(roles.name));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="text-xl font-bold">Papéis & permissões</h1>
        <p className="text-sm text-muted-foreground">{rows.length} papel(éis). Clique para editar as permissões.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="overflow-hidden p-0 lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Papel</th>
                <th scope="col" className="px-3 py-2 font-medium">Permissões</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-medium">{r.name} {r.isSystem && <Badge color="#6b7280">sistema</Badge>}</td>
                  <td className="px-3 py-2 text-muted-foreground tabular-nums">{Number(r.perms)}</td>
                  <td className="px-3 py-2 text-right">
                    <Button asChild variant="ghost" size="sm"><Link href={`/config/papeis/${r.id}`}>Editar permissões</Link></Button>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Novo papel</h2>
          <form action={createRoleAction} className="flex flex-col gap-3">
            <Field label="Nome" htmlFor="name" required><Input id="name" name="name" required placeholder="Ex.: Coordenador" /></Field>
            <Button type="submit">Criar papel</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
