"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auditContextFrom } from "@/lib/auth";
import { autorizarGeral } from "@/lib/guarda";
import { conferirFaixas, faixasDaOrganizacao, salvarFaixas } from "@/modules/numeracao";

/**
 * Grava a grade de faixas por unidade.
 *
 * Confere tudo antes de gravar qualquer coisa: uma grade meio aplicada é pior
 * que nenhuma — sobrariam duas unidades apontando para o mesmo número, que é
 * exatamente o que a grade existe para impedir.
 */
export async function salvarFaixasAction(formData: FormData) {
  // a grade cobre as faixas de TODAS as unidades: só quem alcança a
  // organização inteira a grava (achado 7)
  const { s } = await autorizarGeral("location:update");

  const inteiro = (v: FormDataEntryValue | null) => {
    const t = String(v ?? "").trim();
    if (!t) return null;
    const n = Math.trunc(Number(t));
    return Number.isFinite(n) ? n : null;
  };

  const unidades = await faixasDaOrganizacao(s.orgId);
  const pedidas = unidades.map((u) => ({
    id: u.id,
    nome: u.nome,
    de: inteiro(formData.get(`de-${u.id}`)),
    ate: inteiro(formData.get(`ate-${u.id}`)),
  }));

  const erro = conferirFaixas(pedidas);
  if (erro) redirect(`/config/numeracao?erro=${encodeURIComponent(erro)}`);

  const ctx = await auditContextFrom(s);
  await salvarFaixas(ctx, pedidas.map(({ id, de, ate }) => ({ id, de, ate })));

  const comBloco = pedidas.filter((p) => p.de != null).length;
  revalidatePath("/config/numeracao");
  redirect(`/config/numeracao?ok=${encodeURIComponent(
    comBloco ? `Grade salva: ${comBloco} unidade(s) com bloco próprio.` : "Grade salva: nenhuma unidade com bloco próprio.",
  )}`);
}
