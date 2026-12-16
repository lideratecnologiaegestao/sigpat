import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { maintenances, assets, suppliers } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { alcancaManutencao } from "@/modules/escopo";
import { getOrgSettings } from "@/modules/org-settings";
import { Badge, Button, Card } from "@/components/ui";
import { formatDateTime, formatBRL } from "@/lib/utils";
import { setStatusAction, deactivateMaintenanceAction } from "../actions";
import { MAINT_STATUS, MAINT_TYPE } from "../labels";
import { ChevronLeft, Trash2 } from "lucide-react";

const NEXT: { status: "scheduled" | "in_progress" | "done" | "canceled"; label: string }[] = [
  { status: "in_progress", label: "Iniciar" },
  { status: "done", label: "Concluir" },
  { status: "canceled", label: "Cancelar" },
  { status: "scheduled", label: "Reagendar" },
];

export default async function ManutencaoFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const [m] = await db
    .select({
      id: maintenances.id, title: maintenances.title, type: maintenances.maintenanceType, status: maintenances.status,
      cost: maintenances.cost, start: maintenances.startDate, expected: maintenances.expectedCompletionDate,
      done: maintenances.completionDate, warranty: maintenances.isWarranty, notes: maintenances.notes,
      itemId: maintenances.itemId, asset: assets.name, tag: assets.assetTag, supplier: suppliers.name,
    })
    .from(maintenances)
    .leftJoin(assets, and(eq(maintenances.itemType, "asset"), eq(assets.id, maintenances.itemId), eq(assets.organizationId, maintenances.organizationId)))
    .leftJoin(suppliers, eq(suppliers.id, maintenances.supplierId))
    .where(and(eq(maintenances.id, Number(id)), eq(maintenances.organizationId, s.orgId)));
  if (!m) notFound();
  // a ordem herda a área do bem ou veículo que conserta
  if (!(await alcancaManutencao(s.orgId, abrangencia, m.id))) notFound();
  const settings = await getOrgSettings(s.orgId);

  const st = MAINT_STATUS[m.status];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/manutencao" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Manutenção
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{m.title}</h1>
          <Badge color={st.color}>{st.label}</Badge>
          <div className="ml-auto">
            <form action={deactivateMaintenanceAction}>
              <input type="hidden" name="id" value={m.id} />
              <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button>
            </form>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {[
              ["Ativo", m.asset ? `${m.asset} (${m.tag})` : null],
              ["Tipo", MAINT_TYPE[m.type] ?? m.type],
              ["Fornecedor", m.supplier],
              ...(settings.showValues ? [["Custo", m.cost ? formatBRL(m.cost) : null]] : []),
              ["Início", m.start ? formatDateTime(m.start) : null],
              ["Previsão", m.expected ? formatDateTime(m.expected) : null],
              ["Conclusão", m.done ? formatDateTime(m.done) : null],
              ["Garantia", m.warranty ? "Sim" : "Não"],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{(v as string) ?? "—"}</dd>
              </div>
            ))}
          </dl>
          {m.notes && <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{m.notes}</p>}
          {m.asset && <Link href={`/ativos/${m.itemId}`} className="mt-3 inline-block text-sm text-primary hover:underline">Ver ativo →</Link>}
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Mudar situação</h2>
          <div className="flex flex-col gap-2">
            {NEXT.filter((n) => n.status !== m.status).map((n) => (
              <form key={n.status} action={setStatusAction}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="status" value={n.status} />
                <Button type="submit" variant="outline" className="w-full justify-start">{n.label}</Button>
              </form>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
