import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { painelDe } from "@/modules/painel";
import { assinarMudancas } from "@/lib/painel-ao-vivo";
import { cartoesAfetados, eventoDeMudanca } from "@/lib/painel-avisos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** O navegador reconecta sozinho; ao reconectar, a sessão é conferida de novo. */
const DURACAO_MS = 15 * 60_000;
/** Comentário periódico para o proxy não fechar a conexão parada. */
const PULSO_MS = 25_000;

/**
 * Avisos do painel ao vivo (PERF-08) por Server-Sent Events.
 *
 * O que sai daqui são só as **chaves** dos cartões do painel da pessoa que
 * dependem do que mudou — nunca números. Os dados vêm depois, pela ação de
 * recarga, com a permissão e o recorte de quem olha.
 */
export async function GET(req: NextRequest) {
  const s = await getSession();
  if (!s) return new Response("Não autenticado", { status: 401 });
  const { cartoes } = await painelDe(s);

  const codificar = new TextEncoder();
  let fechar = () => {};

  const corpo = new ReadableStream<Uint8Array>({
    start(controle) {
      let aberto = true;
      const enviar = (texto: string) => {
        if (!aberto) return;
        try { controle.enqueue(codificar.encode(texto)); } catch { fechar(); }
      };

      const inscricao = assinarMudancas(s.orgId, (tabelas) => {
        const afetados = cartoesAfetados(tabelas, cartoes);
        if (afetados.length) enviar(eventoDeMudanca(afetados));
      });
      const pulso = setInterval(() => enviar(": pulso\n\n"), PULSO_MS);
      const prazo = setTimeout(() => fechar(), DURACAO_MS);

      fechar = () => {
        if (!aberto) return;
        aberto = false;
        clearInterval(pulso);
        clearTimeout(prazo);
        inscricao.sair();
        try { controle.close(); } catch { /* já fechado */ }
      };
      req.signal.addEventListener("abort", () => fechar());

      // Só anuncia "ao vivo" depois que a escuta abriu; se não abrir, fecha e
      // o navegador cai para a consulta a cada 60 s.
      inscricao.pronta.then(
        () => enviar("retry: 5000\nevent: pronto\ndata: {}\n\n"),
        () => fechar(),
      );
    },
    cancel() { fechar(); },
  });

  return new Response(corpo, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      // compressão e buffer de proxy seguram o fluxo até o fim — aqui não pode
      "Content-Encoding": "none",
      "X-Accel-Buffering": "no",
    },
  });
}
