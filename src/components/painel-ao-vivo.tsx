"use client";
import { CartaoView } from "@/components/painel-cartoes";
import { usePainelAoVivo, type ItemDoPainel } from "@/components/use-painel-ao-vivo";

/**
 * O painel que se atualiza sozinho (PERF-08). O motor mora em
 * `usePainelAoVivo`, que o modo TV também usa.
 */
export function PainelAoVivo({ inicial }: { inicial: ItemDoPainel[] }) {
  const { itens, aoVivo, atualizadoEm } = usePainelAoVivo(inicial);

  return (
    <>
      <p className="-mt-3 flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
        <span className={`inline-block h-2 w-2 rounded-full ${aoVivo ? "bg-green-600" : "bg-muted-foreground/50"}`} aria-hidden />
        {aoVivo ? "Ao vivo: os cartões se atualizam sozinhos." : "Atualiza a cada minuto."}
        {atualizadoEm && <span>Última atualização às {atualizadoEm.toLocaleTimeString("pt-BR")}.</span>}
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {itens.map((c) => <CartaoView key={c.def.chave} def={c.def} dados={c.dados} />)}
      </div>
    </>
  );
}
