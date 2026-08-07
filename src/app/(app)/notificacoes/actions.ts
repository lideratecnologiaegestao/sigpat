"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { notifications } from "@/db/schema";
import { withAudit } from "@/db/context";
import { markAllRead, runJobs } from "@/modules/jobs";

export async function markReadAction(formData: FormData) {
  const s = await requireUser();
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await withAudit(ctx, async (tx) => {
    await tx.update(notifications)
      .set({ readAt: new Date(), updatedAt: new Date(), updatedBy: s.userId })
      .where(and(eq(notifications.id, id), eq(notifications.organizationId, s.orgId)));
  });
  revalidatePath("/notificacoes");
}

export async function markAllReadAction() {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  await markAllRead(ctx);
  revalidatePath("/notificacoes");
}

export async function generateAction() {
  const s = await requireUser();
  await runJobs(s.orgId);
  revalidatePath("/notificacoes");
}
