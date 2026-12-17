import "server-only";
import { exigirDestinatario } from "@/lib/da-organizacao";
import { and, eq, isNull } from "drizzle-orm";
import { licenses, licenseSeats } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type LicenseInput = {
  name: string;
  productKey?: string | null;
  seats: number;
  categoryId?: number | null;
  manufacturerId?: number | null;
  supplierId?: number | null;
  purchaseCost?: number | null;
  expirationDate?: Date | null;
  maintained?: boolean;
  reassignable?: boolean;
  notes?: string | null;
};

/**
 * Teto de assentos por licença. Cada assento é uma linha gravada na mesma
 * transação: um "1e9" no formulário travava o servidor montando a lista
 * (SEC-31, CWE-770).
 */
export const MAX_ASSENTOS = 10_000;

export async function createLicense(ctx: AuditContext, data: LicenseInput) {
  const seats = Math.max(1, Math.trunc(Number(data.seats) || 1));
  if (!Number.isSafeInteger(seats) || seats > MAX_ASSENTOS) {
    throw new Error(`Máximo de ${MAX_ASSENTOS.toLocaleString("pt-BR")} assentos por licença.`);
  }
  return withAudit(ctx, async (tx) => {
    const [lic] = await tx.insert(licenses).values({
      organizationId: ctx.orgId!,
      name: data.name,
      productKey: data.productKey || null,
      seats,
      categoryId: data.categoryId ?? null,
      manufacturerId: data.manufacturerId ?? null,
      supplierId: data.supplierId ?? null,
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      expirationDate: data.expirationDate ?? null,
      maintained: data.maintained ?? false,
      reassignable: data.reassignable ?? true,
      notes: data.notes || null,
      createdBy: ctx.userId ?? null,
      updatedBy: ctx.userId ?? null,
    }).returning({ id: licenses.id });

    // gera os assentos
    await tx.insert(licenseSeats).values(
      Array.from({ length: seats }, () => ({
        organizationId: ctx.orgId!, licenseId: lic.id, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      })),
    );
    return lic.id;
  });
}

export async function updateLicense(ctx: AuditContext, id: number, data: Omit<LicenseInput, "seats">) {
  return withAudit(ctx, async (tx) => {
    await tx.update(licenses).set({
      name: data.name,
      productKey: data.productKey || null,
      categoryId: data.categoryId ?? null,
      manufacturerId: data.manufacturerId ?? null,
      supplierId: data.supplierId ?? null,
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      expirationDate: data.expirationDate ?? null,
      maintained: data.maintained ?? false,
      reassignable: data.reassignable ?? true,
      notes: data.notes || null,
      updatedAt: new Date(),
      updatedBy: ctx.userId ?? null,
    }).where(and(eq(licenses.id, id), eq(licenses.organizationId, ctx.orgId!)));
  });
}

/** Atribui um assento livre a um usuário ou ativo. */
export async function assignSeat(
  ctx: AuditContext,
  input: { licenseId: number; toType: "user" | "asset"; toId: number; note?: string | null },
) {
  return withAudit(ctx, async (tx) => {
    await exigirDestinatario(tx, ctx.orgId!, input.toType, input.toId);
    const [free] = await tx
      .select({ id: licenseSeats.id })
      .from(licenseSeats)
      .where(and(
        eq(licenseSeats.licenseId, input.licenseId),
        eq(licenseSeats.organizationId, ctx.orgId!),
        isNull(licenseSeats.assignedToId),
        isNull(licenseSeats.deletedAt),
      ))
      .limit(1)
      // dois pedidos simultâneos pegavam o MESMO assento livre (SEC-30): o
      // SKIP LOCKED faz o segundo pular para o próximo livre
      .for("update", { skipLocked: true });
    if (!free) throw new Error("Sem assentos livres nesta licença.");

    await tx.update(licenseSeats)
      .set({ assignedToType: input.toType, assignedToId: input.toId, note: input.note || null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(licenseSeats.organizationId, ctx.orgId!), eq(licenseSeats.id, free.id)));
    return free.id;
  });
}

/** Libera um assento (check-in). */
export async function freeSeat(ctx: AuditContext, seatId: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(licenseSeats)
      .set({ assignedToType: null, assignedToId: null, note: null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(licenseSeats.id, seatId), eq(licenseSeats.organizationId, ctx.orgId!)));
  });
}

export async function softDeleteLicense(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(licenses)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(licenses.id, id), eq(licenses.organizationId, ctx.orgId!)));
  });
}
