import { NextResponse, type NextRequest } from "next/server";

/**
 * Telas que existem sem sessão. Tudo o mais dentro do sistema exige entrar —
 * lista de exceção, e não de proteção: a anterior enumerava o que proteger e
 * envelhecia a cada módulo novo, deixando telas de fora sem ninguém notar.
 */
const PUBLICAS = ["/login", "/recuperar", "/termos", "/captura", "/api", "/p/"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const publica = PUBLICAS.some((p) => pathname === p || pathname.startsWith(p));

  if (!publica && !req.cookies.get("sigpat_session")) {
    const destino = new URL("/login", req.url);
    return NextResponse.redirect(destino);
  }

  // O caminho segue num cabeçalho porque o layout, que é onde a permissão é
  // conferida, não recebe a rota por outro meio nos componentes de servidor.
  const cabecalhos = new Headers(req.headers);
  cabecalhos.set("x-sigpat-rota", pathname);
  return NextResponse.next({ request: { headers: cabecalhos } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
