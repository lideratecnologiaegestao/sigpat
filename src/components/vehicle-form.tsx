import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import { CategoryPicker, type CategoriaOpt } from "@/components/category-picker";
import { TipoSelect } from "@/components/tipo-select";
import type { Tipo } from "@/modules/tipos";

type ContaOpt = { id: number; codigo: string; nome: string; taxaDepreciacaoAnual: string | null };

export type VehicleFormData = {
  id?: number; plate?: string | null; assetTag?: string | null;
  renavam?: string | null; chassi?: string | null;
  brand?: string | null; model?: string | null; yearManufacture?: number | null; yearModel?: number | null;
  color?: string | null; fuel?: string | null; category?: string | null; odometer?: number | null;
  crlvExpiry?: Date | string | null; insuranceExpiry?: Date | string | null; notes?: string | null;
  categoryId?: number | null; subcategoryId?: number | null;
  locationId?: number | null;
  situacao?: string | null; loanable?: boolean | null;
  cnhCategoriaExigida?: string | null;
  capacidadeTanque?: string | number | null; consumoReferencia?: string | number | null;
  contaContabilId?: number | null; origem?: string | null;
  purchaseDate?: Date | string | null; purchaseCost?: string | number | null;
  valorJusto?: string | number | null; vidaUtilMeses?: number | null;
  valorResidual?: string | number | null; inicioDepreciacao?: Date | string | null;
};

const SITUACAO = [["disponivel", "Disponível"], ["manutencao", "Manutenção"], ["indisponivel", "Indisponível"], ["baixado", "Baixado"]];
const ORIGENS = [
  ["compra", "Compra"], ["doacao", "Doação"], ["comodato", "Comodato"],
  ["permuta", "Permuta"], ["producao_propria", "Produção própria"], ["outra", "Outra"],
];

