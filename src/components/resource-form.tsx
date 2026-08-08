import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import type { ResourceDef } from "@/config/registry";

type Row = Record<string, unknown>;
type Refs = Record<string, { id: number; name: string }[]>;

export function ResourceForm({
  def, action, row, refs, submitLabel, tipos = {},
}: {
  def: ResourceDef;
  action: (formData: FormData) => void;
  row?: Row | null;
  refs: Refs;
  submitLabel: string;
  /** Opções vindas do cadastro de tipos, por domínio. */
  tipos?: Record<string, { codigo: string; rotulo: string }[]>;
}) {
  const val = (name: string) => {
    const v = row?.[name];
    return v == null ? "" : String(v);
  };
  return (
    <Card className="max-w-2xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <input type="hidden" name="__resource" value={def.key} />
        {row?.id != null && <input type="hidden" name="id" value={String(row.id)} />}

        {def.fields.map((f) => {
          const full = f.type === "textarea" ? "sm:col-span-2" : "";
          let control;
          if (f.type === "textarea") {
            control = <Textarea id={f.name} name={f.name} defaultValue={val(f.name)} placeholder={f.placeholder} />;
          } else if (f.type === "checkbox") {
            control = (
              <span className="flex h-9 items-center">
                <input id={f.name} name={f.name} type="checkbox" defaultChecked={Boolean(row?.[f.name])} className="h-4 w-4" />
              </span>
            );
          } else if (f.type === "enum") {
            control = (
              <Select id={f.name} name={f.name} defaultValue={val(f.name) || f.default || ""}>
                {(f.dominio
                  ? (tipos[f.dominio] ?? []).map((t) => ({ value: t.codigo, label: t.rotulo }))
                  : f.options ?? []
                ).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            );
          } else if (f.type === "ref") {
            control = (
              <Select id={f.name} name={f.name} defaultValue={val(f.name)}>
                <option value="">—</option>
                {(refs[f.name] ?? []).filter((o) => o.id !== row?.id).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </Select>
            );
          } else if (f.type === "color") {
            control = <Input id={f.name} name={f.name} type="color" defaultValue={val(f.name) || f.default || "#16a34a"} className="h-9 w-20 p-1" />;
          } else if (f.type === "number") {
            control = <Input id={f.name} name={f.name} type="number" defaultValue={val(f.name)} placeholder={f.placeholder} />;
          } else {
            control = <Input id={f.name} name={f.name} defaultValue={val(f.name)} placeholder={f.placeholder} />;
          }
          return <div key={f.name} className={full}><Field label={f.label} htmlFor={f.name} required={f.required} hint={f.hint}>{control}</Field></div>;
        })}

        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={`/config/${def.key}`}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
