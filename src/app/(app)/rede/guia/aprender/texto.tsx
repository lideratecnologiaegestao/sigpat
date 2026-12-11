import Link from "next/link";
import { lerMarcacao, lerTrechos } from "@/lib/rede/marcacao";
import { nomeDaPlataformaDoGuia } from "@/conteudo/guia/categorias";
import { AlertTriangle } from "lucide-react";

/**
 * O texto de um guia de aprendizado (FR-06), montado com elementos React a
 * partir da marcação simples — nunca HTML cru. Componente de servidor.
 */

const ROTULO_DO_BLOCO: Record<string, string> = { windows: "Windows (cmd / PowerShell)", texto: "" };

function Trechos({ texto, titulos }: { texto: string; titulos: Map<string, string> }) {
  return (
    <>
      {lerTrechos(texto).map((t, i) => {
        if (t.t === "codigo") return <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{t.texto}</code>;
        if (t.t === "negrito") return <strong key={i}>{t.texto}</strong>;
        if (t.t === "link") {
          const titulo = titulos.get(t.id);
          return titulo
            ? <Link key={i} href={`/rede/guia/aprender/${t.id}`} className="text-primary underline underline-offset-2">{titulo}</Link>
            : <span key={i}>{t.id}</span>;
        }
        return <span key={i}>{t.texto}</span>;
      })}
    </>
  );
}

export function TextoDoGuia({ corpo, titulos }: { corpo: string; titulos: Map<string, string> }) {
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed">
      {lerMarcacao(corpo).map((b, i) => {
        switch (b.t) {
          case "titulo":
            return <h2 key={i} className="mt-2 text-base font-semibold"><Trechos texto={b.texto} titulos={titulos} /></h2>;
          case "p":
            return <p key={i}><Trechos texto={b.texto} titulos={titulos} /></p>;
          case "lista": {
            const Tag = b.ordenada ? "ol" : "ul";
            return (
              <Tag key={i} className={`${b.ordenada ? "list-decimal" : "list-disc"} flex flex-col gap-1 pl-5`}>
                {b.itens.map((it, j) => <li key={j}><Trechos texto={it} titulos={titulos} /></li>)}
              </Tag>
            );
          }
          case "codigo": {
            const rotulo = ROTULO_DO_BLOCO[b.plataforma] ?? nomeDaPlataformaDoGuia(b.plataforma);
            return (
              <figure key={i} className="flex flex-col gap-1">
                {rotulo && <figcaption className="text-xs font-medium text-muted-foreground">{rotulo}</figcaption>}
                <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-muted px-3 py-2 font-mono text-sm">{b.texto}</pre>
              </figure>
            );
          }
          case "aviso":
            return (
              <div key={i} role="note" className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
                <p><Trechos texto={b.texto} titulos={titulos} /></p>
              </div>
            );
          case "tabela":
            return (
              <div key={i} className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left">
                      {b.cabecalho.map((c, j) => <th key={j} className="px-2 py-1.5 font-medium"><Trechos texto={c} titulos={titulos} /></th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {b.linhas.map((l, j) => (
                      <tr key={j} className="border-b last:border-0 align-top">
                        {l.map((c, k) => <td key={k} className="px-2 py-1.5"><Trechos texto={c} titulos={titulos} /></td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
