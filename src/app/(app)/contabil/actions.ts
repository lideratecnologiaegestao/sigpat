"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { withAudit } from "@/db/context";
import { categories, contasContabeis, indicesEconomicos } from "@/db/schema";
import { existeNaOrganizacao } from "@/lib/da-organizacao";
import { lancarIndice, fecharCompetencia, vincularCategoriasPadrao, instalarPlanoDeContas, dadosDaEntidade } from "@/modules/contabil";

const ERRO = (rota: string, msg: string) => redirect(`${rota}?erro=${encodeURIComponent(msg)}`);

export async function lancarIndiceAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "contabil:update");
  const indiceId = Number(formData.get("indiceId"));
  const competencia = String(formData.get("competencia") ?? "").trim();
  const bruto = String(formData.get("variacao") ?? "").trim().replace(",", ".");
  const variacao = Number(bruto);
  const fonte = String(formData.get("fonte") ?? "").trim() || null;

  if (!indiceId) ERRO("/contabil/indices", "Índice não informado.");
  if (!/^\d{4}-\d{2}$/.test(competencia)) ERRO("/contabil/indices", "Informe a competência no formato AAAA-MM.");
  if (!Number.isFinite(variacao)) ERRO("/contabil/indices", "Variação inválida. Use número, ex.: 0,45 para 0,45%.");
  if (Math.abs(variacao) > 100) ERRO("/contabil/indices", "Variação fora do intervalo aceito (−100% a 100%).");

  const ctx = await auditContextFrom(s);
  await lancarIndice(ctx, indiceId, competencia, variacao, fonte);
  revalidatePath("/contabil/indices");
  redirect(`/contabil/indices?ok=${encodeURIComponent(`Variação de ${competencia} registrada.`)}`);
}

export async function fecharCompetenciaAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "contabil:manage");
  const competencia = String(formData.get("competencia") ?? "").trim();
  if (!/^\d{4}-\d{2}$/.test(competencia)) ERRO("/contabil/fechamento", "Competência inválida.");

  const ctx = await auditContextFrom(s);
  let resumo: string;
  try {
    const r = await fecharCompetencia(ctx, competencia);
    resumo = `${competencia} fechada: ${r.processados} bem(ns) processado(s)`
      + (r.semDados ? `, ${r.semDados} sem valor de entrada (ignorado(s))` : "")
      + `. Depreciação do mês: ${r.totalDepreciacao.toFixed(2)}.`;
  } catch (e) {
    ERRO("/contabil/fechamento", e instanceof Error ? e.message : "Falha ao fechar a competência.");
    return;
  }
  for (const p of ["/contabil", "/contabil/fechamento", "/contabil/relatorio", "/contabil/prestacao"]) revalidatePath(p);
  redirect(`/contabil/fechamento?competencia=${competencia}&ok=${encodeURIComponent(resumo)}`);
}

export async function vincularCategoriasAction() {
  const s = await requireUser();
  await assertCan(s, "contabil:manage");
  const ctx = await auditContextFrom(s);
  const n = await vincularCategoriasPadrao(ctx);
  revalidatePath("/contabil/plano");
  redirect(`/contabil/plano?ok=${encodeURIComponent(
    n > 0 ? `${n} categoria(s) vinculada(s) automaticamente.` : "Nenhuma categoria pendente de vínculo.",
  )}`);
}

export async function reinstalarPlanoAction() {
  const s = await requireUser();
  await assertCan(s, "contabil:manage");
  const ctx = await auditContextFrom(s);
  const ent = await dadosDaEntidade(s.orgId);
  const r = await instalarPlanoDeContas(ctx, ent?.natureza ?? "outra");
  revalidatePath("/contabil/plano");
  redirect(`/contabil/plano?ok=${encodeURIComponent(
    `Plano "${r.plano}" conferido: ${r.criadas} conta(s) acrescentada(s), ${r.jaExistiam} já existia(m), `
    + `${r.renomeadas} realinhada(s) ao modelo, ${r.indicesVinculados} ganharam índice de correção.`,
  )}`);
}

/** Define o índice de correção padrão de uma conta do imobilizado. */
export async function definirIndiceDaContaAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "contabil:update");
  const contaId = Number(formData.get("contaId"));
  if (!contaId) ERRO("/contabil/plano", "Conta não informada.");
  const indiceId = Number(formData.get("indiceId")) || null;
  if (!(await existeNaOrganizacao(indicesEconomicos, indiceId, s.orgId))) ERRO("/contabil/plano", "Índice não encontrado nesta organização.");

  const ctx = await auditContextFrom(s);
  await withAudit(ctx, async (tx) => {
    await tx.update(contasContabeis)
      .set({ indiceId, updatedAt: new Date(), updatedBy: s.userId })
      .where(and(eq(contasContabeis.id, contaId), eq(contasContabeis.organizationId, s.orgId)));
  });
  revalidatePath("/contabil/plano");
  redirect("/contabil/plano?ok=" + encodeURIComponent("Índice da conta atualizado."));
}

/** Liga uma categoria a uma conta analítica e ao índice de correção. */
export async function vincularCategoriaAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "contabil:update");
  const categoriaId = Number(formData.get("categoriaId"));
  if (!categoriaId) ERRO("/contabil/plano", "Categoria não informada.");
  const contaId = Number(formData.get("contaContabilId")) || null;
  const indiceId = Number(formData.get("indiceId")) || null;
  // conta e índice vêm do formulário: os dois têm de ser desta organização (SEC-13)
  if (!(await existeNaOrganizacao(contasContabeis, contaId, s.orgId))) ERRO("/contabil/plano", "Conta não encontrada nesta organização.");
  if (!(await existeNaOrganizacao(indicesEconomicos, indiceId, s.orgId))) ERRO("/contabil/plano", "Índice não encontrado nesta organização.");

  const ctx = await auditContextFrom(s);
  await withAudit(ctx, async (tx) => {
    await tx.update(categories)
      .set({ contaContabilId: contaId, indiceId, updatedAt: new Date(), updatedBy: s.userId })
      .where(and(eq(categories.id, categoriaId), eq(categories.organizationId, s.orgId)));
  });
  revalidatePath("/contabil/plano");
  redirect("/contabil/plano?ok=" + encodeURIComponent("Vínculo da categoria atualizado."));
}