export function VehicleForm({
  action, vehicle, submitLabel, categorias = [], contas = [], showValues = true, contabil = false,
  tipos = {}, rotulos = {}, locais = [], contexto,
}: {
  action: (fd: FormData) => void;
  vehicle?: VehicleFormData;
  submitLabel: string;
  categorias?: CategoriaOpt[];
  contas?: ContaOpt[];
  showValues?: boolean;
  /** Mostra o bloco contábil. Falso enquanto o módulo estiver desligado. */
  contabil?: boolean;
  /** Listas do cadastro de tipos, por domínio. */
  tipos?: Record<string, Tipo[]>;
  rotulos?: Record<string, Record<string, string>>;
  locais?: { id: number; name: string }[];
  /** Unidade ativa; preenche o cadastro novo. */
  contexto?: { locationId: number | null; localNome: string | null };
}) {
  const d = (v: unknown) => (v != null ? String(v) : "");
  const dt = (v: Date | string | null | undefined) => (v ? new Date(v).toISOString().slice(0, 10) : "");

  return (
    <Card className="max-w-3xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {vehicle?.id && <input type="hidden" name="id" value={vehicle.id} />}

        <Field label="Placa" htmlFor="plate" required>
          <Input id="plate" name="plate" required defaultValue={vehicle?.plate ?? ""} placeholder="ABC1D23" />
        </Field>
        <Field label="Nº de patrimônio" htmlFor="assetTag"
          hint="Veículo é bem patrimonial: entra no inventário e na depreciação.">
          <Input id="assetTag" name="assetTag" defaultValue={vehicle?.assetTag ?? ""} placeholder="SIGPAT-0100" />
        </Field>
        <div />

        <CategoryPicker categorias={categorias} categoryId={vehicle?.categoryId} subcategoryId={vehicle?.subcategoryId} />
        <Field label="Marca" htmlFor="brand"><Input id="brand" name="brand" defaultValue={vehicle?.brand ?? ""} /></Field>
        <Field label="Modelo" htmlFor="model"><Input id="model" name="model" defaultValue={vehicle?.model ?? ""} /></Field>

        <TipoSelect name="category" label="Tipo" opcoes={tipos.vehicle_category ?? []}
          valor={vehicle?.category} rotulos={rotulos.vehicle_category} semRotulo />
        <TipoSelect name="fuel" label="Combustível" opcoes={tipos.fuel_type ?? []}
          valor={vehicle?.fuel} rotulos={rotulos.fuel_type} semRotulo />
        <Field label="Cor" htmlFor="color"><Input id="color" name="color" defaultValue={vehicle?.color ?? ""} /></Field>

        <Field label="Ano fab." htmlFor="yearManufacture">
          <Input id="yearManufacture" name="yearManufacture" type="number" defaultValue={d(vehicle?.yearManufacture)} />
        </Field>
        <Field label="Ano modelo" htmlFor="yearModel">
          <Input id="yearModel" name="yearModel" type="number" defaultValue={d(vehicle?.yearModel)} />
        </Field>
        <Field label="Hodômetro (km)" htmlFor="odometer"
          hint={vehicle?.id ? "Atualizado automaticamente a cada saída e retorno." : undefined}>
          <Input id="odometer" name="odometer" type="number" min="0" defaultValue={d(vehicle?.odometer)} />
        </Field>

        <Field label="RENAVAM" htmlFor="renavam"><Input id="renavam" name="renavam" defaultValue={vehicle?.renavam ?? ""} /></Field>
        <Field label="Chassi" htmlFor="chassi"><Input id="chassi" name="chassi" defaultValue={vehicle?.chassi ?? ""} /></Field>
        <div />

        <Field label="Vencimento CRLV" htmlFor="crlvExpiry">
          <Input id="crlvExpiry" name="crlvExpiry" type="date" defaultValue={dt(vehicle?.crlvExpiry)} />
        </Field>
        <Field label="Vencimento seguro" htmlFor="insuranceExpiry">
          <Input id="insuranceExpiry" name="insuranceExpiry" type="date" defaultValue={dt(vehicle?.insuranceExpiry)} />
        </Field>
        <div />

        {/* ---- Operação ---- */}
        <div className="sm:col-span-3 mt-1 border-t pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Operação
        </div>

        <Field label="Situação" htmlFor="situacao"
          hint="“Em uso” é definido pelo sistema quando o veículo sai.">
          <Select id="situacao" name="situacao" defaultValue={vehicle?.situacao === "em_uso" ? "disponivel" : (vehicle?.situacao ?? "disponivel")}>
            {SITUACAO.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Unidade / local" htmlFor="locationId"
          hint={!vehicle?.id && contexto?.localNome ? `Em branco, entra em ${contexto.localNome}.` : undefined}>
          <Select id="locationId" name="locationId"
            defaultValue={d(vehicle?.locationId ?? (vehicle?.id ? null : contexto?.locationId))}>
            <option value="">—</option>
            {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </Select>
        </Field>
        <Field label="CNH exigida" htmlFor="cnhCategoriaExigida" hint="A, B, C, D ou E. Em branco, não exige.">
          <Input id="cnhCategoriaExigida" name="cnhCategoriaExigida" maxLength={8}
            defaultValue={vehicle?.cnhCategoriaExigida ?? ""} placeholder="B" />
        </Field>
        <Field label="Tanque (litros)" htmlFor="capacidadeTanque">
          <Input id="capacidadeTanque" name="capacidadeTanque" type="number" step="0.01" defaultValue={d(vehicle?.capacidadeTanque)} />
        </Field>

        <Field label="Consumo de referência (km/l)" htmlFor="consumoReferencia"
          hint="Do fabricante, para comparar com o consumo real.">
          <Input id="consumoReferencia" name="consumoReferencia" type="number" step="0.01" defaultValue={d(vehicle?.consumoReferencia)} />
        </Field>
        <div className="sm:col-span-2">
          <label className="flex h-full items-start gap-3 pt-6">
            <input type="checkbox" name="loanable" defaultChecked={vehicle?.loanable ?? true} className="mt-1 h-4 w-4" />
            <span>
              <span className="font-medium">Pode sair em viagem</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                Desmarcado, o veículo não aparece na tela de saída.
              </span>
            </span>
          </label>
        </div>

        {/* ---- Contabilidade ---- */}
        {contabil && (
          <>
            <div className="sm:col-span-3 mt-1 border-t pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Contabilidade
            </div>

            <Field label="Conta contábil" htmlFor="contaContabilId" hint="Em branco, herda da categoria.">
              <Select id="contaContabilId" name="contaContabilId" defaultValue={d(vehicle?.contaContabilId)}>
                <option value="">— herdar da categoria —</option>
                {contas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.codigo} · {c.nome}{c.taxaDepreciacaoAnual ? ` (${Number(c.taxaDepreciacaoAnual)}% a.a.)` : ""}
                  </option>
                ))}
              </Select>
            </Field>
            <TipoSelect name="origem" label="Origem" opcoes={tipos.origem_bem ?? []}
              valor={vehicle?.origem} rotulos={rotulos.origem_bem}
              hint="Doação exige o valor justo." semRotulo />
            <Field label="Data de aquisição" htmlFor="purchaseDate">
              <Input id="purchaseDate" name="purchaseDate" type="date" defaultValue={dt(vehicle?.purchaseDate)} />
            </Field>

            {showValues && (
              <>
                <Field label="Custo de aquisição (R$)" htmlFor="purchaseCost">
                  <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" min="0" defaultValue={d(vehicle?.purchaseCost)} />
                </Field>
                <Field label="Valor justo na entrada (R$)" htmlFor="valorJusto"
                  hint="Usado no lugar do custo quando o veículo foi doado.">
                  <Input id="valorJusto" name="valorJusto" type="number" step="0.01" min="0" defaultValue={d(vehicle?.valorJusto)} />
                </Field>
                <Field label="Valor residual (R$)" htmlFor="valorResidual"
                  hint="Quanto valerá ao fim da vida útil.">
                  <Input id="valorResidual" name="valorResidual" type="number" step="0.01" min="0" defaultValue={d(vehicle?.valorResidual)} />
                </Field>
              </>
            )}

            <Field label="Vida útil (meses)" htmlFor="vidaUtilMeses"
              hint="Sem isso não deprecia. Veículo costuma ser 60 (20% a.a.).">
              <Input id="vidaUtilMeses" name="vidaUtilMeses" type="number" min="1" defaultValue={d(vehicle?.vidaUtilMeses)} placeholder="60" />
            </Field>
            <Field label="Início da depreciação" htmlFor="inicioDepreciacao"
              hint="Em branco, usa a data de aquisição.">
              <Input id="inicioDepreciacao" name="inicioDepreciacao" type="date" defaultValue={dt(vehicle?.inicioDepreciacao)} />
            </Field>
            <div />
          </>
        )}

        <div className="sm:col-span-3">
          <Field label="Observações" htmlFor="notes">
            <Textarea id="notes" name="notes" defaultValue={vehicle?.notes ?? ""} />
          </Field>
        </div>
        <div className="flex gap-2 sm:col-span-3">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={vehicle?.id ? `/frota/${vehicle.id}` : "/frota"}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
