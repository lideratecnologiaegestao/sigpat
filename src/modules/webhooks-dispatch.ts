import "server-only";
import crypto from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { webhooks, webhookDeliveries } from "@/db/schema";
import { conferirDestino, postarNoEnderecoConferido } from "@/lib/destino-externo";

async function deliver(
  hook: { id: number; url: string; secret: string | null },
  event: string, payload: unknown, orgId: number,
) {
  const body = JSON.stringify({ event, data: payload, timestamp: new Date().toISOString() });
  const headers: Record<string, string> = { "Content-Type": "application/json", "X-SIGPAT-Event": event };
  if (hook.secret) {
    headers["X-SIGPAT-Signature"] = "sha256=" + crypto.createHmac("sha256", hook.secret).update(body).digest("hex");
  }
  let statusCode: number | null = null;
  let success = false;
  let erro: string | null = null;

  // Conferido de novo no disparo, e não só no cadastro: o dono do domínio pode
  // apontá-lo para um endereço interno depois de cadastrado.
  const destino = await conferirDestino(hook.url);
  if (!destino.ok) {
    erro = destino.motivo;
  } else {
    try {
      // Conecta no IP que a conferência aprovou, não numa nova resolução do
      // nome (SEC-47). Redirecionamento não é seguido: um 302 para
      // `localhost` desfaria toda a conferência acima.
      const res = await postarNoEnderecoConferido(hook.url, destino.enderecos[0], headers, body, 8000);
      statusCode = res.status;
      success = res.status >= 200 && res.status < 300;
      if (res.status >= 300 && res.status < 400) {
        erro = "O destino respondeu com redirecionamento, que não é seguido.";
      }
    } catch (e) {
      erro = (e as Error).message;
    }
  }

  await db.insert(webhookDeliveries).values({
    organizationId: orgId, webhookId: hook.id, event,
    payload: erro ? { ...(payload as object), _erro: erro } : (payload as object),
    statusCode, success,
  });
  return { statusCode, success, erro };
}

/** Dispara um evento de domínio para todos os webhooks inscritos. */
export async function dispatchEvent(orgId: number, event: string, payload: unknown) {
  const hooks = await db.select({ id: webhooks.id, url: webhooks.url, secret: webhooks.secret, events: webhooks.events })
    .from(webhooks)
    .where(and(eq(webhooks.organizationId, orgId), eq(webhooks.active, true), isNull(webhooks.deletedAt)));
  const subscribed = hooks.filter((h) => !h.events || h.events.split(",").map((e) => e.trim()).includes(event));
  await Promise.all(subscribed.map((h) => deliver(h, event, payload, orgId)));
  return subscribed.length;
}

/** Envia um evento de teste para um webhook específico. */
export async function testWebhook(orgId: number, id: number) {
  const [h] = await db.select({ id: webhooks.id, url: webhooks.url, secret: webhooks.secret })
    .from(webhooks).where(and(eq(webhooks.id, id), eq(webhooks.organizationId, orgId)));
  if (!h) return null;
  return deliver(h, "test.ping", { message: "Teste de webhook do SIGPAT" }, orgId);
}
