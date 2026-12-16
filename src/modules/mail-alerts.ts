import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { sendMail } from "@/lib/mailer";
import { h } from "@/lib/html-seguro";
import { getBranding } from "@/modules/branding";
import { computeAlerts, type AlertGroups } from "@/modules/alerts";
import { getOrgSettings, updateOrgSettings } from "@/modules/org-settings";

/** Espera mínima entre dois resumos, para o cron diário não virar enxurrada. */
const HORAS_ENTRE_ENVIOS = 20;

function baseUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

function bloco(titulo: string, itens: AlertGroups["lowStock"], cor: string) {
  if (!itens.length) return "";
  const linhas = itens.slice(0, 25).map((i) => `
    <tr>
      <td style="padding:6px 10px;border-bottom:1px solid #eee">
        <a href="${h(baseUrl() + i.href)}" style="color:#0d9488;text-decoration:none">${h(i.title)}</a>
      </td>
      <td style="padding:6px 10px;border-bottom:1px solid #eee;color:#555">${h(i.detail)}</td>
    </tr>`).join("");
  const resto = itens.length > 25 ? `<p style="color:#888;font-size:12px;margin:4px 0 0">… e mais ${itens.length - 25}.</p>` : "";
  return `
    <h3 style="margin:22px 0 6px;font-size:15px;color:${cor}">${titulo} (${itens.length})</h3>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${linhas}</table>${resto}`;
}

/**
 * Envia o resumo de pendências para os endereços configurados na organização.
 * Devolve o que aconteceu, para o chamador poder registrar.
 */
export async function enviarResumoAlertas(orgId: number, forcar = false): Promise<{ enviado: boolean; motivo: string; destinatarios: number }> {
  const conf = await getOrgSettings(orgId);
  if (!conf.alertsEnabled) return { enviado: false, motivo: "alertas desligados nesta organização", destinatarios: 0 };

  const destinatarios = (conf.alertEmails ?? "")
    .split(/[,;\s]+/).map((e) => e.trim()).filter((e) => e.includes("@"));
  if (!destinatarios.length) return { enviado: false, motivo: "nenhum destinatário configurado", destinatarios: 0 };

  if (!forcar && conf.lastAlertDigestAt) {
    const horas = (Date.now() - new Date(conf.lastAlertDigestAt).getTime()) / 3600_000;
    if (horas < HORAS_ENTRE_ENVIOS) {
      return { enviado: false, motivo: `resumo já enviado há ${horas.toFixed(1)}h`, destinatarios: destinatarios.length };
    }
  }

  const a = await computeAlerts(orgId);
  if (a.total === 0) return { enviado: false, motivo: "nenhuma pendência", destinatarios: destinatarios.length };

  const [org] = await db.select({ name: organizations.name }).from(organizations).where(eq(organizations.id, orgId));
  const b = await getBranding();
  const entidade = org?.name ?? b.entidade ?? "SIGPAT";

  const html = `
    <div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;color:#111">
      <h2 style="margin:0 0 2px">Pendências do patrimônio</h2>
      <p style="color:#555;margin:0 0 4px">${h(entidade)}</p>
      <p style="color:#555;font-size:14px">${a.total} item(ns) precisam de atenção.</p>
      ${bloco("Devoluções atrasadas", a.overdueCheckins, "#dc2626")}
      ${bloco("Manutenções atrasadas", a.overdueMaintenance, "#d97706")}
      ${bloco("Licenças vencendo", a.expiringLicenses, "#2563eb")}
      ${bloco("Estoque baixo", a.lowStock, "#6b7280")}
      ${bloco("Contratos de aluguel vencendo", a.contratosDeAluguel, "#b45309")}
      <p style="margin:26px 0 0">
        <a href="${baseUrl()}/alertas" style="background:#0d9488;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;display:inline-block">
          Ver todos os alertas
        </a>
      </p>
      <p style="color:#888;font-size:12px;margin-top:22px">
        Você recebe este resumo porque seu e-mail está em Configurações → Preferências → Alertas por e-mail.
      </p>
    </div>`;

  await sendMail({
    to: destinatarios.join(", "),
    subject: `[${entidade}] ${a.total} pendência(s) de patrimônio`,
    html,
  });

  await updateOrgSettings({ orgId, userId: null }, { lastAlertDigestAt: new Date().toISOString() });
  return { enviado: true, motivo: "resumo enviado", destinatarios: destinatarios.length };
}
