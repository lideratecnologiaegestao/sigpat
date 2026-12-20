import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Política de conteúdo dos ARQUIVOS ESTÁTICOS (V2-CSP-01).
 *
 * As telas e as rotas de API recebem a política do `src/middleware.ts`: nonce
 * por pedido, sem `unsafe-inline` nos scripts (desde 19/12/2026). Esta vale só
 * onde o middleware não passa: `/_next/*` e os arquivos com extensão (ícones,
 * logos, `sw.js`, manifesto). Nenhum deles é HTML com script inline, então
 * também fica sem `unsafe-inline`. Antes, uma política só, com
 * `unsafe-inline`, valia para tudo; aqui ela não cobre as telas, para não
 * somar com a do middleware.
 *
 * As rotas que servem arquivo enviado (`/api/media`, `/api/branding`) mandam a
 * própria política, `default-src 'none'; sandbox`.
 */
const cspEstaticos = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Caminhos fora do middleware: os mesmos do `matcher` dele. */
const ESTATICOS = [
  "/_next/:caminho*",
  "/:arquivo(.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|js|css|map|txt|xml|webmanifest|woff2?|ttf))",
];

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
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // câmera e localização são usadas pelo inventário de campo: liberadas só para a própria origem
          { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=(), payment=()" },
          // só tem efeito quando servido por HTTPS; navegadores ignoram em http
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
      ...ESTATICOS.map((source) => ({
        source,
        headers: [{ key: "Content-Security-Policy", value: cspEstaticos }],
      })),
    ];
  },
};

export default nextConfig;
