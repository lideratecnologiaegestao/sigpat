import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { formatDateTime } from "@/lib/utils";
import { entradaDoGuia } from "@/modules/guia";
import { nomeDaCategoria, nomeDaPlataformaDoGuia } from "@/conteudo/guia/categorias";
import { DICA_DO_RISCO, type NivelDeRisco } from "@/lib/rede/risco";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Textarea } from "@/components/form";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { SeloDoRisco } from "../selo";
import { conferirEntradaAction } from "../actions";

const ORIGEM: Record<string, string> = {
  sistema: "Do sistema (traduzido)", equipe: "Da equipe", importado: "Importado",
};

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-sm font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}

function Codigo({ children }: { children: string }) {
  return <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-muted px-3 py-2 font-mono text-sm">{children}</pre>;
}

export default async function EntradaDoGuiaPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const s = await requireUser();
  const achada = await entradaDoGuia(s.orgId, Number(id));
  if (!achada) notFound();
  const { entrada: e, conferencia: c, historico } = achada;
  const d = e.details;
  const podeConferir = await can(s, "network:execute");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede/guia" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Guia de consulta
        </Link>
        <h1 className="text-xl font-bold">{e.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge>{nomeDaPlataformaDoGuia(e.platform)}</Badge>
          <Badge>{nomeDaCategoria(e.category)}</Badge>
          <SeloDoRisco risco={e.risk} />
          <Badge>{ORIGEM[e.source] ?? e.source}</Badge>
          {c.conferido
            ? <Badge color="#16a34a"><CheckCircle2 size={12} /> Conferido</Badge>
            : <Badge color="#9ca3af">Requer conferência</Badge>}
        </div>
      </div>

      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">Conferência registrada.</Alert>}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col gap-4 p-5 lg:col-span-2">
          <Bloco titulo="Comando"><Codigo>{e.command}</Codigo></Bloco>
          {e.template && <Bloco titulo="Modelo (com parâmetros)"><Codigo>{e.template}</Codigo></Bloco>}
          <p className="text-sm">{e.description}</p>
          <Alert tone={e.risk === "info" ? "info" : "error"}>{DICA_DO_RISCO[e.risk as NivelDeRisco] ?? ""}</Alert>
          {d.avisos?.length ? (
            <Bloco titulo="Cuidado">
              <ul className="list-disc pl-5 text-sm">{d.avisos.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </Bloco>
          ) : null}
          {d.sintaxe && <Bloco titulo="Sintaxe"><Codigo>{d.sintaxe}</Codigo></Bloco>}
          {d.parametros?.length ? (
            <Bloco titulo="Opções">
              <dl className="text-sm">
                {d.parametros.map((p, i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,12rem)_1fr] gap-3 border-b py-1.5 last:border-0">
                    <dt className="font-mono">{p.nome}</dt><dd>{p.descricao}</dd>
                  </div>
                ))}
              </dl>
            </Bloco>
          ) : null}
          {d.exemplos?.length ? (
            <Bloco titulo="Exemplos">
              {d.exemplos.map((x, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <Codigo>{x.comando}</Codigo>
                  <p className="text-sm text-muted-foreground">{x.descricao}</p>
                </div>
              ))}
            </Bloco>
          ) : null}
          {d.saida && <Bloco titulo="O que aparece"><p className="text-sm">{d.saida}</p></Bloco>}
          {d.conferir && <Bloco titulo="Como conferir o resultado"><Codigo>{d.conferir}</Codigo></Bloco>}
          {d.diferencas && <Bloco titulo="Diferenças entre versões"><p className="text-sm">{d.diferencas}</p></Bloco>}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-2 p-5 text-sm">
            {d.onde && <p><span className="text-muted-foreground">Onde digitar:</span> {d.onde}</p>}
            {d.privilegios && <p><span className="text-muted-foreground">Quem pode:</span> {d.privilegios}</p>}
            {d.compatibilidade && <p><span className="text-muted-foreground">Vale para:</span> {d.compatibilidade}</p>}
            {d.pacote && <p><span className="text-muted-foreground">Pacote:</span> <span className="font-mono">{d.pacote}</span></p>}
            {d.relacionados?.length ? <p><span className="text-muted-foreground">Veja também:</span> <span className="font-mono">{d.relacionados.join(", ")}</span></p> : null}
            {d.documentacao && <p><span className="text-muted-foreground">Documentação:</span> <span className="font-mono">{d.documentacao}</span></p>}
            {d.premissa && <p><span className="text-muted-foreground">Base deste comando:</span> {d.premissa}</p>}
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-sm font-semibold">Conferência da equipe</h2>
            {c.conferido
              ? <p className="text-sm">Conferido por <b>{c.por}</b> em {formatDateTime(c.em)}{c.nota ? `: ${c.nota}` : "."}</p>
              : c.mudou
                ? <p className="text-sm">O comando mudou depois da última conferência ({c.por}, {formatDateTime(c.em)}). Precisa ser conferido de novo.</p>
                : <p className="text-sm text-muted-foreground">Ninguém da equipe conferiu ainda. Teste num equipamento antes de usar em produção.</p>}
            {podeConferir && (
              <form action={conferirEntradaAction} className="flex flex-col gap-2">
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="conferido" value={c.conferido ? "0" : "1"} />
                <Field label={c.conferido ? "Por que desfazer? (opcional)" : "Onde testou? (opcional)"} htmlFor="nota">
                  <Textarea id="nota" name="nota" rows={2} maxLength={1000}
                    placeholder={c.conferido ? "" : "Ex.: Debian 12, servidor de arquivos"} />
                </Field>
                <div>
                  <Button type="submit" variant={c.conferido ? "outline" : "default"}>
                    {c.conferido ? "Desfazer a conferência" : "Marcar como conferido"}
                  </Button>
                </div>
              </form>
            )}
            {historico.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-muted-foreground">Histórico ({historico.length})</summary>
                <ul className="mt-2 flex flex-col gap-1">
                  {historico.map((h) => (
                    <li key={h.id}>
                      {formatDateTime(h.em)} — {h.por}: {h.status === "conferido" ? "conferiu" : "desfez a conferência"}
                      {h.contentHash !== e.contentHash ? " (outra versão do comando)" : ""}
                      {h.note ? ` — ${h.note}` : ""}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
