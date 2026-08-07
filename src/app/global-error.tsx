"use client";
import { useEffect } from "react";

/** Última rede: erro fora de qualquer layout (precisa trazer html/body próprios). */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, padding: "1rem" }}>
        <div style={{ maxWidth: "32rem", border: "1px solid #d4d4d8", borderRadius: 12, padding: "1.5rem" }}>
          <h1 style={{ fontSize: "1.125rem", margin: 0 }}>O sistema encontrou um erro</h1>
          <p style={{ color: "#71717a", fontSize: "0.875rem" }}>
            Nada foi gravado. Recarregue a página para continuar.
          </p>
          {error.digest && <p style={{ fontFamily: "monospace", fontSize: "0.75rem", color: "#71717a" }}>Código: {error.digest}</p>}
          <button
            onClick={reset}
            style={{ marginTop: "1rem", height: 36, padding: "0 1rem", borderRadius: 6, border: 0, background: "#0d9488", color: "#fff", cursor: "pointer" }}
          >
            Tentar de novo
          </button>
        </div>
      </body>
    </html>
  );
}
