"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createRequest, decideRequest } from "@/modules/requests";

export async function createRequestAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:view");
  const itemName = String(formData.get("itemName") ?? "").trim();
  if (!itemName) return;
  const ctx = await auditContextFrom(s);
  await createRequest(ctx, {
    itemName, qty: Number(formData.get("qty") ?? 1),
    reason: String(formData.get("reason") ?? "").trim() || null,
  });
  revalidatePath("/solicitacoes");
}

export async function decideRequestAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:checkout");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "") as "approved" | "denied" | "fulfilled" | "canceled";
  if (!id || !status) return;
  const ctx = await auditContextFrom(s);
  await decideRequest(ctx, id, status);
  revalidatePath("/solicitacoes"); revalidatePath("/auditoria");
}
