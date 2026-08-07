"use client";
import { useState } from "react";
import { Field } from "@/components/form";

type Opt = { id: number; nome: string; tag?: string | null };
type Tipo = { valor: string; rotulo: string };

/** Escolha do que reservar: o seletor de item segue o tipo escolhido. */
export function ReservaForm({ tipos, itens }: { tipos: Tipo[]; itens: Record<string, Opt[]> }) {
  const [tipo, setTipo] = useState(tipos[0]?.valor ?? "location");
  const lista = itens[tipo] ?? [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Tipo" htmlFor="itemType" required>
        <select id="itemType" name="itemType" value={tipo} onChange={(e) => setTipo(e.target.value)}
          className="h-9 w-full rounded-md border bg-background px-3 text-sm">
          {tipos.map((t) => <option key={t.valor} value={t.valor}>{t.rotulo}</option>)}
        </select>
      </Field>

      <Field label="Item" htmlFor="itemId" required
        hint={lista.length === 0 ? "Nada cadastrado neste tipo." : undefined}>
        <select id="itemId" name="itemId" required defaultValue="" key={tipo}
          className="h-9 w-full rounded-md border bg-background px-3 text-sm">
          <option value="" disabled>Selecione…</option>
          {lista.map((o) => (
            <option key={o.id} value={o.id}>{o.nome}{o.tag ? ` (${o.tag})` : ""}</option>
          ))}
        </select>
      </Field>
    </div>
  );
}
