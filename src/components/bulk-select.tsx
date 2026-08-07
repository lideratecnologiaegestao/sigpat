"use client";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui";
import { CheckSquare, Square, X } from "lucide-react";

/**
 * Barra de seleção em lote. Fica dentro do <form> da listagem: as caixas das
 * linhas usam name="ids", então a server action recebe todos os marcados.
 *
 * `children` são os botões de ação — precisam ser nós prontos, e não uma função,
 * porque a página é um componente de servidor e funções não cruzam essa fronteira.
 */
export function BulkBar({ total, children }: { total: number; children: ReactNode }) {
  const [n, setN] = useState(0);

  const recontar = (form: HTMLFormElement | null) => {
    if (!form) return;
    setN(form.querySelectorAll<HTMLInputElement>('input[name="ids"]:checked').length);
  };

  const marcarTodos = (form: HTMLFormElement | null, marcar: boolean) => {
    if (!form) return;
    form.querySelectorAll<HTMLInputElement>('input[name="ids"]').forEach((c) => { c.checked = marcar; });
    recontar(form);
  };

  return (
    <div
      onChange={(e) => recontar((e.target as HTMLElement).closest("form"))}
      className={`flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 transition-colors ${n > 0 ? "border-primary bg-accent" : "bg-muted/30"}`}
    >
      <button type="button" onClick={(e) => marcarTodos(e.currentTarget.closest("form"), n < total)}
        className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline">
        {n > 0 && n === total ? <CheckSquare size={16} /> : <Square size={16} />}
        {n > 0 && n === total ? "Desmarcar todos" : "Marcar todos"}
      </button>
      <span className="text-sm text-muted-foreground">
        {n === 0 ? "Nenhum item selecionado" : `${n} de ${total} selecionado(s)`}
      </span>

      <div className={`ml-auto flex flex-wrap items-center gap-2 ${n === 0 ? "hidden" : ""}`}>
        {children}
        <Button type="button" variant="ghost" size="sm" aria-label="Limpar seleção"
          onClick={(e) => marcarTodos(e.currentTarget.closest("form"), false)}>
          <X size={15} />
        </Button>
      </div>
    </div>
  );
}
