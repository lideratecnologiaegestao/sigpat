import { requireUser } from "@/lib/auth";
import { Card, Button, StatCard } from "@/components/ui";
import { Field, Input } from "@/components/form";
import { PrintButton } from "@/components/print-button";
import { prestacaoDeContas, dadosDaEntidade, posicaoImobilizado, ultimaCompetenciaFechada } from "@/modules/contabil";
import { PLANOS, REGIMES } from "@/db/planos-de-contas";

const BRL = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const ORIGEM: Record<string, string> = {
  compra: "Aquisição por compra",
  doacao: "Doação recebida (valor justo)",
  comodato: "Comodato",
  permuta: "Permuta",
  producao_propria: "Produção própria",
  outra: "Outras origens",
};

export default async function PrestacaoPage({
  searchParams,
}: { searchParams: Promise<{ de?: string; ate?: string }> }) {
  const s = await requireUser();
  const sp = await searchParams;
  // O período fecha no último mês apurado: usar dezembro por padrão mostraria
  // saldo zero sempre que o exercício ainda estiver em curso.
  const ultima = await ultimaCompetenciaFechada(s.orgId);
  const ate = /^\d{4}-\d{2}$/.test(sp.ate ?? "") ? sp.ate! : (ultima ?? `${new Date().getFullYear()}-12`);
  const de = /^\d{4}-\d{2}$/.test(sp.de ?? "") ? sp.de! : `${ate.slice(0, 4)}-01`;

  const [rel, ent, posicao] = await Promise.all([
    prestacaoDeContas(s.orgId, de, ate), dadosDaEntidade(s.orgId), posicaoImobilizado(s.orgId, ate),
  ]);

  const aquisicoesTotal = rel.aquisicoes.reduce((t, a) => t + a.valor, 0);
  const semFins = ["associacao", "fundacao", "igreja"].includes(ent?.natureza ?? "");
  const movimento = rel.saldoFinal.contabil - rel.saldoInicial.contabil;

  return (
    <div className="flex flex-col gap-4">
      <header className="somente-impressao mb-4 border-b pb-3">
        <h1 className="text-lg font-bold">{ent?.name}</h1>
        <p className="text-sm">Prestação de contas do ativo imobilizado — período de {de} a {ate}</p>
        <p className="text-xs">
          {PLANOS[ent?.natureza ?? "outra"]?.rotulo} · {REGIMES.find((r) => r.valor === ent?.regime)?.rotulo}
          {ent?.document && ` · CNPJ ${ent.document}`}
        </p>
      </header>

      <div className="no-print flex flex-wrap items-start gap-3">
        <div>
          <h1 className="text-xl font-bold">Prestação de contas — imobilizado</h1>
          <p className="text-sm text-muted-foreground">
            {ent?.name} · {PLANOS[ent?.natureza ?? "outra"]?.rotulo} · {REGIMES.find((r) => r.valor === ent?.regime)?.rotulo}
          </p>
        </div>
        <div className="ml-auto"><PrintButton /></div>
      </div>

      <Card className="no-print p-4">
        <form className="flex flex-wrap items-end gap-3">
          <Field label="De" htmlFor="de"><Input id="de" name="de" type="month" defaultValue={de} /></Field>
          <Field label="Até" htmlFor="ate"><Input id="ate" name="ate" type="month" defaultValue={ate} /></Field>
          <Button variant="outline" type="submit">Gerar</Button>
        </form>
        {posicao.itens === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            {ultima
              ? <>A competência {ate} não foi fechada — os saldos aparecem zerados. O último fechamento é {ultima}.</>
              : <>Nenhuma competência foi fechada ainda, então não há o que prestar contas.</>}
          </p>
        )}
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saldo inicial" value={BRL(rel.saldoInicial.contabil)} hint={`Posição em ${de} (mês anterior)`} />
        <StatCard label="Aquisições no período" value={BRL(aquisicoesTotal)} hint={`${rel.aquisicoes.reduce((t, a) => t + a.quantidade, 0)} bem(ns)`} />
        <StatCard label="Depreciação do período" value={BRL(rel.depreciacaoPeriodo)} hint="Despesa reconhecida" />
        <StatCard label="Saldo final" value={BRL(rel.saldoFinal.contabil)} hint={`${rel.saldoFinal.bens} bem(ns) em ${ate}`} />
      </div>

      <Card className="p-5">
        <h2 className="font-semibold">Movimentação do imobilizado</h2>
        <p className="text-sm text-muted-foreground">Como o saldo saiu de {de} e chegou a {ate}.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <tbody className="tabular-nums">
              <tr className="border-b">
                <td className="py-2">Saldo contábil inicial</td>
                <td className="py-2 text-right font-medium">{BRL(rel.saldoInicial.contabil)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">(+) Aquisições e incorporações</td>
                <td className="py-2 text-right text-green-600 dark:text-green-400">{BRL(aquisicoesTotal)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">(−) Depreciação do período</td>
                <td className="py-2 text-right text-destructive">({BRL(rel.depreciacaoPeriodo)})</td>
              </tr>
              <tr className="border-b-2 font-semibold">
                <td className="py-2">Saldo contábil final</td>
                <td className="py-2 text-right">{BRL(rel.saldoFinal.contabil)}</td>
              </tr>
              <tr>
                <td className="py-2 text-muted-foreground">Variação no período</td>
                <td className={`py-2 text-right font-medium ${movimento < 0 ? "text-destructive" : "text-green-600 dark:text-green-400"}`}>
                  {movimento >= 0 ? "+" : "−"}{BRL(Math.abs(movimento))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          A conta acima é gerencial e pode não bater exatamente com o saldo final quando um bem entrou
          e foi depreciado dentro do mesmo período, ou quando houve baixa. O saldo final é sempre o
          apurado no fechamento de {ate} — é ele que vale.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">Entradas por origem</h2>
            {semFins && (
              <p className="text-xs text-muted-foreground">
                Pela ITG 2002, doações de bens são reconhecidas pelo valor justo, em conta de receita.
              </p>
            )}
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Origem</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Qtd.</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rel.aquisicoes.length === 0 && (
                <tr><td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">Nenhuma entrada no período.</td></tr>
              )}
              {rel.aquisicoes.map((a) => (
                <tr key={a.origem} className="border-b last:border-0">
                  <td className="px-3 py-2">{ORIGEM[a.origem] ?? a.origem}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">{a.quantidade}</td>
                  <td className="px-3 py-2 text-right font-medium">{BRL(a.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">Composição em {ate}</h2>
            <p className="text-xs text-muted-foreground">Por conta do imobilizado.</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Conta</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Valor contábil</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">%</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {posicao.itens === 0 && (
                <tr><td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">Competência {ate} não fechada.</td></tr>
              )}
              {posicao.grupos.map((g) => (
                <tr key={g.codigo} className="border-b last:border-0">
                  <td className="px-3 py-2">{g.nome}</td>
                  <td className="px-3 py-2 text-right font-medium">{BRL(g.contabil)}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">
                    {posicao.totais.contabil > 0 ? `${((g.contabil / posicao.totais.contabil) * 100).toFixed(1)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        Documento gerado a partir dos fechamentos mensais registrados no SIGPAT. Os valores contábeis
        seguem o custo histórico menos depreciação (CPC 27 / ITG 2002). Confirme com a contabilidade
        da entidade antes de levar à assembleia, ao conselho fiscal ou ao órgão regulador.
      </p>

      <div className="somente-impressao quebra-evitar mt-12 grid grid-cols-2 gap-12 text-center text-sm">
        <div className="border-t pt-2">Responsável pelo patrimônio</div>
        <div className="border-t pt-2">Contador responsável — CRC</div>
      </div>
    </div>
  );
}
