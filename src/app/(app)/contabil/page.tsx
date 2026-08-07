import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Card, StatCard, Badge, Button } from "@/components/ui";
import {
  listarFechamentos, pendenciasContabeis, dadosDaEntidade, listarContas, listarIndices, comp,
} from "@/modules/contabil";
import { PLANOS, REGIMES } from "@/db/planos-de-contas";
import { AlertTriangle, CalendarDays, FileBarChart, ScrollText, TrendingUp } from "lucide-react";

const BRL = (v: string | number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(v));

export default async function ContabilPage() {
  const s = await requireUser();
  const [fechs, pend, ent, contas, indices] = await Promise.all([
    listarFechamentos(s.orgId), pendenciasContabeis(s.orgId), dadosDaEntidade(s.orgId),
    listarContas(s.orgId), listarIndices(s.orgId),
  ]);

  const ultimo = fechs[0];
  const mesAtual = comp(new Date());
  const analiticas = contas.filter((c) => c.permiteLancamento);
  const semLancamento = indices.filter((i) => i.lancamentos === 0).length;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Painel contábil</h1>
        <p className="text-sm text-muted-foreground">
          {ent?.name} — {PLANOS[ent?.natureza ?? "outra"]?.rotulo}
          {" · "}
          {REGIMES.find((r) => r.valor === ent?.regime)?.rotulo}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Último fechamento" value={ultimo?.competencia ?? "—"}
          hint={ultimo ? `${ultimo.bensProcessados} bem(ns) processado(s)` : "Nenhuma competência fechada"} />
        <StatCard label="Valor contábil" value={ultimo ? BRL(ultimo.totalContabil) : "—"}
          hint="Custo menos depreciação acumulada" />
        <StatCard label="Valor atualizado" value={ultimo ? BRL(ultimo.totalAtualizado) : "—"}
          hint="Gerencial, corrigido por índice" />
        <StatCard label="Depreciação do mês" value={ultimo ? BRL(ultimo.totalDepreciacao) : "—"}
          hint="Lançada na competência" />
      </div>

      {(pend.semCusto > 0 || pend.semVidaUtil > 0 || pend.semConta > 0) && (
        <Card className="border-amber-500/40 bg-amber-500/5 p-4">
          <h2 className="flex items-center gap-2 font-semibold"><AlertTriangle size={16} className="text-amber-600" /> Pendências de cadastro</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Bens sem estes dados entram no relatório com valor zero ou sem depreciação. De {pend.total} bem(ns) ativo(s):
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {pend.semCusto > 0 && <li>• <b>{pend.semCusto}</b> sem custo de aquisição nem valor justo — não geram valor contábil.</li>}
            {pend.semVidaUtil > 0 && <li>• <b>{pend.semVidaUtil}</b> sem vida útil em meses — não depreciam.</li>}
            {pend.semConta > 0 && <li>• <b>{pend.semConta}</b> sem conta contábil (nem na categoria) — caem em “Sem conta contábil”.</li>}
          </ul>
          <div className="mt-3 flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href="/ativos">Revisar bens</Link></Button>
            <Button asChild variant="outline" size="sm"><Link href="/contabil/plano">Vincular categorias</Link></Button>
          </div>
        </Card>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="flex items-center gap-2 font-semibold"><ScrollText size={16} /> Plano de contas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {contas.length} conta(s), sendo {analiticas.length} analítica(s) — as que recebem bens.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link href="/contabil/plano">Abrir plano</Link></Button>
        </Card>

        <Card className="p-4">
          <h2 className="flex items-center gap-2 font-semibold"><TrendingUp size={16} /> Índices</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {indices.length} índice(s) cadastrado(s).
            {semLancamento > 0 && <> <b>{semLancamento}</b> ainda sem nenhuma variação lançada.</>}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link href="/contabil/indices">Lançar variações</Link></Button>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="flex items-center gap-2 font-semibold"><CalendarDays size={16} /> Fechamentos</h2>
          <div className="ml-auto flex gap-2">
            <Button asChild size="sm"><Link href={`/contabil/fechamento?competencia=${mesAtual}`}>Fechar {mesAtual}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link href="/contabil/relatorio"><FileBarChart size={14} /> Relatório</Link></Button>
          </div>
        </div>

        {fechs.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Nenhuma competência fechada ainda. O fechamento calcula a depreciação do mês e,
            se a reavaliação estiver ligada, corrige os valores pelos índices.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Competência</th>
                  <th scope="col" className="px-3 py-2 font-medium">Bens</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Depreciação</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Valor contábil</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Valor atualizado</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {fechs.slice(0, 12).map((f) => (
                  <tr key={f.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">
                      <Link href={`/contabil/fechamento?competencia=${f.competencia}`} className="hover:underline">{f.competencia}</Link>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{f.bensProcessados}</td>
                    <td className="px-3 py-2 text-right">{BRL(f.totalDepreciacao)}</td>
                    <td className="px-3 py-2 text-right font-medium">{BRL(f.totalContabil)}</td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{BRL(f.totalAtualizado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground">
        <Badge color="#6b7280">Nota</Badge>{" "}
        O <b>valor contábil</b> (custo − depreciação acumulada) é a figura que vai ao Balanço, conforme o CPC 27.
        O <b>valor atualizado</b> por índices é gerencial: a Lei 11.638/07 extinguiu a reavaliação espontânea de
        ativos na escrituração, então ele serve para seguro, reposição e gestão — não substitui o valor contábil.
        Confirme o plano de contas e as taxas com o contador da entidade.
      </p>
    </div>
  );
}
