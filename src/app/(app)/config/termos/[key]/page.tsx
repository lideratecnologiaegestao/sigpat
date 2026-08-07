import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCurrentTerm, getTermVersions } from "@/modules/terms";
import { Badge, Button, Card } from "@/components/ui";
import { Textarea } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { saveVersionAction, setDefaultAction } from "../actions";
import { ChevronLeft, History, Star } from "lucide-react";

export default async function TermoPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const s = await requireUser();
  const current = await getCurrentTerm(s.orgId, key);
  if (!current) notFound();
  const versions = await getTermVersions(s.orgId, key);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/config/termos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Termos</Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{current.name}</h1>
          <Badge color="#6b7280">versão atual: v{current.version}</Badge>
          {current.isDefault
            ? <Badge color="#0d9488"><Star size={12} /> Padrão</Badge>
            : <form action={setDefaultAction}><input type="hidden" name="key" value={key} /><Button variant="outline" size="sm" type="submit"><Star size={14} /> Definir como padrão</Button></form>}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Texto atual (editar cria a versão v{current.version + 1})</h2>
          <form action={saveVersionAction} className="flex flex-col gap-3">
            <input type="hidden" name="key" value={key} />
            <Textarea name="body" defaultValue={current.body} rows={16} className="font-mono text-xs leading-relaxed" />
            <div><Button type="submit">Salvar nova versão</Button></div>
          </form>
        </Card>

        <Card className="overflow-hidden">
          <h2 className="flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold"><History size={16} /> Histórico de versões</h2>
          <ul className="divide-y text-sm">
            {versions.map((v) => (
              <li key={v.id} className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium">v{v.version}</span>
                  {v.isCurrent && <Badge color="#16a34a">atual</Badge>}
                  <span className="ml-auto text-xs text-muted-foreground">{v.author ?? "sistema"} · {formatDateTime(v.at)}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{v.body}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
