import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Badge, Card } from "@/components/ui";
import { desempenhoCondutores, condutoresDisponiveis } from "@/modules/frota";
import { formatDateTime } from "@/lib/utils";
import { ChevronLeft, TriangleAlert } from "lucide-react";

export default async function CondutoresPage() {
  const s = await requireUser();
  const [desempenho, cadastro] = await Promise.all([
    desempenhoCondutores(s.orgId), condutoresDisponiveis(s.orgId),
  ]);
  const hoje = new Date();
  const comCnh = cadastro.pessoas.filter((p) => p.cnh || p.categoria || p.validade);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/frota" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Frota
        </Link>
        <h1 className="text-xl font-bold">Condutores</h1>
        <p className="text-sm text-muted-foreground">
          Desempenho apurado a partir das viagens concluídas. A nota vem da avaliação feita no retorno.
        </p>
      </div>

      <Card className="overflow-hidden">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Desempenho</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Condutor</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Viagens</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Km rodados</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Km por viagem</th>
                <th scope="col" className="px-3 py-2 font-medium">Nota média</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Com avaria</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {desempenho.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                  Nenhuma viagem concluída ainda.
                </td></tr>
              )}
              {desempenho.map((d) => (
                <tr key={`${d.condutorTipo}-${d.condutorId}`} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-medium">
                    {d.nome}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {d.condutorTipo === "user" ? "usuário" : "pessoa"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">{d.viagens}</td>
                  <td className="px-3 py-2 text-right">{d.km.toLocaleString("pt-BR")} km</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">
                    {d.viagens > 0 ? `${Math.round(d.km / d.viagens).toLocaleString("pt-BR")} km` : "—"}
                  </td>
                  <td className="px-3 py-2">
                    {d.notaMedia != null
                      ? <Badge color={d.notaMedia >= 4 ? "#16a34a" : d.notaMedia >= 3 ? "#d97706" : "#dc2626"}>
                          {d.notaMedia.toFixed(1)}/5
                        </Badge>
                      : <span className="text-xs text-muted-foreground">sem avaliação</span>}
                    {d.avaliadas > 0 && d.avaliadas < d.viagens && (
                      <span className="ml-1 text-xs text-muted-foreground">({d.avaliadas} de {d.viagens})</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {d.comAvaria > 0
                      ? <span className="font-medium text-destructive">{d.comAvaria}</span>
                      : <span className="text-muted-foreground">0</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b px-4 py-3">
          <h2 className="text-sm font-semibold">Habilitações</h2>
          <p className="text-xs text-muted-foreground">
            Cadastradas em <Link href="/pessoas" className="underline">Pessoas</Link>. A validade é copiada para a viagem no momento da saída.
          </p>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-3 py-2 font-medium">Pessoa</th>
              <th scope="col" className="px-3 py-2 font-medium">CNH</th>
              <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
              <th scope="col" className="px-3 py-2 font-medium">Validade</th>
            </tr>
          </thead>
          <tbody>
            {comCnh.length === 0 && (
              <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                Nenhuma habilitação cadastrada. Preencha CNH, categoria e validade no cadastro da pessoa.
              </td></tr>
            )}
            {comCnh.map((p) => {
              const vencida = p.validade != null && p.validade < hoje;
              return (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">{p.nome}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{p.cnh ?? "—"}</td>
                  <td className="px-3 py-2">{p.categoria ?? "—"}</td>
                  <td className="px-3 py-2 text-xs">
                    {p.validade ? formatDateTime(p.validade) : "—"}
                    {vencida && <Badge color="#dc2626"><TriangleAlert size={11} /> vencida</Badge>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
