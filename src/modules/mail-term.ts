import "server-only";
import { getTermData, generateTermPdf } from "./pdf-term";
import { sendMail } from "@/lib/mailer";
import { h } from "@/lib/html-seguro";

/** Envia o termo (PDF anexo + link) por e-mail ao responsável. */
export async function sendTermEmail(orgId: number, acceptanceId: number): Promise<{ ok: boolean; to?: string; mode?: string; reason?: string }> {
  const data = await getTermData(orgId, acceptanceId);
  if (!data?.person?.email) return { ok: false, reason: "sem e-mail" };

  const pdf = await generateTermPdf(orgId, acceptanceId);
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const link = `${base}/api/termos/${acceptanceId}/pdf`;
  const html = `
    <p>Olá, ${h(data.person.name)}.</p>
    <p>Segue o <b>termo de responsabilidade</b> referente ao bem
       <b>${h(data.asset?.name)} (${h(data.asset?.tag)})</b>, que está sob sua guarda.</p>
    <p>O documento também está disponível em: <a href="${h(link)}">${h(link)}</a></p>
    <p>— ${h(data.org?.name ?? "SIGPAT")}</p>`;

  const res = await sendMail({
    to: data.person.email,
    subject: `Termo de responsabilidade — ${(data.asset?.name ?? "bem").replace(/[\r\n]+/g, " ")}`,
    html,
    attachments: pdf ? [{ filename: `termo-${acceptanceId}.pdf`, content: pdf, contentType: "application/pdf" }] : undefined,
  });
  return { ok: true, to: data.person.email, mode: res.mode };
}
