"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizar, autorizarCriacao } from "@/lib/guarda";
import { contextoAtivo, localDoContexto } from "@/modules/contexto";
import { createConsumable, stockMove, softDeleteConsumable } from "@/modules/inventory";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};

export async function createConsumableAction(formData: FormData) {
  const s = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const local = localDoContexto(num(formData.get("locationId")), await contextoAtivo(s));
  await autorizarCriacao("asset:create", { locationId: local, categoryId: num(formData.get("categoryId")) });
  const ctx = await auditContextFrom(s);
  const id = await createConsumable(ctx, {
    name,
    unit: String(formData.get("unit") ?? "un").trim() || "un",
    minQty: num(formData.get("minQty")),
    categoryId: num(formData.get("categoryId")),
    locationId: local,
    purchaseCost: num(formData.get("purchaseCost")),
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
  revalidatePath("/almoxarifado");
  redirect(`/almoxarifado/${id}`);
}

async function move(formData: FormData, type: "in" | "out" | "adjust", perm: string) {
  const s = await requireUser();
  await assertCan(s, perm);
  const id = Number(formData.get("id"));
  const qty = Number(formData.get("qty"));
  if (!id || Number.isNaN(qty)) return;
  const ctx = await auditContextFrom(s);
  await stockMove(ctx, {
    consumableId: id, type, qty,
    reason: String(formData.get("reason") ?? "").trim() || null,
    unitCost: num(formData.get("unitCost")),
  });
  revalidatePath(`/almoxarifado/${id}`);
  revalidatePath("/almoxarifado");
  revalidatePath("/auditoria");
}

export async function stockInAction(formData: FormData) { await move(formData, "in", "asset:update"); }
export async function stockOutAction(formData: FormData) { await move(formData, "out", "asset:checkout"); }
export async function stockAdjustAction(formData: FormData) { await move(formData, "adjust", "asset:update"); }

export async function deactivateConsumableAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s } = await autorizar("asset:delete", { tipo: "consumable", id });
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteConsumable(ctx, id);
  revalidatePath("/almoxarifado");
}
