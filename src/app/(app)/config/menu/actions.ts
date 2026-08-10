"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { getOrgSettings, updateOrgSettings } from "@/modules/org-settings";
import { NAV_GROUPS } from "@/components/nav-items";

/** Nome de menu não é texto livre: cabe numa barra estreita. */
const LIMITE = 32;

function limpar(v: FormDataEntryValue | null, padrao: string): string | null {
  const texto = String(v ?? "").trim().replace(/\s+/g, " ").slice(0, LIMITE);
  // Vazio ou igual ao padrão não vira personalização — assim a lista guardada
  // fica com o que de fato foi mudado, e some sozinha quando se desfaz tudo.
  return !texto || texto === padrao ? null : texto;
}

export async function salvarRotulosAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");

  const itens: Record<string, string> = {};
  const grupos: Record<string, string> = {};

  for (const g of NAV_GROUPS) {
    if (g.titulo) {
      const novo = limpar(formData.get(`grupo:${g.chave}`), g.titulo);
      if (novo) grupos[g.chave] = novo;
    }
    for (const it of g.itens) {
      const novo = limpar(formData.get(`item:${it.href}`), it.label);
      if (novo) itens[it.href] = novo;
    }
  }

  const ctx = await auditContextFrom(s);
  await updateOrgSettings(ctx, {
    menuRotulos: Object.keys(itens).length || Object.keys(grupos).length ? { itens, grupos } : {},
  });

  const quantos = Object.keys(itens).length + Object.keys(grupos).length;
  // O menu está no layout: revalidar só esta página deixaria a barra antiga.
  revalidatePath("/", "layout");
  redirect(`/config/menu?ok=${encodeURIComponent(
    quantos ? `Menu atualizado — ${quantos} nome(s) personalizado(s).` : "Todos os nomes voltaram ao padrão.",
  )}`);
}

export async function restaurarRotulosAction() {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const ctx = await auditContextFrom(s);
  const atual = await getOrgSettings(s.orgId);
  const tinha = Object.keys(atual.menuRotulos.itens ?? {}).length
    + Object.keys(atual.menuRotulos.grupos ?? {}).length;

  await updateOrgSettings(ctx, { menuRotulos: {} });
  revalidatePath("/", "layout");
  redirect(`/config/menu?ok=${encodeURIComponent(
    tinha ? `${tinha} nome(s) restaurado(s) ao padrão.` : "Não havia nada personalizado.",
  )}`);
}
