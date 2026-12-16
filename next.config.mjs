import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dev = process.env.NODE_ENV !== "production";

/**
 * Política de conteúdo.
 * - 'unsafe-inline' em script-src é exigido pelo script inline que aplica o tema
 *   antes da pintura (evita o "flash" claro→escuro); trocar por nonce é possível,
 *   mas obrigaria a renderização dinâmica em todas as páginas.
 * - 'unsafe-eval' só em desenvolvimento, para o hot reload do Next.
 * - blob:/data: em img-src atendem à leitura da câmera e à assinatura em canvas.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // O otimizador de imagem (/_next/image) não é usado — a única <Image> é
  // `unoptimized` e as fotos saem por /api/media. Desligado, some a superfície
  // dos avisos de execução remota por SVG/AVIF nesse otimizador (SEC-32).
  images: { unoptimized: true },
  serverExternalPackages: ["postgres", "@node-rs/argon2", "bwip-js", "xlsx", "pdfkit", "nodemailer"],
  // Fixa a raiz do projeto (há outros lockfiles em D:\LIDERA).
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // câmera e localização são usadas pelo inventário de campo: liberadas só para a própria origem
          { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=(), payment=()" },
          // só tem efeito quando servido por HTTPS; navegadores ignoram em http
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
