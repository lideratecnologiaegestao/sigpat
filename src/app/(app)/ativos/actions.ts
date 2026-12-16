"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizar, autorizarCriacao, autorizarGeral, recusaDeArea, recusaDeDestino } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { contextoAtivo, comContexto } from "@/modules/contexto";
import {
  createAsset, updateAsset, checkoutAsset, checkinAsset, softDeleteAsset, bulkSetField, type AssetInput,
} from "@/modules/assets";
import { resolveTermForAsset } from "@/modules/term-service";
import { sendTermEmail } from "@/modules/mail-term";
import { tentar } from "@/lib/acao";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};


function parseAsset(formData: FormData): AssetInput {
  const custom: Record<string, unknown> = {};
  for (const [k, v] of formData.entries()) {
    if (k.startsWith("custom_")) {
      const cfId = k.slice("custom_".length);
      custom[`cf_${cfId}`] = v === "on" ? true : String(v);
    }
  }
  // O bloco contábil só existe no formulário quando o módulo está ligado.
  // Sem os campos, nada é enviado — assim o update não zera o que já existe.
  const inicio = String(formData.get("inicioDepreciacao") ?? "").trim();
  const contabil: Partial<AssetInput> = formData.has("origem") ? {
    contaContabilId: num(formData.get("contaContabilId")),
    origem: String(formData.get("origem") ?? "compra"),
    valorJusto: num(formData.get("valorJusto")),
    vidaUtilMeses: num(formData.get("vidaUtilMeses")),
    valorResidual: num(formData.get("valorResidual")),
    inicioDepreciacao: inicio ? new Date(`${inicio}T12:00:00`) : null,
  } : {};

  return {
    ...contabil,
    name: String(formData.get("name") ?? "").trim(),
    assetTag: String(formData.get("assetTag") ?? "").trim() || null,
    serial: String(formData.get("serial") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    subcategoryId: num(formData.get("subcategoryId")),
    manufacturerId: num(formData.get("manufacturerId")),
    modelName: String(formData.get("modelName") ?? "").trim() || null,
    modelId: num(formData.get("modelId")),
    loanable: formData.get("loanable") != null,
    statusId: num(formData.get("statusId")),
    locationId: num(formData.get("locationId")),
    departmentId: num(formData.get("departmentId")),
    purchaseCost: num(formData.get("purchaseCost")),
    notes: String(formData.get("notes") ?? "").trim() || null,
    custom,
  };
}

export async function createAssetAction(formData: FormData) {
  const bruto = parseAsset(formData);
  // O que ficou em branco herda a unidade e o departamento em que a pessoa
  // está trabalhando — é o que dispensa preencher isso em cada cadastro.
  const sessao = await requireUser();
  const data = comContexto(bruto, await contextoAtivo(sessao));
  // e a conferência segue valendo sobre o destino já resolvido: quem responde
  // pela filial A não cadastra na filial B nem escolhendo à mão
  const { s } = await autorizarCriacao("asset:create", {
    locationId: data.locationId, departmentId: data.departmentId, categoryId: data.categoryId,
  });
  if (!data.name) redirect("/ativos/novo?erro=" + encodeURIComponent("Informe o nome do bem."));
  const ctx = await auditContextFrom(s);
  let id: number | null = null;
  const erro = await tentar(async () => { id = await createAsset(ctx, data); });
  if (erro || id == null) redirect("/ativos/novo?erro=" + encodeURIComponent(erro ?? "Não foi possível criar o bem."));
  revalidatePath("/ativos");
  revalidatePath("/auditoria");
  redirect(`/ativos/${id}`);
}

export async function updateAssetAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E abrangência: poder editar bens não é poder editar
  // *este* bem, se ele for de outra filial
  const { s, escopo } = await autorizar("asset:update", { tipo: "asset", id });
  const data = parseAsset(formData);
  if (!data.name) redirect(`/ativos/${id}/editar?erro=` + encodeURIComponent("Informe o nome do bem."));
  // Mudar o bem de área é tirá-lo da sua e pôr na de outro: o destino também
  // precisa ser seu. Transferência entre áreas é com quem altera as duas (PERF-03).
  const recusa = recusaDeDestino(escopo, {
    locationId: data.locationId, departmentId: data.departmentId, categoryId: data.categoryId,
  });
  if (recusa) redirect(`/ativos/${id}/editar?erro=${encodeURIComponent(recusa)}`);
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => updateAsset(ctx, id, data));
  if (erro) redirect(`/ativos/${id}/editar?erro=${encodeURIComponent(erro)}`);
  revalidatePath(`/ativos/${id}`);
  revalidatePath("/ativos");
  redirect(`/ativos/${id}?ok=${encodeURIComponent("Alterações salvas.")}`);
}

