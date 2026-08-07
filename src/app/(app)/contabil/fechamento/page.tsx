import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Card, Badge, Button, Alert, StatCard } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { getOrgSettings } from "@/modules/org-settings";
import { listarFechamentos, posicaoImobilizado, pendenciasContabeis, comp, compAnterior } from "@/modules/contabil";
import { fecharCompetenciaAction } from "../actions";
import { AlertTriangle, Lock } from "lucide-react";

const BRL = (v: string | number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(v));

export default async function FechamentoPage({
  searchParams,
}: { searchParams: Promise<{ competencia?: string; ok?: string; erro?: string }> }) {
  const s = await requireUser();
  const sp = await searchParams;
  const competencia = /^\d{4}-\d{2}$/.test(sp.competencia ?? "") ? sp.competencia! : comp(new Date());

  const [fechs, posicao, pend, cfg] = await Promise.all([
    listarFechamentos(s.orgId), posicaoImobilizado(s.orgId, competencia),
    pendenciasContabeis(s.orgId), getOrgSettings(s.orgId),
  ]);
  const jaFechada = fechs.find((f) => f.competencia === competencia);
  const anteriorFechada = fechs.some((f) => f.competencia === compAnterior(competencia));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Fechamento de competência</h1>
        <p className="text-sm text-muted-foreground">
          Calcula a depreciação linear do mês sobre custo menos valor residual e acumula sobre o mês anterior.
          {cfg.reavaliacaoAutomatica
            ? " A reavaliação por índices está ligada: o valor gerencial também é corrigido."
            : " A reavaliação por índices está desligada nas preferências."}
        </p>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      <Card className="p-5">
        <form action={fecharCompetenciaAction} className="flex flex-wrap items-end gap-3">
          <Field label="Competência" htmlFor="competencia" required>
            <Input id="competencia" name="competencia" type="month" defaultValue={competencia} required />
          </Field>
          <Button type="submit">{jaFechada ? "Recalcular competência" : "Fechar competência"}</Button>
          {jaFechada && (
            <p className="text-sm text-muted-foreground">
              Já fechada em {new Date(jaFechada.createdAt!).toLocaleDateString("pt-BR")}. Recalcular substitui os valores.
            </p>
          )}
        </form>

        {!anteriorFechada && !jaFechada && (
          <p className="mt-3 flex items-start gap-2 rounded-md bg-amber-500/10 p-3 text-sm">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <span>
              A competência anterior ({compAnterior(competencia)}) ainda não foi fechada. O acumulado parte do zero —
              feche os meses em ordem para a depreciação acumulada ficar correta.
            </span>
          </p>
        )}

        {(pend.semCusto > 0 || pend.semVidaUtil > 0) && (
          <p className="mt-3 text-sm text-muted-foreground">
            {pend.semCusto} bem(ns) sem valor de entrada serão ignorados e {pend.semVidaUtil} sem vida útil não depreciarão.
            {" "}<Link href="/contabil" className="underline">Ver pendências</Link>.
          </p>
        )}
      </Card>

      {jaFechada && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Bens processados" value={jaFechada.bensProcessados} />
          <StatCard label="Depreciação do mês" value={BRL(jaFechada.totalDepreciacao)} />
          <StatCard label="Valor contábil" value={BRL(jaFechada.totalContabil)} hint="Vai ao Balanço" />
          <StatCard label="Valor atualizado" value={BRL(jaFechada.totalAtualizado)} hint="Gerencial" />
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <h2 className="font-semibold">Posição em {competencia}</h2>
          {jaFechada ? <Badge color="#16a34a"><Lock size={11} /> fechada</Badge> : <Badge color="#6b7280">em aberto</Badge>}
          <span className="ml-auto text-sm text-muted-foreground">{posicao.itens} bem(ns)</span>
        </div>

        {posicao.itens === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Nada apurado nesta competência. Use o botão acima para fechá-la.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Conta</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Bens</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Custo</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Depreciação do mês</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Depreciação acumulada</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Valor contábil</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Valor atualizado</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {posicao.grupos.map((g) => (
                  <tr key={g.codigo} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2">
                      <span className="font-mono text-xs text-muted-foreground">{g.codigo}</span>{" "}
                      <span className="font-medium">{g.nome}</span>
                    </td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{g.itens.length}</td>
                    <td className="px-3 py-2 text-right">{BRL(g.custo)}</td>
                    <td className="px-3 py-2 text-right">{BRL(g.depMes)}</td>
                    <td className="px-3 py-2 text-right text-destructive">({BRL(g.depAcum)})</td>
                    <td className="px-3 py-2 text-right font-medium">{BRL(g.contabil)}</td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{BRL(g.atualizado)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 bg-muted/40 font-semibold">
                  <td className="px-3 py-2">Total</td>
                  <td className="px-3 py-2 text-right">{posicao.itens}</td>
                  <td className="px-3 py-2 text-right">{BRL(posicao.totais.custo)}</td>
                  <td className="px-3 py-2 text-right">{BRL(posicao.totais.depMes)}</td>
                  <td className="px-3 py-2 text-right text-destructive">({BRL(posicao.totais.depAcum)})</td>
                  <td className="px-3 py-2 text-right">{BRL(posicao.totais.contabil)}</td>
                  <td className="px-3 py-2 text-right">{BRL(posicao.totais.atualizado)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
