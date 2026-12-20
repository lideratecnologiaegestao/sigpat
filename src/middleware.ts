import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_DA_SESSAO } from "@/lib/session";
import { decidirTela } from "@/lib/porteiro";
import { HASH_DO_TEMA } from "@/lib/tema-inicial";

/**
 * Telas que existem sem sessão. Tudo o mais dentro do sistema exige entrar —
 * lista de exceção, e não de proteção: a anterior enumerava o que proteger e
 * envelhecia a cada módulo novo, deixando telas de fora sem ninguém notar.
 *
 * As rotas de `/api` se autenticam sozinhas (sessão, token do app ou de
 * serviço) e respondem JSON — redirecionar para o login não serviria a elas.
 */
const PUBLICAS = ["/login", "/recuperar", "/termos", "/captura", "/api", "/p/"];

/** Cabeçalho interno com o caminho pedido. O que vier do cliente é descartado. */
const ROTA = "x-sigpat-rota";

const CSP = "content-security-policy";
const CSP_RELATORIO = "content-security-policy-report-only";

/** Diretivas iguais em todas as políticas das telas; só `script-src` e `connect-src` mudam. */
const COMUNS = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

type Politicas = {
  /** Política que vale (bloqueia). */
  valer: string;
  /** Política só em relatório, quando houver. */
  relatar?: string;
  /** Cabeçalho da REQUISIÇÃO de onde o Next lê o nonce para marcar os próprios scripts. */
  paraONext?: { nome: string; valor: string };
};

/**
 * Política de conteúdo das telas (V2-CSP-01).
 *
 * Desde 19/12/2026 vale a política SEM `unsafe-inline` nos scripts: nonce novo
 * a cada pedido + `'strict-dynamic'`, e o script do tema entra pelo hash. Ela
 * ficou em modo relatório de 17/12 a 19/12. Nesse período, 91 telas logadas do
 * HML foram navegadas sem nenhum relato, e o controle positivo foi relatado.
 * Os relatos continuam indo para /api/csp-relatorio.
 *
 * `CSP_MODO=relatorio` no ambiente volta ao arranjo anterior sem reconstruir a
 * imagem: vale a política antiga (com `unsafe-inline`) e a nova só relata.
 *
 * Fora da produção vale a política do modo de desenvolvimento, que precisa de
 * `eval` e do websocket do hot reload.
 */
function politicasDasTelas(): Politicas {
  if (process.env.NODE_ENV !== "production") {
    return {
      valer: [...COMUNS, "script-src 'self' 'unsafe-inline' 'unsafe-eval'", "connect-src 'self' ws: wss:"].join("; "),
    };
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const comNonce = [
    ...COMUNS,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${HASH_DO_TEMA}`,
    "connect-src 'self'",
    "report-uri /api/csp-relatorio",
  ].join("; ");
  if (process.env.CSP_MODO === "relatorio") {
    return {
      valer: [...COMUNS, "script-src 'self' 'unsafe-inline'", "connect-src 'self'"].join("; "),
      relatar: comNonce,
      paraONext: { nome: CSP_RELATORIO, valor: comNonce },
    };
  }
  return { valer: comNonce, paraONext: { nome: CSP, valor: comNonce } };
}

export async function middleware(req: NextRequest) {
  const p = politicasDasTelas();
  const res = await responder(req, p);
  res.headers.set(CSP, p.valer);
  if (p.relatar) res.headers.set(CSP_RELATORIO, p.relatar);
  return res;
}

async function responder(req: NextRequest, p: Politicas): Promise<NextResponse> {
  const { pathname } = req.nextUrl;
  const cabecalhos = new Headers(req.headers);
  // o layout confia neste cabeçalho: o cliente não escolhe o valor
  cabecalhos.delete(ROTA);
  cabecalhos.delete("x-sigpat-exigida");
  // nem o nonce: o Next o tira do cabeçalho de política da requisição
  cabecalhos.delete(CSP);
  cabecalhos.delete(CSP_RELATORIO);
  if (p.paraONext) cabecalhos.set(p.paraONext.nome, p.paraONext.valor);

  // casamento por segmento: `/termosX` ou `/apiX` não são públicas (V2-RBAC-01)
  const publica = PUBLICAS.some((p) => pathname === p || pathname.startsWith(p.endsWith("/") ? p : `${p}/`));
  if (publica) return NextResponse.next({ request: { headers: cabecalhos } });

  // O caminho segue num cabeçalho porque o layout, que mostra o aviso de "sem
  // permissão" no lugar da tela, não recebe a rota por outro meio.
  cabecalhos.set(ROTA, pathname);

  const decisao = await decidirTela(pathname, req.cookies.get(COOKIE_DA_SESSAO)?.value);
  switch (decisao.tipo) {
    case "login": {
      const r = NextResponse.redirect(new URL("/login", req.url));
      // selo inválido, vencido ou revogado: não adianta o navegador reenviar
      if (req.cookies.has(COOKIE_DA_SESSAO)) r.cookies.delete(COOKIE_DA_SESSAO);
      return r;
    }
    case "tv":
      return NextResponse.redirect(new URL("/dashboard/tv", req.url));
    case "cadastrar-mfa":
      return NextResponse.redirect(new URL("/config/seguranca", req.url));
    case "sem-permissao":
      // A tela pedida NÃO é renderizada: no lugar dela vai o aviso. Vale também
      // para a navegação dentro do app, que não passa de novo pelo layout.
      cabecalhos.set("x-sigpat-exigida", decisao.exigida);
      return NextResponse.rewrite(new URL("/sem-permissao", req.url), { request: { headers: cabecalhos } });
    default:
      return NextResponse.next({ request: { headers: cabecalhos } });
  }
}

export const config = {
  // Node.js, e não Edge: a decisão precisa do banco (sessão revogável e
  // permissões do momento).
  runtime: "nodejs",
  // Fora só o que é estático. Antes, qualquer caminho com ponto escapava
  // (`/config/usuarios/5.0`) — agora só as extensões de arquivo de verdade.
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|js|css|map|txt|xml|webmanifest|woff2?|ttf)$).*)",
  ],
};
