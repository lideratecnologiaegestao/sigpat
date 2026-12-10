"use server";
import { and, eq, isNull, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizarGeral } from "@/lib/guarda";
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
      // só o aviso geral ou o do próprio usuário — o pessoal de outro não é seu para marcar
      .where(and(
        eq(notifications.id, id), eq(notifications.organizationId, s.orgId),
        or(isNull(notifications.userId), eq(notifications.userId, s.userId)),
      ));
  });
  revalidatePath("/notificacoes");
}

export async function markAllReadAction() {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  await markAllRead(ctx);
  revalidatePath("/notificacoes");
}

/**
 * Roda as rotinas da organização inteira — inclusive o resumo por e-mail.
 * Até a PERF-03 qualquer usuário logado disparava; agora é como em
 * Configurações › Rotinas.
 */
export async function generateAction() {
  const { s } = await autorizarGeral("org:manage");
  await runJobs(s.orgId);
  revalidatePath("/notificacoes");
}
