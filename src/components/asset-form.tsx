import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import { CategoryPicker, type CategoriaOpt } from "@/components/category-picker";

type Opt = { id: number; name: string };
type CF = { id: number; name: string; type: string; options: string | null; required: boolean };
type ContaOpt = { id: number; codigo: string; nome: string; taxaDepreciacaoAnual: string | null };
type Options = {
  models: Opt[]; statuses: Opt[]; locations: Opt[]; departments: Opt[];
  customFields?: CF[]; categorias?: CategoriaOpt[]; manufacturers?: Opt[];
  contas?: ContaOpt[];
};

const ORIGENS = [
  { valor: "compra", rotulo: "Compra" },
  { valor: "doacao", rotulo: "Doação" },
  { valor: "comodato", rotulo: "Comodato" },
  { valor: "permuta", rotulo: "Permuta" },
  { valor: "producao_propria", rotulo: "Produção própria" },
  { valor: "outra", rotulo: "Outra" },
];

export type AssetFormData = {
  id?: number;
  name?: string | null;
  assetTag?: string | null;
  serial?: string | null;
  categoryId?: number | null;
  subcategoryId?: number | null;
  manufacturerId?: number | null;
  modelName?: string | null;
  modelId?: number | null;
  loanable?: boolean | null;
  statusId?: number | null;
  locationId?: number | null;
  departmentId?: number | null;
  purchaseCost?: string | number | null;
  notes?: string | null;
  custom?: unknown;
  contaContabilId?: number | null;
  origem?: string | null;
  valorJusto?: string | number | null;
  vidaUtilMeses?: number | null;
  valorResidual?: string | number | null;
  inicioDepreciacao?: Date | string | null;
};

