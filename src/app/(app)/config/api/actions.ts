"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auditContextFrom } from "@/lib/auth";
import { autorizarGeral } from "@/lib/guarda";
import { tentar } from "@/lib/acao";
import { emitirToken, revogarToken } from "@/modules/api-tokens";

export type ResultadoEmissao = { token?: string; nome?: string; expiraEm?: string; erro?: string };

/**
 * Emite um token da API v1 (SEC-48). O token alcança a organização inteira
 * nos escopos escolhidos — por isso só quem administra a organização toda
 * (org:manage, sem recorte de área) emite e revoga.
 *
 * O valor volta só nesta resposta: não vai para a URL, para o log nem para o
 * banco (lá fica o hash).
 */
export async function emitirTokenAction(_prev: ResultadoEmissao, formData: FormData): Promise<ResultadoEmissao> {
  const { s } = await autorizarGeral("org:manage");
  const ctx = await auditContextFrom(s);
  const nome = String(formData.get("nome") ?? "");
  let emitido: Awaited<ReturnType<typeof emitirToken>> | null = null;
  const erro = await tentar(async () => {
    emitido = await emitirToken(ctx, {
      nome,
      escopos: formData.getAll("escopos").map(String),
      dias: Number(formData.get("dias")),
    });
  });
  if (erro || !emitido) return { erro: erro ?? "Não foi possível emitir o token." };
  revalidatePath("/config/api");
  const e = emitido as Awaited<ReturnType<typeof emitirToken>>;
  return { token: e.token, nome: nome.trim(), expiraEm: e.expiraEm.toISOString() };
}

/** Revoga um token: ele deixa de funcionar na hora. */
export async function revogarTokenAction(formData: FormData) {
  const { s } = await autorizarGeral("org:manage");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => revogarToken(ctx, id));
  revalidatePath("/config/api");
  redirect(erro
    ? `/config/api?erro=${encodeURIComponent(erro)}`
    : `/config/api?ok=${encodeURIComponent("Token revogado. Ele deixou de funcionar.")}`);
}
