"use server";
import { revalidatePath } from "next/cache";
import { auditContextFrom } from "@/lib/auth";
import { autorizar } from "@/lib/guarda";
import { restoreAsset } from "@/modules/assets";

export async function restoreAssetAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("asset:restore", { tipo: "asset", id });
  const ctx = await auditContextFrom(s);
  await restoreAsset(ctx, id);
  revalidatePath("/lixeira");
  revalidatePath("/ativos");
  revalidatePath("/auditoria");
  revalidatePath("/dashboard");
}
