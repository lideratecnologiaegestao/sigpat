"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createSchedule, completeSchedule, softDeleteSchedule } from "@/modules/maintenance";

export async function createScheduleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:update");
  const itemId = Number(formData.get("itemId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!itemId || !title) return;
  const due = String(formData.get("nextDueAt") ?? "");
  const ctx = await auditContextFrom(s);
  await createSchedule(ctx, {
    itemId, title,
    intervalType: (String(formData.get("intervalType") ?? "days")) as "days" | "km" | "hours",
    intervalValue: Number(formData.get("intervalValue") ?? 30),
    nextDueAt: due ? new Date(due) : null,
  });
  revalidatePath("/manutencao/preventiva");
}

export async function completeScheduleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:update");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await completeSchedule(ctx, id);
  revalidatePath("/manutencao/preventiva"); revalidatePath("/manutencao");
}

export async function deleteScheduleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:delete");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteSchedule(ctx, id);
  revalidatePath("/manutencao/preventiva");
}
