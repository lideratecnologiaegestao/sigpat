"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizarCriacao } from "@/lib/guarda";
import { contextoAtivo } from "@/modules/contexto";
import { createAsset, lerFaixa, situacaoDaFaixa, tomboEmUso } from "@/modules/assets";
import { saveUpload, nomeDeArquivo } from "@/lib/uploads";

export type ResultadoCampo = {
  ok?: boolean;
  id?: number;
  tombo?: string;
  erro?: string;
  /** Preenchido quando o tombo já pertence a outro bem. */
  jaExiste?: { id: number; nome: string };
  /**
   * Quando a pessoa está trabalhando numa faixa reservada, o próximo número
   * livre dela — assim a tela já vem preenchida para o bem seguinte, sem uma
   * ida extra ao servidor entre um item e outro.
   */
  proximo?: string | null;
  restantes?: number;
};

/**
 * Cadastro de um bem direto do campo.
 *
 * O fluxo é o da etiqueta já colada: lê-se o tombo impresso, descreve-se o que
 * está na frente, fotografa e segue para o próximo.
 *
 * O destino — filial e departamento — é escolhido uma vez, no alto da tela, e
 * vale para tudo que for cadastrado na sessão. Quando não se escolhe nada, cai
 * na unidade do cabeçalho, que é onde a pessoa está. Em ambos os casos passa
 * pelo porteiro: ninguém cadastra para fora da sua área de atuação.
 */
export async function cadastrarEmCampoAction(formData: FormData): Promise<ResultadoCampo> {
  const s = await requireUser();
  await assertCan(s, "asset:create");

  const tombo = String(formData.get("tombo") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  if (!tombo) return { erro: "Leia ou digite o número da etiqueta." };
  if (!nome) return { erro: "Diga o que é o bem." };

  const num = (v: FormDataEntryValue | null) => {
    const n = Number(v);
    return v == null || v === "" || Number.isNaN(n) ? null : n;
  };

  // Etiqueta repetida é o erro mais provável em campo — duas pessoas na mesma
  // sala, blocos de numeração trocados. Melhor recusar dizendo qual é o bem.
  const existente = await tomboEmUso(s.orgId, tombo);
  if (existente) {
    return { erro: `A etiqueta ${tombo} já é do bem "${existente.nome}".`, jaExiste: existente };
  }

  const ctxTrabalho = await contextoAtivo(s);
  const destino = {
    locationId: num(formData.get("locationId")) ?? ctxTrabalho.locationId,
    departmentId: num(formData.get("departmentId")) ?? ctxTrabalho.departmentId,
    // a categoria também recorta a área: sem ela aqui, um bem entrava numa
    // categoria de outra área pelo cadastro em campo (SEC-43)
    categoryId: num(formData.get("categoryId")),
  };
  await autorizarCriacao("asset:create", destino);

  // A foto vem como arquivo do próprio formulário: em campo, a câmera do
  // celular grava direto, sem passar por upload separado.
  let fotoPath: string | null = null;
  const foto = formData.get("foto");
  if (foto instanceof File && foto.size > 0) {
    fotoPath = await saveUpload(foto, "assets", `${nomeDeArquivo(tombo)}-${Date.now()}`);
  }

  const ctx = await auditContextFrom(s);
  let id: number;
  try {
    id = await createAsset(ctx, {
      assetTag: tombo,
      name: nome,
      serial: String(formData.get("serie") ?? "").trim() || null,
      modelId: num(formData.get("modelId")),
      statusId: num(formData.get("statusId")),
      purchaseCost: num(formData.get("valor")),
      notes: String(formData.get("obs") ?? "").trim() || null,
      imageUrl: fotoPath,
      ...destino,
    });
  } catch (e) {
    return { erro: (e as Error).message };
  }
  revalidatePath("/ativos");

  // Já devolve o próximo número do bloco, se houver bloco. O bem foi criado;
  // faixa mal informada não pode transformar um cadastro bem-sucedido em erro.
  const leitura = lerFaixa({
    prefixo: formData.get("faixaPrefixo") as string | null,
    inicio: formData.get("faixaDe") as string | null,
    fim: formData.get("faixaAte") as string | null,
    digitos: formData.get("faixaDigitos") as string | null,
  });
  if (!leitura.ok) return { ok: true, id, tombo };

  const sit = await situacaoDaFaixa(s.orgId, leitura.faixa);
  return { ok: true, id, tombo, proximo: sit.proximo, restantes: sit.livres };
}
