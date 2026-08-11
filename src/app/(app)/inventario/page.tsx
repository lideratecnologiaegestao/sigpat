import Link from "next/link";
import { and, eq, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { inventorySessions, inventoryCounts } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { condicaoDeEscopo } from "@/modules/escopo";
import { contextoAtivo, locaisParaEscolha } from "@/modules/contexto";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { Field, Input, Select } from "@/components/form";
import { createSessionAction } from "./actions";
import { formatDateTime } from "@/lib/utils";
import { ClipboardList } from "lucide-react";

const STATUS: Record<string, { label: string; color: string }> = {
  counting: { label: "Em contagem", color: "#2563eb" },
  reconciling: { label: "Conciliação", color: "#d97706" },
  closed: { label: "Fechada", color: "#6b7280" },
};

export default async function InventarioPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(pageParam);
  // a sessão pertence ao local que ela varre; sem local definido, ela é geral
  // e só quem enxerga tudo a alcança
  const escopo = and(eq(inventorySessions.organizationId, s.orgId), isNull(inventorySessions.deletedAt),
    condicaoDeEscopo(abrangencia, { locationId: inventorySessions.scopeLocationId }));

  const [sessions, locs, [{ total: totalSessoes }]] = await Promise.all([
    db.select({
      id: inventorySessions.id, name: inventorySessions.name, status: inventorySessions.status,
      startedAt: inventorySessions.startedAt,
      total: sql<number>`count(${inventoryCounts.id})`,
      found: sql<number>`count(*) filter (where ${inventoryCounts.status} = 'found')`,
    })
      .from(inventorySessions)
      .leftJoin(inventoryCounts, eq(inventoryCounts.sessionId, inventorySessions.id))
      .where(escopo)
      .groupBy(inventorySessions.id)
      .orderBy(desc(inventorySessions.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    // A contagem é da unidade em que a pessoa está: a lista traz os locais
    // dela, e não a rede inteira.
    contextoAtivo(s, abrangencia).then((ctx) => locaisParaEscolha(s.orgId, abrangencia, ctx.locationId)),
    db.select({ total: sql<number>`count(*)::int` }).from(inventorySessions).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Inventário</h1>
        <p className="text-sm text-muted-foreground">Sessões de contagem de patrimônio.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Sessão</th>
                <th scope="col" className="px-3 py-2 font-medium">Progresso</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                <th scope="col" className="px-3 py-2 font-medium">Início</th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 && (
                <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                  <ClipboardList className="mx-auto mb-2 opacity-50" /> Nenhuma sessão. Crie uma ao lado.
                </td></tr>
              )}
              {sessions.map((x) => {
                const total = Number(x.total), found = Number(x.found);
                const pct = total ? Math.round((found / total) * 100) : 0;
                const st = STATUS[x.status];
                return (
                  <tr key={x.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium"><Link href={`/inventario/${x.id}`} className="hover:underline">{x.name}</Link></td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                          <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs tabular-nums text-muted-foreground">{found}/{total}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2"><Badge color={st.color}>{st.label}</Badge></td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(x.startedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </Card>
        <Paginacao base="/inventario" page={page} total={totalSessoes} />
        </div>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Nova sessão</h2>
          <form action={createSessionAction} className="flex flex-col gap-3">
            <Field label="Nome" htmlFor="name" required><Input id="name" name="name" required placeholder="Ex.: Inventário Sala 101" /></Field>
            <Field label="Escopo (local)" htmlFor="scopeLocationId" hint="Em branco = toda a organização.">
              <Select id="scopeLocationId" name="scopeLocationId" defaultValue="">
                <option value="">Toda a organização</option>
                {locs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Button type="submit">Iniciar contagem</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
