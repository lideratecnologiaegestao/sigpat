import { Info, TriangleAlert, ShieldAlert } from "lucide-react";
import { partirInline, type Bloco, type Secao } from "@/conteudo/manual";

function Texto({ children }: { children: string }) {
  return (
    <>
      {partirInline(children).map((p, i) => {
        if (p.tipo === "negrito") return <strong key={i} className="font-semibold text-foreground">{p.valor}</strong>;
        if (p.tipo === "codigo") {
          return (
            <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{p.valor}</code>
          );
        }
        return <span key={i}>{p.valor}</span>;
      })}
    </>
  );
}

const NOTAS = {
  info: { Icon: Info, classe: "border-sky-500/30 bg-sky-500/5 text-sky-900 dark:text-sky-200" },
  atencao: { Icon: TriangleAlert, classe: "border-amber-500/30 bg-amber-500/5 text-amber-900 dark:text-amber-200" },
  cuidado: { Icon: ShieldAlert, classe: "border-rose-500/30 bg-rose-500/5 text-rose-900 dark:text-rose-200" },
} as const;

function BlocoView({ b }: { b: Bloco }) {
  switch (b.t) {
    case "p":
      return <p className="text-sm leading-relaxed text-muted-foreground"><Texto>{b.texto}</Texto></p>;

    case "lista":
      return (
        <ul className="ml-1 flex flex-col gap-1.5 text-sm leading-relaxed text-muted-foreground">
          {b.itens.map((i, k) => (
            <li key={k} className="flex gap-2">
              <span aria-hidden className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" />
              <span><Texto>{i}</Texto></span>
            </li>
          ))}
        </ul>
      );

    case "passos":
      return (
        <ol className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
          {b.itens.map((i, k) => (
            <li key={k} className="flex gap-3">
              <span aria-hidden className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold tabular-nums text-primary">
                {k + 1}
              </span>
              <span><Texto>{i}</Texto></span>
            </li>
          ))}
        </ol>
      );

    case "tabela":
      return (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{b.colunas.map((c) => <th key={c} className="px-3 py-2 font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody>
              {b.linhas.map((l, k) => (
                <tr key={k} className="border-t align-top">
                  {l.map((celula, j) => (
                    <td key={j} className={j === 0 ? "px-3 py-2 font-medium" : "px-3 py-2 text-muted-foreground"}>
                      <Texto>{celula}</Texto>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "nota": {
      const { Icon, classe } = NOTAS[b.tom];
      return (
        <div className={`flex gap-2.5 rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${classe}`}>
          <Icon size={16} className="mt-0.5 shrink-0" />
          <p><Texto>{b.texto}</Texto></p>
        </div>
      );
    }

    case "codigo":
      return (
        <pre className="overflow-x-auto rounded-lg border bg-muted/40 px-3 py-2.5 font-mono text-xs leading-relaxed">
          {b.texto}
        </pre>
      );
  }
}

export function SecaoView({ s }: { s: Secao }) {
  return (
    <section id={s.id} className="scroll-mt-20">
      <h2 className="mb-3 text-base font-semibold">{s.titulo}</h2>
      <div className="flex flex-col gap-3">
        {s.blocos.map((b, i) => <BlocoView key={i} b={b} />)}
      </div>
    </section>
  );
}
