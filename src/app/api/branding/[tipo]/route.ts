import { NextResponse, type NextRequest } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getBranding } from "@/modules/branding";
import { uploadsRoot } from "@/lib/uploads";

/**
 * Sem SVG (V2-ARQ-01, 17/12/2026): o envio só aceita JPEG, PNG, GIF e WebP pela
 * assinatura (SEC-16), e um SVG aberto direto no navegador roda script na
 * origem do SIGPAT — esta rota é pública.
 */
const TIPOS: Record<string, string> = {
  png: "image/png", webp: "image/webp", gif: "image/gif", jpg: "image/jpeg", jpeg: "image/jpeg",
};

/**
 * Serve apenas a imagem de fundo e o logo da tela de login.
 * É a única mídia sem autenticação, porque precisa aparecer antes de alguém entrar —
 * e o caminho não vem da URL: ele é lido da configuração, então não há como pedir
 * outro arquivo por aqui.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  if (tipo !== "logo" && tipo !== "imagem") return new NextResponse("Não encontrado", { status: 404 });

  const b = await getBranding();
  const rel = tipo === "logo" ? b.logo : b.imagemLogin;
  if (!rel) return new NextResponse("Não encontrado", { status: 404 });

  const ROOT = uploadsRoot();
  const abs = path.resolve(ROOT, rel);
  const dentro = path.relative(ROOT, abs);
  if (dentro.startsWith("..") || path.isAbsolute(dentro)) return new NextResponse("Proibido", { status: 403 });

  const ext = abs.split(".").pop()?.toLowerCase() ?? "";
  if (!TIPOS[ext]) return new NextResponse("Proibido", { status: 403 });

  try {
    const buf = await fs.readFile(abs);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": TIPOS[ext], "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
        // aberta direto, a imagem não roda nada nem herda a origem
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new NextResponse("Não encontrado", { status: 404 });
  }
}
