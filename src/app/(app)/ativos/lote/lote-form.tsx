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
  prefixoDaCasa = "", digitosDaCasa = 4,
}: {
  opcoes: Opcoes;
  modelo?: Modelo;
  qtdInicial?: number;
  mostrarValores?: boolean;
  /** O prefixo configurado pela entidade — vazio quando ela tomba só com número. */
  prefixoDaCasa?: string;
  digitosDaCasa?: number;
}) {
  const [numeracao, setNumeracao] = useState<"auto" | "depois" | "manual">("auto");
  const [qtd, setQtd] = useState(Math.max(1, qtdInicial));
  const [prefixo, setPrefixo] = useState(prefixoDaCasa);
  const [inicio, setInicio] = useState("");
  const [digitos, setDigitos] = useState(String(digitosDaCasa));
  const dv = (v: number | null | undefined) => (v != null ? String(v) : "");

  // Quem imprimiu as etiquetas pensa em faixa — "da 1 à 100" —, não em
  // quantidade. Preencher o fim ajusta a quantidade, e a prévia mostra
  // exatamente que números vão sair, antes de gravar mil linhas.
  const nInicio = Math.trunc(Number(inicio));
  const nDigitos = Math.max(1, Math.min(8, Math.trunc(Number(digitos)) || 4));
  const temFaixa = numeracao === "manual" && Number.isFinite(nInicio) && nInicio > 0;
  const etiqueta = (n: number) => {
    // prefixo em branco é escolha, não omissão: a etiqueta sai só com o número
    const p = prefixo.trim().replace(/[^A-Za-z0-9_]/g, "").toUpperCase();
    const numero = String(n).padStart(nDigitos, "0");
    return p ? `${p}-${numero}` : numero;
  };

  const aoMudarFim = (valor: string) => {
    const fim = Math.trunc(Number(valor));
    if (!temFaixa || !Number.isFinite(fim) || fim < nInicio) return;
    setQtd(Math.max(1, Math.min(2000, fim - nInicio + 1)));
  };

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
          ["auto", "Gerar agora, em sequência", "Cada unidade já sai numerada, no padrão da entidade."],
          ["manual", "Escolher a faixa", "Prefixo próprio ou nenhum, e de que número começar."],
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
          <div className="flex flex-col gap-2 border-t pt-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Field label="Prefixo" htmlFor="prefixo" hint="Vazio = só o número.">
                <Input id="prefixo" name="prefixo" placeholder="—"
                  value={prefixo} onChange={(e) => setPrefixo(e.target.value)} />
              </Field>
              <Field label="Começar em" htmlFor="inicio" hint="Em branco continua a série.">
                <Input id="inicio" name="inicio" type="number" min="1"
                  value={inicio} onChange={(e) => setInicio(e.target.value)} />
              </Field>
              <Field label="Terminar em" htmlFor="fim" hint="Ajusta a quantidade.">
                <Input id="fim" type="number" min="1" disabled={!temFaixa}
                  onChange={(e) => aoMudarFim(e.target.value)} />
              </Field>
              <Field label="Dígitos" htmlFor="digitos">
                <Input id="digitos" name="digitos" type="number" min="1" max="8"
                  value={digitos} onChange={(e) => setDigitos(e.target.value)} />
              </Field>
            </div>
            {temFaixa && (
              <p className="text-xs text-muted-foreground">
                Vai criar <b className="font-mono text-foreground">{etiqueta(nInicio)}</b> até{" "}
                <b className="font-mono text-foreground">{etiqueta(nInicio + qtd - 1)}</b>{" "}
                <span className="tabular-nums">({qtd} unidade{qtd > 1 ? "s" : ""})</span>.
                Confira se a faixa não invade uma série já usada — o sistema recusa etiqueta repetida.
              </p>
            )}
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
