import { NextResponse, type NextRequest } from "next/server";
import QRCode from "qrcode";
import { getSession } from "@/lib/session";
import { abrirCaptura, VALIDADE_MIN } from "@/modules/capture";

/**
 * Abre uma sessão de captura e devolve o QR Code já pronto (SVG embutido).
 * Chamada pelo formulário aberto no computador, sem sair da página.
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* vazio */ }

  const destino = String(body.destino ?? "").trim();
  // aceita apenas pastas conhecidas, para o token não virar upload em qualquer lugar
  if (!/^(loans|inventory|kits)\/\d+$/.test(destino)) {
    return NextResponse.json({ error: "Destino inválido." }, { status: 400 });
  }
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
  return NextResponse.json({ token, url, qrSvg, validadeMin: VALIDADE_MIN });
}
