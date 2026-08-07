"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createRole, setRolePermissions } from "@/modules/roles";

export async function createRoleAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "role:create");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const ctx = await auditContextFrom(s);
  const id = await createRole(ctx, name);
  revalidatePath("/config/papeis");
  redirect(`/config/papeis/${id}`);
}

export async function savePermissionsAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "role:update");
  const roleId = Number(formData.get("roleId"));
  if (!roleId) return;
  const ids = formData.getAll("perm").map((v) => Number(v)).filter((n) => !Number.isNaN(n));
  const ctx = await auditContextFrom(s);
  await setRolePermissions(ctx, roleId, ids);
  revalidatePath(`/config/papeis/${roleId}`);
  revalidatePath("/config/papeis");
  revalidatePath("/auditoria");
}
