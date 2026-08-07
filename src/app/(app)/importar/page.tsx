import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Alert, Button, Card } from "@/components/ui";
import { TIPOS, type TipoImportacao } from "@/modules/importer";
import { importarAction } from "./actions";
import { Upload, FileSpreadsheet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ImportarPage({ searchParams }: { searchParams: Promise<{ tipo?: string; ok?: string; erro?: string }> }) {
  const { tipo: tipoParam, ok, erro } = await searchParams;
  await requireUser();
  const tipo = (tipoParam && tipoParam in TIPOS ? tipoParam : "ativos") as TipoImportacao;
  const def = TIPOS[tipo];
  const exemplo = [
    def.campos.map((c) => c.rotulo).join(";"),
    def.campos.map((c) => (c.obrigatorio ? `Exemplo ${c.rotulo.toLowerCase()}` : "")).join(";"),
  ].join("\n");

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <h1 className="text-xl font-bold">Importar planilha</h1>
        <p className="text-sm text-muted-foreground">
          Envie um CSV e o sistema reconhece as colunas pelo nome do cabeçalho — não precisa seguir uma ordem fixa.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(TIPOS) as TipoImportacao[]).map((t) => (
          <Button key={t} asChild variant={t === tipo ? "default" : "outline"} size="sm">
            <Link href={`/importar?tipo=${t}`}>{TIPOS[t].rotulo}</Link>
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <form action={importarAction} className="flex flex-col gap-4">
            <input type="hidden" name="tipo" value={tipo} />

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">Arquivo CSV</span>
              <input type="file" name="arquivo" accept=".csv,text/csv,text/plain"
                className="text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm" />
              <span className="text-xs text-muted-foreground">Até 5 MB. Aceita separador ponto-e-vírgula ou vírgula.</span>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">…ou cole o conteúdo aqui</span>
              <textarea name="csv" rows={9} placeholder={exemplo}
                className="rounded-md border bg-background p-3 font-mono text-xs" />
            </label>

            <label className="flex items-start gap-3 border-t pt-4">
              <input type="checkbox" name="atualizar" className="mt-1 h-4 w-4" />
              <span>
                <span className="font-medium">Atualizar registros que já existem</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  Sem isto, linhas já cadastradas são apenas ignoradas — nada é sobrescrito.
                </span>
              </span>
            </label>

            <div><Button type="submit"><Upload size={16} /> Importar {def.rotulo.toLowerCase()}</Button></div>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
            <FileSpreadsheet size={15} /> Colunas de {def.rotulo}
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            {def.campos.map((c) => (
              <li key={c.chave}>
                <span className="font-medium">{c.rotulo}</span>
                {c.obrigatorio && <span className="ml-1 text-xs font-medium text-destructive">obrigatória</span>}
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  também aceita: {c.apelidos.join(", ")}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
            Colunas que o sistema não reconhecer são simplesmente ignoradas. Acentos e maiúsculas não importam.
          </p>
        </Card>
      </div>
    </div>
  );
}
