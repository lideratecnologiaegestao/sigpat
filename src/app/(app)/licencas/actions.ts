"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createLicense, updateLicense, assignSeat, freeSeat, softDeleteLicense } from "@/modules/licenses";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};

export async function createLicenseAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "license:create");
  const name = String(formData.get("name") ?? "").trim();
  const seats = Number(formData.get("seats") ?? 1);
  if (!name || !seats) return;
  const exp = String(formData.get("expirationDate") ?? "");
  const ctx = await auditContextFrom(s);
  const id = await createLicense(ctx, {
    name, seats,
    productKey: String(formData.get("productKey") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    manufacturerId: num(formData.get("manufacturerId")),
    supplierId: num(formData.get("supplierId")),
    purchaseCost: num(formData.get("purchaseCost")),
    expirationDate: exp ? new Date(exp) : null,
    maintained: formData.get("maintained") != null,
    reassignable: formData.get("reassignable") != null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
  revalidatePath("/licencas");
  redirect(`/licencas/${id}`);
}

export async function updateLicenseAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "license:update");
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return;
  const exp = String(formData.get("expirationDate") ?? "");
  const ctx = await auditContextFrom(s);
  await updateLicense(ctx, id, {
    name,
    productKey: String(formData.get("productKey") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    manufacturerId: num(formData.get("manufacturerId")),
    supplierId: num(formData.get("supplierId")),
    purchaseCost: num(formData.get("purchaseCost")),
    expirationDate: exp ? new Date(exp) : null,
    maintained: formData.get("maintained") != null,
    reassignable: formData.get("reassignable") != null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
  revalidatePath(`/licencas/${id}`); revalidatePath("/licencas");
  redirect(`/licencas/${id}`);
}

const Target = z.object({ target: z.string().regex(/^(user|asset):\d+$/) });

export async function assignSeatAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "license:checkout");
  const licenseId = Number(formData.get("licenseId"));
  const parsed = Target.safeParse({ target: formData.get("target") });
  if (!licenseId || !parsed.success) return;
  const [toType, toId] = parsed.data.target.split(":") as ["user" | "asset", string];
  const ctx = await auditContextFrom(s);
  await assignSeat(ctx, { licenseId, toType, toId: Number(toId), note: String(formData.get("note") ?? "").trim() || null });
  revalidatePath(`/licencas/${licenseId}`); revalidatePath("/licencas"); revalidatePath("/auditoria");
}

export async function freeSeatAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "license:checkin");
  const seatId = Number(formData.get("seatId"));
  const licenseId = Number(formData.get("licenseId"));
  if (!seatId) return;
  const ctx = await auditContextFrom(s);
  await freeSeat(ctx, seatId);
  revalidatePath(`/licencas/${licenseId}`); revalidatePath("/licencas"); revalidatePath("/auditoria");
}

export async function deactivateLicenseAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "license:delete");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteLicense(ctx, id);
  revalidatePath("/licencas");
}
