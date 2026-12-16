import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserComEscopo } from "@/lib/auth";
import { assertCan, can } from "@/lib/rbac";
import { formatBRL } from "@/lib/utils";
import { getReport } from "@/reports/registry";
import { Button, Card } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { ChevronLeft, FileSpreadsheet, FileDown } from "lucide-react";

export default async function RelatorioPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const def = getReport(key);
  if (!def) notFound();
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  // Antes não havia conferência nenhuma aqui: qualquer pessoa autenticada
  // abria o relatório da trilha e exportava a trilha inteira.
  await assertCan(s, def.permissao ?? "report:view");
  const { columns, rows } = await def.run(s.orgId, abrangencia);
  // os botões de arquivo só para quem pode exportar (a rota confere de novo)
  const exporta = await can(s, "report:export");

  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex flex-wrap items-center gap-3">
        <div>
          <Link href="/relatorios" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Relatórios
          </Link>
          <h1 className="text-xl font-bold">{def.label}</h1>
          <p className="text-sm text-muted-foreground">{rows.length} linha(s) · {def.description}</p>
        </div>
        <div className="ml-auto flex gap-2">
          {exporta && (
            <>
              <Button asChild variant="outline" size="sm"><a href={`/api/relatorios/${key}?format=csv`}><FileDown size={14} /> CSV</a></Button>
              <Button asChild variant="outline" size="sm"><a href={`/api/relatorios/${key}?format=xlsx`}><FileSpreadsheet size={14} /> XLSX</a></Button>
            </>
          )}
          <PrintButton />
        </div>
      </div>

      <div className="print-area">
        <h2 className="mb-2 hidden text-lg font-bold print:block">{def.label}</h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  {columns.map((c) => <th key={c.key} scope="col" className="px-3 py-2 font-medium">{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={columns.length} className="px-3 py-8 text-center text-muted-foreground">Sem dados.</td></tr>
                )}
                {rows.map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    {columns.map((c) => {
                      const ehDinheiro = def.moeda?.includes(c.key);
                      return (
                        <td key={c.key} className={ehDinheiro ? "px-3 py-2 text-right tabular-nums" : "px-3 py-2"}>
                          {ehDinheiro
                            ? formatBRL(r[c.key] as string | number | null)
                            : r[c.key] != null ? String(r[c.key]) : "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
