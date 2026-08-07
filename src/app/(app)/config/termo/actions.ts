"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { setOrgDefaultTerm } from "@/modules/term-service";

export async function saveTermAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const text = String(formData.get("termText") ?? "");
  const ctx = await auditContextFrom(s);
  await setOrgDefaultTerm(ctx, text);
  revalidatePath("/config/termo");
}
