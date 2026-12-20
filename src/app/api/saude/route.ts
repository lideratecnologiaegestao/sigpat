/**
 * Liveness (V2-RES-01): o processo está de pé e responde. Não toca no banco,
 * não diz versão nem estado de nada — só "ok". É o que um balanceador ou o
 * HEALTHCHECK do contêiner precisam para decidir reiniciar.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return new Response("ok", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
