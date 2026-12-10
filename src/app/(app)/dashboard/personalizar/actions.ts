"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import {
  painelDe, cartoesPermitidos, salvarPainel, restaurarPainel,
  type ChaveCartao, type Atalho,
} from "@/modules/painel";
import { NAV_GROUPS } from "@/components/nav-items";

/**
 * O painel é preferência de cada um: não há permissão a conferir além de estar
 * logado, e ninguém edita o painel de outro por aqui.
 */

const volta = (msg?: string) =>
  redirect(msg ? `/dashboard/personalizar?ok=${encodeURIComponent(msg)}` : "/dashboard/personalizar");

async function atualizar(fn: (cartoes: ChaveCartao[], permitidos: ChaveCartao[]) => ChaveCartao[], msg?: string) {
  const s = await requireUser();
  const [painel, permitidos] = await Promise.all([painelDe(s), cartoesPermitidos(s)]);
  const chaves = permitidos.map((c) => c.chave);
  const novo = fn(painel.cartoes, chaves).filter((c) => chaves.includes(c));

  const ctx = await auditContextFrom(s);
  await salvarPainel(ctx, s.userId, { cartoes: [...new Set(novo)] });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/personalizar");
  volta(msg);
}

export async function incluirCartaoAction(formData: FormData) {
  const chave = String(formData.get("chave") ?? "") as ChaveCartao;
  await atualizar((atual) => [...atual, chave]);
}

export async function removerCartaoAction(formData: FormData) {
  const chave = String(formData.get("chave") ?? "") as ChaveCartao;
  await atualizar((atual) => atual.filter((c) => c !== chave));
}

/** Move um passo para cima ou para baixo — sem arrastar, que não funciona no teclado. */
export async function moverCartaoAction(formData: FormData) {
  const chave = String(formData.get("chave") ?? "") as ChaveCartao;
  const passo = String(formData.get("direcao")) === "cima" ? -1 : 1;
  await atualizar((atual) => {
    const i = atual.indexOf(chave);
    const j = i + passo;
    if (i < 0 || j < 0 || j >= atual.length) return atual;
    const novo = [...atual];
    [novo[i], novo[j]] = [novo[j], novo[i]];
    return novo;
  });
}

export async function restaurarPainelAction() {
  const s = await requireUser();
  const ctx = await auditContextFrom(s);
  await restaurarPainel(ctx, s.userId);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/personalizar");
  volta("Pronto: o painel voltou a ser o do seu perfil.");
}

// ---------------------------------------------------------------- atalhos

/** Só telas do próprio sistema: um atalho não é lugar de mandar para fora. */
const DESTINOS = new Set(NAV_GROUPS.flatMap((g) => g.itens.map((i) => i.href)));

export async function criarAtalhoAction(formData: FormData) {
  const s = await requireUser();
  const rotulo = String(formData.get("rotulo") ?? "").trim().slice(0, 28);
  const href = String(formData.get("href") ?? "").trim();

  if (!rotulo || !DESTINOS.has(href)) {
    return redirect(`/dashboard/personalizar?ok=${encodeURIComponent("Escolha um nome e uma tela válida.")}`);
  }

  const painel = await painelDe(s);
  const atalhos: Atalho[] = [...painel.atalhos.filter((a) => a.href !== href), { rotulo, href }].slice(0, 12);

  const ctx = await auditContextFrom(s);
  await salvarPainel(ctx, s.userId, { atalhos });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/personalizar");
  volta(`Atalho "${rotulo}" criado.`);
}

export async function removerAtalhoAction(formData: FormData) {
  const s = await requireUser();
  const href = String(formData.get("href") ?? "");
  const painel = await painelDe(s);
  const ctx = await auditContextFrom(s);
  await salvarPainel(ctx, s.userId, { atalhos: painel.atalhos.filter((a) => a.href !== href) });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/personalizar");
  volta();
}
