"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao, recusaDeDestino } from "@/lib/guarda";
import { contextoAtivo, localDoContexto } from "@/modules/contexto";
import { tentar } from "@/lib/acao";
import {
  createAccessory, updateAccessory, checkoutAccessory, checkinAccessory, softDeleteAccessory,
} from "@/modules/accessories";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};


function ler(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    modelNumber: String(formData.get("modelNumber") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    manufacturerId: num(formData.get("manufacturerId")),
    supplierId: num(formData.get("supplierId")),
    locationId: num(formData.get("locationId")),
    qty: num(formData.get("qty")),
    minQty: num(formData.get("minQty")),
    purchaseCost: num(formData.get("purchaseCost")),
    notes: String(formData.get("notes") ?? "").trim() || null,
  };
}

export async function criarAcessorioAction(formData: FormData) {
  const s = await requireUser();
  const bruto = ler(formData);
  if (!bruto.name) redirect(`/acessorios?erro=${encodeURIComponent("Informe o nome do acessório.")}`);
  const data = { ...bruto, locationId: localDoContexto(bruto.locationId, await contextoAtivo(s)) };
  await autorizarCriacao("asset:create", { locationId: data.locationId, categoryId: data.categoryId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => createAccessory(ctx, data));
  revalidatePath("/acessorios");
  redirect(erro ? `/acessorios?erro=${encodeURIComponent(erro)}` : `/acessorios?ok=${encodeURIComponent("Acessório cadastrado.")}`);
}

export async function atualizarAcessorioAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s, escopo } = await autorizar("asset:update", { tipo: "accessory", id });
  const data = ler(formData);
  // mudar de local ou categoria é pôr o item noutra área: o destino também
  // precisa ser seu (SEC-41, PERF-03)
  const recusa = recusaDeDestino(escopo, { locationId: data.locationId, categoryId: data.categoryId });
  if (recusa) redirect(`/acessorios/${id}?erro=${encodeURIComponent(recusa)}`);
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => updateAccessory(ctx, id, data));
  revalidatePath(`/acessorios/${id}`); revalidatePath("/acessorios");
  redirect(erro ? `/acessorios/${id}?erro=${encodeURIComponent(erro)}` : `/acessorios/${id}?ok=${encodeURIComponent("Alterações salvas.")}`);
}

export async function entregarAcessorioAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const alvo = String(formData.get("target") ?? "");
  const m = alvo.match(/^(person|user|location|department|asset):(\d+)$/);
  if (!id || !m) redirect(`/acessorios/${id}?erro=${encodeURIComponent("Escolha para quem entregar.")}`);
  const { s } = await autorizar("asset:checkout", { tipo: "accessory", id });

  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => checkoutAccessory(ctx, {
    accessoryId: id,
    toType: m[1] as "person" | "user" | "location" | "department" | "asset",
    toId: Number(m[2]),
    note: String(formData.get("note") ?? "").trim() || null,
  }));
  revalidatePath(`/acessorios/${id}`); revalidatePath("/acessorios"); revalidatePath("/auditoria");
  redirect(erro ? `/acessorios/${id}?erro=${encodeURIComponent(erro)}` : `/acessorios/${id}?ok=${encodeURIComponent("Acessório entregue.")}`);
}

export async function devolverAcessorioAction(formData: FormData) {
  const checkoutId = Number(formData.get("checkoutId"));
  const id = Number(formData.get("id"));
  if (!checkoutId) return;
  // a área é a do acessório DA ENTREGA, não a do `id` do formulário
  const { s } = await autorizar("asset:checkin", { tipo: "accessory_checkout", id: checkoutId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => checkinAccessory(ctx, checkoutId));
  revalidatePath(`/acessorios/${id}`); revalidatePath("/acessorios"); revalidatePath("/auditoria");
  redirect(erro ? `/acessorios/${id}?erro=${encodeURIComponent(erro)}` : `/acessorios/${id}?ok=${encodeURIComponent("Devolução registrada.")}`);
}

export async function desativarAcessorioAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s } = await autorizar("asset:delete", { tipo: "accessory", id });
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => softDeleteAccessory(ctx, id));
  revalidatePath("/acessorios"); revalidatePath("/lixeira");
  redirect(erro ? `/acessorios?erro=${encodeURIComponent(erro)}` : `/acessorios?ok=${encodeURIComponent("Acessório desativado.")}`);
}
