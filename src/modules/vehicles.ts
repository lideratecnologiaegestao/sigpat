import "server-only";
import { exigirDaOrganizacao, exigirUmaLinha, orgDoContexto } from "@/lib/da-organizacao";
import { and, eq, isNull } from "drizzle-orm";
import { vehicles, vehicleFuelings, users, categories, locations, contasContabeis } from "@/db/schema";
import { withAudit, type AuditContext, type Tx } from "@/db/context";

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

/**
 * Chaves de apoio do cadastro do veículo: categoria, subcategoria, unidade e
 * conta contábil têm de ser DESTA organização e não desativadas. A action já
 * confere o escopo; aqui é a segunda barreira, que vale para qualquer chamador.
 */
async function conferirApoios(tx: Tx, org: number, d: VehicleInput) {
  await exigirDaOrganizacao(categories, d.categoryId ?? null, org, "Categoria não encontrada nesta organização.", tx);
  await exigirDaOrganizacao(categories, d.subcategoryId ?? null, org, "Subcategoria não encontrada nesta organização.", tx);
  await exigirDaOrganizacao(locations, d.locationId ?? null, org, "Local não encontrado nesta organização.", tx);
  await exigirDaOrganizacao(contasContabeis, d.contaContabilId ?? null, org, "Conta contábil não encontrada nesta organização.", tx);
}

const veiculoDaOrg = (org: number, id: number) =>
  and(eq(vehicles.id, id), eq(vehicles.organizationId, org), isNull(vehicles.deletedAt));

export async function createVehicle(ctx: AuditContext, data: VehicleInput) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    await conferirApoios(tx, org, data);
    const [v] = await tx.insert(vehicles).values({
      organizationId: org, ...clean(data), createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any).returning({ id: vehicles.id });
    return v.id;
  });
}

export async function updateVehicle(ctx: AuditContext, id: number, data: VehicleInput) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    await conferirApoios(tx, org, data);
    exigirUmaLinha(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await tx.update(vehicles).set({ ...clean(data), updatedAt: new Date(), updatedBy: ctx.userId ?? null } as any)
        .where(veiculoDaOrg(org, id)).returning({ id: vehicles.id }),
      "Veículo não encontrado.",
    );
  });
}

export async function addFueling(
  ctx: AuditContext,
  input: { vehicleId: number; odometer?: number | null; liters?: number | null; pricePerLiter?: number | null; station?: string | null },
) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    const [v] = await tx.select({ id: vehicles.id }).from(vehicles).where(veiculoDaOrg(org, input.vehicleId)).for("update");
    if (!v) throw new Error("Veículo não encontrado.");
    const total = input.liters != null && input.pricePerLiter != null ? input.liters * input.pricePerLiter : null;
    await tx.insert(vehicleFuelings).values({
      organizationId: org, vehicleId: input.vehicleId,
      odometer: input.odometer ?? null,
      liters: input.liters != null ? String(input.liters) : null,
      pricePerLiter: input.pricePerLiter != null ? String(input.pricePerLiter) : null,
      total: total != null ? String(total) : null,
      station: input.station || null,
      driverId: ctx.userId ?? null, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
    // atualiza hodômetro do veículo, se maior
    if (input.odometer != null) {
      exigirUmaLinha(
        await tx.update(vehicles).set({ odometer: input.odometer, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
          .where(veiculoDaOrg(org, input.vehicleId)).returning({ id: vehicles.id }),
        "Veículo não encontrado.",
      );
    }
  });
}

export async function setDriver(ctx: AuditContext, vehicleId: number, driverId: number | null) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    // o condutor é um usuário DESTA organização, não desativado (SEC-13)
    await exigirDaOrganizacao(users, driverId, org, "Condutor não encontrado nesta organização.", tx);
    exigirUmaLinha(
      await tx.update(vehicles).set({ driverId, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(veiculoDaOrg(org, vehicleId)).returning({ id: vehicles.id }),
      "Veículo não encontrado.",
    );
  });
}

export async function softDeleteVehicle(ctx: AuditContext, id: number) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    exigirUmaLinha(
      await tx.update(vehicles).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(veiculoDaOrg(org, id)).returning({ id: vehicles.id }),
      "Veículo não encontrado.",
    );
  });
}
