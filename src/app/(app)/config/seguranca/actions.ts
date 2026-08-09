"use server";
import { revalidatePath } from "next/cache";
import { requireUser, auditContextFrom } from "@/lib/auth";
import {
  iniciarCadastro, confirmarCadastro, desativar, renovarCodigos,
} from "@/modules/two-factor";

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
    const codigos = await confirmarCadastro(ctx, s.userId, String(formData.get("codigo") ?? ""));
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
    await desativar(ctx, s.userId, String(formData.get("senha") ?? ""));
    revalidatePath("/config/seguranca");
    return { ok: true };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}

export async function renovarCodigosAction(
  _prev: ResultadoCodigos, _formData: FormData,
): Promise<ResultadoCodigos> {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  try {
    const codigos = await renovarCodigos(ctx, s.userId);
    revalidatePath("/config/seguranca");
    return { codigos };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}