const Target = z.object({ target: z.string().regex(/^(person|user|location|department):\d+$/) });

export async function checkoutAssetAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const parsed = Target.safeParse({ target: formData.get("target") });
  if (!id || !parsed.success) return;
  const { s } = await autorizar("asset:checkout", { tipo: "asset", id });
  const [toType, toId] = parsed.data.target.split(":") as ["person" | "user" | "location" | "department", string];
  const exp = String(formData.get("expectedReturn") ?? "");
  const signature = String(formData.get("signature") ?? "").trim() || null;

  const term = await resolveTermForAsset(s.orgId, id);
  // Assinatura obrigatória quando a categoria exige e a entrega é para uma pessoa
  if (toType === "person" && term.required && !signature) {
    redirect(`/ativos/${id}?erro=assinatura`);
  }

  const ctx = await auditContextFrom(s);
  let acceptanceId: number | null = null;
  const erro = await tentar(async () => {
    acceptanceId = await checkoutAsset(ctx, {
      assetId: id, toType, toId: Number(toId),
      expectedReturn: exp ? new Date(exp) : null,
      note: String(formData.get("note") ?? "").trim() || null,
      signature,
      termText: signature ? term.termText : null,
    });
  });
  if (erro) redirect(`/ativos/${id}?erro=${encodeURIComponent(erro)}`);

  // envia o termo por e-mail ao responsável (não bloqueia o check-out em caso de falha)
  if (acceptanceId && toType === "person") {
    await sendTermEmail(s.orgId, acceptanceId).catch(() => {});
  }
  revalidatePath(`/ativos/${id}`); revalidatePath("/ativos");
  revalidatePath("/movimentacoes"); revalidatePath("/dashboard"); revalidatePath("/auditoria");
  redirect(`/ativos/${id}?ok=${encodeURIComponent("Bem entregue.")}`);
}

export async function checkinAssetAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s, escopo } = await autorizar("asset:checkin", { tipo: "asset", id });
  // devolver num local é pôr o bem naquela área (SEC-41)
  const localDaVolta = num(formData.get("locationId"));
  if (localDaVolta != null) {
    const recusa = recusaDeDestino(escopo, { locationId: localDaVolta });
    if (recusa) redirect(`/ativos/${id}?erro=${encodeURIComponent(recusa)}`);
  }
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => checkinAsset(ctx, {
    assetId: id,
    locationId: localDaVolta,
    note: String(formData.get("note") ?? "").trim() || null,
  }));
  if (erro) redirect(`/ativos/${id}?erro=${encodeURIComponent(erro)}`);
  revalidatePath(`/ativos/${id}`); revalidatePath("/ativos");
  revalidatePath("/movimentacoes"); revalidatePath("/dashboard"); revalidatePath("/auditoria");
  redirect(`/ativos/${id}?ok=${encodeURIComponent("Devolução registrada.")}`);
}

