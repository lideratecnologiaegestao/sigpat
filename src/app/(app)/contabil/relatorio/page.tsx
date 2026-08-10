import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Card, Badge, Button } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { relatorioValores, anosComFechamento, dadosDaEntidade, PERIODICIDADES, type Periodicidade } from "@/modules/contabil";
import { formatBRL } from "@/lib/utils";


export default async function RelatorioPage({
  searchParams,
}: { searchParams: Promise<{ ano?: string; p?: string }> }) {
  const s = await requireUser();
  const sp = await searchParams;
  const anos = await anosComFechamento(s.orgId);
  const anoAtual = new Date().getFullYear();
  const ano = Number(sp.ano) || anos[0] || anoAtual;
  const p = (PERIODICIDADES.find((x) => x.valor === sp.p)?.valor ?? "mensal") as Periodicidade;

  const [rel, ent] = await Promise.all([relatorioValores(s.orgId, ano, p), dadosDaEntidade(s.orgId)]);
  const fechados = rel.linhas.filter((l) => l.fechado);
  const primeiro = fechados[0];
  const ultimo = fechados[fechados.length - 1];
  const variacao = primeiro && ultimo && primeiro.contabil > 0
    ? ((ultimo.contabil - primeiro.contabil) / primeiro.contabil) * 100 : null;

  const anosOpcoes = [...new Set([anoAtual, ...anos, ano])].sort((a, b) => b - a);

  return (
    <div className="flex flex-col gap-4">
      <header className="somente-impressao mb-4 border-b pb-3">
        <h1 className="text-lg font-bold">{ent?.name}</h1>
        <p className="text-sm">
          Relação de bens com valores atuais — {PERIODICIDADES.find((x) => x.valor === p)?.rotulo.toLowerCase()} · exercício {ano}
        </p>
        {ent?.document && <p className="text-xs">CNPJ {ent.document}</p>}
      </header>

      <div className="no-print flex flex-wrap items-start gap-3">
        <div>
          <h1 className="text-xl font-bold">Bens com valores atuais</h1>
          <p className="text-sm text-muted-foreground">
            Evolução do imobilizado ao longo de {ano}. Cada linha é o saldo no fim do período.
          </p>
        </div>
        <div className="ml-auto"><PrintButton /></div>
      </div>

      <Card className="no-print flex flex-wrap items-center gap-2 p-3">
        <span className="text-sm font-medium">Periodicidade</span>
        {PERIODICIDADES.map((x) => (
          <Link key={x.valor} href={`/contabil/relatorio?ano=${ano}&p=${x.valor}`}
            className={`rounded-md border px-3 py-1.5 text-sm ${x.valor === p ? "border-primary bg-accent font-medium" : "hover:bg-muted"}`}>
            {x.rotulo}
          </Link>
        ))}
        <span className="ml-4 text-sm font-medium">Ano</span>
        {anosOpcoes.map((a) => (
          <Link key={a} href={`/contabil/relatorio?ano=${a}&p=${p}`}
            className={`rounded-md border px-3 py-1.5 text-sm ${a === ano ? "border-primary bg-accent font-medium" : "hover:bg-muted"}`}>
            {a}
          </Link>
        ))}
      </Card>

      {fechados.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhuma competência de {ano} foi fechada ainda.
          </p>
          <Button asChild size="sm" className="mt-3"><Link href="/contabil/fechamento">Ir para o fechamento</Link></Button>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Evolução {PERIODICIDADES.find((x) => x.valor === p)?.rotulo} do imobilizado em {ano}</caption>
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Período</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Bens</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Custo</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Depreciação do período</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Depreciação acumulada</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Valor contábil</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Valor atualizado</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {rel.linhas.map((l) => (
                    <tr key={l.competencia} className={`border-b last:border-0 ${l.fechado ? "hover:bg-muted/40" : "text-muted-foreground/50"}`}>
                      <td className="px-3 py-2 font-medium">
                        {l.fechado
                          ? <Link href={`/contabil/fechamento?competencia=${l.competencia}`} className="hover:underline">{l.rotulo}</Link>
                          : <>{l.rotulo} <span className="text-xs">(em aberto)</span></>}
                      </td>
                      <td className="px-3 py-2 text-right">{l.fechado ? l.bens : "—"}</td>
                      <td className="px-3 py-2 text-right">{l.fechado ? formatBRL(l.custo) : "—"}</td>
                      <td className="px-3 py-2 text-right">{l.fechado ? formatBRL(l.depreciacaoPeriodo) : "—"}</td>
                      <td className="px-3 py-2 text-right">{l.fechado ? `(${formatBRL(l.depAcum)})` : "—"}</td>
                      <td className="px-3 py-2 text-right font-medium">{l.fechado ? formatBRL(l.contabil) : "—"}</td>
                      <td className="px-3 py-2 text-right">{l.fechado ? formatBRL(l.atualizado) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {variacao != null && (
            <p className="text-sm text-muted-foreground">
              De {primeiro.rotulo} a {ultimo.rotulo}, o valor contábil{" "}
              {variacao < 0 ? "recuou" : "avançou"}{" "}
              <b className={variacao < 0 ? "text-destructive" : "text-green-600 dark:text-green-400"}>
                {Math.abs(variacao).toFixed(1)}%
              </b>. A diferença entre o valor contábil e o atualizado é o efeito da correção por índices
              — {formatBRL(ultimo.atualizado - ultimo.contabil)} no último período fechado.
            </p>
          )}

          {rel.detalhe && (
            <Card className="overflow-hidden">
              <div className="flex items-center gap-2 border-b px-4 py-3">
                <h2 className="font-semibold">Detalhamento por conta</h2>
                <Badge color="#2563eb">{rel.ultimoFechado}</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th scope="col" className="px-3 py-2 font-medium">Conta</th>
                      <th scope="col" className="px-3 py-2 font-medium text-right">Bens</th>
                      <th scope="col" className="px-3 py-2 font-medium text-right">Custo</th>
                      <th scope="col" className="px-3 py-2 font-medium text-right">Depreciação acumulada</th>
                      <th scope="col" className="px-3 py-2 font-medium text-right">Valor contábil</th>
                      <th scope="col" className="px-3 py-2 font-medium text-right">Valor atualizado</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {rel.detalhe.grupos.map((g) => (
                      <tr key={g.codigo} className="border-b last:border-0 hover:bg-muted/40">
                        <td className="px-3 py-2">
                          <span className="font-mono text-xs text-muted-foreground">{g.codigo}</span>{" "}
                          <span className="font-medium">{g.nome}</span>
                        </td>
                        <td className="px-3 py-2 text-right text-muted-foreground">{g.itens.length}</td>
                        <td className="px-3 py-2 text-right">{formatBRL(g.custo)}</td>
                        <td className="px-3 py-2 text-right text-destructive">({formatBRL(g.depAcum)})</td>
                        <td className="px-3 py-2 text-right font-medium">{formatBRL(g.contabil)}</td>
                        <td className="px-3 py-2 text-right text-muted-foreground">{formatBRL(g.atualizado)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 bg-muted/40 font-semibold">
                      <td className="px-3 py-2">Total</td>
                      <td className="px-3 py-2 text-right">{rel.detalhe.itens}</td>
                      <td className="px-3 py-2 text-right">{formatBRL(rel.detalhe.totais.custo)}</td>
                      <td className="px-3 py-2 text-right text-destructive">({formatBRL(rel.detalhe.totais.depAcum)})</td>
                      <td className="px-3 py-2 text-right">{formatBRL(rel.detalhe.totais.contabil)}</td>
                      <td className="px-3 py-2 text-right">{formatBRL(rel.detalhe.totais.atualizado)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
