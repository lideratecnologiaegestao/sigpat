import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { users, roles, locations, departments } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Select } from "@/components/form";
import { vinculosDoUsuario } from "@/modules/users";
import { escopoDe, descreverEscopo } from "@/modules/escopo";
import { salvarVinculoAction, removerVinculoAction } from "../actions";
import { ChevronLeft, Eye, Pencil, Trash2 } from "lucide-react";

export const metadata = { title: "Usuário" };

/**
 * Papéis de um usuário, com a unidade e o setor de cada vínculo (docs/21, 4.2),
 * e a área que ele alcança de fato — o que vê e o que altera.
 */
export default async function UsuarioPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireUser();
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) notFound();

  const [u] = await db.select({
    id: users.id, name: users.name, email: users.email, activated: users.activated, isSuper: users.isSuperAdmin,
  }).from(users).where(and(eq(users.id, userId), eq(users.organizationId, s.orgId), isNull(users.deletedAt)));
  if (!u) notFound();

  const daOrg = (t: typeof locations | typeof departments | typeof roles) =>
    and(eq(t.organizationId, s.orgId), isNull(t.deletedAt));

  const [vinculos, papeis, locais, setores, podeAlterar] = await Promise.all([
    vinculosDoUsuario(s.orgId, userId),
    db.select({ id: roles.id, name: roles.name }).from(roles).where(daOrg(roles)).orderBy(asc(roles.name)),
    db.select({ id: locations.id, name: locations.name }).from(locations).where(daOrg(locations)).orderBy(asc(locations.name)),
    db.select({ id: departments.id, name: departments.name }).from(departments).where(daOrg(departments)).orderBy(asc(departments.name)),
    can(s, "user:update"),
  ]);
  const escopo = await escopoDe({ userId: u.id, orgId: s.orgId, isSuperAdmin: u.isSuper, name: u.name, email: u.email });
  const area = await descreverEscopo(s.orgId, escopo);
  const proprio = u.id === s.userId && !s.isSuperAdmin;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config/usuarios" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Usuários
        </Link>
        <h1 className="text-xl font-bold">{u.name}</h1>
        <p className="text-sm text-muted-foreground">
          {u.email} · {u.activated ? "ativo" : "inativo"}{u.isSuper && " · super-admin"}
        </p>
      </div>

      {sp.erro && <Alert>{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}

      <Card className="p-4">
        <h2 className="font-semibold">Área que alcança</h2>
        {area.length === 0 ? (
          <p className="mt-1 text-sm">A organização inteira, para ver e alterar (dentro das permissões dos papéis).</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {area.map((a, i) => (
              <li key={i} className="flex items-center gap-2">
                {a.endsWith("(somente leitura)")
                  ? <Badge color="#d97706"><Eye size={11} /> vê</Badge>
                  : <Badge color="#16a34a"><Pencil size={11} /> vê e altera</Badge>}
                <span>{a.replace(" (somente leitura)", "")}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b px-4 py-3">
          <h2 className="font-semibold">Papéis</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            O papel diz o que a pessoa pode fazer. A <b>unidade</b> limita tudo a uma filial; o <b>setor</b>
            limita o que ela <b>altera</b> — ela continua vendo o que o papel deixa ver.
          </p>
        </div>
        {vinculos.length === 0 ? (
          <p className="px-4 py-4 text-sm text-muted-foreground">Sem papel: não abre nenhum módulo.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Papel</th>
                <th scope="col" className="px-3 py-2 font-medium">Unidade</th>
                <th scope="col" className="px-3 py-2 font-medium">Setor</th>
                <th scope="col" className="px-3 py-2 font-medium"><span className="sr-only">Retirar</span></th>
              </tr>
            </thead>
            <tbody>
              {vinculos.map((v) => (
                <tr key={v.roleId} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">{v.papel}</td>
                  <td className="px-3 py-2">{v.unidade ?? <span className="text-muted-foreground">todas</span>}</td>
                  <td className="px-3 py-2">{v.setor ?? <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-3 py-2 text-right">
                    {podeAlterar && !proprio && (
                      <form action={removerVinculoAction}>
                        <input type="hidden" name="userId" value={u.id} />
                        <input type="hidden" name="roleId" value={v.roleId} />
                        <Button variant="ghost" size="sm" type="submit" className="text-destructive hover:bg-destructive/10">
                          <Trash2 size={14} /> Retirar
                        </Button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {podeAlterar && (proprio ? (
          <p className="border-t px-4 py-3 text-sm text-muted-foreground">
            Seus próprios papéis são alterados por outro administrador.
          </p>
        ) : (
          <form action={salvarVinculoAction} className="flex flex-wrap items-end gap-3 border-t p-4">
            <input type="hidden" name="userId" value={u.id} />
            <Field label="Papel" htmlFor="roleId" required>
              <Select id="roleId" name="roleId" defaultValue="" required className="min-w-44">
                <option value="">—</option>
                {papeis.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
            <Field label="Unidade" htmlFor="locationId" hint="Opcional. Limita tudo a esta filial.">
              <Select id="locationId" name="locationId" defaultValue="" className="min-w-44">
                <option value="">— todas —</option>
                {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Field label="Setor" htmlFor="departmentId" hint="Opcional. Onde a pessoa altera.">
              <Select id="departmentId" name="departmentId" defaultValue="" className="min-w-44">
                <option value="">—</option>
                {setores.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </Field>
            <Button type="submit">Salvar papel</Button>
          </form>
        ))}
      </Card>
    </div>
  );
}
