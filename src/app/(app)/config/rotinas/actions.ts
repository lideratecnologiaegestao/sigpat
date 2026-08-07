"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { runJobs } from "@/modules/jobs";
import { testWebhook } from "@/modules/webhooks-dispatch";

export async function runJobsAction() {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  await runJobs(s.orgId);
  revalidatePath("/config/rotinas");
  revalidatePath("/notificacoes");
}

export async function testWebhookAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "webhook:update");
  const id = Number(formData.get("id"));
  if (!id) return;
  await testWebhook(s.orgId, id);
  revalidatePath("/config/rotinas");
}
