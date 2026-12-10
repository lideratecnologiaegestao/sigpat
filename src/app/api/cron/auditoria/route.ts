import { NextResponse, type NextRequest } from "next/server";
import { verificarFilaDaAuditoria } from "@/modules/alarme-auditoria";

/**
 * Vigia da fila da auditoria (`docs/20`, seção 4.4). Chamado a cada 5 min:
 *   POST /api/cron/auditoria   header: x-cron-secret: <CRON_SECRET>
 *
 * Responde 503 quando o item mais antigo da fila passa de 5 min, para o timer
 * do servidor registrar a falha; o corpo diz o tamanho e o atraso da fila.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("x-cron-secret") !== secret) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const r = await verificarFilaDaAuditoria();
  return NextResponse.json({ ok: !r.alarme, ...r }, { status: r.alarme ? 503 : 200 });
}
