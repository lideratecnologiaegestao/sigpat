import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";

type Opt = { id: number; name: string };
type Options = { categories: Opt[]; manufacturers: Opt[]; suppliers: Opt[] };

export type LicenseFormData = {
  id?: number;
  name?: string | null;
  productKey?: string | null;
  seats?: number | null;
  categoryId?: number | null;
  manufacturerId?: number | null;
  supplierId?: number | null;
  purchaseCost?: string | number | null;
  expirationDate?: Date | string | null;
  maintained?: boolean | null;
  reassignable?: boolean | null;
  notes?: string | null;
};

export function LicenseForm({
  action, options, license, submitLabel, showValues = true,
}: {
  action: (formData: FormData) => void;
  options: Options;
  license?: LicenseFormData;
  submitLabel: string;
  showValues?: boolean;
}) {
  const dv = (v: number | null | undefined) => (v != null ? String(v) : "");
  const dateVal = license?.expirationDate ? new Date(license.expirationDate).toISOString().slice(0, 10) : "";
  const isEdit = Boolean(license?.id);

  return (
    <Card className="max-w-2xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {license?.id && <input type="hidden" name="id" value={license.id} />}

        <div className="sm:col-span-2">
          <Field label="Nome" htmlFor="name" required>
            <Input id="name" name="name" required defaultValue={license?.name ?? ""} placeholder="Ex.: Microsoft 365 Business" />
          </Field>
        </div>

        <Field label="Chave do produto" htmlFor="productKey">
          <Input id="productKey" name="productKey" defaultValue={license?.productKey ?? ""} />
        </Field>
        {isEdit ? (
          <Field label="Assentos" htmlFor="seats-ro" hint="Alterar a quantidade de assentos virá em breve.">
            <Input id="seats-ro" value={license?.seats ?? 0} disabled />
          </Field>
        ) : (
          <Field label="Assentos" htmlFor="seats" required>
            <Input id="seats" name="seats" type="number" min="1" defaultValue="1" required />
          </Field>
        )}

        <Field label="Categoria" htmlFor="categoryId">
          <Select id="categoryId" name="categoryId" defaultValue={dv(license?.categoryId)}>
            <option value="">—</option>
            {options.categories.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Fabricante" htmlFor="manufacturerId">
          <Select id="manufacturerId" name="manufacturerId" defaultValue={dv(license?.manufacturerId)}>
            <option value="">—</option>
            {options.manufacturers.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>

        <Field label="Fornecedor" htmlFor="supplierId">
          <Select id="supplierId" name="supplierId" defaultValue={dv(license?.supplierId)}>
            <option value="">—</option>
            {options.suppliers.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </Field>
        <Field label="Vencimento" htmlFor="expirationDate">
          <Input id="expirationDate" name="expirationDate" type="date" defaultValue={dateVal} />
        </Field>

        {showValues && (
          <Field label="Custo (R$)" htmlFor="purchaseCost">
            <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" min="0"
              defaultValue={license?.purchaseCost != null ? String(license.purchaseCost) : ""} />
          </Field>
        )}
        <div className="flex items-end gap-4">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="maintained" defaultChecked={Boolean(license?.maintained)} className="h-4 w-4" /> Com manutenção
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="reassignable" defaultChecked={license?.reassignable ?? true} className="h-4 w-4" /> Reatribuível
          </label>
        </div>

        <div className="sm:col-span-2">
          <Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" defaultValue={license?.notes ?? ""} /></Field>
        </div>

        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={license?.id ? `/licencas/${license.id}` : "/licencas"}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
