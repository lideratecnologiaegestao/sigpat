import Link from "next/link";
import { and, eq, inArray, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { consumables, categories, locations } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { escopoDe_ } from "@/modules/escopo";
import { recorteDaUnidade } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { Boxes, Plus, AlertTriangle } from "lucide-react";

export default async function AlmoxarifadoPage({ searchParams }: { searchParams: Promise<{ page?: string; todas?: string }> }) {
  const { page: pageParam, todas } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(pageParam);
  // o recorte do grupo entra aqui: quem só responde por uma filial
  // não vê o que é das outras
  // Estoque fica numa prateleira: a lista começa pela unidade do cabeçalho.
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, todas);
  const escopo = and(eq(consumables.organizationId, s.orgId), isNull(consumables.deletedAt),
    escopoDe_.consumables(abrangencia),
    unidade?.length ? inArray(consumables.locationId, unidade) : undefined);

  // o total e o "estoque baixo" contam o acervo inteiro, não apenas a página exibida
  const [rows, [{ total, low }]] = await Promise.all([
    db.select({
      id: consumables.id, name: consumables.name, unit: consumables.unit,
      qty: consumables.qty, minQty: consumables.minQty,
      category: categories.name, location: locations.name,
    })
      .from(consumables)
      .leftJoin(categories, eq(categories.id, consumables.categoryId))
      .leftJoin(locations, eq(locations.id, consumables.locationId))
      .where(escopo)
      .orderBy(desc(consumables.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({
      total: sql<number>`count(*)::int`,
      low: sql<number>`count(*) filter (where ${consumables.qty} <= ${consumables.minQty})::int`,
    }).from(consumables).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Almoxarifado</h1>
          <p className="text-sm text-muted-foreground">
            {total} item(ns){low > 0 && <span className="text-destructive"> · {low} com estoque baixo</span>}.
          </p>
        </div>
        <Button asChild className="ml-auto"><Link href="/almoxarifado/novo"><Plus size={16} /> Novo item</Link></Button>
      </div>

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/almoxarifado" />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Item</th>
                <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                <th scope="col" className="px-3 py-2 font-medium">Local</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Saldo</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Mínimo</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                  <Boxes className="mx-auto mb-2 opacity-50" /> Nenhum item. Clique em “Novo item”.
                </td></tr>
              )}
              {rows.map((r) => {
                const isLow = r.qty <= r.minQty;
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">
                      <Link href={`/almoxarifado/${r.id}`} className="hover:underline">{r.name}</Link>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{r.category ?? "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.location ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums font-medium">{r.qty} <span className="text-xs text-muted-foreground">{r.unit}</span></td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{r.minQty}</td>
                    <td className="px-3 py-2">
                      {isLow
                        ? <Badge color="#d97706"><AlertTriangle size={12} /> Estoque baixo</Badge>
                        : <Badge color="#16a34a">OK</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/almoxarifado" page={page} total={total} extra={{ todas }} />
    </div>
  );
}
