import "server-only";
import { and, eq } from "drizzle-orm";
import { requests } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export async function createRequest(ctx: AuditContext, data: { itemName: string; qty: number; reason?: string | null }) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.insert(requests).values({
      organizationId: ctx.orgId!, requesterId: ctx.userId ?? null,
      itemName: data.itemName, qty: Math.max(1, data.qty || 1), reason: data.reason || null,
      status: "pending", createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: requests.id });
    return r.id;
  });
}

export async function decideRequest(
  ctx: AuditContext, id: number, status: "approved" | "denied" | "fulfilled" | "canceled", note?: string | null,
) {
  return withAudit(ctx, async (tx) => {
    await tx.update(requests)
      .set({ status, decidedBy: ctx.userId ?? null, decidedAt: new Date(), decisionNote: note || null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(requests.id, id), eq(requests.organizationId, ctx.orgId!)));
  });
}
