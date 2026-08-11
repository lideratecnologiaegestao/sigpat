import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { itensReservaveis, TIPOS_RESERVAVEIS } from "@/modules/reservas";
import { checkoutTargets } from "@/modules/lookups";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Textarea } from "@/components/form";
import { ReservaForm } from "./reserva-form";
import { criarReservaAction } from "../actions";
import { ChevronLeft, CalendarPlus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NovaReservaPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const [itens, alvos] = await Promise.all([itensReservaveis(s.orgId), checkoutTargets(s.orgId, abrangencia)]);

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}

      <div>
        <Link href="/agenda" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Agenda
        </Link>
        <h1 className="text-xl font-bold">Nova reserva</h1>
        <p className="text-sm text-muted-foreground">
          Se o período já estiver ocupado, a reserva entra na <b>fila</b> e avança sozinha caso o primeiro desista.
        </p>
      </div>

      <Card className="max-w-2xl p-5">
        <form action={criarReservaAction} className="flex flex-col gap-4">
          <ReservaForm tipos={TIPOS_RESERVAVEIS} itens={itens} />

          <Field label="Para quem" htmlFor="target" required>
            <select id="target" name="target" required defaultValue=""
              className="h-9 w-full rounded-md border bg-background px-3 text-sm">
              <option value="" disabled>Selecione…</option>
              <optgroup label="Pessoas">
                {alvos.people.map((p) => <option key={`p${p.id}`} value={`person:${p.id}`}>{p.name}</option>)}
              </optgroup>
              <optgroup label="Usuários">
                {alvos.users.map((u) => <option key={`u${u.id}`} value={`user:${u.id}`}>{u.name}</option>)}
              </optgroup>
              <optgroup label="Departamentos">
                {alvos.departments.map((d) => <option key={`d${d.id}`} value={`department:${d.id}`}>{d.name}</option>)}
              </optgroup>
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Início" htmlFor="inicio" required>
              <Input id="inicio" name="inicio" type="datetime-local" required />
            </Field>
            <Field label="Término" htmlFor="fim" required>
              <Input id="fim" name="fim" type="datetime-local" required />
            </Field>
          </div>

          <Field label="Finalidade" htmlFor="finalidade" hint="Aparece na agenda — ajuda quem aprova a decidir.">
            <Input id="finalidade" name="finalidade" placeholder="Ex.: Culto de jovens / Formatura 3º ano" />
          </Field>

          <Field label="Observações" htmlFor="observacao">
            <Textarea id="observacao" name="observacao" rows={3} />
          </Field>

          <div><Button type="submit"><CalendarPlus size={16} /> Registrar reserva</Button></div>
        </form>
      </Card>
    </div>
  );
}
