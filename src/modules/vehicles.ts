import "server-only";
import { exigirDaOrganizacao } from "@/lib/da-organizacao";
import { and, eq } from "drizzle-orm";
import { vehicles, vehicleFuelings, users } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type VehicleInput = {
  plate: string; assetTag?: string | null;
  renavam?: string | null; chassi?: string | null; brand?: string | null; model?: string | null;
  yearManufacture?: number | null; yearModel?: number | null; color?: string | null;
  fuel?: string | null; category?: string | null; odometer?: number | null;
  crlvExpiry?: Date | null; insuranceExpiry?: Date | null; notes?: string | null;
  categoryId?: number | null; subcategoryId?: number | null;
  /** Unidade a que o veículo pertence — herdada do contexto de trabalho. */
  locationId?: number | null;
  // operação
  situacao?: string | null; loanable?: boolean;
  cnhCategoriaExigida?: string | null;
  capacidadeTanque?: number | null; consumoReferencia?: number | null;
  // contabilidade — só chegam preenchidos quando o módulo está habilitado
  contaContabilId?: number | null; origem?: string | null;
  purchaseDate?: Date | null; purchaseCost?: number | null; valorJusto?: number | null;
  vidaUtilMeses?: number | null; valorResidual?: number | null; inicioDepreciacao?: Date | null;
};

/**
 * Campos contábeis normalizados. `undefined` (módulo desligado) não vira `null`:
 * apagaria valores já lançados de quem desligou o módulo temporariamente.
 */
function camposContabeis(d: VehicleInput) {
  const v: Record<string, unknown> = {};
  if (d.contaContabilId !== undefined) v.contaContabilId = d.contaContabilId;
  if (d.origem !== undefined && d.origem) v.origem = d.origem;
  if (d.purchaseDate !== undefined) v.purchaseDate = d.purchaseDate;
  if (d.purchaseCost !== undefined) v.purchaseCost = d.purchaseCost != null ? String(d.purchaseCost) : null;
  if (d.valorJusto !== undefined) v.valorJusto = d.valorJusto != null ? String(d.valorJusto) : null;
  if (d.vidaUtilMeses !== undefined) v.vidaUtilMeses = d.vidaUtilMeses;
  if (d.valorResidual !== undefined) v.valorResidual = d.valorResidual != null ? String(d.valorResidual) : null;
  if (d.inicioDepreciacao !== undefined) v.inicioDepreciacao = d.inicioDepreciacao;
  return v;
}

const clean = (d: VehicleInput) => ({
  plate: d.plate.toUpperCase(),
  assetTag: d.assetTag || null,
  renavam: d.renavam || null, chassi: d.chassi || null, brand: d.brand || null, model: d.model || null,
  yearManufacture: d.yearManufacture ?? null, yearModel: d.yearModel ?? null, color: d.color || null,
  fuel: (d.fuel || "flex") as VehicleInput["fuel"], category: (d.category || "car") as VehicleInput["category"],
  odometer: d.odometer ?? 0, crlvExpiry: d.crlvExpiry ?? null, insuranceExpiry: d.insuranceExpiry ?? null, notes: d.notes || null,
  categoryId: d.categoryId ?? null, subcategoryId: d.subcategoryId ?? null,
  locationId: d.locationId ?? null,
  situacao: (d.situacao || "disponivel") as "disponivel",
  loanable: d.loanable ?? true,
  cnhCategoriaExigida: d.cnhCategoriaExigida ? d.cnhCategoriaExigida.toUpperCase() : null,
  capacidadeTanque: d.capacidadeTanque != null ? String(d.capacidadeTanque) : null,
  consumoReferencia: d.consumoReferencia != null ? String(d.consumoReferencia) : null,
  ...camposContabeis(d),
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
  // o condutor é um usuário DESTA organização (SEC-13)
  await exigirDaOrganizacao(users, driverId, ctx.orgId!, "Condutor não encontrado nesta organização.");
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
