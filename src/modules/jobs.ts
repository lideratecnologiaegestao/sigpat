import "server-only";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { computeAlerts } from "./alerts";
import { dispatchEvent } from "./webhooks-dispatch";

type Note = { type: string; ref: string; title: string; body: string; href: string };

/**
 * Por quantos dias o mesmo alerta não é recriado.
 * A checagem ignora se a notificação foi lida: considerar só as não lidas fazia
 * o alerta ressurgir a cada rodada assim que alguém marcasse como lida.
 */
const DIAS_SEM_REPETIR = 7;

/** Gera notificações in-app a partir dos alertas (deduplicando por tipo+referência não lida). */
export async function generateAlertNotifications(orgId: number): Promise<number> {
  const a = await computeAlerts(orgId);
  const notes: Note[] = [
    ...a.overdueCheckins.map((x) => ({ type: "overdue_checkin", ref: `asset:${x.id}`, title: "Devolução atrasada", body: `${x.title} — ${x.detail}`, href: x.href })),
    ...a.lowStock.map((x) => ({ type: "low_stock", ref: `consumable:${x.id}`, title: "Estoque baixo", body: `${x.title} — ${x.detail}`, href: x.href })),
    ...a.expiringLicenses.map((x) => ({ type: "license_expiring", ref: `license:${x.id}`, title: "Licença vencendo", body: `${x.title} — ${x.detail}`, href: x.href })),
    ...a.overdueMaintenance.map((x) => ({ type: "maintenance_overdue", ref: `maint:${x.id}`, title: "Manutenção atrasada", body: `${x.title} — ${x.detail}`, href: x.href })),
    ...a.contratosDeAluguel.map((x) => ({ type: "rent_expiring", ref: `imovel:${x.id}`, title: "Contrato de aluguel vencendo", body: `${x.title} — ${x.detail}`, href: x.href })),
  ];

  const desde = new Date(Date.now() - DIAS_SEM_REPETIR * 864e5);
  let created = 0;
  for (const n of notes) {
    const [exists] = await db.select({ id: notifications.id }).from(notifications)
      .where(and(
        eq(notifications.organizationId, orgId),
        eq(notifications.type, n.type),
        gt(notifications.createdAt, desde),
        isNull(notifications.deletedAt),
        sql`${notifications.data}->>'ref' = ${n.ref}`,
      )).limit(1);
    if (exists) continue;

    await withAudit({ orgId, requestId: `job:${n.type}` }, async (tx) => {
      await tx.insert(notifications).values({
        organizationId: orgId, type: n.type, title: n.title, body: n.body,
        data: { ref: n.ref, href: n.href }, channel: "inapp",
      });
    });
    // dispara webhook correspondente (se houver inscrito)
    await dispatchEvent(orgId, n.type, { ref: n.ref, title: n.title, detail: n.body });
    created++;
  }
  return created;
}

/** Executa as rotinas periódicas (chamado pelo cron ou pelo botão de admin). */
export async function runJobs(orgId: number) {
  const notificationsCreated = await generateAlertNotifications(orgId);
  // o resumo por e-mail não pode derrubar a rotina se o SMTP estiver fora
  const { enviarResumoAlertas } = await import("./mail-alerts");
  const resumo = await enviarResumoAlertas(orgId).catch((e) => ({
    enviado: false, motivo: `falha no envio: ${(e as Error).message}`, destinatarios: 0,
  }));
  return { notificationsCreated, resumo };
}

/** Marca como lidas as notificações que este usuário enxerga. */
export async function markAllRead(ctx: AuditContext) {
  return withAudit(ctx, async (tx) => {
    await tx.update(notifications)
      .set({ readAt: new Date(), updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(
        eq(notifications.organizationId, ctx.orgId!),
        isNull(notifications.readAt),
        isNull(notifications.deletedAt),
        // o que este usuário enxerga: os avisos gerais e os dele — não os
        // pessoais dos outros, que antes eram marcados junto
        ctx.userId != null
          ? or(isNull(notifications.userId), eq(notifications.userId, ctx.userId))
          : isNull(notifications.userId),
      ));
  });
}
