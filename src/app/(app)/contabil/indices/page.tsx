import { requireUser } from "@/lib/auth";
import { Card, Badge, Button, Alert } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { listarIndices, valoresDoIndice, comp } from "@/modules/contabil";
import { lancarIndiceAction } from "../actions";

export default async function IndicesPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string; i?: string }> }) {
  const s = await requireUser();
  const [indices, sp] = await Promise.all([listarIndices(s.orgId), searchParams]);
  const selecionado = Number(sp.i) || indices[0]?.id || 0;
  const valores = selecionado ? await valoresDoIndice(s.orgId, selecionado) : [];
  const atual = indices.find((i) => i.id === selecionado);
  const mesAnterior = (() => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return comp(d);
  })();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">Índices econômicos</h1>
        <p className="text-sm text-muted-foreground">
          O sistema não busca cotação externa: as variações mensais são lançadas aqui, com a fonte.
          Cada categoria de bem aponta para o índice adequado no plano de contas.
        </p>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Índice</th>
                <th scope="col" className="px-3 py-2 font-medium">Uso indicado</th>
                <th scope="col" className="px-3 py-2 font-medium">Lançamentos</th>
                <th scope="col" className="px-3 py-2 font-medium">Última competência</th>
              </tr>
            </thead>
            <tbody>
              {indices.map((i) => (
                <tr key={i.id} className={`border-b last:border-0 hover:bg-muted/40 ${i.id === selecionado ? "bg-accent/40" : ""}`}>
                  <td className="px-3 py-2 font-medium">
                    <a href={`/contabil/indices?i=${i.id}`} className="hover:underline">{i.codigo}</a>
                    <span className="ml-2 font-normal text-muted-foreground">{i.nome}</span>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{i.descricao}</td>
                  <td className="px-3 py-2 tabular-nums">{i.lancamentos}</td>
                  <td className="px-3 py-2">
                    {i.ultima ? <Badge color="#16a34a">{i.ultima}</Badge> : <Badge color="#d97706">sem lançamentos</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-[20rem_1fr]">
        <Card className="h-fit p-5">
          <h2 className="font-semibold">Lançar variação</h2>
          <form action={lancarIndiceAction} className="mt-3 flex flex-col gap-3">
            <Field label="Índice" htmlFor="indiceId" required>
              <Select id="indiceId" name="indiceId" defaultValue={selecionado || ""} required>
                {indices.map((i) => <option key={i.id} value={i.id}>{i.codigo} — {i.nome}</option>)}
              </Select>
            </Field>
            <Field label="Competência" htmlFor="competencia" required hint="Mês de referência da variação.">
              <Input id="competencia" name="competencia" type="month" defaultValue={mesAnterior} required />
            </Field>
            <Field label="Variação do mês (%)" htmlFor="variacao" required
              hint="Ex.: 0,45 para alta de 0,45%. Use sinal negativo para deflação.">
              <Input id="variacao" name="variacao" inputMode="decimal" placeholder="0,45" required />
            </Field>
            <Field label="Fonte" htmlFor="fonte" hint="IBGE, FGV, tabela FIPE…">
              <Input id="fonte" name="fonte" placeholder="IBGE — SIDRA 1737" />
            </Field>
            <div><Button type="submit">Lançar</Button></div>
          </form>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">{atual ? `Histórico — ${atual.codigo}` : "Histórico"}</h2>
            <p className="text-xs text-muted-foreground">
              Lançar de novo a mesma competência substitui o valor anterior (a troca fica na auditoria).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Competência</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Variação</th>
                  <th scope="col" className="px-3 py-2 font-medium">Fonte</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {valores.length === 0 && (
                  <tr><td colSpan={3} className="px-3 py-8 text-center text-muted-foreground">Nenhuma variação lançada para este índice.</td></tr>
                )}
                {valores.map((v) => {
                  const n = Number(v.variacao);
                  return (
                    <tr key={v.id} className="border-b last:border-0 hover:bg-muted/40">
                      <td className="px-3 py-2 font-medium">{v.competencia}</td>
                      <td className={`px-3 py-2 text-right font-medium ${n < 0 ? "text-destructive" : n > 0 ? "text-green-600 dark:text-green-400" : ""}`}>
                        {n > 0 ? "+" : ""}{n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}%
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{v.fonte ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
