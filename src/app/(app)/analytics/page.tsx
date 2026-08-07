import { requireUser } from "@/lib/auth";
import { analytics } from "@/modules/analytics";
import { getOrgSettings } from "@/modules/org-settings";
import { Card, StatCard } from "@/components/ui";

const BRL = (v: string | number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(v));

function Bars({ data, accent = "hsl(var(--primary))" }: { data: { label: string; value: number; color?: string }[]; accent?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex flex-col gap-2">
      {data.length === 0 && <p className="text-sm text-muted-foreground">Sem dados.</p>}
      {data.map((d) => (
        <div key={d.label} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-2 text-sm">
          <span className="truncate text-muted-foreground">{d.label}</span>
          <span className="h-4 rounded bg-muted">
            <span className="block h-full rounded" style={{ width: `${(d.value / max) * 100}%`, background: d.color ?? accent, minWidth: d.value > 0 ? "2px" : 0 }} />
          </span>
          <span className="text-right tabular-nums font-medium">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

export default async function AnalyticsPage() {
  const s = await requireUser();
  const [a, settings] = await Promise.all([analytics(s.orgId), getOrgSettings(s.orgId)]);
  const total = Number(a.kpi.totalAssets);
  const inUse = Number(a.kpi.inUse);
  const util = total ? Math.round((inUse / total) * 100) : 0;
  const patrimonio = Number(a.value.assetsValue) + Number(a.value.realEstateValue);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold">Analytics & BI</h1>
        <p className="text-sm text-muted-foreground">Indicadores e distribuição do patrimônio.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {settings.showValues
          ? <StatCard label="Patrimônio total" value={BRL(patrimonio)} hint="ativos + imóveis" />
          : <StatCard label="Total de ativos" value={total} hint="cadastrados" />}
        <StatCard label="Taxa de uso" value={`${util}%`} hint={`${inUse} de ${total} em uso`} />
        <StatCard label="Veículos" value={Number(a.kpi.vehicles)} hint="frota" />
        {settings.showValues
          ? <StatCard label="Custo de manutenção" value={BRL(a.value.maintenanceCost)} hint="acumulado" />
          : <StatCard label="Imóveis" value={Number(a.kpi.properties)} hint="bens imóveis" />}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-4 text-sm font-semibold">Ativos por categoria</h2>
          <Bars data={a.byCategory} />
        </Card>
        <Card className="p-4">
          <h2 className="mb-4 text-sm font-semibold">Ativos por status</h2>
          <Bars data={a.byStatus} />
        </Card>
      </div>

      <Card className="p-4">
        <h2 className="mb-4 text-sm font-semibold">Movimentações por mês (6 meses)</h2>
        <Bars data={a.byMonth} accent="#0d9488" />
      </Card>
    </div>
  );
}
