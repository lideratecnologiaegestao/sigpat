import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import { CategoryPicker, type CategoriaOpt } from "@/components/category-picker";
import { TipoSelect } from "@/components/tipo-select";
import type { Tipo } from "@/modules/tipos";

export type RealEstateFormData = {
  id?: number; name?: string | null; kind?: string | null; registrationNumber?: string | null; address?: string | null;
  geoLat?: string | null; geoLng?: string | null; areaTotal?: string | number | null; areaBuilt?: string | number | null;
  acquisitionValue?: string | number | null; venalValue?: string | number | null; iptuRegistration?: string | null;
  occupancy?: string | null;   categoryId?: number | null; subcategoryId?: number | null;
  locationId?: number | null;
  locador?: string | null; locadorContato?: string | null;
  contratoInicio?: Date | string | null; contratoFim?: Date | string | null;
  aluguelValor?: string | number | null; aluguelDiaVencimento?: number | null;
  reajusteIndice?: string | null; contratoNotas?: string | null;
  notes?: string | null;
};


export function RealEstateForm({
  action, item, submitLabel, showValues = true, categorias = [], tipos = {}, rotulos = {}, locais = [],
}: {
  action: (fd: FormData) => void; item?: RealEstateFormData; submitLabel: string;
  showValues?: boolean; categorias?: CategoriaOpt[];
  /** Listas do cadastro de tipos, por domínio. */
  tipos?: Record<string, Tipo[]>;
  rotulos?: Record<string, Record<string, string>>;
  /** Locais da organização — define a filial a que o imóvel pertence. */
  locais?: { id: number; name: string }[];
}) {
  const d = (v: unknown) => (v != null ? String(v) : "");
  return (
    <Card className="max-w-3xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {item?.id && <input type="hidden" name="id" value={item.id} />}
        <div className="sm:col-span-2"><Field label="Nome" htmlFor="name" required><Input id="name" name="name" required defaultValue={item?.name ?? ""} placeholder="Ex.: Sede administrativa" /></Field></div>
        <TipoSelect name="kind" label="Tipo" opcoes={tipos.real_estate_kind ?? []}
          valor={item?.kind} rotulos={rotulos.real_estate_kind} semRotulo />

        <CategoryPicker categorias={categorias} categoryId={item?.categoryId} subcategoryId={item?.subcategoryId} />
        <Field label="Matrícula" htmlFor="registrationNumber"><Input id="registrationNumber" name="registrationNumber" defaultValue={item?.registrationNumber ?? ""} /></Field>
        <Field label="Inscrição IPTU" htmlFor="iptuRegistration"><Input id="iptuRegistration" name="iptuRegistration" defaultValue={item?.iptuRegistration ?? ""} /></Field>
        <Field label="Filial / local" htmlFor="locationId"
          hint="Define a que unidade o imóvel pertence, para o controle de acesso por grupo.">
          <Select id="locationId" name="locationId" defaultValue={d(item?.locationId)}>
            <option value="">—</option>
            {locais.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </Select>
        </Field>
        <TipoSelect name="occupancy" label="Ocupação" opcoes={tipos.occupancy_type ?? []}
          valor={item?.occupancy} rotulos={rotulos.occupancy_type} semRotulo />

        <div className="sm:col-span-3"><Field label="Endereço" htmlFor="address"><Input id="address" name="address" defaultValue={item?.address ?? ""} /></Field></div>

        {/* Contrato de locação. Fica sempre visível, e não escondido atrás da
            ocupação, porque imóvel cedido também costuma ter contrato com prazo. */}
        <div className="sm:col-span-3 mt-1 border-t pt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Contrato de locação <span className="font-normal normal-case">(preencha quando o imóvel for alugado ou cedido)</span>
        </div>
        <Field label="Locador" htmlFor="locador">
          <Input id="locador" name="locador" defaultValue={item?.locador ?? ""} />
        </Field>
        <Field label="Contato do locador" htmlFor="locadorContato">
          <Input id="locadorContato" name="locadorContato" defaultValue={item?.locadorContato ?? ""} />
        </Field>
        <Field label="Índice de reajuste" htmlFor="reajusteIndice" hint="IGPM, IPCA, INCC…">
          <Input id="reajusteIndice" name="reajusteIndice" maxLength={32} defaultValue={item?.reajusteIndice ?? ""} />
        </Field>
        <Field label="Início do contrato" htmlFor="contratoInicio">
          <Input id="contratoInicio" name="contratoInicio" type="date"
            defaultValue={item?.contratoInicio ? new Date(item.contratoInicio).toISOString().slice(0, 10) : ""} />
        </Field>
        <Field label="Fim do contrato" htmlFor="contratoFim" hint="Vira alerta 60 dias antes.">
          <Input id="contratoFim" name="contratoFim" type="date"
            defaultValue={item?.contratoFim ? new Date(item.contratoFim).toISOString().slice(0, 10) : ""} />
        </Field>
        <Field label="Dia do vencimento" htmlFor="aluguelDiaVencimento" hint="Dia do mês, de 1 a 31.">
          <Input id="aluguelDiaVencimento" name="aluguelDiaVencimento" type="number" min={1} max={31}
            defaultValue={item?.aluguelDiaVencimento ?? ""} />
        </Field>
        <Field label="Valor do aluguel (R$)" htmlFor="aluguelValor">
          <Input id="aluguelValor" name="aluguelValor" type="number" step="0.01"
            defaultValue={item?.aluguelValor != null ? String(item.aluguelValor) : ""} />
        </Field>
        <div className="sm:col-span-2"><Field label="Observações do contrato" htmlFor="contratoNotas">
          <Input id="contratoNotas" name="contratoNotas" defaultValue={item?.contratoNotas ?? ""} />
        </Field></div>

        <Field label="Área total (m²)" htmlFor="areaTotal"><Input id="areaTotal" name="areaTotal" type="number" step="0.01" defaultValue={d(item?.areaTotal)} /></Field>
        <Field label="Área construída (m²)" htmlFor="areaBuilt"><Input id="areaBuilt" name="areaBuilt" type="number" step="0.01" defaultValue={d(item?.areaBuilt)} /></Field>
        <div />

        {showValues && <>
          <Field label="Valor de aquisição (R$)" htmlFor="acquisitionValue"><Input id="acquisitionValue" name="acquisitionValue" type="number" step="0.01" defaultValue={d(item?.acquisitionValue)} /></Field>
          <Field label="Valor venal (R$)" htmlFor="venalValue"><Input id="venalValue" name="venalValue" type="number" step="0.01" defaultValue={d(item?.venalValue)} /></Field>
          <div />
        </>}

        <Field label="Latitude" htmlFor="geoLat"><Input id="geoLat" name="geoLat" defaultValue={item?.geoLat ?? ""} placeholder="-23.55" /></Field>
        <Field label="Longitude" htmlFor="geoLng"><Input id="geoLng" name="geoLng" defaultValue={item?.geoLng ?? ""} placeholder="-46.63" /></Field>
        <div />

        <div className="sm:col-span-3"><Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" defaultValue={item?.notes ?? ""} /></Field></div>
        <div className="flex gap-2 sm:col-span-3">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={item?.id ? `/imoveis/${item.id}` : "/imoveis"}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
