"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { getResource, type ResourceDef } from "@/config/registry";
import { createRow, updateRow, softDeleteRow } from "@/config/crud";
import { destinoDe } from "@/lib/acao";
import { autorizarGeral } from "@/lib/guarda";

/**
 * Locais e departamentos SÃO a área de atuação: quem tem recorte e cria,
 * move (troca o pai) ou desativa um deles redesenha a própria área — punha a
 * Filial B debaixo da A e passava a alcançá-la (achados 7 e 8 da auditoria).
 * Mexer na hierarquia fica com quem já alcança a organização inteira.
 */
const HIERARQUIA = new Set(["locais", "departamentos"]);
async function exigirPermissao(s: Awaited<ReturnType<typeof requireUser>>, def: ResourceDef, acao: string) {
  if (HIERARQUIA.has(def.key)) await autorizarGeral(`${def.perm}:${acao}`);
  else await assertCan(s, `${def.perm}:${acao}`);
}

function collect(def: ResourceDef, formData: FormData): Record<string, unknown> {
  const v: Record<string, unknown> = {};
  for (const f of def.fields) {
    const raw = formData.get(f.name);
    if (f.type === "checkbox") { v[f.name] = raw != null; continue; }
    const str = raw == null ? "" : String(raw).trim();
    if (f.type === "number" || f.type === "ref") v[f.name] = str === "" ? null : Number(str);
    else v[f.name] = str === "" ? null : str;
  }
  return v;
}

export async function createRowAction(formData: FormData) {
  const s = await requireUser();
  const def = getResource(String(formData.get("__resource") ?? ""));
  if (!def) return;
  await exigirPermissao(s, def, "create");
  const values = collect(def, formData);
  if (!values.name) return;
  const ctx = await auditContextFrom(s);
  // A recusa de um destino de webhook chega aqui como erro; ela precisa voltar
  // para o formulário legível, e não estourar a tela.
  const destino = await destinoDe(
    async () => { await createRow(def, ctx, values); return `/config/${def.key}`; },
    (m) => `/config/${def.key}/novo?erro=${encodeURIComponent(m)}`,
  );
  revalidatePath(`/config/${def.key}`);
  redirect(destino);
}

export async function updateRowAction(formData: FormData) {
  const s = await requireUser();
  const def = getResource(String(formData.get("__resource") ?? ""));
  if (!def) return;
  await exigirPermissao(s, def, "update");
  const id = Number(formData.get("id"));
  const values = collect(def, formData);
  if (!id || !values.name) return;
  const ctx = await auditContextFrom(s);
  const destino = await destinoDe(
    async () => { await updateRow(def, ctx, id, values); return `/config/${def.key}`; },
    (m) => `/config/${def.key}/${id}/editar?erro=${encodeURIComponent(m)}`,
  );
  revalidatePath(`/config/${def.key}`);
  redirect(destino);
}

export async function deactivateRowAction(formData: FormData) {
  const s = await requireUser();
  const def = getResource(String(formData.get("__resource") ?? ""));
  if (!def) return;
  await exigirPermissao(s, def, "delete");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await softDeleteRow(def, ctx, id);
  revalidatePath(`/config/${def.key}`);
}
