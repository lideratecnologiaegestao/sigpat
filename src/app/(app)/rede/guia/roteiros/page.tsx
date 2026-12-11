import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listarRoteiros, type FiltroDeRoteiros } from "@/modules/guia";
import { PLATAFORMAS_DE_REDE } from "@/conteudo/guia/nucleo";
import { nomeDaPlataformaDoGuia } from "@/conteudo/guia/categorias";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Select } from "@/components/form";
import { CheckCircle2, ChevronLeft, ListChecks } from "lucide-react";
import { SeloDoRisco } from "../selo";

/**
 * Roteiros do Manual de TI (FR-06): o passo a passo de uma tarefa. Cada tarefa
 * aparece uma vez, com as plataformas que a têm; o roteiro de MUDANÇA (algum
 * passo altera o equipamento) vem marcado como tal.
 */
export default async function RoteirosPage({
  searchParams,
}: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const s = await requireUser();
  const filtro: FiltroDeRoteiros = {
    tipo: sp.tipo === "switch" || sp.tipo === "linux" ? sp.tipo : undefined,
    plataforma: sp.plataforma || undefined,
    natureza: sp.natureza === "mudanca" || sp.natureza === "consulta" ? sp.natureza : undefined,
  };
  const roteiros = await listarRoteiros(s.orgId, filtro);

  // uma tarefa, várias plataformas
  const tarefas = new Map<string, typeof roteiros>();
  for (const r of roteiros) {
    const k = `${r.kind}:${r.task}`;
    tarefas.set(k, [...(tarefas.get(k) ?? []), r]);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede/guia" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Manual de TI
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><ListChecks size={20} /> Roteiros</h1>
        <p className="text-sm text-muted-foreground">
          O passo a passo das tarefas comuns, na sintaxe de cada equipamento. Os de <b>mudança</b> alteram o
          equipamento: leia os passos antes, tenha acesso pelo console se algo der errado e salve só depois de conferir.
        </p>
      </div>

      <Card className="p-4">
        <form className="grid gap-3 md:grid-cols-4">
          <Select name="tipo" defaultValue={filtro.tipo ?? ""} aria-label="Tipo">
            <option value="">Redes e Linux</option>
            <option value="switch">Redes (switches e firewalls)</option>
            <option value="linux">Linux</option>
          </Select>
          <Select name="plataforma" defaultValue={filtro.plataforma ?? ""} aria-label="Plataforma">
            <option value="">Todas as plataformas</option>
            {PLATAFORMAS_DE_REDE.map((p) => <option key={p} value={p}>{nomeDaPlataformaDoGuia(p)}</option>)}
            <option value="linux">Linux</option>
          </Select>
          <Select name="natureza" defaultValue={filtro.natureza ?? ""} aria-label="Natureza">
            <option value="">Consulta e mudança</option>
            <option value="consulta">Só consulta</option>
            <option value="mudanca">Mudança</option>
          </Select>
          <Button type="submit" variant="outline">Filtrar</Button>
        </form>
      </Card>

      {roteiros.length === 0
        ? <Alert tone="info">Nenhum roteiro com esses filtros.</Alert>
        : <p className="text-sm text-muted-foreground">{tarefas.size} tarefa(s), {roteiros.length} roteiro(s).</p>}

      <div className="grid gap-2 md:grid-cols-2">
        {[...tarefas.values()].map((rs) => {
          const r = rs[0];
          const unico = rs.length === 1;
          return (
            <Card key={`${r.kind}:${r.task}`} className="flex flex-col gap-2 p-4">
              <div className="flex flex-wrap items-start gap-2">
                {unico
                  ? <Link href={`/rede/guia/roteiros/${r.id}`} className="font-medium hover:underline">{r.title}</Link>
                  : <span className="font-medium">{r.title}</span>}
                <div className="ml-auto flex gap-1.5">
                  {r.change ? <Badge color="#d97706">Mudança</Badge> : <Badge color="#64748b">Só consulta</Badge>}
                  {unico && <SeloDoRisco risco={r.risk} />}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{r.description}</p>
              {!unico && (
                <div className="flex flex-wrap gap-1.5">
                  {rs.map((x) => (
                    <Link key={x.id} href={`/rede/guia/roteiros/${x.id}`}
                      className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs hover:bg-muted">
                      {nomeDaPlataformaDoGuia(x.platform)}
                      {x.conferencia.conferido && <CheckCircle2 size={12} className="text-green-600" aria-label="conferido" />}
                    </Link>
                  ))}
                </div>
              )}
              {unico && r.conferencia.conferido && (
                <div><Badge color="#16a34a"><CheckCircle2 size={12} /> Conferido</Badge></div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
