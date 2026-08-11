import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { contextoAtivo, locaisDaFilial } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { arvoreDeCategorias } from "@/modules/catalogo";
import {
  bensDisponiveis, bensEmprestados, emprestimosEncerrados, resumoEmprestimos, nomeDoResponsavel,
} from "@/modules/loans";
import { Alert, Badge, Button, Card, StatCard } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { HandCoins, PackageCheck, Undo2, Search, FileText, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

const COND: Record<string, string> = {
  good: "Bom", fair: "Regular", damaged: "Danificado", repair: "Em reparo", discard: "Para descarte",
};

type Params = {
  vista?: string; busca?: string; cat?: string; sub?: string;
  ok?: string; erro?: string; termo?: string;
  /** `1` = mostrar toda a área de atuação, e não só a unidade do cabeçalho. */
  todas?: string;
};

export default async function EmprestimosPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const vista = sp.vista === "emprestados" || sp.vista === "encerrados" ? sp.vista : "disponiveis";
  const filtro = {
    busca: sp.busca ?? null,
    categoryId: sp.cat ? Number(sp.cat) : null,
    subcategoryId: sp.sub ? Number(sp.sub) : null,
  };

  /*
   * Empréstimo é operação de balcão: quem atende numa congregação entrega o que
   * está ali. Por isso a lista começa na unidade do cabeçalho — e diz que
   * começou, com um clique para abrir toda a área.
   */
  const contexto = await contextoAtivo(s, abrangencia);
  const soDaUnidade = sp.todas !== "1" && contexto.locationId != null;
  const unidade = soDaUnidade
    ? (await locaisDaFilial(s.orgId, contexto.locationId!)).map((l) => l.id)
    : null;
  const alcance = { ...filtro, escopo: abrangencia, unidade };

  const [resumo, categorias] = await Promise.all([
    resumoEmprestimos(s.orgId, abrangencia, unidade),
    arvoreDeCategorias(s.orgId, "asset"),
  ]);
  const disponiveis = vista === "disponiveis" ? await bensDisponiveis(s.orgId, alcance) : [];
  const emprestados = vista === "emprestados" ? await bensEmprestados(s.orgId, alcance) : [];
  const encerrados = vista === "encerrados" ? await emprestimosEncerrados(s.orgId, abrangencia) : [];

  const aba = (chave: string, rotulo: string, n?: number) => {
    const qs = new URLSearchParams();
    if (chave !== "disponiveis") qs.set("vista", chave);
    if (sp.busca) qs.set("busca", sp.busca);
    if (sp.cat) qs.set("cat", sp.cat);
    if (sp.todas === "1") qs.set("todas", "1");
    return (
      <Button key={chave} asChild variant={vista === chave ? "default" : "outline"} size="sm">
        <Link href={`/emprestimos${qs.toString() ? `?${qs}` : ""}`}>
          {rotulo}{n != null && <span className="ml-1 tabular-nums opacity-80">({n})</span>}
        </Link>
      </Button>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && (
        <Alert tone="success">
          {sp.ok}
          {sp.termo && (
            <> <a href={`/api/termos/${sp.termo}/pdf`} target="_blank" rel="noopener noreferrer"
              className="font-medium underline underline-offset-2">Abrir o termo em PDF</a>.</>
          )}
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-bold">Empréstimos</h1>
          <p className="text-sm text-muted-foreground">Saída e devolução de bens sob responsabilidade.</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button asChild variant="outline"><Link href="/emprestimos/devolucao"><Undo2 size={16} /> Registrar devolução</Link></Button>
          <Button asChild><Link href="/emprestimos/novo"><HandCoins size={16} /> Novo empréstimo</Link></Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Disponíveis" value={resumo.disponiveis} hint="liberados e livres" />
        <StatCard label="Emprestados" value={resumo.emprestados} hint="em poder de alguém" />
        <StatCard label="Em atraso" value={resumo.atrasados} hint="passaram da devolução prevista" />
      </div>

      <div className="flex flex-wrap gap-2">
        {aba("disponiveis", "Disponíveis", resumo.disponiveis)}
        {aba("emprestados", "Emprestados", resumo.emprestados)}
        {aba("encerrados", "Já devolvidos")}
      </div>

      {vista !== "encerrados" && (
        <FiltroDeUnidade
          unidade={contexto.localNome}
          ativo={soDaUnidade}
          caminho="/emprestimos"
          params={{ vista: sp.vista, busca: sp.busca, cat: sp.cat, sub: sp.sub }}
        />
      )}

      {vista !== "encerrados" && (
        <Card className="p-3">
          <form className="flex flex-wrap items-end gap-2">
            {sp.todas === "1" && <input type="hidden" name="todas" value="1" />}
            {vista !== "disponiveis" && <input type="hidden" name="vista" value={vista} />}
            <label className="flex flex-1 flex-col gap-1 text-sm sm:max-w-xs">
              <span className="font-medium">Buscar</span>
              <input name="busca" defaultValue={sp.busca ?? ""} placeholder="Patrimônio, nome ou série"
                className="h-9 rounded-md border bg-background px-3 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">Categoria</span>
              <select name="cat" defaultValue={sp.cat ?? ""} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="">Todas</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">Subcategoria</span>
              <select name="sub" defaultValue={sp.sub ?? ""} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="">Todas</option>
                {categorias.flatMap((c) => c.subcategorias.map((x) => (
                  <option key={x.id} value={x.id}>{c.name} › {x.name}</option>
                )))}
              </select>
            </label>
            <Button type="submit" variant="outline"><Search size={15} /> Filtrar</Button>
            {(sp.busca || sp.cat || sp.sub) && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/emprestimos${vista !== "disponiveis" ? `?vista=${vista}` : ""}`}>Limpar</Link>
              </Button>
            )}
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {vista === "disponiveis" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Patrimônio</th>
                  <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                  <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                  <th scope="col" className="px-3 py-2 font-medium">Marca / modelo</th>
                  <th scope="col" className="px-3 py-2 font-medium">Local</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {disponiveis.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                    <PackageCheck className="mx-auto mb-2 opacity-50" />
                    Nenhum bem disponível com esses filtros. Lembre-se: só aparecem os marcados como emprestáveis.
                  </td></tr>
                )}
                {disponiveis.map((r) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono text-xs">
                      <Link href={`/ativos/${r.id}`} className="text-primary hover:underline">{r.tag}</Link>
                    </td>
                    <td className="px-3 py-2 font-medium">{r.name}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {r.categoria ?? "—"}{r.subcategoria && <span className="text-xs"> › {r.subcategoria}</span>}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{[r.marca, r.modelo].filter(Boolean).join(" ") || "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.local ?? "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <Button asChild size="sm"><Link href={`/emprestimos/novo?bem=${r.id}`}>Emprestar</Link></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {vista === "emprestados" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Patrimônio</th>
                  <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                  <th scope="col" className="px-3 py-2 font-medium">Com quem está</th>
                  <th scope="col" className="px-3 py-2 font-medium">Saiu em</th>
                  <th scope="col" className="px-3 py-2 font-medium">Devolução prevista</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {emprestados.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                    <HandCoins className="mx-auto mb-2 opacity-50" /> Nenhum bem emprestado no momento.
                  </td></tr>
                )}
                {emprestados.map((r) => {
                  const atrasado = r.previsto ? new Date(r.previsto) < new Date() : false;
                  return (
                    <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                      <td className="px-3 py-2 font-mono text-xs">
                        <Link href={`/ativos/${r.id}`} className="text-primary hover:underline">{r.tag}</Link>
                      </td>
                      <td className="px-3 py-2 font-medium">{r.name}</td>
                      <td className="px-3 py-2">{nomeDoResponsavel(r) ?? "—"}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{r.saiuEm ? formatDateTime(r.saiuEm) : "—"}</td>
                      <td className="px-3 py-2 text-xs">
                        {r.previsto
                          ? <span className={atrasado ? "inline-flex items-center gap-1 font-medium text-destructive" : "text-muted-foreground"}>
                              {atrasado && <AlertTriangle size={13} />}{formatDateTime(r.previsto)}
                            </span>
                          : <span className="text-muted-foreground">sem prazo</span>}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/emprestimos/devolucao?bem=${r.id}`}><Undo2 size={14} /> Devolver</Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {vista === "encerrados" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Patrimônio</th>
                  <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                  <th scope="col" className="px-3 py-2 font-medium">Responsável</th>
                  <th scope="col" className="px-3 py-2 font-medium">Entregue</th>
                  <th scope="col" className="px-3 py-2 font-medium">Devolvido</th>
                  <th scope="col" className="px-3 py-2 font-medium">Estado</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Termo</th>
                </tr>
              </thead>
              <tbody>
                {encerrados.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                    Nenhum empréstimo encerrado ainda.
                  </td></tr>
                )}
                {encerrados.map((r) => (
                  <tr key={r.acceptanceId} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono text-xs">
                      <Link href={`/ativos/${r.assetId}`} className="text-primary hover:underline">{r.tag}</Link>
                    </td>
                    <td className="px-3 py-2 font-medium">{r.name}</td>
                    <td className="px-3 py-2">{r.pessoa ?? "—"}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{r.entregueEm ? formatDateTime(r.entregueEm) : "—"}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{r.devolvidoEm ? formatDateTime(r.devolvidoEm) : "—"}</td>
                    <td className="px-3 py-2">{r.estado ? <Badge color="#2563eb">{COND[r.estado] ?? r.estado}</Badge> : "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <Button asChild variant="ghost" size="sm">
                        <a href={`/api/termos/${r.acceptanceId}/pdf`} target="_blank" rel="noopener noreferrer">
                          <FileText size={14} /> PDF
                        </a>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
