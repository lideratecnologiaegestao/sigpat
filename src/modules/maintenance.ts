import "server-only";
import { and, eq } from "drizzle-orm";
import { maintenances, maintenanceSchedules } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export async function createSchedule(
  ctx: AuditContext,
  data: { itemId: number; title: string; intervalType: "days" | "km" | "hours"; intervalValue: number; nextDueAt?: Date | null },
) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.insert(maintenanceSchedules).values({
      organizationId: ctx.orgId!, itemType: "asset", itemId: data.itemId, title: data.title,
      intervalType: data.intervalType, intervalValue: Math.max(1, data.intervalValue),
      nextDueAt: data.nextDueAt ?? null, active: true, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: maintenanceSchedules.id });
    return r.id;
  });
}

/** Marca a preventiva como feita e avança o próximo vencimento (para tipo 'days'). */
export async function completeSchedule(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    const [sc] = await tx.select().from(maintenanceSchedules)
      .where(and(eq(maintenanceSchedules.id, id), eq(maintenanceSchedules.organizationId, ctx.orgId!)));
    if (!sc) return;
    const now = new Date();
    const next = sc.intervalType === "days" ? new Date(now.getTime() + sc.intervalValue * 864e5) : sc.nextDueAt;
    // registra uma OS concluída derivada da preventiva
    await tx.insert(maintenances).values({
      organizationId: ctx.orgId!, itemType: sc.itemType, itemId: sc.itemId, maintenanceType: "preventive",
      title: sc.title, status: "done", completionDate: now, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
    await tx.update(maintenanceSchedules)
      .set({ lastDoneAt: now, nextDueAt: next, updatedAt: now, updatedBy: ctx.userId ?? null })
      .where(eq(maintenanceSchedules.id, id));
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
