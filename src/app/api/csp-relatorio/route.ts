import { type NextRequest } from "next/server";
import { consumir } from "@/lib/rate-limit";

/** Maior relato aceito. Um relato de CSP tem poucas centenas de bytes. */
const TAMANHO_MAXIMO = 8 * 1024;
/** Relatos por endereço em 10 minutos: uma página com problema manda vários de uma vez. */
const RELATOS_POR_IP = 120;

const nada = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/** Só o caminho, sem consulta nem fragmento: a consulta pode levar dado da tela. */
function semConsulta(endereco: unknown): string {
  if (typeof endereco !== "string" || !endereco) return "-";
  try {
    const u = new URL(endereco);
    return `${u.protocol === "http:" || u.protocol === "https:" ? u.origin : u.protocol}${u.pathname}`.slice(0, 200);
  } catch {
    // "inline", "eval", "data" — palavras da própria CSP
    return endereco.split(/[?#]/)[0].slice(0, 60);
  }
}

/**
 * Recebe os relatos da política em observação (V2-CSP-01).
 *
 * A política com nonce vai em `Content-Security-Policy-Report-Only`: o
 * navegador não bloqueia nada, só conta aqui o que teria bloqueado. É assim
 * que se prova, antes de trocar a política de verdade, que o `'unsafe-inline'`
 * pode sair sem quebrar telas.
 *
 * Público por natureza (o navegador manda sem sessão) — então nada daqui é
 * gravado no banco: uma linha curta no log do contêiner, sem consulta de URL,
 * com teto de tamanho e de quantidade por endereço. A resposta é sempre 204.
 */
export async function POST(req: NextRequest) {
  const declarado = Number(req.headers.get("content-length") ?? "0");
  if (declarado > TAMANHO_MAXIMO) return nada();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  if ((await consumir(`csp-relato:${ip}`, RELATOS_POR_IP, 10 * 60_000)).bloqueado) return nada();

  let texto: string;
  try {
    texto = await req.text();
  } catch {
    return nada();
  }
  if (!texto || texto.length > TAMANHO_MAXIMO) return nada();

  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return nada();
  }
  // Formato antigo (report-uri): { "csp-report": {...} }. Formato novo (Reporting API): [{ body: {...} }].
  const relatos = Array.isArray(corpo)
    ? corpo.slice(0, 5).map((r) => (r as { body?: Record<string, unknown> })?.body ?? {})
    : [((corpo as Record<string, unknown>)?.["csp-report"] ?? {}) as Record<string, unknown>];

  for (const r of relatos) {
    const diretiva = String(r["effective-directive"] ?? r.effectiveDirective ?? r["violated-directive"] ?? "-").slice(0, 40);
    const bloqueado = semConsulta(r["blocked-uri"] ?? r.blockedURL);
    const pagina = semConsulta(r["document-uri"] ?? r.documentURL);
    console.warn(`[csp-relato] diretiva=${diretiva} bloqueado=${bloqueado} pagina=${pagina}`);
  }
  return nada();
}
