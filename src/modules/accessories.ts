import "server-only";
import { exigirDestinatario } from "@/lib/da-organizacao";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { accessories, accessoryCheckouts } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type AccessoryInput = {
  name: string;
  modelNumber?: string | null;
  categoryId?: number | null;
  manufacturerId?: number | null;
  supplierId?: number | null;
  locationId?: number | null;
  qty?: number | null;
  minQty?: number | null;
  purchaseCost?: number | null;
  notes?: string | null;
};

export async function createAccessory(ctx: AuditContext, data: AccessoryInput) {
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.insert(accessories).values({
      organizationId: ctx.orgId!,
      name: data.name,
      modelNumber: data.modelNumber || null,
      categoryId: data.categoryId ?? null,
      manufacturerId: data.manufacturerId ?? null,
      supplierId: data.supplierId ?? null,
      locationId: data.locationId ?? null,
      qty: Math.max(0, data.qty ?? 0),
      minQty: Math.max(0, data.minQty ?? 0),
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      notes: data.notes || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: accessories.id });
    return row.id;
  });
}

export async function updateAccessory(ctx: AuditContext, id: number, data: AccessoryInput) {
  return withAudit(ctx, async (tx) => {
    await tx.update(accessories).set({
      name: data.name,
      modelNumber: data.modelNumber || null,
      categoryId: data.categoryId ?? null,
      manufacturerId: data.manufacturerId ?? null,
      supplierId: data.supplierId ?? null,
      locationId: data.locationId ?? null,
      qty: Math.max(0, data.qty ?? 0),
      minQty: Math.max(0, data.minQty ?? 0),
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      notes: data.notes || null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(accessories.id, id), eq(accessories.organizationId, ctx.orgId!)));
  });
}

/** Quantas unidades estão em poder de alguém agora. */
export async function checkedOutCount(orgId: number, accessoryId: number): Promise<number> {
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(accessoryCheckouts)
    .where(and(
      eq(accessoryCheckouts.organizationId, orgId),
      eq(accessoryCheckouts.accessoryId, accessoryId),
      isNull(accessoryCheckouts.checkedInAt),
      isNull(accessoryCheckouts.deletedAt),
    ));
  return Number(r?.n ?? 0);
}

type Alvo = "user" | "person" | "location" | "department" | "asset";

/** Entrega uma unidade. Recusa quando não há saldo livre. */
export async function checkoutAccessory(
  ctx: AuditContext,
  input: {
    accessoryId: number; toType: Alvo; toId: number; note?: string | null;
    /** Preenchido quando a entrega faz parte de um kit — a devolução usa isto. */
    kitLoanId?: number | null;
  },
) {
  return withAudit(ctx, async (tx) => {
    const [acc] = await tx.select({ qty: accessories.qty }).from(accessories)
      .where(and(eq(accessories.id, input.accessoryId), eq(accessories.organizationId, ctx.orgId!), isNull(accessories.deletedAt)));
    if (!acc) throw new Error("Acessório não encontrado nesta organização.");
    await exigirDestinatario(tx, ctx.orgId!, input.toType, input.toId);

    const [{ n: emUso }] = await tx.select({ n: sql<number>`count(*)::int` }).from(accessoryCheckouts)
      .where(and(
        eq(accessoryCheckouts.accessoryId, input.accessoryId),
        isNull(accessoryCheckouts.checkedInAt),
        isNull(accessoryCheckouts.deletedAt),
      ));
    if (Number(emUso) >= acc.qty) {
      throw new Error(`Sem unidades disponíveis: ${acc.qty} em estoque e ${emUso} já entregue(s).`);
    }

    await tx.insert(accessoryCheckouts).values({
      organizationId: ctx.orgId!,
      accessoryId: input.accessoryId,
      assignedToType: input.toType,
      assignedToId: input.toId,
      kitLoanId: input.kitLoanId ?? null,
      note: input.note || null,
      checkedOutAt: new Date(),
      checkedOutBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}

/** Devolve uma unidade entregue. */
export async function checkinAccessory(ctx: AuditContext, checkoutId: number) {
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.select({ id: accessoryCheckouts.id }).from(accessoryCheckouts)
      .where(and(
        eq(accessoryCheckouts.id, checkoutId),
        eq(accessoryCheckouts.organizationId, ctx.orgId!),
        isNull(accessoryCheckouts.checkedInAt),
      ));
    if (!row) throw new Error("Entrega não encontrada ou já devolvida.");

    await tx.update(accessoryCheckouts)
      .set({ checkedInAt: new Date(), checkedInBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(accessoryCheckouts.organizationId, ctx.orgId!), eq(accessoryCheckouts.id, checkoutId)));
  });
}

export async function softDeleteAccessory(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    const [{ n: emUso }] = await tx.select({ n: sql<number>`count(*)::int` }).from(accessoryCheckouts)
      .where(and(
        eq(accessoryCheckouts.accessoryId, id),
        isNull(accessoryCheckouts.checkedInAt),
        isNull(accessoryCheckouts.deletedAt),
      ));
    if (Number(emUso) > 0) throw new Error(`Há ${emUso} unidade(s) ainda em poder de responsáveis. Registre as devoluções antes de desativar.`);

    await tx.update(accessories)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(accessories.id, id), eq(accessories.organizationId, ctx.orgId!)));
  });
}
