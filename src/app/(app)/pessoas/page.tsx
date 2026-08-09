import Link from "next/link";
import { and, eq, isNull, asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { people, departments, assets } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { escopoDe_ } from "@/modules/escopo";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { rotulosDe } from "@/modules/tipos";
import { Users, Plus } from "lucide-react";


export default async function PessoasPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(pageParam);
  // o recorte do grupo entra aqui: quem só responde por uma filial
  // não vê o que é das outras
  const escopo = and(eq(people.organizationId, s.orgId), isNull(people.deletedAt),
    escopoDe_.people(abrangencia));

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: people.id, name: people.name, type: people.type, document: people.document,
      phone: people.phone, dept: departments.name,
      bens: sql<number>`(select count(*) from assets a where a.assigned_to_type='person' and a.assigned_to_id=${people.id} and a.deleted_at is null)`,
    })
      .from(people).leftJoin(departments, eq(departments.id, people.departmentId))
      .where(escopo)
      .orderBy(asc(people.name))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(people).where(escopo),
  ]);

  // rótulos vêm do cadastro de tipos; inclui os desativados, para quem já
  // foi gravado continuar aparecendo com o nome certo
  const TYPE = await rotulosDe(s.orgId, "person_type");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Pessoas</h1>
          <p className="text-sm text-muted-foreground">{total} pessoa(s) cadastrada(s).</p>
        </div>
        <Button asChild className="ml-auto"><Link href="/pessoas/novo"><Plus size={16} /> Nova pessoa</Link></Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">CPF</th>
                <th scope="col" className="px-3 py-2 font-medium">Departamento</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Bens sob guarda</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                  <Users className="mx-auto mb-2 opacity-50" /> Nenhuma pessoa. Clique em “Nova pessoa”.
                </td></tr>
              )}
              {rows.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-medium"><Link href={`/pessoas/${p.id}`} className="hover:underline">{p.name}</Link></td>
                  <td className="px-3 py-2 text-muted-foreground">{TYPE[p.type] ?? p.type}</td>
                  <td className="px-3 py-2 text-muted-foreground">{p.document ?? "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{p.dept ?? "—"}</td>
                  <td className="px-3 py-2 text-right">
                    {Number(p.bens) > 0 ? <Badge color="#2563eb">{Number(p.bens)}</Badge> : <span className="text-muted-foreground">0</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/pessoas" page={page} total={total} />
    </div>
  );
}
