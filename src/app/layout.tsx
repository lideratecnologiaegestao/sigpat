import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: "SIGPAT — Gestão de Patrimônio",
  description: "Sistema Integrado de Gestão de Patrimônio",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icone-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icone-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icone-180.png",
  },
  appleWebApp: { capable: true, title: "SIGPAT", statusBarStyle: "default" },
};

// Sem maximumScale/userScalable: bloquear o zoom por pinça impede quem enxerga pouco
// de ampliar tabelas e etiquetas em campo (WCAG 1.4.4).
export const viewport: Viewport = {
  themeColor: "#0d9488",
  width: "device-width",
  initialScale: 1,
};

const themeInit = `(function(){try{var t=localStorage.getItem('sigpat-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
      <body className="min-h-screen antialiased">{children}<PwaRegister /></body>
    </html>
  );
}
