import Link from "next/link";
import { and, eq, inArray, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { realEstate } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { escopoDe_ } from "@/modules/escopo";
import { recorteDaUnidade } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { opcoesDe, rotulosDe } from "@/modules/tipos";
import { getOrgSettings } from "@/modules/org-settings";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { Building2, Plus } from "lucide-react";
import { formatBRL, formatValor } from "@/lib/utils";


export default async function ImoveisPage({ searchParams }: { searchParams: Promise<{ page?: string; todas?: string }> }) {
  const { page: pageParam, todas } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  // rótulos e cores das listas do cadastro de tipos
  const [KIND, OCC] = await Promise.all([
    rotulosDe(s.orgId, "real_estate_kind"),
    opcoesDe(s.orgId, "occupancy_type"),
  ]);
  const page = pageFrom(pageParam);
  const settings = await getOrgSettings(s.orgId);
  // o recorte do grupo entra aqui: quem só responde por uma filial
  // não vê o que é das outras
  // A lista começa pela unidade do cabeçalho; "ver toda a minha área" amplia.
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, todas);
  const escopo = and(eq(realEstate.organizationId, s.orgId), isNull(realEstate.deletedAt),
    escopoDe_.realEstate(abrangencia),
    unidade?.length ? inArray(realEstate.locationId, unidade) : undefined);

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: realEstate.id, name: realEstate.name, kind: realEstate.kind, reg: realEstate.registrationNumber,
      area: realEstate.areaTotal, venal: realEstate.venalValue, occupancy: realEstate.occupancy,
    }).from(realEstate)
      .where(escopo)
      .orderBy(desc(realEstate.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(realEstate).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Bens imóveis</h1>
          <p className="text-sm text-muted-foreground">{total} imóvel(is).</p>
        </div>
        <Button asChild className="ml-auto"><Link href="/imoveis/novo"><Plus size={16} /> Novo imóvel</Link></Button>
      </div>

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/imoveis" />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">Matrícula</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Área (m²)</th>
                {settings.showValues && <th scope="col" className="px-3 py-2 font-medium text-right">Valor venal</th>}
                <th scope="col" className="px-3 py-2 font-medium">Ocupação</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                  <Building2 className="mx-auto mb-2 opacity-50" /> Nenhum imóvel. Clique em “Novo imóvel”.
                </td></tr>
              )}
              {rows.map((r) => {
                const occ = OCC.find((o) => o.codigo === r.occupancy);
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium"><Link href={`/imoveis/${r.id}`} className="hover:underline">{r.name}</Link></td>
                    <td className="px-3 py-2 text-muted-foreground">{KIND[r.kind] ?? r.kind}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.reg ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatValor(r.area, 2)}</td>
                    {settings.showValues && <td className="px-3 py-2 text-right tabular-nums">{formatBRL(r.venal)}</td>}
                    <td className="px-3 py-2"><Badge color={occ?.cor ?? "#6b7280"}>{occ?.rotulo ?? r.occupancy}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/imoveis" page={page} total={total} extra={{ todas: todas }} />
    </div>
  );
}
