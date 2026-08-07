import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listTerms } from "@/modules/terms";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Textarea } from "@/components/form";
import { DEFAULT_TERM } from "@/lib/term";
import { createTermAction } from "./actions";
import { ChevronLeft, FileSignature } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export default async function TermosPage() {
  const s = await requireUser();
  const terms = await listTerms(s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Configurações</Link>
        <h1 className="text-xl font-bold">Termos de responsabilidade</h1>
        <p className="text-sm text-muted-foreground">Cadastro versionado — cada edição gera uma nova versão e o histórico é preservado (nada é apagado).</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-0 lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-3 py-2 font-medium">Termo</th><th className="px-3 py-2 font-medium">Versão</th>
              <th className="px-3 py-2 font-medium">Atualizado</th><th className="px-3 py-2 font-medium"></th>
            </tr></thead>
            <tbody>
              {terms.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground"><FileSignature className="mx-auto mb-2 opacity-50" /> Nenhum termo. Crie um ao lado.</td></tr>}
              {terms.map((t) => (
                <tr key={t.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-medium">
                    <Link href={`/config/termos/${t.key}`} className="hover:underline">{t.name}</Link>
                    {t.isDefault && <Badge color="#0d9488" className="ml-2">padrão</Badge>}
                  </td>
                  <td className="px-3 py-2 tabular-nums text-muted-foreground">v{t.version}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(t.updatedAt)}</td>
                  <td className="px-3 py-2 text-right"><Button asChild variant="ghost" size="sm"><Link href={`/config/termos/${t.key}`}>Abrir</Link></Button></td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Novo termo</h2>
          <form action={createTermAction} className="flex flex-col gap-3">
            <Field label="Nome" htmlFor="name" required><Input id="name" name="name" required placeholder="Ex.: Termo padrão" /></Field>
            <Field label="Texto" htmlFor="body" required>
              <Textarea id="body" name="body" required rows={10} defaultValue={DEFAULT_TERM} className="font-mono text-xs" />
            </Field>
            <Button type="submit">Criar termo</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
