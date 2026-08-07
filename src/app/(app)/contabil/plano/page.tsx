import { requireUser } from "@/lib/auth";
import { Card, Badge, Button, Alert } from "@/components/ui";
import { Select } from "@/components/form";
import { listarContas, listarIndices, categoriasComVinculo, dadosDaEntidade } from "@/modules/contabil";
import { PLANOS } from "@/db/planos-de-contas";
import { vincularCategoriasAction, reinstalarPlanoAction, vincularCategoriaAction, definirIndiceDaContaAction } from "../actions";
import { Wand2, RefreshCw } from "lucide-react";

const GRUPO: Record<string, { rotulo: string; cor: string }> = {
  imobilizado: { rotulo: "Imobilizado", cor: "#2563eb" },
  depreciacao_acumulada: { rotulo: "Depreciação", cor: "#dc2626" },
  despesa_depreciacao: { rotulo: "Despesa", cor: "#d97706" },
  receita_doacao: { rotulo: "Receita", cor: "#16a34a" },
  patrimonio: { rotulo: "Patrimônio", cor: "#7c3aed" },
  outro: { rotulo: "—", cor: "#6b7280" },
};

export default async function PlanoPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const s = await requireUser();
  const [contas, indices, cats, ent, sp] = await Promise.all([
    listarContas(s.orgId), listarIndices(s.orgId), categoriasComVinculo(s.orgId), dadosDaEntidade(s.orgId), searchParams,
  ]);
  const analiticas = contas.filter((c) => c.permiteLancamento && c.grupo === "imobilizado");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <h1 className="text-xl font-bold">Plano de contas</h1>
          <p className="text-sm text-muted-foreground">
            Modelo <b>{PLANOS[ent?.natureza ?? "outra"]?.rotulo}</b> — {contas.length} conta(s).
            Só as analíticas recebem bens. O índice da conta vale para todo bem nela;
            a categoria, quando tem o seu, tem precedência.
          </p>
        </div>
        <form action={reinstalarPlanoAction} className="ml-auto">
          <Button variant="outline" size="sm" type="submit"><RefreshCw size={14} /> Conferir plano e índices</Button>
        </form>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Código</th>
                <th scope="col" className="px-3 py-2 font-medium">Conta</th>
                <th scope="col" className="px-3 py-2 font-medium">Grupo</th>
                <th scope="col" className="px-3 py-2 font-medium">Natureza</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Taxa a.a.</th>
                <th scope="col" className="px-3 py-2 font-medium">Índice de correção</th>
              </tr>
            </thead>
            <tbody>
              {contas.map((c) => {
                const nivel = c.codigo.split(".").length - 1;
                const g = GRUPO[c.grupo] ?? GRUPO.outro;
                const doImobilizado = c.permiteLancamento && c.grupo === "imobilizado";
                return (
                  <tr key={c.id} className={c.permiteLancamento ? "border-b last:border-0 hover:bg-muted/40" : "border-b bg-muted/20 font-semibold last:border-0"}>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{c.codigo}</td>
                    <td className="px-3 py-2" style={{ paddingLeft: `${0.75 + nivel * 1}rem` }}>{c.nome}</td>
                    <td className="px-3 py-2"><Badge color={g.cor}>{g.rotulo}</Badge></td>
                    <td className="px-3 py-2 text-muted-foreground">{c.natureza === "devedora" ? "Devedora" : "Credora"}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                      {c.taxaDepreciacaoAnual ? `${Number(c.taxaDepreciacaoAnual)}%` : "—"}
                    </td>
                    <td className="px-3 py-2">
                      {doImobilizado ? (
                        <form action={definirIndiceDaContaAction} className="flex items-center gap-1.5">
                          <input type="hidden" name="contaId" value={c.id} />
                          <Select name="indiceId" defaultValue={c.indiceId ?? ""} className="h-8 min-w-28 text-sm"
                            aria-label={`Índice da conta ${c.nome}`}>
                            <option value="">— nenhum —</option>
                            {indices.map((i) => <option key={i.id} value={i.id}>{i.codigo}</option>)}
                          </Select>
                          <Button variant="ghost" size="sm" type="submit">ok</Button>
                        </form>
                      ) : <span className="text-muted-foreground">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h2 className="font-semibold">Categorias × contas</h2>
            <p className="text-sm text-muted-foreground">
              O bem herda a conta e o índice da sua categoria quando não tem os seus próprios.
              É o que determina onde ele aparece no relatório e por qual índice é corrigido.
            </p>
          </div>
          <form action={vincularCategoriasAction} className="ml-auto">
            <Button variant="outline" size="sm" type="submit"><Wand2 size={14} /> Vincular automaticamente</Button>
          </form>
        </div>

        <Card className="mt-3 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                  <th scope="col" className="px-3 py-2 font-medium">Bens</th>
                  <th scope="col" className="px-3 py-2 font-medium">Conta do imobilizado</th>
                  <th scope="col" className="px-3 py-2 font-medium">Índice de correção</th>
                  <th scope="col" className="px-3 py-2 font-medium"><span className="sr-only">Salvar</span></th>
                </tr>
              </thead>
              <tbody>
                {cats.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">Nenhuma categoria cadastrada.</td></tr>
                )}
                {cats.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">
                      {c.parentId && <span className="mr-1 text-muted-foreground">↳</span>}{c.nome}
                    </td>
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{c.bens}</td>
                    <td colSpan={3} className="px-3 py-2">
                      <form action={vincularCategoriaAction} className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="categoriaId" value={c.id} />
                        <Select name="contaContabilId" defaultValue={c.contaId ?? ""} className="h-8 min-w-52 text-sm" aria-label={`Conta de ${c.nome}`}>
                          <option value="">— sem conta —</option>
                          {analiticas.map((a) => <option key={a.id} value={a.id}>{a.codigo} · {a.nome}</option>)}
                        </Select>
                        <Select name="indiceId" defaultValue={c.indiceId ?? ""} className="h-8 min-w-36 text-sm" aria-label={`Índice de ${c.nome}`}>
                          <option value="">— sem correção —</option>
                          {indices.map((i) => <option key={i.id} value={i.id}>{i.codigo}</option>)}
                        </Select>
                        <Button variant="outline" size="sm" type="submit">Salvar</Button>
                      </form>
                    </td>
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
