import "server-only";

export type MailAttachment = { filename: string; content: Buffer; contentType?: string };
export type MailInput = { to: string; subject: string; html: string; attachments?: MailAttachment[] };

/**
 * Envia e-mail via SMTP (se MAIL_HOST estiver configurado) ou registra em log (modo dev).
 * Em produção, configure MAIL_HOST/MAIL_PORT/MAIL_USERNAME/MAIL_PASSWORD/MAIL_FROM.
 */
export async function sendMail(input: MailInput): Promise<{ sent: boolean; mode: "smtp" | "log" }> {
  const host = process.env.MAIL_HOST;
  if (host) {
    const nodemailer = (await import("nodemailer")).default;
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.MAIL_PORT ?? 587),
      auth: process.env.MAIL_USERNAME ? { user: process.env.MAIL_USERNAME, pass: process.env.MAIL_PASSWORD } : undefined,
    });
    await transporter.sendMail({
      from: process.env.MAIL_FROM ?? "SIGPAT <no-reply@sigpat.local>",
      to: input.to, subject: input.subject, html: input.html, attachments: input.attachments,
    });
    return { sent: true, mode: "smtp" };
  }
  console.error(`[MAIL:log] para=${input.to} | assunto="${input.subject}" | anexos=${input.attachments?.length ?? 0}`);
  return { sent: false, mode: "log" };
}
