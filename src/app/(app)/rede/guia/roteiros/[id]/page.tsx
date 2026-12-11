import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { roteiroDoManual } from "@/modules/guia";
import { nomeDaPlataformaDoGuia } from "@/conteudo/guia/categorias";
import { Alert, Badge, Card } from "@/components/ui";
import { CheckCircle2, ChevronLeft, Clock } from "lucide-react";
import { SeloDoRisco } from "../../selo";
import { CartaoDeConferencia } from "../../conferencia";

export default async function RoteiroPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const s = await requireUser();
  const achado = await roteiroDoManual(s.orgId, Number(id));
  if (!achado) notFound();
  const { roteiro: r, passos, outrasPlataformas, conferencia, historico } = achado;
  const podeConferir = await can(s, "network:execute");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede/guia/roteiros" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Roteiros
        </Link>
        <h1 className="text-xl font-bold">{r.title}</h1>
        <p className="text-sm text-muted-foreground">{r.description}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge>{nomeDaPlataformaDoGuia(r.platform)}</Badge>
          {r.change ? <Badge color="#d97706">Roteiro de mudança</Badge> : <Badge color="#64748b">Só consulta</Badge>}
          <SeloDoRisco risco={r.risk} />
          {conferencia.conferido
            ? <Badge color="#16a34a"><CheckCircle2 size={12} /> Conferido</Badge>
            : <Badge color="#9ca3af">Requer conferência</Badge>}
        </div>
      </div>

      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">Conferência registrada.</Alert>}
      {r.change && (
        <Alert tone="error">
          Este roteiro altera o equipamento. Leia todos os passos antes de começar, tenha um caminho de volta
          (console, outra sessão aberta) e salve a configuração só depois de conferir o resultado.
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <ol className="flex flex-col gap-3">
            {passos.map((p, i) => (
              <li key={i}>
                <Card className="flex flex-col gap-2 p-4">
                  <div className="flex flex-wrap items-start gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">{i + 1}</span>
                    <span className="font-medium">{p.titulo}</span>
                    <div className="ml-auto flex gap-1.5">
                      <SeloDoRisco risco={p.risco} />
                      {p.entradaDoGuia?.conferido && <Badge color="#16a34a"><CheckCircle2 size={12} /> Comando conferido</Badge>}
                    </div>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-muted px-3 py-2 font-mono text-sm">{p.comando}</pre>
                  {p.modelo && p.modelo !== p.comando && (
                    <details className="text-sm">
                      <summary className="cursor-pointer text-muted-foreground">Modelo com parâmetros</summary>
                      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-all rounded bg-muted px-3 py-2 font-mono text-sm">{p.modelo}</pre>
                    </details>
                  )}
                  {p.nota && <p className="text-sm">{p.nota}</p>}
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {p.esperaSegundos ? <span className="inline-flex items-center gap-1"><Clock size={12} /> Espere {p.esperaSegundos} s antes do próximo passo</span> : null}
                    {p.entradaDoGuia && <Link href={`/rede/guia/${p.entradaDoGuia.id}`} className="hover:underline">Ver o comando no guia (opções, avisos, base)</Link>}
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-4">
          {outrasPlataformas.length > 0 && (
            <Card className="flex flex-col gap-2 p-5">
              <h2 className="text-sm font-semibold">A mesma tarefa em outros equipamentos</h2>
              <div className="flex flex-wrap gap-1.5">
                {outrasPlataformas.map((o) => (
                  <Link key={o.id} href={`/rede/guia/roteiros/${o.id}`} className="rounded border px-2 py-0.5 text-xs hover:bg-muted">
                    {nomeDaPlataformaDoGuia(o.platform)}
                  </Link>
                ))}
              </div>
            </Card>
          )}
          <CartaoDeConferencia alvo="roteiro" id={r.id} conferencia={conferencia} historico={historico}
            hashAtual={r.contentHash} podeConferir={podeConferir} oQue="o roteiro" />
        </div>
      </div>
    </div>
  );
}
