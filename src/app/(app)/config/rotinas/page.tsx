import Link from "next/link";
import { and, eq, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { webhooks, webhookDeliveries } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Badge, Button, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { runJobsAction, testWebhookAction } from "./actions";
import { ChevronLeft, Play, Send, Webhook, Info } from "lucide-react";

export default async function RotinasPage() {
  const s = await requireUser();
  const [hooks, deliveries] = await Promise.all([
    db.select().from(webhooks).where(and(eq(webhooks.organizationId, s.orgId), isNull(webhooks.deletedAt))),
    db.select({ id: webhookDeliveries.id, event: webhookDeliveries.event, code: webhookDeliveries.statusCode, ok: webhookDeliveries.success, at: webhookDeliveries.attemptedAt })
      .from(webhookDeliveries).where(eq(webhookDeliveries.organizationId, s.orgId)).orderBy(desc(webhookDeliveries.id)).limit(20),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Configurações</Link>
        <h1 className="text-xl font-bold">Rotinas & Integrações</h1>
        <p className="text-sm text-muted-foreground">Execução das rotinas (notificações, webhooks) e diagnóstico.</p>
      </div>

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div>
          <h2 className="text-sm font-semibold">Executar rotinas agora</h2>
          <p className="text-xs text-muted-foreground">Gera notificações a partir dos alertas e dispara webhooks inscritos.</p>
        </div>
        <form action={runJobsAction} className="ml-auto"><Button type="submit"><Play size={16} /> Executar</Button></form>
      </Card>

      <Card className="flex items-start gap-2 p-4 text-sm text-muted-foreground">
        <Info size={16} className="mt-0.5 shrink-0" />
        <div>
          Para execução automática, agende um <b>cron</b> externo chamando <code className="font-mono text-xs">POST /api/cron/run</code> com o cabeçalho <code className="font-mono text-xs">x-cron-secret</code>.
          Na Fase 4 completa, isso roda num worker BullMQ.
        </div>
      </Card>

      <Card className="overflow-hidden">
        <h2 className="flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold"><Webhook size={16} /> Webhooks</h2>
        <ul className="divide-y text-sm">
          {hooks.length === 0 && <li className="px-4 py-3 text-muted-foreground">Nenhum webhook. Cadastre em Configurações → Webhooks.</li>}
          {hooks.map((h) => (
            <li key={h.id} className="flex items-center gap-3 px-4 py-2">
              <div className="min-w-0">
                <div className="font-medium">{h.name} {!h.active && <Badge color="#6b7280">inativo</Badge>}</div>
                <div className="truncate text-xs text-muted-foreground">{h.url}</div>
              </div>
              <form action={testWebhookAction} className="ml-auto"><input type="hidden" name="id" value={h.id} /><Button variant="outline" size="sm" type="submit"><Send size={14} /> Testar</Button></form>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="overflow-hidden">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Entregas recentes</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-3 py-2 font-medium">Evento</th><th className="px-3 py-2 font-medium">Status</th><th className="px-3 py-2 font-medium">Quando</th>
          </tr></thead>
          <tbody>
            {deliveries.length === 0 && <tr><td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">Nenhuma entrega ainda.</td></tr>}
            {deliveries.map((d) => (
              <tr key={d.id} className="border-b last:border-0">
                <td className="px-3 py-2 font-mono text-xs">{d.event}</td>
                <td className="px-3 py-2">{d.ok ? <Badge color="#16a34a">OK {d.code}</Badge> : <Badge color="#dc2626">Falhou {d.code ?? ""}</Badge>}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(d.at)}</td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
