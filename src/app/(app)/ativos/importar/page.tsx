import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Textarea } from "@/components/form";
import { importAssetsAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function ImportarAtivosPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  await requireUser();
  return (
    <div className="flex flex-col gap-4">
      {erro && (
        <Alert tone="error">
          {erro === "vazio" ? "Cole o conteúdo do CSV antes de importar." : erro}
        </Alert>
      )}
      <div>
        <Link href="/ativos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Ativos
        </Link>
        <h1 className="text-xl font-bold">Importar ativos (CSV)</h1>
        <p className="text-sm text-muted-foreground">Uma linha por ativo, colunas: <b>Nome, Série, Etiqueta</b> (Série e Etiqueta são opcionais).</p>
      </div>

      <Card className="max-w-2xl p-5">
        <form action={importAssetsAction} className="flex flex-col gap-3">
          <Field label="Conteúdo CSV" htmlFor="csv" hint="Separe por vírgula ou ponto-e-vírgula. Etiqueta em branco = gerada automaticamente.">
            <Textarea id="csv" name="csv" rows={10} className="font-mono text-xs"
              placeholder={"Nome,Serie,Etiqueta\nNotebook Dell 05,SN-05,\nMonitor LG 24,,SIGPAT-0100"} />
          </Field>
          <div className="flex gap-2">
            <Button type="submit">Importar</Button>
            <Button asChild variant="outline"><Link href="/ativos">Cancelar</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
