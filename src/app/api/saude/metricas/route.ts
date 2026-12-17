import { NextResponse, type NextRequest } from "next/server";
import { segredoConfere } from "@/lib/segredo-confere";
import { metricas } from "@/lib/saude";

export const dynamic = "force-dynamic";

/**
 * Métricas de desempenho e disponibilidade (V2-RES-03), em texto do
 * Prometheus. Internas: só com o segredo do cron.
 */
export async function GET(req: NextRequest) {
  if (!segredoConfere(req.headers.get("x-cron-secret"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  return new Response(await metricas(), {
    headers: { "Content-Type": "text/plain; version=0.0.4; charset=utf-8", "Cache-Control": "no-store" },
  });
}
