"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan, can } from "@/lib/rbac";
import { withAudit } from "@/db/context";
import { reportTemplates } from "@/db/schema";

export async function saveTemplateAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "report:create");
  const name = String(formData.get("name") ?? "").trim();
  const baseKey = String(formData.get("baseKey") ?? "").trim();
  if (!name || !baseKey) return;
  const ctx = await auditContextFrom(s);
  await withAudit(ctx, async (tx) => {
    await tx.insert(reportTemplates).values({
      organizationId: ctx.orgId!, name, baseKey,
      schedule: String(formData.get("schedule") ?? "").trim() || null,
      recipients: String(formData.get("recipients") ?? "").trim() || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
  revalidatePath("/relatorios");
  redirect("/relatorios");
}

export async function deleteTemplateAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "report:create");
  const id = Number(formData.get("id"));
  if (!id) return;
  // apaga o próprio modelo; o dos outros, só quem gerencia relatórios
  const deTodos = await can(s, "report:manage");
  const ctx = await auditContextFrom(s);
  await withAudit(ctx, async (tx) => {
    await tx.update(reportTemplates).set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null })
      .where(and(
        eq(reportTemplates.id, id), eq(reportTemplates.organizationId, ctx.orgId!),
        deTodos ? undefined : eq(reportTemplates.createdBy, s.userId),
      ));
  });
  revalidatePath("/relatorios");
}
