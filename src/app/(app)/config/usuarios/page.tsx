import Link from "next/link";
import { and, eq, isNull, asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, userRoles, roles } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { toggleActivatedAction, deactivateUserAction } from "./actions";
import { ChevronLeft, Plus } from "lucide-react";

export default async function UsuariosPage() {
  const s = await requireUser();
  const rows = await db
    .select({
      id: users.id, name: users.name, email: users.email, activated: users.activated,
      isSuper: users.isSuperAdmin,
      roleNames: sql<string>`string_agg(${roles.name}, ', ')`,
    })
    .from(users)
    .leftJoin(userRoles, and(eq(userRoles.userId, users.id), isNull(userRoles.deletedAt)))
    .leftJoin(roles, and(eq(roles.id, userRoles.roleId), isNull(roles.deletedAt)))
    .where(and(eq(users.organizationId, s.orgId), isNull(users.deletedAt)))
    .groupBy(users.id)
    .orderBy(asc(users.name));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl font-bold">Usuários</h1>
            <p className="text-sm text-muted-foreground">{rows.length} usuário(s).</p>
          </div>
          <Button asChild className="ml-auto"><Link href="/config/usuarios/novo"><Plus size={16} /> Novo usuário</Link></Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">E-mail</th>
                <th scope="col" className="px-3 py-2 font-medium">Papéis</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-medium"><Link href={`/config/usuarios/${u.id}`} className="hover:underline">{u.name}</Link>{u.isSuper && <span className="ml-1 text-xs text-primary">(super)</span>}</td>
                  <td className="px-3 py-2 text-muted-foreground">{u.email}</td>
                  <td className="px-3 py-2 text-muted-foreground">{u.roleNames ?? "—"}</td>
                  <td className="px-3 py-2">
                    {u.activated ? <Badge color="#16a34a">Ativo</Badge> : <Badge color="#6b7280">Inativo</Badge>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <form action={toggleActivatedAction}>
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="activated" value={u.activated ? "0" : "1"} />
                        <Button variant="ghost" size="sm" type="submit">{u.activated ? "Desativar acesso" : "Ativar acesso"}</Button>
                      </form>
                      {u.id !== s.userId && (
                        <form action={deactivateUserAction}>
                          <input type="hidden" name="id" value={u.id} />
                          <Button variant="ghost" size="sm" type="submit" className="text-destructive hover:bg-destructive/10">Remover</Button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
