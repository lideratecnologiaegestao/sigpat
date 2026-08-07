import Link from "next/link";
import { and, eq, isNull, asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { maintenanceSchedules, assets } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { createScheduleAction, completeScheduleAction, deleteScheduleAction } from "./actions";
import { ChevronLeft, CalendarClock } from "lucide-react";

const IT: Record<string, string> = { days: "dias", km: "km", hours: "horas" };

export default async function PreventivaPage() {
  const s = await requireUser();
  const [rows, assetOptions] = await Promise.all([
    db.select({
      id: maintenanceSchedules.id, title: maintenanceSchedules.title, it: maintenanceSchedules.intervalType,
      iv: maintenanceSchedules.intervalValue, next: maintenanceSchedules.nextDueAt, last: maintenanceSchedules.lastDoneAt,
      asset: assets.name, tag: assets.assetTag,
    }).from(maintenanceSchedules).leftJoin(assets, eq(assets.id, maintenanceSchedules.itemId))
      .where(and(eq(maintenanceSchedules.organizationId, s.orgId), isNull(maintenanceSchedules.deletedAt)))
      .orderBy(desc(maintenanceSchedules.id)),
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag }).from(assets)
      .where(and(eq(assets.organizationId, s.orgId), isNull(assets.deletedAt))).orderBy(asc(assets.name)),
  ]);
  const now = Date.now();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/manutencao" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Manutenção</Link>
        <h1 className="text-xl font-bold">Manutenção preventiva</h1>
        <p className="text-sm text-muted-foreground">Planos recorrentes por dias, km ou horas.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-0 lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-3 py-2 font-medium">Plano</th><th className="px-3 py-2 font-medium">Intervalo</th>
              <th className="px-3 py-2 font-medium">Próximo</th><th className="px-3 py-2 font-medium text-right">Ações</th>
            </tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground"><CalendarClock className="mx-auto mb-2 opacity-50" /> Nenhum plano.</td></tr>}
              {rows.map((r) => {
                const overdue = r.next && new Date(r.next).getTime() < now;
                return (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="px-3 py-2"><div className="font-medium">{r.title}</div><div className="text-xs text-muted-foreground">{r.asset} {r.tag}</div></td>
                    <td className="px-3 py-2 text-muted-foreground">a cada {r.iv} {IT[r.it]}</td>
                    <td className="px-3 py-2">{r.next ? (overdue ? <Badge color="#dc2626">Vencido · {formatDateTime(r.next)}</Badge> : <span className="text-xs">{formatDateTime(r.next)}</span>) : "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-1">
                        <form action={completeScheduleAction}><input type="hidden" name="id" value={r.id} /><Button variant="ghost" size="sm" className="text-green-600" type="submit">Concluir</Button></form>
                        <form action={deleteScheduleAction}><input type="hidden" name="id" value={r.id} /><Button variant="ghost" size="sm" className="text-destructive" type="submit">Remover</Button></form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Novo plano</h2>
          <form action={createScheduleAction} className="flex flex-col gap-2">
            <Field label="Título" htmlFor="title" required><Input id="title" name="title" required placeholder="Ex.: Troca de óleo" /></Field>
            <Field label="Ativo" htmlFor="itemId" required>
              <Select id="itemId" name="itemId" required defaultValue=""><option value="" disabled>Selecione…</option>
                {assetOptions.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.tag})</option>)}</Select>
            </Field>
            <div className="flex gap-2">
              <Field label="A cada" htmlFor="intervalValue"><Input id="intervalValue" name="intervalValue" type="number" min="1" defaultValue="90" /></Field>
              <Field label="Unidade" htmlFor="intervalType"><Select id="intervalType" name="intervalType" defaultValue="days"><option value="days">dias</option><option value="km">km</option><option value="hours">horas</option></Select></Field>
            </div>
            <Field label="Próximo vencimento" htmlFor="nextDueAt"><Input id="nextDueAt" name="nextDueAt" type="date" /></Field>
            <Button type="submit" size="sm">Criar plano</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
