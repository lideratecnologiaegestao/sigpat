"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { tentar } from "@/lib/acao";
import { criarTipo, renomearTipo, moverTipo, alternarTipo, definirPadrao, instalarTipos } from "@/modules/tipos";

/** Volta para a lista que estava sendo editada. */
const voltar = (dominio: string, erro: string | null, ok: string) =>
  redirect(`/config/tipos?d=${encodeURIComponent(dominio)}&`
    + (erro ? `erro=${encodeURIComponent(erro)}` : `ok=${encodeURIComponent(ok)}`));

/** As telas afetadas por uma lista mudam junto. */
function revalidarTudo() {
  for (const p of [
    "/config/tipos", "/pessoas", "/frota", "/imoveis", "/manutencao",
    "/inventario", "/ativos", "/config/locations",
  ]) revalidatePath(p);
}

export async function criarTipoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const dominio = String(formData.get("dominio") ?? "");
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => criarTipo(ctx, {
    dominio,
    rotulo: String(formData.get("rotulo") ?? ""),
    cor: String(formData.get("cor") ?? "").trim() || null,
    descricao: String(formData.get("descricao") ?? "").trim() || null,
  }));
  revalidarTudo();
  voltar(dominio, erro, "Tipo criado.");
}

export async function renomearTipoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const dominio = String(formData.get("dominio") ?? "");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => renomearTipo(ctx, id, {
    rotulo: String(formData.get("rotulo") ?? ""),
    cor: String(formData.get("cor") ?? "").trim() || null,
    descricao: String(formData.get("descricao") ?? "").trim() || null,
  }));
  revalidarTudo();
  voltar(dominio, erro, "Nome atualizado.");
}

export async function moverTipoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const dominio = String(formData.get("dominio") ?? "");
  const id = Number(formData.get("id"));
  const direcao = String(formData.get("direcao") ?? "cima") as "cima" | "baixo";
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => moverTipo(ctx, id, direcao));
  revalidarTudo();
  voltar(dominio, erro, "Ordem alterada.");
}

export async function alternarTipoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const dominio = String(formData.get("dominio") ?? "");
  const id = Number(formData.get("id"));
  const ativo = String(formData.get("ativo") ?? "") === "1";
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => alternarTipo(ctx, id, ativo));
  revalidarTudo();
  voltar(dominio, erro, ativo ? "Tipo reativado." : "Tipo desativado; deixa de ser oferecido, mas o histórico continua.");
}

export async function definirPadraoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const dominio = String(formData.get("dominio") ?? "");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => definirPadrao(ctx, id));
  revalidarTudo();
  voltar(dominio, erro, "Padrão definido.");
}

export async function instalarTiposAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const dominio = String(formData.get("dominio") ?? "person_type");
  const ctx = await auditContextFrom(s);
  let r: { criados: number; sugeridos: number } | null = null;
  const erro = await tentar(async () => { r = await instalarTipos(ctx); });
  revalidarTudo();
  const res = r as unknown as { criados: number; sugeridos: number } | null;
  voltar(dominio, erro, res && res.criados > 0
    ? `${res.criados} tipo(s) acrescentado(s).`
    : "Nenhum tipo faltando — as listas já estão completas.");
}
