import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { components, componentAssets, assets } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type ComponentInput = {
  name: string;
  serial?: string | null;
  categoryId?: number | null;
  supplierId?: number | null;
  locationId?: number | null;
  qty?: number | null;
  minQty?: number | null;
  purchaseCost?: number | null;
  notes?: string | null;
};

export async function createComponent(ctx: AuditContext, data: ComponentInput) {
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.insert(components).values({
      organizationId: ctx.orgId!,
      name: data.name,
      serial: data.serial || null,
      categoryId: data.categoryId ?? null,
      supplierId: data.supplierId ?? null,
      locationId: data.locationId ?? null,
      qty: Math.max(0, data.qty ?? 0),
      minQty: Math.max(0, data.minQty ?? 0),
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      notes: data.notes || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: components.id });
    return row.id;
  });
}

export async function updateComponent(ctx: AuditContext, id: number, data: ComponentInput) {
  return withAudit(ctx, async (tx) => {
    await tx.update(components).set({
      name: data.name,
      serial: data.serial || null,
      categoryId: data.categoryId ?? null,
      supplierId: data.supplierId ?? null,
      locationId: data.locationId ?? null,
      qty: Math.max(0, data.qty ?? 0),
      minQty: Math.max(0, data.minQty ?? 0),
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      notes: data.notes || null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(components.id, id), eq(components.organizationId, ctx.orgId!)));
  });
}

/** Quantidade instalada em bens no momento. */
export async function installedQty(orgId: number, componentId: number): Promise<number> {
  const [r] = await db.select({ n: sql<number>`coalesce(sum(${componentAssets.qty}),0)::int` }).from(componentAssets)
    .where(and(
      eq(componentAssets.organizationId, orgId),
      eq(componentAssets.componentId, componentId),
      isNull(componentAssets.removedAt),
      isNull(componentAssets.deletedAt),
    ));
  return Number(r?.n ?? 0);
}

/** Instala N unidades do componente num bem, descontando do saldo livre. */
export async function installComponent(
  ctx: AuditContext,
  input: { componentId: number; assetId: number; qty: number; note?: string | null },
) {
  return withAudit(ctx, async (tx) => {
    const quantidade = Math.max(1, Math.trunc(input.qty || 1));

    const [c] = await tx.select({ qty: components.qty }).from(components)
      .where(and(eq(components.id, input.componentId), eq(components.organizationId, ctx.orgId!), isNull(components.deletedAt)));
    if (!c) throw new Error("Componente não encontrado nesta organização.");

    // o bem precisa ser da mesma organização — o id vem do formulário
    const [a] = await tx.select({ id: assets.id }).from(assets)
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!), isNull(assets.deletedAt)));
    if (!a) throw new Error("Bem não encontrado nesta organização.");

    const [{ n: instalado }] = await tx.select({ n: sql<number>`coalesce(sum(${componentAssets.qty}),0)::int` })
      .from(componentAssets)
      .where(and(
        eq(componentAssets.componentId, input.componentId),
        isNull(componentAssets.removedAt),
        isNull(componentAssets.deletedAt),
      ));
    const livre = c.qty - Number(instalado);
    if (quantidade > livre) throw new Error(`Saldo insuficiente: ${livre} unidade(s) livre(s) de ${c.qty} em estoque.`);

    await tx.insert(componentAssets).values({
      organizationId: ctx.orgId!,
      componentId: input.componentId,
      assetId: input.assetId,
      qty: quantidade,
      note: input.note || null,
      assignedAt: new Date(),
      assignedBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}

/** Retira a instalação, devolvendo a quantidade ao saldo livre. */
export async function removeComponent(ctx: AuditContext, assignmentId: number) {
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.select({ id: componentAssets.id }).from(componentAssets)
      .where(and(
        eq(componentAssets.id, assignmentId),
        eq(componentAssets.organizationId, ctx.orgId!),
        isNull(componentAssets.removedAt),
      ));
    if (!row) throw new Error("Instalação não encontrada ou já retirada.");

    await tx.update(componentAssets)
      .set({ removedAt: new Date(), removedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(componentAssets.organizationId, ctx.orgId!), eq(componentAssets.id, assignmentId)));
  });
}

export async function softDeleteComponent(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    const [{ n: instalado }] = await tx.select({ n: sql<number>`coalesce(sum(${componentAssets.qty}),0)::int` })
      .from(componentAssets)
      .where(and(
        eq(componentAssets.componentId, id),
        isNull(componentAssets.removedAt),
        isNull(componentAssets.deletedAt),
      ));
    if (Number(instalado) > 0) throw new Error(`Há ${instalado} unidade(s) instalada(s) em bens. Retire-as antes de desativar.`);

    await tx.update(components)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(components.id, id), eq(components.organizationId, ctx.orgId!)));
  });
}
