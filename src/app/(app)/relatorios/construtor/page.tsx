import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { REPORTS } from "@/reports/registry";
import { Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { saveTemplateAction } from "./actions";
import { ChevronLeft } from "lucide-react";

export default async function ConstrutorPage() {
  await requireUser();
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/relatorios" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Relatórios
        </Link>
        <h1 className="text-xl font-bold">Construtor de relatórios</h1>
        <p className="text-sm text-muted-foreground">Salve um relatório base como template, com agendamento e destinatários.</p>
      </div>

      <Card className="max-w-xl p-5">
        <form action={saveTemplateAction} className="flex flex-col gap-3">
          <Field label="Nome do template" htmlFor="name" required><Input id="name" name="name" required placeholder="Ex.: Inventário mensal — Diretoria" /></Field>
          <Field label="Relatório base" htmlFor="baseKey" required>
            <Select id="baseKey" name="baseKey" required defaultValue="">
              <option value="" disabled>Selecione…</option>
              {Object.values(REPORTS).map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
            </Select>
          </Field>
          <Field label="Agendamento (cron)" htmlFor="schedule" hint="Ex.: 0 8 1 * * (dia 1 às 8h). Execução automática na Fase 4.">
            <Input id="schedule" name="schedule" placeholder="0 8 1 * *" />
          </Field>
          <Field label="Destinatários (e-mails)" htmlFor="recipients" hint="Separe por vírgula.">
            <Input id="recipients" name="recipients" placeholder="gestor@org.com, diretoria@org.com" />
          </Field>
          <div className="flex gap-2">
            <Button type="submit">Salvar template</Button>
            <Button asChild variant="outline"><Link href="/relatorios">Cancelar</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
