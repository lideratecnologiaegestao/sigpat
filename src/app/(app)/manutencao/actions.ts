"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createMaintenance, setMaintenanceStatus, softDeleteMaintenance, type MaintenanceInput } from "@/modules/maintenance";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};
const date = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s ? new Date(s) : null;
};

export async function createMaintenanceAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:update");
  const itemId = Number(formData.get("itemId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!itemId || !title) return;
  const ctx = await auditContextFrom(s);
  const data: MaintenanceInput = {
    itemId, title,
    maintenanceType: (String(formData.get("maintenanceType") ?? "repair")) as MaintenanceInput["maintenanceType"],
    supplierId: num(formData.get("supplierId")),
    cost: num(formData.get("cost")),
    startDate: date(formData.get("startDate")),
    expectedCompletionDate: date(formData.get("expectedCompletionDate")),
    isWarranty: formData.get("isWarranty") != null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  };
  const id = await createMaintenance(ctx, data);
  revalidatePath("/manutencao");
  redirect(`/manutencao/${id}`);
}

export async function setStatusAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:update");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "") as "scheduled" | "in_progress" | "done" | "canceled";
  if (!id || !status) return;
  const ctx = await auditContextFrom(s);
  await setMaintenanceStatus(ctx, id, status);
  revalidatePath(`/manutencao/${id}`); revalidatePath("/manutencao");
}

export async function deactivateMaintenanceAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:delete");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteMaintenance(ctx, id);
  revalidatePath("/manutencao");
}
