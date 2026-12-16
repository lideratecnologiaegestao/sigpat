import "server-only";
import { and, eq } from "drizzle-orm";
import { consumables, stockMovements } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type ConsumableInput = {
  name: string;
  unit?: string | null;
  minQty?: number | null;
  categoryId?: number | null;
  locationId?: number | null;
  purchaseCost?: number | null;
  notes?: string | null;
};

export async function createConsumable(ctx: AuditContext, data: ConsumableInput) {
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.insert(consumables).values({
      organizationId: ctx.orgId!,
      name: data.name,
      unit: data.unit || "un",
      minQty: data.minQty ?? 0,
      categoryId: data.categoryId ?? null,
      locationId: data.locationId ?? null,
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      notes: data.notes || null,
      createdBy: ctx.userId ?? null,
      updatedBy: ctx.userId ?? null,
    }).returning({ id: consumables.id });
    return row.id;
  });
}

/**
 * Movimenta estoque e grava no kardex.
 * - in: adiciona `qty`
 * - out: retira `qty` (bloqueia saldo negativo)
 * - adjust: define o saldo para `qty` (registra o delta)
 */
export async function stockMove(
  ctx: AuditContext,
  input: { consumableId: number; type: "in" | "out" | "adjust"; qty: number; reason?: string | null; unitCost?: number | null },
) {
  return withAudit(ctx, async (tx) => {
    // FOR UPDATE: duas saídas ao mesmo tempo liam o mesmo saldo, passavam as
    // duas na checagem e a segunda sobrescrevia a primeira (SEC-30, CWE-362).
    // A trava segura a linha até o fim da transação; a outra espera e relê.
    const [c] = await tx
      .select({ qty: consumables.qty })
      .from(consumables)
      .where(and(eq(consumables.id, input.consumableId), eq(consumables.organizationId, ctx.orgId!)))
      .for("update");
    if (!c) throw new Error("Consumível não encontrado");

    let newBalance: number;
    let moveQty: number;
    if (input.type === "in") {
      moveQty = Math.abs(input.qty);
      newBalance = c.qty + moveQty;
    } else if (input.type === "out") {
      moveQty = Math.abs(input.qty);
      if (moveQty > c.qty) throw new Error(`Saldo insuficiente (disponível: ${c.qty}).`);
      newBalance = c.qty - moveQty;
    } else {
      newBalance = Math.max(0, Math.trunc(input.qty));
      moveQty = newBalance - c.qty; // delta (pode ser negativo)
    }

    await tx
      .update(consumables)
      .set({ qty: newBalance, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(consumables.id, input.consumableId), eq(consumables.organizationId, ctx.orgId!)));

    await tx.insert(stockMovements).values({
      organizationId: ctx.orgId!,
      consumableId: input.consumableId,
      type: input.type,
      qty: moveQty,
      balanceAfter: newBalance,
      unitCost: input.unitCost != null ? String(input.unitCost) : null,
      reason: input.reason || null,
      performedBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null,
    });

    return newBalance;
  });
}

export async function softDeleteConsumable(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx
      .update(consumables)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(consumables.id, id), eq(consumables.organizationId, ctx.orgId!)));
  });
}
