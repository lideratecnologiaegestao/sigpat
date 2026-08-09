"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createRealEstate, updateRealEstate, softDeleteRealEstate, type RealEstateInput } from "@/modules/real-estate";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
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
    notes: String(formData.get("notes") ?? "").trim() || null,
    locationId: num(formData.get("locationId")),
    categoryId: num(formData.get("categoryId")),
    subcategoryId: num(formData.get("subcategoryId")),
  };
}

export async function createRealEstateAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "real_estate:create");
  const data = parse(formData);
  if (!data.name) return;
  const ctx = await auditContextFrom(s);
  const id = await createRealEstate(ctx, data);
  revalidatePath("/imoveis");
  redirect(`/imoveis/${id}`);
}

export async function updateRealEstateAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "real_estate:update");
  const id = Number(formData.get("id"));
  const data = parse(formData);
  if (!id || !data.name) return;
  const ctx = await auditContextFrom(s);
  await updateRealEstate(ctx, id, data);
  revalidatePath(`/imoveis/${id}`); revalidatePath("/imoveis");
  redirect(`/imoveis/${id}`);
}

export async function deactivateRealEstateAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "real_estate:delete");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteRealEstate(ctx, id);
  revalidatePath("/imoveis");
}
