"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createTerm, saveNewVersion, setDefaultTerm } from "@/modules/terms";

export async function createTermAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const name = String(formData.get("name") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!name || !body) return;
  const ctx = await auditContextFrom(s);
  const key = await createTerm(ctx, name, body);
  revalidatePath("/config/termos");
  redirect(`/config/termos/${key}`);
}

export async function saveVersionAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const key = String(formData.get("key") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!key || !body) return;
  const ctx = await auditContextFrom(s);
  await saveNewVersion(ctx, key, body);
  revalidatePath(`/config/termos/${key}`); revalidatePath("/config/termos");
}

export async function setDefaultAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const key = String(formData.get("key") ?? "");
  if (!key) return;
  const ctx = await auditContextFrom(s);
  await setDefaultTerm(ctx, key);
  revalidatePath(`/config/termos/${key}`); revalidatePath("/config/termos");
}
