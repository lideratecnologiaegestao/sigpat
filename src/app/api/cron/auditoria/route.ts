import { NextResponse, type NextRequest } from "next/server";
import { verificarFilaDaAuditoria } from "@/modules/alarme-auditoria";
import { verificarAlertasDeSeguranca } from "@/modules/alertas-de-seguranca";
import { segredoConfere } from "@/lib/segredo-confere";
import { erroParaLog } from "@/lib/resposta-api";

/**
 * Vigia da fila da auditoria (`docs/20`, seção 4.4) e dos alertas de
 * segurança (V2-AUD-02). Chamado a cada 5 min:
 *   POST /api/cron/auditoria   header: x-cron-secret: <CRON_SECRET>
 *
 * Responde 503 quando o item mais antigo da fila passa de 5 min, ou quando a
 * trilha não pôde ser lida, para o timer do servidor registrar a falha; o corpo
 * diz o tamanho e o atraso da fila e quantos alertas saíram.
 */
export async function POST(req: NextRequest) {
  // comparação em tempo constante; sem CRON_SECRET a rota fica fechada
  if (!segredoConfere(req.headers.get("x-cron-secret"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const r = await verificarFilaDaAuditoria();

  let alertas: { novos: number; repetidos: number; email: string; trilhaInacessivel: boolean };
  try {
    const a = await verificarAlertasDeSeguranca();
    alertas = {
      novos: a.novos.length, repetidos: a.repetidos, email: a.email,
      trilhaInacessivel: a.novos.some((x) => x.tipo === "falha-de-auditoria"),
    };
  } catch (e) {
    // um alerta que falha não pode esconder o alarme da fila
    console.error("[SIGPAT][alerta-seguranca] verificação falhou:", erroParaLog(e));
    alertas = { novos: 0, repetidos: 0, email: "verificação falhou", trilhaInacessivel: true };
  }

  const falhou = r.alarme || alertas.trilhaInacessivel;
  return NextResponse.json({ ok: !falhou, ...r, alertas }, { status: falhou ? 503 : 200 });
}
