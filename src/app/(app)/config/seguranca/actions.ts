"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { sessaoAtualId } from "@/lib/session";
import {
  iniciarCadastro, confirmarCadastro, desativar, renovarCodigos,
} from "@/modules/two-factor";
import { redirect } from "next/navigation";
import { tentar } from "@/lib/acao";
import { revogarInstalacao } from "@/modules/rede-app";

/**
 * Ações da própria conta — não há permissão a conferir além de estar logado:
 * cada um cuida do seu segundo fator, e ninguém cuida do de outro por aqui.
 */

export type ResultadoCadastro = { erro?: string; qr?: string; segredo?: string };
export type ResultadoCodigos = { erro?: string; codigos?: string[]; ok?: boolean };

export async function iniciarCadastroAction(): Promise<ResultadoCadastro> {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  try {
    const { qr, segredo } = await iniciarCadastro(ctx, s.userId, s.email);
    return { qr, segredo };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}

export async function confirmarCadastroAction(
  _prev: ResultadoCodigos, formData: FormData,
): Promise<ResultadoCodigos> {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  try {
    const codigos = await confirmarCadastro(ctx, s.userId, String(formData.get("codigo") ?? ""), await sessaoAtualId());
    revalidatePath("/config/seguranca");
    return { codigos };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}

export async function desativarAction(
  _prev: ResultadoCodigos, formData: FormData,
): Promise<ResultadoCodigos> {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  try {
    await desativar(ctx, s.userId, String(formData.get("senha") ?? ""), await sessaoAtualId());
    revalidatePath("/config/seguranca");
    return { ok: true };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}

export async function renovarCodigosAction(
  _prev: ResultadoCodigos, formData: FormData,
): Promise<ResultadoCodigos> {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  try {
    const codigos = await renovarCodigos(ctx, s.userId, String(formData.get("senha") ?? ""));
    revalidatePath("/config/seguranca");
    return { codigos };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}

/** Desconecta um computador da própria pessoa do app SIGPAT Rede (FR-07). */
export async function revogarMinhaInstalacaoAction(formData: FormData) {
  const s = await requireUser();
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => revogarInstalacao(ctx, id, { userId: s.userId, gestor: false }));
  revalidatePath("/config/seguranca");
  redirect(erro
    ? `/config/seguranca?erro=${encodeURIComponent(erro)}`
    : `/config/seguranca?ok=${encodeURIComponent("Computador desconectado. O token deixou de funcionar.")}`);
}
