import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { consumableFormOptions } from "@/modules/lookups";
import { Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { createConsumableAction } from "../actions";
import { ChevronLeft } from "lucide-react";

const UNITS = ["un", "cx", "pct", "kg", "g", "L", "mL", "m", "par", "rolo"];

export default async function NovoConsumivelPage() {
  const s = await requireUser();
  const opt = await consumableFormOptions(s.orgId);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/almoxarifado" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Almoxarifado
        </Link>
        <h1 className="text-xl font-bold">Novo item de almoxarifado</h1>
      </div>

      <Card className="max-w-2xl p-5">
        <form action={createConsumableAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Nome" htmlFor="name" required>
              <Input id="name" name="name" required placeholder="Ex.: Papel A4 75g" />
            </Field>
          </div>
          <Field label="Unidade" htmlFor="unit">
            <Select id="unit" name="unit" defaultValue="un">
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </Field>
          <Field label="Estoque mínimo" htmlFor="minQty">
            <Input id="minQty" name="minQty" type="number" min="0" defaultValue="0" />
          </Field>
          <Field label="Categoria" htmlFor="categoryId">
            <Select id="categoryId" name="categoryId" defaultValue="">
              <option value="">—</option>
              {opt.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Local" htmlFor="locationId">
            <Select id="locationId" name="locationId" defaultValue="">
              <option value="">—</option>
              {opt.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </Select>
          </Field>
          <Field label="Custo unitário (R$)" htmlFor="purchaseCost">
            <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" min="0" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" /></Field>
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit">Criar item</Button>
            <Button asChild variant="outline"><Link href="/almoxarifado">Cancelar</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
