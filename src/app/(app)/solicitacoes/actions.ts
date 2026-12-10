"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizar } from "@/lib/guarda";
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
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "") as "approved" | "denied" | "fulfilled" | "canceled";
  if (!id || !status) return;
  // decide a área do item pedido; pedido sem item cadastrado, só quem altera tudo
  const { s } = await autorizar("asset:checkout", { tipo: "request", id });
  const ctx = await auditContextFrom(s);
  await decideRequest(ctx, id, status);
  revalidatePath("/solicitacoes"); revalidatePath("/auditoria");
}
