import Link from "next/link";
import { and, eq, isNull, or, desc } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Button, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { markReadAction, markAllReadAction, generateAction } from "./actions";
import { BellRing, CheckCheck, RefreshCw } from "lucide-react";

export default async function NotificacoesPage() {
  const s = await requireUser();
  const rows = await db.select().from(notifications)
    .where(and(
      eq(notifications.organizationId, s.orgId),
      isNull(notifications.deletedAt),
      or(isNull(notifications.userId), eq(notifications.userId, s.userId)),
    ))
    .orderBy(desc(notifications.id)).limit(100);
  const unread = rows.filter((r) => !r.readAt).length;
  const podeGerar = await can(s, "org:manage");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Notificações</h1>
          <p className="text-sm text-muted-foreground">{unread} não lida(s) de {rows.length}.</p>
        </div>
        <div className="ml-auto flex gap-2">
          {podeGerar && <form action={generateAction}><Button variant="outline" size="sm" type="submit"><RefreshCw size={14} /> Gerar agora</Button></form>}
          {unread > 0 && <form action={markAllReadAction}><Button variant="outline" size="sm" type="submit"><CheckCheck size={14} /> Marcar todas</Button></form>}
        </div>
      </div>

      <Card className="overflow-hidden">
        <ul className="divide-y text-sm">
          {rows.length === 0 && (
            <li className="flex flex-col items-center gap-2 px-4 py-10 text-center text-muted-foreground">
              <BellRing className="opacity-50" /> Nenhuma notificação. Clique em “Gerar agora” para criar a partir dos alertas.
            </li>
          )}
          {rows.map((n) => {
            const href = (n.data as { href?: string } | null)?.href;
            return (
              <li key={n.id} className={`flex items-center gap-3 px-4 py-3 ${n.readAt ? "" : "bg-accent/40"}`}>
                {!n.readAt && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="não lida" />}
                <div className="min-w-0">
                  <div className="font-medium">{href ? <Link href={href} className="hover:underline">{n.title}</Link> : n.title}</div>
                  <div className="text-xs text-muted-foreground">{n.body}</div>
                </div>
                <span className="ml-auto text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</span>
                {!n.readAt && (
                  <form action={markReadAction}><input type="hidden" name="id" value={n.id} /><Button variant="ghost" size="sm" type="submit">Lida</Button></form>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
