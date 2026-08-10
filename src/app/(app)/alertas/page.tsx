import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { computeAlerts, type Alert } from "@/modules/alerts";
import { Card } from "@/components/ui";
import { Clock, PackageMinus, KeyRound, Wrench, Building2, CheckCircle2 } from "lucide-react";

function Section({ title, icon: Icon, color, items }: { title: string; icon: React.ComponentType<{ size?: number }>; color: string; items: Alert[] }) {
  if (items.length === 0) return null;
  return (
    <Card className="overflow-hidden">
      <h2 className="flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold" style={{ color }}>
        <Icon size={16} /> {title} <span className="ml-1 rounded-full bg-muted px-2 text-xs text-foreground">{items.length}</span>
      </h2>
      <ul className="divide-y text-sm">
        {items.map((a) => (
          <li key={a.id} className="px-4 py-2">
            <Link href={a.href} className="flex items-center justify-between gap-3 hover:underline">
              <span className="font-medium">{a.title}</span>
              <span className="text-xs text-muted-foreground">{a.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default async function AlertasPage() {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  // A tela fala com uma pessoa: mostra só as pendências da área dela.
  const a = await computeAlerts(s.orgId, abrangencia);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Central de alertas</h1>
        <p className="text-sm text-muted-foreground">{a.total} pendência(s) que precisam de atenção.</p>
      </div>

      {a.total === 0 ? (
        <Card className="flex flex-col items-center gap-2 p-10 text-center text-muted-foreground">
          <CheckCircle2 className="text-green-600" /> Tudo em ordem — nenhum alerta.
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Devoluções atrasadas" icon={Clock} color="#dc2626" items={a.overdueCheckins} />
          <Section title="Estoque baixo" icon={PackageMinus} color="#d97706" items={a.lowStock} />
          <Section title="Licenças vencendo (30 dias)" icon={KeyRound} color="#2563eb" items={a.expiringLicenses} />
          <Section title="Manutenções atrasadas" icon={Wrench} color="#7c3aed" items={a.overdueMaintenance} />
          <Section title="Contratos de aluguel (60 dias)" icon={Building2} color="#b45309" items={a.contratosDeAluguel} />
        </div>
      )}
    </div>
  );
}
