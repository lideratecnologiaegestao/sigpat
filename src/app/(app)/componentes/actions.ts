"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao } from "@/lib/guarda";
import { contextoAtivo, localDoContexto } from "@/modules/contexto";
import { createComponent, installComponent, removeComponent, softDeleteComponent } from "@/modules/components";
import { tentar } from "@/lib/acao";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};


export async function criarComponenteAction(formData: FormData) {
  const s = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect(`/componentes?erro=${encodeURIComponent("Informe o nome do componente.")}`);
  // entra na unidade em que a pessoa está trabalhando
  const local = localDoContexto(num(formData.get("locationId")), await contextoAtivo(s));
  await autorizarCriacao("asset:create", { locationId: local, categoryId: num(formData.get("categoryId")) });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => createComponent(ctx, {
    name,
    serial: String(formData.get("serial") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    locationId: local,
    qty: num(formData.get("qty")),
    minQty: num(formData.get("minQty")),
    purchaseCost: num(formData.get("purchaseCost")),
  }));
  revalidatePath("/componentes");
  redirect(erro ? `/componentes?erro=${encodeURIComponent(erro)}` : `/componentes?ok=${encodeURIComponent("Componente cadastrado.")}`);
}

export async function instalarComponenteAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const assetId = Number(formData.get("assetId"));
  if (!id || !assetId) redirect(`/componentes/${id}?erro=${encodeURIComponent("Escolha o bem que receberá o componente.")}`);
  // instalar mexe nos dois: no estoque do componente e no bem que o recebe
  const { s } = await autorizar("asset:update", { tipo: "component", id });
  await autorizar("asset:update", { tipo: "asset", id: assetId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => installComponent(ctx, {
    componentId: id, assetId, qty: Number(formData.get("qty") ?? 1),
    note: String(formData.get("note") ?? "").trim() || null,
  }));
  revalidatePath(`/componentes/${id}`); revalidatePath("/componentes"); revalidatePath("/auditoria");
  redirect(erro ? `/componentes/${id}?erro=${encodeURIComponent(erro)}` : `/componentes/${id}?ok=${encodeURIComponent("Componente instalado.")}`);
}

export async function retirarComponenteAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const assignmentId = Number(formData.get("assignmentId"));
  if (!assignmentId) return;
  const { s } = await autorizar("asset:update", { tipo: "component_assignment", id: assignmentId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => removeComponent(ctx, assignmentId));
  revalidatePath(`/componentes/${id}`); revalidatePath("/componentes"); revalidatePath("/auditoria");
  redirect(erro ? `/componentes/${id}?erro=${encodeURIComponent(erro)}` : `/componentes/${id}?ok=${encodeURIComponent("Componente retirado.")}`);
}

export async function desativarComponenteAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s } = await autorizar("asset:delete", { tipo: "component", id });
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => softDeleteComponent(ctx, id));
  revalidatePath("/componentes"); revalidatePath("/lixeira");
  redirect(erro ? `/componentes?erro=${encodeURIComponent(erro)}` : `/componentes?ok=${encodeURIComponent("Componente desativado.")}`);
}
