import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_DA_SESSAO } from "@/lib/session";
import { decidirTela } from "@/lib/porteiro";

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

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const cabecalhos = new Headers(req.headers);
  // o layout confia neste cabeçalho: o cliente não escolhe o valor
  cabecalhos.delete(ROTA);
  cabecalhos.delete("x-sigpat-exigida");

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
