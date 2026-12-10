"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { criarEmLote, gerarTombamentosPendentes } from "@/modules/assets";
import { contextoAtivo, comContexto } from "@/modules/contexto";
import { autorizarCriacao, autorizarGeral } from "@/lib/guarda";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};

export async function criarLoteAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:create");

  // mil cadeiras entram na unidade em que a pessoa está, sem repetir a escolha
  const ctxTrabalho = await contextoAtivo(s);
  const destino = comContexto({
    locationId: num(formData.get("locationId")),
    departmentId: num(formData.get("departmentId")),
  }, ctxTrabalho);
  await autorizarCriacao("asset:create", { ...destino, categoryId: num(formData.get("categoryId")) });

  const name = String(formData.get("name") ?? "").trim();
  const quantidade = Number(formData.get("quantidade") ?? 1);
  if (!name) redirect(`/ativos/lote?erro=${encodeURIComponent("Informe o nome do bem.")}`);
  if (!Number.isFinite(quantidade) || quantidade < 1) {
    redirect(`/ativos/lote?erro=${encodeURIComponent("Informe uma quantidade válida.")}`);
  }

  const ctx = await auditContextFrom(s);
  let res: { criados: number; primeira: string | null; ultima: string | null } | null = null;
  let erro: string | null = null;
  try {
    res = await criarEmLote(ctx, {
      name,
      quantidade,
      numeracao: String(formData.get("numeracao") ?? "auto") as "auto" | "depois" | "manual",
      prefixo: String(formData.get("prefixo") ?? "").trim() || null,
      inicio: num(formData.get("inicio")),
      digitos: num(formData.get("digitos")),
      numerarNome: formData.get("numerarNome") != null,
      categoryId: num(formData.get("categoryId")),
      subcategoryId: num(formData.get("subcategoryId")),
      manufacturerId: num(formData.get("manufacturerId")),
      modelName: String(formData.get("modelName") ?? "").trim() || null,
      modelId: num(formData.get("modelId")),
      statusId: num(formData.get("statusId")),
      locationId: destino.locationId,
      departmentId: destino.departmentId,
      purchaseCost: num(formData.get("purchaseCost")),
      notes: String(formData.get("notes") ?? "").trim() || null,
      loanable: formData.get("loanable") != null,
    });
  } catch (e) {
    erro = (e as Error).message;
  }

  for (const p of ["/ativos", "/ativos/lote", "/dashboard", "/auditoria"]) revalidatePath(p);
  if (erro) redirect(`/ativos/lote?erro=${encodeURIComponent(erro)}`);

  const r = res!;
  const faixa = r.primeira && r.ultima
    ? (r.primeira === r.ultima ? ` — tombamento ${r.primeira}` : ` — de ${r.primeira} a ${r.ultima}`)
    : " — sem tombamento (gere pela rotina abaixo)";
  redirect(`/ativos/lote?ok=${encodeURIComponent(`${r.criados} bem(ns) cadastrado(s)${faixa}.`)}`);
}

export async function gerarTombamentosAction(formData: FormData) {
  // numera TODOS os pendentes da organização de uma vez
  const { s } = await autorizarGeral("asset:update");
  const ctx = await auditContextFrom(s);

  let res: { numerados: number; primeira: string | null; ultima: string | null } | null = null;
  let erro: string | null = null;
  try {
    res = await gerarTombamentosPendentes(
      ctx,
      // em branco é "sem prefixo", não "use o padrão" — o formulário sempre
      // chega preenchido com o que a entidade configurou
      String(formData.get("prefixo") ?? ""),
      num(formData.get("digitos")),
    );
  } catch (e) {
    erro = (e as Error).message;
  }

  for (const p of ["/ativos", "/ativos/lote", "/auditoria"]) revalidatePath(p);
  if (erro) redirect(`/ativos/lote?erro=${encodeURIComponent(erro)}`);

  const r = res!;
  redirect(`/ativos/lote?ok=${encodeURIComponent(
    r.numerados === 0
      ? "Nenhum bem pendente de tombamento."
      : `${r.numerados} bem(ns) numerado(s) — de ${r.primeira} a ${r.ultima}.`,
  )}`);
}
