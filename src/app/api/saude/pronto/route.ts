import { NextResponse, type NextRequest } from "next/server";
import { segredoConfere } from "@/lib/segredo-confere";
import { prontidao } from "@/lib/saude";

export const dynamic = "force-dynamic";

/**
 * Readiness interna (V2-RES-02): os dois bancos respondem e a fila da
 * auditoria anda. 503 quando não. Só com o segredo do cron, como o vigia:
 * latência de banco e tamanho de fila não são para a internet.
 */
export async function GET(req: NextRequest) {
  if (!segredoConfere(req.headers.get("x-cron-secret"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const p = await prontidao();
  return NextResponse.json(p, { status: p.pronto ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
