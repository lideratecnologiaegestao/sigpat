"use server";
import { z } from "zod";
import { headers } from "next/headers";
import { criarPedido, redefinir, VALIDADE_MIN } from "@/modules/password-reset";
import { enviarLinkRecuperacao } from "@/modules/mail-reset";
import { consumir } from "@/lib/rate-limit";

export type RecuperarState = { ok?: boolean; error?: string };

export async function pedirRecuperacaoAction(_prev: RecuperarState, formData: FormData): Promise<RecuperarState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!z.string().email().safeParse(email).success) return { error: "Informe um e-mail válido." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  const lim = consumir(`reset:${ip}`, 5, 15 * 60_000);
  if (lim.bloqueado) return { error: "Muitos pedidos deste dispositivo. Tente novamente mais tarde." };

  // Uma mensagem por conta: o mesmo e-mail pode ter conta em mais de uma
  // organização, e cada link redefine só a senha daquela.
  for (const pedido of await criarPedido(email, ip)) {
    await enviarLinkRecuperacao(pedido.user, pedido.token, pedido.organizacao)
      .catch(() => { /* falha de e-mail não revela nada */ });
  }
  // Resposta idêntica exista ou não a conta: senão a tela viraria um verificador de e-mails.
  return { ok: true };
}

export type RedefinirState = { error?: string };

export async function redefinirSenhaAction(_prev: RedefinirState, formData: FormData): Promise<RedefinirState> {
  const token = String(formData.get("token") ?? "");
  const senha = String(formData.get("senha") ?? "");
  const repetir = String(formData.get("repetir") ?? "");

  if (senha.length < 8) return { error: "A senha precisa ter ao menos 8 caracteres." };
  if (senha !== repetir) return { error: "As senhas não conferem." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";

  const ok = await redefinir(token, senha, ip);
  if (!ok) return { error: `Este link não é mais válido (expira em ${VALIDADE_MIN} minutos ou já foi usado). Peça um novo.` };

  return {};
}
