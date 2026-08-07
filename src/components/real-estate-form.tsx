import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import { CategoryPicker, type CategoriaOpt } from "@/components/category-picker";

export type RealEstateFormData = {
  id?: number; name?: string | null; kind?: string | null; registrationNumber?: string | null; address?: string | null;
  geoLat?: string | null; geoLng?: string | null; areaTotal?: string | number | null; areaBuilt?: string | number | null;
  acquisitionValue?: string | number | null; venalValue?: string | number | null; iptuRegistration?: string | null;
  occupancy?: string | null;   categoryId?: number | null; subcategoryId?: number | null;
notes?: string | null;
};

const KIND = [["building", "Edificação"], ["land", "Terreno"], ["room", "Sala"], ["other", "Outro"]];
const OCC = [["own", "Próprio"], ["rented", "Alugado"], ["lent", "Cedido"]];

export function RealEstateForm({ action, item, submitLabel, showValues = true , categorias = [] }: { action: (fd: FormData) => void; item?: RealEstateFormData; submitLabel: string; showValues?: boolean ; categorias?: CategoriaOpt[] }) {
  const d = (v: unknown) => (v != null ? String(v) : "");
  return (
    <Card className="max-w-3xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {item?.id && <input type="hidden" name="id" value={item.id} />}
        <div className="sm:col-span-2"><Field label="Nome" htmlFor="name" required><Input id="name" name="name" required defaultValue={item?.name ?? ""} placeholder="Ex.: Sede administrativa" /></Field></div>
        <Field label="Tipo" htmlFor="kind"><Select id="kind" name="kind" defaultValue={item?.kind ?? "building"}>{KIND.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>

        <CategoryPicker categorias={categorias} categoryId={item?.categoryId} subcategoryId={item?.subcategoryId} />
        <Field label="Matrícula" htmlFor="registrationNumber"><Input id="registrationNumber" name="registrationNumber" defaultValue={item?.registrationNumber ?? ""} /></Field>
        <Field label="Inscrição IPTU" htmlFor="iptuRegistration"><Input id="iptuRegistration" name="iptuRegistration" defaultValue={item?.iptuRegistration ?? ""} /></Field>
        <Field label="Ocupação" htmlFor="occupancy"><Select id="occupancy" name="occupancy" defaultValue={item?.occupancy ?? "own"}>{OCC.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>

        <div className="sm:col-span-3"><Field label="Endereço" htmlFor="address"><Input id="address" name="address" defaultValue={item?.address ?? ""} /></Field></div>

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