export function AssetForm({
  action, options, asset, submitLabel, showValues = true, contabil = false, contexto,
}: {
  action: (formData: FormData) => void;
  options: Options;
  asset?: AssetFormData;
  submitLabel: string;
  showValues?: boolean;
  /** Mostra o bloco contábil. Falso enquanto o módulo estiver desligado. */
  contabil?: boolean;
  /** Unidade e departamento ativos; preenchem o formulário de um bem novo. */
  contexto?: { locationId: number | null; departmentId: number | null; localNome: string | null; departamentoNome: string | null };
}) {
  const data = (v: Date | string | null | undefined) =>
    v ? new Date(v).toISOString().slice(0, 10) : "";
  const dv = (v: number | null | undefined) => (v != null ? String(v) : "");
  return (
    <Card className="max-w-2xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {asset?.id && <input type="hidden" name="id" value={asset.id} />}

        <div className="sm:col-span-2">
          <Field label="Nome" htmlFor="name" required>
            <Input id="name" name="name" required defaultValue={asset?.name ?? ""} placeholder="Ex.: Notebook Dell Latitude" />
          </Field>
        </div>

        <Field label="Etiqueta" htmlFor="assetTag" hint="Deixe em branco para gerar automática (SIGPAT-####).">
          <Input id="assetTag" name="assetTag" defaultValue={asset?.assetTag ?? ""} placeholder="SIGPAT-0004" />
        </Field>
        <Field label="Nº de série" htmlFor="serial">
          <Input id="serial" name="serial" defaultValue={asset?.serial ?? ""} />
        </Field>

        <CategoryPicker categorias={options.categorias ?? []}
          categoryId={asset?.categoryId} subcategoryId={asset?.subcategoryId} />

        <Field label="Marca" htmlFor="manufacturerId">
          <Select id="manufacturerId" name="manufacturerId" defaultValue={dv(asset?.manufacturerId)}>
            <option value="">—</option>
            {(options.manufacturers ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Modelo" htmlFor="modelName" hint="Texto livre; use o campo abaixo para vincular a um modelo cadastrado.">
          <Input id="modelName" name="modelName" defaultValue={asset?.modelName ?? ""} placeholder="Ex.: Latitude 3420" />
        </Field>

        <Field label="Modelo cadastrado" htmlFor="modelId" hint="Opcional — herda categoria, marca e vida útil.">
          <Select id="modelId" name="modelId" defaultValue={dv(asset?.modelId)}>
            <option value="">—</option>
            {options.models.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Status" htmlFor="statusId">
          <Select id="statusId" name="statusId" defaultValue={dv(asset?.statusId)}>
            <option value="">—</option>
            {options.statuses.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>

        <Field label="Local" htmlFor="locationId"
          hint={!asset?.id && contexto?.localNome ? `Em branco, entra em ${contexto.localNome}.` : undefined}>
          <Select id="locationId" name="locationId" defaultValue={dv(asset?.locationId ?? (asset?.id ? null : contexto?.locationId))}>
            <option value="">—</option>
            {options.locations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Departamento" htmlFor="departmentId"
          hint={!asset?.id && contexto?.departamentoNome ? `Em branco, entra em ${contexto.departamentoNome}.` : undefined}>
          <Select id="departmentId" name="departmentId" defaultValue={dv(asset?.departmentId ?? (asset?.id ? null : contexto?.departmentId))}>
            <option value="">—</option>
            {options.departments.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>

        {showValues && (
          <Field label="Custo de aquisição (R$)" htmlFor="purchaseCost">
            <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" min="0"
              defaultValue={asset?.purchaseCost != null ? String(asset.purchaseCost) : ""} />
          </Field>
        )}
        <div className="sm:col-span-2">
          <Field label="Observações" htmlFor="notes">
            <Textarea id="notes" name="notes" defaultValue={asset?.notes ?? ""} />
          </Field>

          <label className="mt-3 flex items-start gap-3 border-t pt-4">
            <input type="checkbox" name="loanable" defaultChecked={asset?.loanable ?? true} className="mt-1 h-4 w-4" />
            <span>
              <span className="font-medium">Pode ser emprestado</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                Quando desmarcado, o bem não aparece na tela de empréstimo e a saída é recusada.
                Use para itens fixos, como ar-condicionado e mobiliário instalado.
              </span>
            </span>
          </label>
        </div>

        {contabil && (
          <>
            <div className="sm:col-span-2 mt-1 border-t pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Contabilidade
            </div>

            <Field label="Conta contábil" htmlFor="contaContabilId"
              hint="Em branco, herda a conta da categoria.">
              <Select id="contaContabilId" name="contaContabilId" defaultValue={dv(asset?.contaContabilId)}>
                <option value="">— herdar da categoria —</option>
                {(options.contas ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.codigo} · {c.nome}{c.taxaDepreciacaoAnual ? ` (${Number(c.taxaDepreciacaoAnual)}% a.a.)` : ""}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Origem" htmlFor="origem" hint="Doação exige o valor justo na entrada.">
              <Select id="origem" name="origem" defaultValue={asset?.origem ?? "compra"}>
                {ORIGENS.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
              </Select>
            </Field>

            <Field label="Valor justo na entrada (R$)" htmlFor="valorJusto"
              hint="Usado no lugar do custo quando o bem foi doado.">
              <Input id="valorJusto" name="valorJusto" type="number" step="0.01" min="0"
                defaultValue={asset?.valorJusto != null ? String(asset.valorJusto) : ""} />
            </Field>
            <Field label="Vida útil (meses)" htmlFor="vidaUtilMeses"
              hint="Sem isso o bem não deprecia. Ex.: 60 para 5 anos.">
              <Input id="vidaUtilMeses" name="vidaUtilMeses" type="number" min="1" step="1"
                defaultValue={asset?.vidaUtilMeses != null ? String(asset.vidaUtilMeses) : ""} placeholder="60" />
            </Field>

            <Field label="Valor residual (R$)" htmlFor="valorResidual"
              hint="Quanto se espera valer ao fim da vida útil. A depreciação para aqui.">
              <Input id="valorResidual" name="valorResidual" type="number" step="0.01" min="0"
                defaultValue={asset?.valorResidual != null ? String(asset.valorResidual) : ""} />
            </Field>
            <Field label="Início da depreciação" htmlFor="inicioDepreciacao"
              hint="Normalmente a entrada em uso. Em branco, usa a data de compra.">
              <Input id="inicioDepreciacao" name="inicioDepreciacao" type="date"
                defaultValue={data(asset?.inicioDepreciacao)} />
            </Field>
          </>
        )}

        {(options.customFields?.length ?? 0) > 0 && (
          <div className="sm:col-span-2 mt-1 border-t pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Campos personalizados
          </div>
        )}
        {options.customFields?.map((cf) => {
          const cur = (asset?.custom as Record<string, unknown> | null | undefined)?.[`cf_${cf.id}`];
          const nm = `custom_${cf.id}`;
          let ctrl;
          if (cf.type === "list") {
            ctrl = (
              <Select id={nm} name={nm} defaultValue={cur != null ? String(cur) : ""}>
                <option value="">—</option>
                {(cf.options ?? "").split(",").map((o) => o.trim()).filter(Boolean).map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
            );
          } else if (cf.type === "checkbox") {
            ctrl = <span className="flex h-9 items-center"><input id={nm} name={nm} type="checkbox" defaultChecked={Boolean(cur)} className="h-4 w-4" /></span>;
          } else if (cf.type === "number") {
            ctrl = <Input id={nm} name={nm} type="number" defaultValue={cur != null ? String(cur) : ""} />;
          } else if (cf.type === "date") {
            ctrl = <Input id={nm} name={nm} type="date" defaultValue={cur != null ? String(cur) : ""} />;
          } else {
            ctrl = <Input id={nm} name={nm} defaultValue={cur != null ? String(cur) : ""} />;
          }
          return <Field key={cf.id} label={cf.name} htmlFor={nm} required={cf.required}>{ctrl}</Field>;
        })}

        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={asset?.id ? `/ativos/${asset.id}` : "/ativos"}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
