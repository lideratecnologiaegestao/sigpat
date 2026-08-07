import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getResource } from "@/config/registry";
import { listRows } from "@/config/crud";
import { Button, Card } from "@/components/ui";
import { deactivateRowAction } from "../actions";
import { ChevronLeft, Plus } from "lucide-react";

export default async function ResourceListPage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const def = getResource(resource);
  if (!def) notFound();
  const s = await requireUser();
  const rows = await listRows(def, s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl font-bold">{def.label}</h1>
            <p className="text-sm text-muted-foreground">{rows.length} registro(s).</p>
          </div>
          <Button asChild className="ml-auto"><Link href={`/config/${def.key}/novo`}><Plus size={16} /> Novo</Link></Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                {def.listColumns.map((c) => <th key={c.key} scope="col" className="px-3 py-2 font-medium">{c.label}</th>)}
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={def.listColumns.length + 1} className="px-3 py-8 text-center text-muted-foreground">Nenhum registro.</td></tr>
              )}
              {rows.map((r) => (
                <tr key={String(r.id)} className="border-b last:border-0 hover:bg-muted/40">
                  {def.listColumns.map((c) => (
                    <td key={c.key} className="px-3 py-2">{r[c.key] != null ? String(r[c.key]) : "—"}</td>
                  ))}
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="sm"><Link href={`/config/${def.key}/${r.id}/editar`}>Editar</Link></Button>
                      <form action={deactivateRowAction}>
                        <input type="hidden" name="__resource" value={def.key} />
                        <input type="hidden" name="id" value={String(r.id)} />
                        <Button variant="ghost" size="sm" type="submit" className="text-destructive hover:bg-destructive/10">Desativar</Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
