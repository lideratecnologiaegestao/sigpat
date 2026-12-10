"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizar } from "@/lib/guarda";
import { registerTag, logScan } from "@/modules/scan";

export async function registerTagAction(formData: FormData) {
  const taggableId = Number(formData.get("taggableId"));
  const code = String(formData.get("code") ?? "").trim();
  if (!taggableId || !code) return;
  // a etiqueta passa a identificar o bem: é alteração dele
  const { s } = await autorizar("tag:create", { tipo: "asset", id: taggableId });
  const ctx = await auditContextFrom(s);
  await registerTag(ctx, { taggableId, code, tagType: String(formData.get("tagType") ?? "rfid_uhf") });
  revalidatePath("/rfid");
}

export async function simulateScanAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "tag:view");
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return;
  const ctx = await auditContextFrom(s);
  await logScan(ctx, { code, source: "portal", purpose: String(formData.get("purpose") ?? "lookup") });
  revalidatePath("/rfid");
}
