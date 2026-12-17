"use server";
import { z } from "zod";
import { headers } from "next/headers";
import { after } from "next/server";
import { criarPedido, redefinir, VALIDADE_MIN } from "@/modules/password-reset";
import { enviarLinkRecuperacao } from "@/modules/mail-reset";
import { consumir } from "@/lib/rate-limit";
import { problemaDaSenha } from "@/lib/politica-de-senha";
import { mensagemSegura } from "@/lib/resposta-api";

export type RecuperarState = { ok?: boolean; error?: string };

export async function pedirRecuperacaoAction(_prev: RecuperarState, formData: FormData): Promise<RecuperarState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!z.string().email().safeParse(email).success) return { error: "Informe um e-mail válido." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  const lim = await consumir(`reset:${ip}`, 5, 15 * 60_000);
  if (lim.bloqueado) return { error: "Muitos pedidos deste dispositivo. Tente novamente mais tarde." };
  // Por endereço de e-mail também: vários IPs não enchem a caixa de alguém de links.
  // Estourado, a resposta é a MESMA de sucesso — o limite não revela se a conta existe.
  const porEmail = await consumir(`reset-email:${email.toLowerCase()}`, 3, 60 * 60_000);
  if (porEmail.bloqueado) return { ok: true };

  // Uma mensagem por conta: o mesmo e-mail pode ter conta em mais de uma
  // organização, e cada link redefine só a senha daquela.
  const pedidos = await criarPedido(email, ip);
  // O envio sai DEPOIS da resposta: esperar o servidor de e-mail só quando a
  // conta existe faria o tempo de resposta revelar quais e-mails existem.
  after(async () => {
    for (const pedido of pedidos) {
      await enviarLinkRecuperacao(pedido.user, pedido.token, pedido.organizacao)
        .catch(() => { /* falha de e-mail não revela nada */ });
    }
  });
  // Resposta idêntica exista ou não a conta: senão a tela viraria um verificador de e-mails.
  return { ok: true };
}

export type RedefinirState = { error?: string };

export async function redefinirSenhaAction(_prev: RedefinirState, formData: FormData): Promise<RedefinirState> {
  const token = String(formData.get("token") ?? "");
  const senha = String(formData.get("senha") ?? "");
  const repetir = String(formData.get("repetir") ?? "");

  // a política (V2-AUTH-01) também é conferida no módulo, com o e-mail da conta
  const problema = problemaDaSenha(senha);
  if (problema) return { error: problema };
  if (senha !== repetir) return { error: "As senhas não conferem." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";

  let ok: boolean;
  try {
    ok = await redefinir(token, senha, ip);
  } catch (e) {
    return { error: mensagemSegura(e) };
  }
  if (!ok) return { error: `Este link não é mais válido (expira em ${VALIDADE_MIN} minutos ou já foi usado). Peça um novo.` };

  return {};
}
