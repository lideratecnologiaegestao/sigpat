"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizarCriacao } from "@/lib/guarda";
import { contextoAtivo } from "@/modules/contexto";
import { createAsset, tomboEmUso } from "@/modules/assets";
import { saveUpload } from "@/lib/uploads";

export type ResultadoCampo = {
  ok?: boolean;
  id?: number;
  tombo?: string;
  erro?: string;
  /** Preenchido quando o tombo já pertence a outro bem. */
  jaExiste?: { id: number; nome: string };
};

/**
 * Cadastro de um bem direto do campo.
 *
 * O fluxo é o da etiqueta já colada: lê-se o tombo impresso, descreve-se o que
 * está na frente, fotografa e segue para o próximo. Local e departamento não
 * são perguntados — vêm da unidade do cabeçalho, que é onde a pessoa está.
 */
export async function cadastrarEmCampoAction(formData: FormData): Promise<ResultadoCampo> {
  const s = await requireUser();
  await assertCan(s, "asset:create");

  const tombo = String(formData.get("tombo") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  if (!tombo) return { erro: "Leia ou digite o número da etiqueta." };
  if (!nome) return { erro: "Diga o que é o bem." };

  // Etiqueta repetida é o erro mais provável em campo — duas pessoas na mesma
  // sala, blocos de numeração trocados. Melhor recusar dizendo qual é o bem.
  const existente = await tomboEmUso(s.orgId, tombo);
  if (existente) {
    return { erro: `A etiqueta ${tombo} já é do bem "${existente.nome}".`, jaExiste: existente };
  }

  const ctxTrabalho = await contextoAtivo(s);
  const destino = {
    locationId: ctxTrabalho.locationId,
    departmentId: ctxTrabalho.departmentId,
  };
  await autorizarCriacao("asset:create", destino);

  const num = (v: FormDataEntryValue | null) => {
    const n = Number(v);
    return v == null || v === "" || Number.isNaN(n) ? null : n;
  };

  // A foto vem como arquivo do próprio formulário: em campo, a câmera do
  // celular grava direto, sem passar por upload separado.
  let fotoPath: string | null = null;
  const foto = formData.get("foto");
  if (foto instanceof File && foto.size > 0) {
    fotoPath = await saveUpload(foto, "assets", `${tombo}-${Date.now()}`);
  }

  const ctx = await auditContextFrom(s);
  try {
    const id = await createAsset(ctx, {
      assetTag: tombo,
      name: nome,
      serial: String(formData.get("serie") ?? "").trim() || null,
      categoryId: num(formData.get("categoryId")),
      modelId: num(formData.get("modelId")),
      statusId: num(formData.get("statusId")),
      purchaseCost: num(formData.get("valor")),
      notes: String(formData.get("obs") ?? "").trim() || null,
      imageUrl: fotoPath,
      ...destino,
    });
    revalidatePath("/ativos");
    return { ok: true, id, tombo };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}
