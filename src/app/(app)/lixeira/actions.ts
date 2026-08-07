"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { restoreAsset } from "@/modules/assets";

export async function restoreAssetAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:restore");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await restoreAsset(ctx, id);
  revalidatePath("/lixeira");
  revalidatePath("/ativos");
  revalidatePath("/auditoria");
  revalidatePath("/dashboard");
}