export async function importAssetsAction(formData: FormData) {
  // os bens entram sem local: só quem altera a organização inteira importa
  const { s } = await autorizarGeral("asset:create");
  const raw = String(formData.get("csv") ?? "").trim();
  if (!raw) redirect("/ativos/importar?erro=vazio");
  const ctx = await auditContextFrom(s);

  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  // ignora cabeçalho se a 1ª linha parecer título
  if (lines[0] && /nome|name|etiqueta|tag/i.test(lines[0]) && /,|;/.test(lines[0])) lines.shift();

  let ok = 0;
  for (const line of lines) {
    const cols = line.split(/[;,]/).map((c) => c.trim());
    const name = cols[0];
    if (!name) continue;
    await createAsset(ctx, { name, serial: cols[1] || null, assetTag: cols[2] || null });
    ok++;
  }
  revalidatePath("/ativos"); revalidatePath("/auditoria");
  redirect(`/ativos?importados=${ok}`);
}

/**
 * Ações em lote sobre os ativos marcados.
 * Cada item é tratado isoladamente: um erro numa linha não impede as demais,
 * e o total de falhas volta na mensagem.
 */
export async function bulkAssetsAction(formData: FormData) {
  const s = await requireUser();
  const escopo = await escopoDe(s);
  const acao = String(formData.get("acao") ?? "");
  const ids = formData.getAll("ids").map((v) => Number(v)).filter((n) => Number.isFinite(n) && n > 0);
  if (!ids.length) redirect(`/ativos?erro=${encodeURIComponent("Selecione ao menos um bem.")}`);

  const ctx = await auditContextFrom(s);
  let ok = 0;
  const falhas: string[] = [];

  if (acao === "desativar") {
    await assertCan(s, "asset:delete");
    for (const id of ids) {
      // cada bem confere a sua área: o lote não pode ser porta dos fundos
      const recusa = await recusaDeArea(s, escopo, { tipo: "asset", id });
      if (recusa) { falhas.push(`#${id}: ${recusa}`); continue; }
      const e = await tentar(() => softDeleteAsset(ctx, id));
      if (e) falhas.push(`#${id}: ${e}`); else ok++;
    }
  } else if (acao === "status" || acao === "local") {
    await assertCan(s, "asset:update");
    const valor = Number(formData.get("valor"));
    if (!valor) redirect(`/ativos?erro=${encodeURIComponent("Escolha o valor a aplicar.")}`);
    if (acao === "local") {
      const recusa = recusaDeDestino(escopo, { locationId: valor });
      if (recusa) redirect(`/ativos?erro=${encodeURIComponent(recusa)}`);
    }
    for (const id of ids) {
      const recusa = await recusaDeArea(s, escopo, { tipo: "asset", id });
      if (recusa) { falhas.push(`#${id}: ${recusa}`); continue; }
      const e = await tentar(() => bulkSetField(ctx, id, acao === "status" ? "statusId" : "locationId", valor));
      if (e) falhas.push(`#${id}: ${e}`); else ok++;
    }
  } else {
    redirect(`/ativos?erro=${encodeURIComponent("Ação desconhecida.")}`);
  }

  revalidatePath("/ativos"); revalidatePath("/lixeira");
  revalidatePath("/auditoria"); revalidatePath("/dashboard");

  const msg = falhas.length
    ? `${ok} bem(ns) atualizado(s), ${falhas.length} com erro: ${falhas.slice(0, 3).join(" · ")}`
    : `${ok} bem(ns) atualizado(s).`;
  redirect(`/ativos?${falhas.length ? "erro" : "ok"}=${encodeURIComponent(msg)}`);
}

export async function deactivateAssetAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("asset:delete", { tipo: "asset", id });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => softDeleteAsset(ctx, id));
  revalidatePath("/ativos"); revalidatePath("/lixeira");
  revalidatePath("/auditoria"); revalidatePath("/dashboard");
  redirect(erro
    ? `/ativos?erro=${encodeURIComponent(erro)}`
    : `/ativos?ok=${encodeURIComponent("Bem desativado — pode ser restaurado em Desativados.")}`);
}
