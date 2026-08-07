"use client";
import { useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/form";
import { CategoryPicker, type CategoriaOpt } from "@/components/category-picker";

type Opt = { id: number; name: string };
type Opcoes = {
  models: Opt[]; statuses: Opt[]; locations: Opt[]; departments: Opt[];
  categorias?: CategoriaOpt[]; manufacturers?: Opt[];
};
type Modelo = {
  name: string; notes: string | null;
  categoryId: number | null; subcategoryId: number | null; manufacturerId: number | null;
  modelName: string | null; modelId: number | null;
  statusId: number | null; locationId: number | null; departmentId: number | null;
  purchaseCost: string | null; loanable: boolean;
};

/**
 * Dados comuns às unidades do lote.
 * A escolha da numeração muda os campos à mostra: prefixo e início só fazem
 * sentido no modo manual, e "numerar depois" não pede nada.
 */
export function LoteForm({
  opcoes, modelo, qtdInicial = 1, mostrarValores = true,
}: {
  opcoes: Opcoes;
  modelo?: Modelo;
  qtdInicial?: number;
  mostrarValores?: boolean;
}) {
  const [numeracao, setNumeracao] = useState<"auto" | "depois" | "manual">("auto");
  const [qtd, setQtd] = useState(Math.max(1, qtdInicial));
  const dv = (v: number | null | undefined) => (v != null ? String(v) : "");

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Field label="Nome do bem" htmlFor="name" required hint="O mesmo para todas as unidades.">
            <Input id="name" name="name" required defaultValue={modelo?.name ?? ""} placeholder="Ex.: Cadeira plástica empilhável" />
          </Field>
        </div>
        <Field label="Quantidade" htmlFor="quantidade" required hint="Até 2000 por vez.">
          <Input id="quantidade" name="quantidade" type="number" min={1} max={2000}
            value={qtd} onChange={(e) => setQtd(Number(e.target.value))} required />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <CategoryPicker categorias={opcoes.categorias ?? []}
          categoryId={modelo?.categoryId} subcategoryId={modelo?.subcategoryId} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Marca" htmlFor="manufacturerId">
          <Select id="manufacturerId" name="manufacturerId" defaultValue={dv(modelo?.manufacturerId)}>
            <option value="">—</option>
            {(opcoes.manufacturers ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Modelo" htmlFor="modelName">
          <Input id="modelName" name="modelName" defaultValue={modelo?.modelName ?? ""} />
        </Field>
        <Field label="Modelo cadastrado" htmlFor="modelId">
          <Select id="modelId" name="modelId" defaultValue={dv(modelo?.modelId)}>
            <option value="">—</option>
            {opcoes.models.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Status" htmlFor="statusId">
          <Select id="statusId" name="statusId" defaultValue={dv(modelo?.statusId)}>
            <option value="">—</option>
            {opcoes.statuses.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Local" htmlFor="locationId">
          <Select id="locationId" name="locationId" defaultValue={dv(modelo?.locationId)}>
            <option value="">—</option>
            {opcoes.locations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Departamento" htmlFor="departmentId">
          <Select id="departmentId" name="departmentId" defaultValue={dv(modelo?.departmentId)}>
            <option value="">—</option>
            {opcoes.departments.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        {mostrarValores && (
          <Field label="Custo unitário" htmlFor="purchaseCost" hint="Vale para cada unidade.">
            <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" min="0"
              defaultValue={modelo?.purchaseCost ?? ""} />
          </Field>
        )}
      </div>

      <Field label="Observações" htmlFor="notes">
        <Textarea id="notes" name="notes" rows={2} defaultValue={modelo?.notes ?? ""} />
      </Field>

      <div className="flex flex-col gap-3 rounded-md border p-4">
        <span className="text-sm font-medium">Número de tombamento</span>

        {([
          ["auto", "Gerar agora, em sequência", "Cada unidade já sai numerada."],
          ["manual", "Usar um prefixo próprio", "Ex.: CAD-0001, CAD-0002…"],
          ["depois", "Numerar depois", "Os bens entram sem número; você roda a rotina quando quiser."],
        ] as const).map(([valor, titulo, ajuda]) => (
          <label key={valor} className="flex items-start gap-3 text-sm">
            <input type="radio" name="numeracao" value={valor} className="mt-1 h-4 w-4"
              checked={numeracao === valor} onChange={() => setNumeracao(valor)} />
            <span>
              <span className="font-medium">{titulo}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{ajuda}</span>
            </span>
          </label>
        ))}

        {numeracao === "manual" && (
          <div className="grid grid-cols-3 gap-2 border-t pt-3">
            <Field label="Prefixo" htmlFor="prefixo">
              <Input id="prefixo" name="prefixo" placeholder="CAD" />
            </Field>
            <Field label="Começar em" htmlFor="inicio" hint="Em branco continua a série.">
              <Input id="inicio" name="inicio" type="number" min="1" />
            </Field>
            <Field label="Dígitos" htmlFor="digitos">
              <Input id="digitos" name="digitos" type="number" min="1" max="8" defaultValue="4" />
            </Field>
          </div>
        )}

        {qtd > 1 && (
          <label className="flex items-start gap-2 border-t pt-3 text-sm">
            <input type="checkbox" name="numerarNome" className="mt-1 h-4 w-4" />
            <span>
              <span className="font-medium">Numerar também o nome</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Vira “Cadeira plástica 001”, “Cadeira plástica 002”… Útil quando as unidades ficam em salas diferentes.
              </span>
            </span>
          </label>
        )}
      </div>

      <label className="flex items-start gap-3">
        <input type="checkbox" name="loanable" defaultChecked={modelo?.loanable ?? true} className="mt-1 h-4 w-4" />
        <span>
          <span className="font-medium">Podem ser emprestados</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            Desmarque para bens fixos, que não saem do lugar.
          </span>
        </span>
      </label>
    </>
  );
}
