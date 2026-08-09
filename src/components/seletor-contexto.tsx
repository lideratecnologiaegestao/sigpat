"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Building2, ChevronDown, Check, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Contexto } from "@/modules/contexto";

/**
 * Onde a pessoa está trabalhando agora, no alto da tela.
 *
 * Com uma opção só, vira etiqueta — não há o que escolher, e um menu ali
 * seria ruído. Com mais de uma, abre a troca.
 *
 * O formulário leva o caminho atual em `volta`, para a troca não jogar a
 * pessoa de volta ao painel no meio de uma consulta.
 */
export function SeletorContexto({
  contexto, acao,
}: {
  contexto: Contexto;
  acao: (fd: FormData) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  const resumo = [contexto.localNome, contexto.departamentoNome].filter(Boolean).join(" · ")
    || (contexto.geral ? "Toda a organização" : "Sem unidade definida");

  if (!contexto.podeTrocar) {
    return (
      <span className="hidden items-center gap-1.5 rounded-md border px-2 py-1 text-xs text-muted-foreground lg:inline-flex"
        title={contexto.localCaminho ?? resumo}>
        {contexto.geral && !contexto.localNome ? <Globe size={12} /> : <Building2 size={12} />}
        {resumo}
      </span>
    );
  }

  return (
    <div className="relative" ref={caixa}>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        className="flex max-w-[16rem] items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs hover:bg-muted"
        title={contexto.localCaminho ?? resumo}
      >
        <Building2 size={13} className="shrink-0" />
        <span className="truncate">{resumo}</span>
        <ChevronDown size={13} className={cn("shrink-0 transition-transform", aberto && "rotate-180")} />
      </button>

      {aberto && (
        <div role="dialog" aria-label="Escolher unidade e departamento"
          className="absolute right-0 z-50 mt-1 w-80 rounded-md border bg-card p-3 shadow-lg">
          <form action={acao} className="flex flex-col gap-3">
            <input type="hidden" name="volta" value={path} />

            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium">Unidade</span>
              <select name="locationId" defaultValue={contexto.locationId ?? ""}
                className="h-9 rounded-md border bg-background px-2 text-sm">
                {contexto.geral && <option value="">Toda a organização</option>}
                {contexto.locais.map((l) => (
                  <option key={l.id} value={l.id}>
                    {"  ".repeat(l.nivel)}{l.nivel > 0 ? "└ " : ""}{l.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium">Departamento</span>
              <select name="departmentId" defaultValue={contexto.departmentId ?? ""}
                className="h-9 rounded-md border bg-background px-2 text-sm">
                <option value="">Todos</option>
                {contexto.departamentos.map((d) => (
                  <option key={d.id} value={d.id}>{d.nome}</option>
                ))}
              </select>
            </label>

            <p className="text-[11px] leading-snug text-muted-foreground">
              O que você cadastrar entra nesta unidade e neste departamento, sem precisar
              escolher em cada formulário. A troca não muda o que você enxerga nas listas.
            </p>

            <button type="submit"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90">
              <Check size={14} /> Trabalhar aqui
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
