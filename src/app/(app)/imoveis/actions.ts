"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao, recusaDeDestino } from "@/lib/guarda";
import { contextoAtivo, localDoContexto } from "@/modules/contexto";
import { createRealEstate, updateRealEstate, softDeleteRealEstate, type RealEstateInput } from "@/modules/real-estate";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};

/** Meio-dia para a data não escorregar de dia por causa do fuso. */
const data = (v: FormDataEntryValue | null) => {
  const t = String(v ?? "").trim();
  return t ? new Date(`${t}T12:00:00`) : null;
};

function parse(formData: FormData): RealEstateInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    kind: String(formData.get("kind") ?? "building"),
    registrationNumber: String(formData.get("registrationNumber") ?? "").trim() || null,
    address: String(formData.get("address") ?? "").trim() || null,
    geoLat: String(formData.get("geoLat") ?? "").trim() || null,
    geoLng: String(formData.get("geoLng") ?? "").trim() || null,
    areaTotal: num(formData.get("areaTotal")),
    areaBuilt: num(formData.get("areaBuilt")),
    acquisitionValue: num(formData.get("acquisitionValue")),
    venalValue: num(formData.get("venalValue")),
    iptuRegistration: String(formData.get("iptuRegistration") ?? "").trim() || null,
    occupancy: String(formData.get("occupancy") ?? "own"),
    locador: String(formData.get("locador") ?? "").trim() || null,
    locadorContato: String(formData.get("locadorContato") ?? "").trim() || null,
    contratoInicio: data(formData.get("contratoInicio")),
    contratoFim: data(formData.get("contratoFim")),
    aluguelValor: num(formData.get("aluguelValor")),
    aluguelDiaVencimento: num(formData.get("aluguelDiaVencimento")),
    reajusteIndice: String(formData.get("reajusteIndice") ?? "").trim().toUpperCase() || null,
    contratoNotas: String(formData.get("contratoNotas") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
    locationId: num(formData.get("locationId")),
    categoryId: num(formData.get("categoryId")),
    subcategoryId: num(formData.get("subcategoryId")),
  };
}

export async function createRealEstateAction(formData: FormData) {
  const s = await requireUser();
  const bruto = parse(formData);
  if (!bruto.name) return;
  // o imóvel entra na unidade em que a pessoa está trabalhando
  const data = { ...bruto, locationId: localDoContexto(bruto.locationId, await contextoAtivo(s)) };
  await autorizarCriacao("real_estate:create", { locationId: data.locationId, categoryId: data.categoryId });
  const ctx = await auditContextFrom(s);
  const id = await createRealEstate(ctx, data);
  revalidatePath("/imoveis");
  redirect(`/imoveis/${id}`);
}

export async function updateRealEstateAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s, escopo } = await autorizar("real_estate:update", { tipo: "real_estate", id });
  const data = parse(formData);
  if (!data.name) return;
  // o destino da mudança também precisa ser da sua área (SEC-41)
  const recusa = recusaDeDestino(escopo, { locationId: data.locationId, categoryId: data.categoryId });
  if (recusa) throw new Error(recusa);
  const ctx = await auditContextFrom(s);
  await updateRealEstate(ctx, id, data);
  revalidatePath(`/imoveis/${id}`); revalidatePath("/imoveis");
  redirect(`/imoveis/${id}`);
}

export async function deactivateRealEstateAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s } = await autorizar("real_estate:delete", { tipo: "real_estate", id });
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteRealEstate(ctx, id);
  revalidatePath("/imoveis");
}
