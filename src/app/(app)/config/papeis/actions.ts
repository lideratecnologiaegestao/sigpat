"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createRole, setRolePermissions } from "@/modules/roles";
import { tentar } from "@/lib/acao";
import { adicionarRecorte, removerRecorte } from "@/modules/escopo";

/** Campo numérico opcional do formulário. */
const numero = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};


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

// ------------------------------------------------------ abrangência do grupo

/**
 * Acrescenta um recorte ao grupo: até onde os seus membros enxergam.
 * Sem nenhum recorte, o grupo alcança a organização inteira.
 */
export async function adicionarRecorteAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "role:manage");
  const roleId = Number(formData.get("roleId"));
  if (!roleId) return;
  const ctx = await auditContextFrom(s);

  const erro = await tentar(() => adicionarRecorte(ctx, roleId, {
    locationId: numero(formData.get("locationId")),
    departmentId: numero(formData.get("departmentId")),
    companyId: numero(formData.get("companyId")),
    categoryId: numero(formData.get("categoryId")),
    somenteLeitura: formData.get("somenteLeitura") != null,
    descricao: String(formData.get("descricao") ?? "").trim() || null,
  }));

  revalidatePath(`/config/papeis/${roleId}`);
  redirect(`/config/papeis/${roleId}?${erro ? `erro=${encodeURIComponent(erro)}` : "ok=" + encodeURIComponent("Área acrescentada ao grupo.")}`);
}

export async function removerRecorteAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "role:manage");
  const roleId = Number(formData.get("roleId"));
  const id = Number(formData.get("id"));
  if (!roleId || !id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => removerRecorte(ctx, id));
  revalidatePath(`/config/papeis/${roleId}`);
  redirect(`/config/papeis/${roleId}?${erro ? `erro=${encodeURIComponent(erro)}` : "ok=" + encodeURIComponent("Área removida.")}`);
}
