import Link from "next/link";
import { and, eq, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { maintenances, assets } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { condicaoManutencao } from "@/modules/escopo";
import { rotulosDe } from "@/modules/tipos";
import { getOrgSettings } from "@/modules/org-settings";
import { Badge, Button, Card } from "@/components/ui";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { Wrench, Plus, CalendarClock } from "lucide-react";
import { MAINT_STATUS } from "./labels";
import { formatBRL } from "@/lib/utils";

export default async function ManutencaoPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const MAINT_TYPE = await rotulosDe(s.orgId, "maintenance_type");
  const page = pageFrom(pageParam);
  const settings = await getOrgSettings(s.orgId);
  // a ordem não tem local próprio: herda o do bem ou veículo que conserta
  const escopo = and(eq(maintenances.organizationId, s.orgId), isNull(maintenances.deletedAt),
    condicaoManutencao(abrangencia));

  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: maintenances.id, title: maintenances.title, type: maintenances.maintenanceType,
      status: maintenances.status, cost: maintenances.cost, itemId: maintenances.itemId,
      asset: assets.name, tag: assets.assetTag, start: maintenances.startDate,
    })
      .from(maintenances)
      .leftJoin(assets, and(eq(maintenances.itemType, "asset"), eq(assets.id, maintenances.itemId), eq(assets.organizationId, maintenances.organizationId)))
      .where(escopo)
      .orderBy(desc(maintenances.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(maintenances).where(escopo),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Manutenção</h1>
          <p className="text-sm text-muted-foreground">{total} ordem(ns) de manutenção.</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button asChild variant="outline"><Link href="/manutencao/preventiva"><CalendarClock size={16} /> Preventiva</Link></Button>
          <Button asChild><Link href="/manutencao/nova"><Plus size={16} /> Nova ordem</Link></Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Título</th>
                <th scope="col" className="px-3 py-2 font-medium">Item</th>
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                {settings.showValues && <th scope="col" className="px-3 py-2 font-medium text-right">Custo</th>}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                  <Wrench className="mx-auto mb-2 opacity-50" /> Nenhuma ordem. Clique em “Nova ordem”.
                </td></tr>
              )}
              {rows.map((r) => {
                const st = MAINT_STATUS[r.status];
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium"><Link href={`/manutencao/${r.id}`} className="hover:underline">{r.title}</Link></td>
                    <td className="px-3 py-2 text-muted-foreground">{r.asset ? <>{r.asset} <span className="font-mono text-xs">{r.tag}</span></> : "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{MAINT_TYPE[r.type] ?? r.type}</td>
                    <td className="px-3 py-2"><Badge color={st.color}>{st.label}</Badge></td>
                    {settings.showValues && <td className="px-3 py-2 text-right tabular-nums">{formatBRL(r.cost)}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Paginacao base="/manutencao" page={page} total={total} />
    </div>
  );
}
