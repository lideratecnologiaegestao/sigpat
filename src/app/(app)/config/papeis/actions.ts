"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan, acrescimosQueFaltam } from "@/lib/rbac";
import { createRole, setRolePermissions } from "@/modules/roles";
import { tentar } from "@/lib/acao";
import { adicionarRecorte, removerRecorte } from "@/modules/escopo";
import { and, eq, isNull, inArray } from "drizzle-orm";
import { db } from "@/db";
import { roles, permissions } from "@/db/schema";
import { withAudit } from "@/db/context";
import { PERFIL_POR_SLUG, restaurarModelo, diferencaDoModelo } from "@/db/perfis";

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
  // só se acrescenta ao grupo o que se tem (PERF-05)
  const desejadas = ids.length
    ? (await db.select({ r: permissions.resource, a: permissions.action }).from(permissions)
      .where(inArray(permissions.id, ids))).map((p) => `${p.r}:${p.a}`)
    : [];
  const faltam = await acrescimosQueFaltam(s, roleId, desejadas);
  if (faltam.length) {
    redirect(`/config/papeis/${roleId}?erro=${encodeURIComponent(
      `Você não pode dar ao grupo o que você não tem: ${faltam.slice(0, 5).join(", ")}${faltam.length > 5 ? ` e mais ${faltam.length - 5}` : ""}.`)}`);
  }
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

// ------------------------------------------------------ modelo do perfil

/**
 * "Restaurar o modelo" (PERF-05): as permissões do grupo voltam a ser as do
 * perfil de que ele nasceu. Muda o acesso de todos os membros, por isso só com
 * a confirmação marcada.
 */
export async function restaurarModeloAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "role:update");
  const roleId = Number(formData.get("roleId"));
  if (!roleId) return;
  const volta = `/config/papeis/${roleId}`;
  if (formData.get("confirmar") !== "1") {
    redirect(`${volta}?erro=${encodeURIComponent("Marque a confirmação para restaurar o modelo.")}`);
  }
  const [papel] = await db.select({ slug: roles.slug }).from(roles)
    .where(and(eq(roles.id, roleId), eq(roles.organizationId, s.orgId), isNull(roles.deletedAt)));
  const perfil = papel && PERFIL_POR_SLUG.get(papel.slug);
  if (!perfil) redirect(`${volta}?erro=${encodeURIComponent("Este grupo não nasceu de um modelo de perfil.")}`);

  // o modelo também não pode dar o que quem restaura não tem
  const diferenca = await diferencaDoModelo(db, roleId, perfil!);
  const faltam = await acrescimosQueFaltam(s, roleId, diferenca.faltam);
  if (faltam.length) {
    redirect(`${volta}?erro=${encodeURIComponent(
      `O modelo dá permissões que você não tem (${faltam.slice(0, 5).join(", ")}${faltam.length > 5 ? ` e mais ${faltam.length - 5}` : ""}). Peça a quem tem esse acesso.`)}`);
  }
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => withAudit(ctx, (tx) => restaurarModelo(tx, s.orgId, roleId, perfil!, s.userId)));
  revalidatePath(volta); revalidatePath("/config/papeis"); revalidatePath("/auditoria");
  redirect(erro ? `${volta}?erro=${encodeURIComponent(erro)}` : `${volta}?ok=${encodeURIComponent(`Permissões restauradas para o modelo "${perfil!.nome}".`)}`);
}
