import Link from "next/link";
import { and, eq, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { reportTemplates } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { REPORTS, getReport } from "@/reports/registry";
import { can } from "@/lib/rbac";
import { Button, Card } from "@/components/ui";
import { deleteTemplateAction } from "./construtor/actions";
import { FileBarChart, Wand2, Star } from "lucide-react";

export default async function RelatoriosPage() {
  const s = await requireUser();
  const templates = await db.select().from(reportTemplates)
    .where(and(eq(reportTemplates.organizationId, s.orgId), isNull(reportTemplates.deletedAt)))
    .orderBy(desc(reportTemplates.id));

  // Relatório que a pessoa não pode abrir também não entra no catálogo: um
  // cartão que só serve para dar "sem permissão" é convite frustrado.
  const catalogo = [];
  for (const r of Object.values(REPORTS)) {
    if (await can(s, r.permissao ?? "report:view")) catalogo.push(r);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Relatórios</h1>
          <p className="text-sm text-muted-foreground">Catálogo de relatórios. Exporte em CSV, XLSX ou PDF (impressão).</p>
        </div>
        <Button asChild className="ml-auto"><Link href="/relatorios/construtor"><Wand2 size={16} /> Construtor</Link></Button>
      </div>

      {templates.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold">Meus templates</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((t) => {
              const base = getReport(t.baseKey);
              return (
                <Card key={t.id} className="flex items-start gap-3 p-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><Star size={16} /></span>
                  <div className="min-w-0 flex-1">
                    <Link href={base ? `/relatorios/${t.baseKey}` : "/relatorios"} className="font-medium hover:underline">{t.name}</Link>
                    <div className="text-xs text-muted-foreground">Base: {base?.label ?? t.baseKey}{t.schedule ? ` · ${t.schedule}` : ""}</div>
                  </div>
                  <form action={deleteTemplateAction}><input type="hidden" name="id" value={t.id} /><Button variant="ghost" size="sm" className="text-destructive">×</Button></form>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-2 text-sm font-semibold">Catálogo</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {catalogo.map((r) => (
            <Link key={r.key} href={`/relatorios/${r.key}`}>
              <Card className="flex h-full items-start gap-3 p-4 transition-colors hover:bg-muted/50">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><FileBarChart size={18} /></span>
                <div>
                  <div className="font-medium">{r.label}</div>
                  <div className="text-xs text-muted-foreground">{r.description}</div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
