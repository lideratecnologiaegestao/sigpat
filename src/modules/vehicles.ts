import "server-only";
import { and, eq } from "drizzle-orm";
import { vehicles, vehicleFuelings } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type VehicleInput = {
  plate: string; renavam?: string | null; chassi?: string | null; brand?: string | null; model?: string | null;
  yearManufacture?: number | null; yearModel?: number | null; color?: string | null;
  fuel?: string | null; category?: string | null; odometer?: number | null;
  crlvExpiry?: Date | null; insuranceExpiry?: Date | null; notes?: string | null;
  categoryId?: number | null; subcategoryId?: number | null;
};

const clean = (d: VehicleInput) => ({
  plate: d.plate.toUpperCase(),
  renavam: d.renavam || null, chassi: d.chassi || null, brand: d.brand || null, model: d.model || null,
  yearManufacture: d.yearManufacture ?? null, yearModel: d.yearModel ?? null, color: d.color || null,
  fuel: (d.fuel || "flex") as VehicleInput["fuel"], category: (d.category || "car") as VehicleInput["category"],
  odometer: d.odometer ?? 0, crlvExpiry: d.crlvExpiry ?? null, insuranceExpiry: d.insuranceExpiry ?? null, notes: d.notes || null,
  categoryId: d.categoryId ?? null, subcategoryId: d.subcategoryId ?? null,
});

export async function createVehicle(ctx: AuditContext, data: VehicleInput) {
  return withAudit(ctx, async (tx) => {
    const [v] = await tx.insert(vehicles).values({
      organizationId: ctx.orgId!, ...clean(data), createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any).returning({ id: vehicles.id });
    return v.id;
  });
}

export async function updateVehicle(ctx: AuditContext, id: number, data: VehicleInput) {
  return withAudit(ctx, async (tx) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await tx.update(vehicles).set({ ...clean(data), updatedAt: new Date(), updatedBy: ctx.userId ?? null } as any)
      .where(and(eq(vehicles.id, id), eq(vehicles.organizationId, ctx.orgId!)));
  });
}

export async function addFueling(
  ctx: AuditContext,
  input: { vehicleId: number; odometer?: number | null; liters?: number | null; pricePerLiter?: number | null; station?: string | null },
) {
  return withAudit(ctx, async (tx) => {
    const total = input.liters != null && input.pricePerLiter != null ? input.liters * input.pricePerLiter : null;
    await tx.insert(vehicleFuelings).values({
      organizationId: ctx.orgId!, vehicleId: input.vehicleId,
      odometer: input.odometer ?? null,
      liters: input.liters != null ? String(input.liters) : null,
      pricePerLiter: input.pricePerLiter != null ? String(input.pricePerLiter) : null,
      total: total != null ? String(total) : null,
      station: input.station || null,
      driverId: ctx.userId ?? null, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
    // atualiza hodômetro do veículo, se maior
    if (input.odometer != null) {
      await tx.update(vehicles).set({ odometer: input.odometer, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(and(eq(vehicles.id, input.vehicleId), eq(vehicles.organizationId, ctx.orgId!)));
    }
  });
}

export async function setDriver(ctx: AuditContext, vehicleId: number, driverId: number | null) {
  return withAudit(ctx, async (tx) => {
    await tx.update(vehicles).set({ driverId, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.organizationId, ctx.orgId!)));
  });
}

export async function softDeleteVehicle(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(vehicles).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(vehicles.id, id), eq(vehicles.organizationId, ctx.orgId!)));
  });
}
