import "server-only";
import { and, eq } from "drizzle-orm";
import { realEstate } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type RealEstateInput = {
  name: string; kind?: string | null; registrationNumber?: string | null; address?: string | null;
  geoLat?: string | null; geoLng?: string | null;
  areaTotal?: number | null; areaBuilt?: number | null;
  acquisitionValue?: number | null; venalValue?: number | null; iptuRegistration?: string | null;
  occupancy?: string | null;   categoryId?: number | null; subcategoryId?: number | null;
  locationId?: number | null;
  // contrato de locação — só fazem sentido quando a ocupação é "rented"
  locador?: string | null; locadorContato?: string | null;
  contratoInicio?: Date | null; contratoFim?: Date | null;
  aluguelValor?: number | null; aluguelDiaVencimento?: number | null;
  reajusteIndice?: string | null; contratoNotas?: string | null;
  notes?: string | null;
};

const clean = (d: RealEstateInput) => ({
  locationId: d.locationId ?? null,
  name: d.name, kind: (d.kind || "building") as RealEstateInput["kind"],
  registrationNumber: d.registrationNumber || null, address: d.address || null,
  geoLat: d.geoLat || null, geoLng: d.geoLng || null,
  areaTotal: d.areaTotal != null ? String(d.areaTotal) : null,
  areaBuilt: d.areaBuilt != null ? String(d.areaBuilt) : null,
  acquisitionValue: d.acquisitionValue != null ? String(d.acquisitionValue) : null,
  venalValue: d.venalValue != null ? String(d.venalValue) : null,
  iptuRegistration: d.iptuRegistration || null,
  occupancy: (d.occupancy || "own") as RealEstateInput["occupancy"],
  locador: d.locador || null,
  locadorContato: d.locadorContato || null,
  contratoInicio: d.contratoInicio ?? null,
  contratoFim: d.contratoFim ?? null,
  aluguelValor: d.aluguelValor != null ? String(d.aluguelValor) : null,
  aluguelDiaVencimento: d.aluguelDiaVencimento ?? null,
  reajusteIndice: d.reajusteIndice || null,
  contratoNotas: d.contratoNotas || null,
  notes: d.notes || null,
  categoryId: d.categoryId ?? null, subcategoryId: d.subcategoryId ?? null,
});

export async function createRealEstate(ctx: AuditContext, data: RealEstateInput) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.insert(realEstate).values({
      organizationId: ctx.orgId!, ...clean(data), createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any).returning({ id: realEstate.id });
    return r.id;
  });
}

export async function updateRealEstate(ctx: AuditContext, id: number, data: RealEstateInput) {
  return withAudit(ctx, async (tx) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await tx.update(realEstate).set({ ...clean(data), updatedAt: new Date(), updatedBy: ctx.userId ?? null } as any)
      .where(and(eq(realEstate.id, id), eq(realEstate.organizationId, ctx.orgId!)));
  });
}

export async function softDeleteRealEstate(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(realEstate).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(realEstate.id, id), eq(realEstate.organizationId, ctx.orgId!)));
  });
}
