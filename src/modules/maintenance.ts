import "server-only";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { maintenances, maintenanceSchedules } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type TipoIntervalo = "days" | "months" | "km" | "hours";

export const INTERVALOS: { valor: TipoIntervalo; rotulo: string; unidade: string }[] = [
  { valor: "months", rotulo: "Meses", unidade: "mês(es)" },
  { valor: "days", rotulo: "Dias", unidade: "dia(s)" },
  { valor: "km", rotulo: "Quilômetros", unidade: "km" },
  { valor: "hours", rotulo: "Horas de uso", unidade: "hora(s)" },
];

/**
 * Soma o intervalo a uma data.
 *
 * Mês é somado como mês, não como 30 dias: quem combina "de seis em seis meses"
 * espera cair no mesmo dia do sexto mês. O `Math.min` no dia evita o escorregão
 * de 31/01 virar 03/03 — vira 28/02, que é o que se espera.
 */
export function proximaData(de: Date, tipo: TipoIntervalo, valor: number): Date | null {
  if (tipo === "days") return new Date(de.getTime() + valor * 864e5);
  if (tipo !== "months") return null; // km e horas não avançam por calendário

  const alvo = new Date(de);
  const diaOriginal = alvo.getDate();
  alvo.setDate(1);
  alvo.setMonth(alvo.getMonth() + valor);
  const ultimoDiaDoMes = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate();
  alvo.setDate(Math.min(diaOriginal, ultimoDiaDoMes));
  return alvo;
}

export async function createSchedule(
  ctx: AuditContext,
  data: {
    itemId: number; itemType?: string; title: string; maintenanceType?: string;
    intervalType: TipoIntervalo; intervalValue: number;
    nextDueAt?: Date | null; nextDueValue?: number | null;
  },
) {
  return withAudit(ctx, async (tx) => {
    // Sem data informada, a primeira conta a partir de hoje — o plano nasce
    // valendo, e não esperando alguém lembrar de preencher.
    const proxima = data.nextDueAt
      ?? (data.intervalType === "days" || data.intervalType === "months"
        ? proximaData(new Date(), data.intervalType, data.intervalValue)
        : null);

    const [r] = await tx.insert(maintenanceSchedules).values({
      organizationId: ctx.orgId!, itemType: data.itemType ?? "asset", itemId: data.itemId,
      title: data.title,
      maintenanceType: data.maintenanceType || "preventive",
      intervalType: data.intervalType, intervalValue: Math.max(1, data.intervalValue),
      nextDueAt: proxima, nextDueValue: data.nextDueValue ?? null,
      active: true, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: maintenanceSchedules.id });
    return r.id;
  });
}

/** Planos de um bem, do mais próximo de vencer ao mais distante. */
export async function planosDoItem(orgId: number, itemId: number, itemType = "asset") {
  return db.select({
    id: maintenanceSchedules.id,
    titulo: maintenanceSchedules.title,
    tipo: maintenanceSchedules.maintenanceType,
    intervaloTipo: maintenanceSchedules.intervalType,
    intervaloValor: maintenanceSchedules.intervalValue,
    proxima: maintenanceSchedules.nextDueAt,
    proximaMedida: maintenanceSchedules.nextDueValue,
    ultima: maintenanceSchedules.lastDoneAt,
    ativo: maintenanceSchedules.active,
  })
    .from(maintenanceSchedules)
    .where(and(
      eq(maintenanceSchedules.organizationId, orgId),
      eq(maintenanceSchedules.itemType, itemType),
      eq(maintenanceSchedules.itemId, itemId),
      isNull(maintenanceSchedules.deletedAt),
    ))
    .orderBy(asc(maintenanceSchedules.nextDueAt));
}

/** Marca a preventiva como feita e avança o próximo vencimento (para tipo 'days'). */
export async function completeSchedule(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    const [sc] = await tx.select().from(maintenanceSchedules)
      .where(and(eq(maintenanceSchedules.id, id), eq(maintenanceSchedules.organizationId, ctx.orgId!)));
    if (!sc) return;
    const now = new Date();
    const next = proximaData(now, sc.intervalType as TipoIntervalo, sc.intervalValue) ?? sc.nextDueAt;
    // registra uma OS concluída derivada da preventiva
    await tx.insert(maintenances).values({
      organizationId: ctx.orgId!, itemType: sc.itemType, itemId: sc.itemId,
      maintenanceType: sc.maintenanceType || "preventive",
      title: sc.title, status: "done", completionDate: now, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
    await tx.update(maintenanceSchedules)
      .set({ lastDoneAt: now, nextDueAt: next, updatedAt: now, updatedBy: ctx.userId ?? null })
      .where(and(eq(maintenanceSchedules.organizationId, ctx.orgId!), eq(maintenanceSchedules.id, id)));
  });
}

export async function softDeleteSchedule(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(maintenanceSchedules)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null })
      .where(and(eq(maintenanceSchedules.id, id), eq(maintenanceSchedules.organizationId, ctx.orgId!)));
  });
}

export type MaintenanceInput = {
  itemId: number;
  itemType?: string;
  maintenanceType: "repair" | "preventive" | "inspection" | "calibration" | "upgrade";
  title: string;
  supplierId?: number | null;
  cost?: number | null;
  startDate?: Date | null;
  expectedCompletionDate?: Date | null;
  isWarranty?: boolean;
  notes?: string | null;
};

export async function createMaintenance(ctx: AuditContext, data: MaintenanceInput) {
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.insert(maintenances).values({
      organizationId: ctx.orgId!,
      itemType: data.itemType ?? "asset",
      itemId: data.itemId,
      maintenanceType: data.maintenanceType,
      title: data.title,
      supplierId: data.supplierId ?? null,
      cost: data.cost != null ? String(data.cost) : null,
      startDate: data.startDate ?? null,
      expectedCompletionDate: data.expectedCompletionDate ?? null,
      isWarranty: data.isWarranty ?? false,
      notes: data.notes || null,
      status: "scheduled",
      createdBy: ctx.userId ?? null,
      updatedBy: ctx.userId ?? null,
    }).returning({ id: maintenances.id });
    return row.id;
  });
}

export async function setMaintenanceStatus(
  ctx: AuditContext,
  id: number,
  status: "scheduled" | "in_progress" | "done" | "canceled",
) {
  return withAudit(ctx, async (tx) => {
    await tx.update(maintenances)
      .set({
        status,
        completionDate: status === "done" ? new Date() : null,
        updatedAt: new Date(), updatedBy: ctx.userId ?? null,
      })
      .where(and(eq(maintenances.id, id), eq(maintenances.organizationId, ctx.orgId!)));
  });
}

export async function softDeleteMaintenance(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(maintenances)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(maintenances.id, id), eq(maintenances.organizationId, ctx.orgId!)));
  });
}
