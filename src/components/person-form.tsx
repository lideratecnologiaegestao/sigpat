import Link from "next/link";
import { Field, Input, Select, Textarea } from "@/components/form";
import { Button, Card } from "@/components/ui";
import { TipoSelect } from "@/components/tipo-select";
import type { Tipo } from "@/modules/tipos";

type Opt = { id: number; name: string };
export type PersonFormData = {
  id?: number; name?: string | null; type?: string | null; document?: string | null; rg?: string | null;
  email?: string | null; phone?: string | null; registration?: string | null; departmentId?: number | null; notes?: string | null;
  cnh?: string | null; cnhCategoria?: string | null; cnhValidade?: Date | string | null;
};

export function PersonForm({ action, person, departments, submitLabel, tiposPessoa = [], rotulosPessoa, contexto }: {
  action: (fd: FormData) => void; person?: PersonFormData; departments: Opt[]; submitLabel: string;
  /** Vem do cadastro de tipos (domínio person_type). */
  tiposPessoa?: Tipo[];
  rotulosPessoa?: Record<string, string>;
  /** Departamento ativo; preenche o cadastro novo. */
  contexto?: { departmentId: number | null; departamentoNome: string | null };
}) {
  const d = (v: unknown) => (v != null ? String(v) : "");
  return (
    <Card className="max-w-3xl p-5">
      <form action={action} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {person?.id && <input type="hidden" name="id" value={person.id} />}
        <div className="sm:col-span-2"><Field label="Nome" htmlFor="name" required><Input id="name" name="name" required defaultValue={person?.name ?? ""} /></Field></div>
        <TipoSelect name="type" label="Tipo" opcoes={tiposPessoa} valor={person?.type}
          rotulos={rotulosPessoa} required semRotulo />

        <Field label="CPF" htmlFor="document"><Input id="document" name="document" defaultValue={person?.document ?? ""} /></Field>
        <Field label="RG" htmlFor="rg"><Input id="rg" name="rg" defaultValue={person?.rg ?? ""} /></Field>
        <Field label="Matrícula / Nº" htmlFor="registration"><Input id="registration" name="registration" defaultValue={person?.registration ?? ""} /></Field>

        <Field label="E-mail" htmlFor="email"><Input id="email" name="email" type="email" defaultValue={person?.email ?? ""} /></Field>
        <Field label="Telefone" htmlFor="phone"><Input id="phone" name="phone" defaultValue={person?.phone ?? ""} /></Field>
        <Field label="Departamento" htmlFor="departmentId"
          hint={!person?.id && contexto?.departamentoNome ? `Em branco, entra em ${contexto.departamentoNome}.` : undefined}>
          <Select id="departmentId" name="departmentId"
            defaultValue={d(person?.departmentId ?? (person?.id ? null : contexto?.departmentId))}>
            <option value="">—</option>
            {departments.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </Select>
        </Field>

        {/* Habilitação — preenchida só para quem dirige veículos da frota.
            A validade é copiada para a viagem no momento da saída. */}
        <div className="sm:col-span-3 mt-1 border-t pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Habilitação <span className="font-normal normal-case">(só para condutores da frota)</span>
        </div>
        <Field label="CNH" htmlFor="cnh"><Input id="cnh" name="cnh" defaultValue={person?.cnh ?? ""} /></Field>
        <Field label="Categoria" htmlFor="cnhCategoria" hint="A, B, C, D, E ou combinações (AB).">
          <Input id="cnhCategoria" name="cnhCategoria" maxLength={8} defaultValue={person?.cnhCategoria ?? ""} placeholder="B" />
        </Field>
        <Field label="Validade" htmlFor="cnhValidade">
          <Input id="cnhValidade" name="cnhValidade" type="date"
            defaultValue={person?.cnhValidade ? new Date(person.cnhValidade).toISOString().slice(0, 10) : ""} />
        </Field>

        <div className="sm:col-span-3"><Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" defaultValue={person?.notes ?? ""} /></Field></div>
        <div className="flex gap-2 sm:col-span-3">
          <Button type="submit">{submitLabel}</Button>
          <Button asChild variant="outline"><Link href={person?.id ? `/pessoas/${person.id}` : "/pessoas"}>Cancelar</Link></Button>
        </div>
      </form>
    </Card>
  );
}
