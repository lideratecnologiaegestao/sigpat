"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createVehicle, updateVehicle, addFueling, setDriver, softDeleteVehicle, type VehicleInput } from "@/modules/vehicles";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};
const date = (v: FormDataEntryValue | null) => { const s = String(v ?? ""); return s ? new Date(s) : null; };

function parse(formData: FormData): VehicleInput {
  return {
    plate: String(formData.get("plate") ?? "").trim(),
    renavam: String(formData.get("renavam") ?? "").trim() || null,
    chassi: String(formData.get("chassi") ?? "").trim() || null,
    brand: String(formData.get("brand") ?? "").trim() || null,
    model: String(formData.get("model") ?? "").trim() || null,
    yearManufacture: num(formData.get("yearManufacture")),
    yearModel: num(formData.get("yearModel")),
    color: String(formData.get("color") ?? "").trim() || null,
    fuel: String(formData.get("fuel") ?? "flex"),
    category: String(formData.get("category") ?? "car"),
    odometer: num(formData.get("odometer")),
    crlvExpiry: date(formData.get("crlvExpiry")),
    insuranceExpiry: date(formData.get("insuranceExpiry")),
    notes: String(formData.get("notes") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    subcategoryId: num(formData.get("subcategoryId")),
  };
}

export async function createVehicleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "vehicle:create");
  const data = parse(formData);
  if (!data.plate) return;
  const ctx = await auditContextFrom(s);
  const id = await createVehicle(ctx, data);
  revalidatePath("/frota");
  redirect(`/frota/${id}`);
}

export async function updateVehicleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "vehicle:update");
  const id = Number(formData.get("id"));
  const data = parse(formData);
  if (!id || !data.plate) return;
  const ctx = await auditContextFrom(s);
  await updateVehicle(ctx, id, data);
  revalidatePath(`/frota/${id}`); revalidatePath("/frota");
  redirect(`/frota/${id}`);
}

export async function addFuelingAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "vehicle:update");
  const vehicleId = Number(formData.get("vehicleId"));
  if (!vehicleId) return;
  const ctx = await auditContextFrom(s);
  await addFueling(ctx, {
    vehicleId, odometer: num(formData.get("odometer")),
    liters: num(formData.get("liters")), pricePerLiter: num(formData.get("pricePerLiter")),
    station: String(formData.get("station") ?? "").trim() || null,
  });
  revalidatePath(`/frota/${vehicleId}`);
}

export async function setDriverAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "vehicle:update");
  const vehicleId = Number(formData.get("vehicleId"));
  const driverId = num(formData.get("driverId"));
  if (!vehicleId) return;
  const ctx = await auditContextFrom(s);
  await setDriver(ctx, vehicleId, driverId);
  revalidatePath(`/frota/${vehicleId}`); revalidatePath("/frota");
}

export async function deactivateVehicleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "vehicle:delete");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteVehicle(ctx, id);
  revalidatePath("/frota");
}
