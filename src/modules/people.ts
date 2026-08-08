import "server-only";
import { and, eq } from "drizzle-orm";
import { people } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type PersonInput = {
  name: string; type?: string | null; document?: string | null; rg?: string | null;
  email?: string | null; phone?: string | null; registration?: string | null;
  departmentId?: number | null; notes?: string | null;
  // habilitação — só para quem dirige veículos da frota
  cnh?: string | null; cnhCategoria?: string | null; cnhValidade?: Date | null;
};

const clean = (d: PersonInput) => ({
  name: d.name, type: (d.type || "member") as PersonInput["type"],
  document: d.document || null, rg: d.rg || null, email: d.email || null, phone: d.phone || null,
  registration: d.registration || null, departmentId: d.departmentId ?? null, notes: d.notes || null,
  cnh: d.cnh || null,
  cnhCategoria: d.cnhCategoria ? d.cnhCategoria.toUpperCase() : null,
  cnhValidade: d.cnhValidade ?? null,
});

export async function createPerson(ctx: AuditContext, data: PersonInput) {
  return withAudit(ctx, async (tx) => {
    const [p] = await tx.insert(people).values({
      organizationId: ctx.orgId!, ...clean(data), createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any).returning({ id: people.id });
    return p.id;
  });
}

export async function updatePerson(ctx: AuditContext, id: number, data: PersonInput) {
  return withAudit(ctx, async (tx) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await tx.update(people).set({ ...clean(data), updatedAt: new Date(), updatedBy: ctx.userId ?? null } as any)
      .where(and(eq(people.id, id), eq(people.organizationId, ctx.orgId!)));
  });
}

export async function softDeletePerson(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(people).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, active: false, updatedBy: ctx.userId ?? null })
      .where(and(eq(people.id, id), eq(people.organizationId, ctx.orgId!)));
  });
}
