"use client";
import { useState } from "react";
import { Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { Plus } from "lucide-react";

type Opt = { id: number; nome: string; tag?: string };
type Tipo = { valor: string; rotulo: string; ajuda: string };

/**
 * Inclusão de uma peça no kit.
 * O seletor muda conforme o tipo: bem patrimoniado, item de estoque ou avulso —
 * este último não aponta para cadastro nenhum, só descrição e medida
 * (é o caso do "cabo XLR/P10 — 10 m").
 */
export function KitItemForm({
  kitId, action, tipos, unidades, bens, acessorios, consumiveis, componentes, salas = [],
}: {
  kitId: number;
  action: (fd: FormData) => void;
  tipos: Tipo[];
  unidades: string[];
  bens: Opt[];
  acessorios: Opt[];
  consumiveis: Opt[];
  componentes: Opt[];
  salas?: Opt[];
}) {
  const [tipo, setTipo] = useState("asset");
  const atual = tipos.find((t) => t.valor === tipo);

  const listas: Record<string, Opt[]> = {
    asset: bens, location: salas, accessory: acessorios, consumable: consumiveis, component: componentes,
  };
  const lista = listas[tipo] ?? [];

  return (
    <Card className="p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Plus size={16} /> Incluir no kit</h2>
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="kitId" value={kitId} />

        <Field label="Tipo de item" htmlFor="itemType" hint={atual?.ajuda}>
          <Select id="itemType" name="itemType" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {tipos.map((t) => <option key={t.valor} value={t.valor}>{t.rotulo}</option>)}
          </Select>
        </Field>

        {tipo === "avulso" ? (
          <Field label="Descrição" htmlFor="descricao" required hint="Ex.: Cabo XLR/P10 balanceado">
            <Input id="descricao" name="descricao" required placeholder="Cabo XLR/P10" />
          </Field>
        ) : (
          <>
            <Field label="Item" htmlFor={`itemId_${tipo}`} required>
              {/* o name inclui o tipo para o servidor ler o seletor certo */}
              <Select id={`itemId_${tipo}`} name={`itemId_${tipo}`} required defaultValue="" key={tipo}>
                <option value="" disabled>Selecione…</option>
                {lista.map((o) => (
                  <option key={o.id} value={o.id}>{o.nome}{o.tag ? ` (${o.tag})` : ""}</option>
                ))}
              </Select>
            </Field>
            {lista.length === 0 && (
              <p className="-mt-1 text-xs text-muted-foreground">
                Nenhum item cadastrado neste tipo ainda.
              </p>
            )}
            <Field label="Complemento" htmlFor="descricao" hint="Opcional — detalhe do uso dentro do kit.">
              <Input id="descricao" name="descricao" placeholder="Ex.: microfone principal" />
            </Field>
          </>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Field label="Quantidade" htmlFor="qty">
            <Input id="qty" name="qty" type="number" min="1" defaultValue="1" />
          </Field>
          <Field label="Unidade" htmlFor="unidade">
            <Select id="unidade" name="unidade" defaultValue="un">
              {unidades.map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </Field>
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="obrigatorio" defaultChecked className="mt-1 h-4 w-4" />
          <span>
            <span className="font-medium">Item obrigatório</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Sem ele o kit é considerado incompleto.
            </span>
          </span>
        </label>

        <Button type="submit">Incluir</Button>
      </form>
    </Card>
  );
}
