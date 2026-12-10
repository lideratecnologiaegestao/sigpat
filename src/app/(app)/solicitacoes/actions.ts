"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar } from "@/lib/guarda";
import { createRequest, decideRequest } from "@/modules/requests";

export async function createRequestAction(formData: FormData) {
  // pedir é de todos (PERF-06): o Colaborador pede pela tela "Comigo" sem asset:view
  const s = await requireUser();
  const itemName = String(formData.get("itemName") ?? "").trim();
  if (!itemName) return;
  const ctx = await auditContextFrom(s);
  await createRequest(ctx, {
    itemName, qty: Number(formData.get("qty") ?? 1),
    reason: String(formData.get("reason") ?? "").trim() || null,
  });
  revalidatePath("/solicitacoes"); revalidatePath("/comigo");
  const volta = String(formData.get("volta") ?? "");
  if (volta === "/comigo") redirect(`/comigo?ok=${encodeURIComponent("Solicitação enviada.")}`);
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
