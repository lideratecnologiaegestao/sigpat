import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import { CategoryPicker, type CategoriaOpt } from "@/components/category-picker";

export type VehicleFormData = {
  id?: number; plate?: string | null; renavam?: string | null; chassi?: string | null;
  brand?: string | null; model?: string | null; yearManufacture?: number | null; yearModel?: number | null;
  color?: string | null; fuel?: string | null; category?: string | null; odometer?: number | null;
  crlvExpiry?: Date | string | null; insuranceExpiry?: Date | string | null; notes?: string | null;
  categoryId?: number | null; subcategoryId?: number | null;
};

const FUEL = [["flex", "Flex"], ["gasoline", "Gasolina"], ["ethanol", "Etanol"], ["diesel", "Diesel"], ["electric", "Elétrico"], ["gnv", "GNV"]];
const CAT = [["car", "Carro"], ["van", "Van"], ["bus", "Ônibus"], ["truck", "Caminhão"], ["motorcycle", "Moto"], ["other", "Outro"]];

export function VehicleForm({ action, vehicle, submitLabel, categorias = [] }: {
  action: (fd: FormData) => void; vehicle?: VehicleFormData; submitLabel: string; categorias?: CategoriaOpt[];
}) {
  const d = (v: unknown) => (v != null ? String(v) : "");
  const dt = (v: Date | string | null | undefined) => (v ? new Date(v).toISOString().slice(0, 10) : "");
  return (
    <Card className="max-w-3xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {vehicle?.id && <input type="hidden" name="id" value={vehicle.id} />}
        <Field label="Placa" htmlFor="plate" required><Input id="plate" name="plate" required defaultValue={vehicle?.plate ?? ""} placeholder="ABC1D23" /></Field>
        <CategoryPicker categorias={categorias} categoryId={vehicle?.categoryId} subcategoryId={vehicle?.subcategoryId} />
        <Field label="Marca" htmlFor="brand"><Input id="brand" name="brand" defaultValue={vehicle?.brand ?? ""} /></Field>
        <Field label="Modelo" htmlFor="model"><Input id="model" name="model" defaultValue={vehicle?.model ?? ""} /></Field>

        <Field label="Categoria" htmlFor="category">
          <Select id="category" name="category" defaultValue={vehicle?.category ?? "car"}>{CAT.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        </Field>
        <Field label="Combustível" htmlFor="fuel">
          <Select id="fuel" name="fuel" defaultValue={vehicle?.fuel ?? "flex"}>{FUEL.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        </Field>
        <Field label="Cor" htmlFor="color"><Input id="color" name="color" defaultValue={vehicle?.color ?? ""} /></Field>

        <Field label="Ano fab." htmlFor="yearManufacture"><Input id="yearManufacture" name="yearManufacture" type="number" defaultValue={d(vehicle?.yearManufacture)} /></Field>
        <Field label="Ano modelo" htmlFor="yearModel"><Input id="yearModel" name="yearModel" type="number" defaultValue={d(vehicle?.yearModel)} /></Field>
        <Field label="Hodômetro (km)" htmlFor="odometer"><Input id="odometer" name="odometer" type="number" min="0" defaultValue={d(vehicle?.odometer)} /></Field>

        <Field label="RENAVAM" htmlFor="renavam"><Input id="renavam" name="renavam" defaultValue={vehicle?.renavam ?? ""} /></Field>
        <Field label="Chassi" htmlFor="chassi"><Input id="chassi" name="chassi" defaultValue={vehicle?.chassi ?? ""} /></Field>
        <div />

        <Field label="Vencimento CRLV" htmlFor="crlvExpiry"><Input id="crlvExpiry" name="crlvExpiry" type="date" defaultValue={dt(vehicle?.crlvExpiry)} /></Field>
        <Field label="Vencimento seguro" htmlFor="insuranceExpiry"><Input id="insuranceExpiry" name="insuranceExpiry" type="date" defaultValue={dt(vehicle?.insuranceExpiry)} /></Field>
        <div />

        <div className="sm:col-span-3"><Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" defaultValue={vehicle?.notes ?? ""} /></Field></div>
        <div className="flex gap-2 sm:col-span-3">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={vehicle?.id ? `/frota/${vehicle.id}` : "/frota"}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
