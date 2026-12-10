import "server-only";
import { and, eq, gt, isNotNull, isNull, lt } from "drizzle-orm";
import { db } from "@/db";
import { auditOutbox, notifications } from "@/db/schema";
import { withAudit } from "@/db/context";
import { estadoDaFila } from "@/db/auditoria/envio";
import { sendMail } from "@/lib/mailer";

/**
 * Alarme da fila da auditoria (`docs/20`, seção 4.4; AUD-05).
 *
 * A trilha chega ao banco de auditoria pela fila, em segundos. Se o item mais
 * antigo da fila passa de 5 min, o envio parou ou o banco de auditoria está
 * fora. Nada se perde (a fila guarda tudo), mas a trilha fica para trás e quem
 * opera o sistema precisa saber.
 *
 * Chamado a cada 5 min por `POST /api/cron/auditoria` (timer no servidor,
 * `deploy/rotinas/`). Quando dispara:
 *   - notificação no sino de cada organização com alterações paradas, no
 *     máximo uma a cada 6 h por organização;
 *   - e-mail para `AUDIT_ALARM_EMAIL` (a equipe de operação), quando há SMTP;
 *   - a rota responde 503, e o timer fica registrado como falho no servidor.
 *
 * A tabela `alarms` da F2 vai substituir o e-mail como canal principal.
 */

export const ALARME_FILA_SEGUNDOS = 300;
export const TIPO_ALARME_FILA = "audit_queue_delayed";
const HORAS_SEM_REPETIR = 6;

export type VerificacaoDaFila = {
  itens: number;
  atrasoSegundos: number;
  alarme: boolean;
  organizacoesAvisadas: number;
  email: string;
};

function minutos(segundos: number) {
  const m = Math.round(segundos / 60);
  return m === 1 ? "1 minuto" : `${m} minutos`;
}

export async function verificarFilaDaAuditoria(): Promise<VerificacaoDaFila> {
  const fila = await estadoDaFila();
  const base = { itens: fila.itens, atrasoSegundos: fila.atrasoSegundos };
  if (fila.atrasoSegundos < ALARME_FILA_SEGUNDOS) {
    return { ...base, alarme: false, organizacoesAvisadas: 0, email: "sem alarme" };
  }

  const parados = new Date(Date.now() - ALARME_FILA_SEGUNDOS * 1000);
  const orgs = await db.selectDistinct({ id: auditOutbox.organizationId }).from(auditOutbox)
    .where(and(isNotNull(auditOutbox.organizationId), lt(auditOutbox.enfileiradoEm, parados)));

  const desde = new Date(Date.now() - HORAS_SEM_REPETIR * 3600_000);
  let organizacoesAvisadas = 0;
  for (const { id } of orgs) {
    const orgId = id!;
    const [jaAvisada] = await db.select({ id: notifications.id }).from(notifications)
      .where(and(
        eq(notifications.organizationId, orgId),
        eq(notifications.type, TIPO_ALARME_FILA),
        gt(notifications.createdAt, desde),
        isNull(notifications.deletedAt),
      )).limit(1);
    if (jaAvisada) continue;

    await withAudit({ orgId, requestId: "job:audit_queue" }, async (tx) => {
      await tx.insert(notifications).values({
        organizationId: orgId,
        type: TIPO_ALARME_FILA,
        title: "Trilha de auditoria atrasada",
        body: `Há alterações esperando há ${minutos(fila.atrasoSegundos)} para entrar na trilha de auditoria. `
          + "Nada se perdeu: elas estão guardadas e entram sozinhas quando o envio voltar. A equipe técnica foi avisada.",
        data: { ref: "audit_queue", href: "/auditoria" },
        channel: "inapp",
      });
    });
    organizacoesAvisadas++;
  }

  let email = "AUDIT_ALARM_EMAIL não definido";
  const destino = process.env.AUDIT_ALARM_EMAIL?.trim();
  if (destino && organizacoesAvisadas > 0) {
    try {
      const r = await sendMail({
        to: destino,
        subject: `[SIGPAT] Fila da auditoria parada há ${minutos(fila.atrasoSegundos)}`,
        html: `<p>A fila da auditoria tem <b>${fila.itens}</b> item(ns); o mais antigo espera há
          <b>${minutos(fila.atrasoSegundos)}</b>.</p>
          <p>Confira o serviço de envio (<code>docker compose ps</code> e <code>docker logs</code> do
          contêiner <code>auditoria-envio</code>) e o banco de auditoria. Nada se perde: a fila
          esvazia sozinha quando o envio volta.</p>`,
      });
      email = r.sent ? "enviado" : `não enviado (${r.mode})`;
    } catch (e) {
      email = `falhou: ${(e as Error).message}`;
    }
  } else if (destino) {
    email = "já avisado nas últimas 6 h";
  }

  console.error(`[SIGPAT] alarme da auditoria: fila com ${fila.itens} item(ns), o mais antigo há `
    + `${fila.atrasoSegundos} s; ${organizacoesAvisadas} organização(ões) avisada(s); e-mail: ${email}`);
  return { ...base, alarme: true, organizacoesAvisadas, email };
}
