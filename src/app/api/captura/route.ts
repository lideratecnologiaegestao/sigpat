import { NextResponse, type NextRequest } from "next/server";
import QRCode from "qrcode";
import { getSession } from "@/lib/session";
import { abrirCaptura, VALIDADE_MIN, alvoDoDestino } from "@/modules/capture";
import { recusaDeArea } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { semCache, origemConfere } from "@/lib/resposta-api";

/**
 * Abre uma sessão de captura e devolve o QR Code já pronto (SVG embutido).
 * Chamada pelo formulário aberto no computador, sem sair da página.
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return semCache(NextResponse.json({ error: "Não autenticado" }, { status: 401 }));
  if (!origemConfere(req)) return semCache(NextResponse.json({ error: "Origem recusada" }, { status: 403 }));

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* vazio */ }

  const destino = String(body.destino ?? "").trim().slice(0, 80);
  const alvo = alvoDoDestino(destino);
  if (!alvo) {
    // A mensagem diz o que houve **e** o que fazer: "Destino inválido." mandava
    // quem estava com o celular na mão adivinhar o que fazer com isso.
    console.error(`[captura] destino recusado: ${destino}`);
    return NextResponse.json({
      error: "Esta tela ainda não está preparada para receber foto pelo celular."
        + " Avise quem cuida do sistema; enquanto isso, use a câmera do computador ou envie o arquivo.",
    }, { status: 400 });
  }
  // o cadastro do destino tem de ser desta organização e estar ao alcance de
  // quem abre a captura (SEC-25)
  const recusa = await recusaDeArea(session, await escopoDe(session), alvo, "ver");
  if (recusa) return semCache(NextResponse.json({ error: recusa }, { status: 404 }));
  const rotulo = body.rotulo ? String(body.rotulo).slice(0, 200) : null;

  // roteiro opcional: uma foto por item do kit
  const itens = Array.isArray(body.itens)
    ? body.itens
        .map((i, idx) => ({
          ordem: Number((i as { ordem?: unknown })?.ordem ?? idx),
          rotulo: String((i as { rotulo?: unknown })?.rotulo ?? `Item ${idx + 1}`).slice(0, 200),
        }))
        .slice(0, 50)
    : [];

  const token = await abrirCaptura(session.orgId, destino, rotulo, session.userId, itens);

  // o endereço precisa ser o mesmo que o celular alcança — usa o host da requisição
  const proto = req.headers.get("x-forwarded-proto") ?? (req.nextUrl.protocol.replace(":", "") || "http");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  const url = `${proto}://${host}/captura/${token}`;

  const qrSvg = await QRCode.toString(url, { type: "svg", margin: 0, width: 220 });
  return semCache(NextResponse.json({ token, url, qrSvg, validadeMin: VALIDADE_MIN }));
}
