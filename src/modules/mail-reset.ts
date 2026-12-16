import "server-only";
import { sendMail } from "@/lib/mailer";
import { h } from "@/lib/html-seguro";
import { getBranding } from "@/modules/branding";
import { VALIDADE_MIN } from "@/modules/password-reset";

/** Endereço público do sistema, usado para montar o link do e-mail. */
function baseUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export async function enviarLinkRecuperacao(
  user: { name: string; email: string },
  token: string,
  /** Nome da organização da conta — o mesmo e-mail pode ter conta em mais de uma. */
  organizacao?: string | null,
) {
  const b = await getBranding();
  const entidade = organizacao ?? b.entidade ?? "SIGPAT";
  const link = `${baseUrl()}/recuperar/redefinir?token=${encodeURIComponent(token)}`;

  const html = `
    <div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;color:#111">
      <h2 style="margin:0 0 4px">Redefinição de senha</h2>
      <p style="color:#555;margin:0 0 20px">${h(entidade)} — SIGPAT</p>
      <p>Olá, ${h(user.name)}.</p>
      <p>Recebemos um pedido para redefinir a sua senha. Clique no botão abaixo para escolher uma nova:</p>
      <p style="margin:24px 0">
        <a href="${h(link)}" style="background:#0d9488;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">
          Definir nova senha
        </a>
      </p>
      <p style="color:#555;font-size:14px">
        O link vale por <b>${VALIDADE_MIN} minutos</b> e só pode ser usado uma vez.
        Se você não pediu isso, ignore esta mensagem — sua senha continua a mesma.
      </p>
      <p style="color:#888;font-size:12px;word-break:break-all;margin-top:24px">${h(link)}</p>
    </div>`;

  return sendMail({ to: user.email, subject: `Redefinição de senha — ${entidade}`, html });
}
