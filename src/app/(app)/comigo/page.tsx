import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Textarea } from "@/components/form";
import { formatDate } from "@/lib/utils";
import { identidadeDe, itensComigo, meusTermos, minhasSolicitacoes } from "@/modules/comigo";
import { createRequestAction } from "../solicitacoes/actions";
import { FileText, HandHeart, Inbox } from "lucide-react";

const SITUACAO: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "#d97706" },
  approved: { label: "Aprovada", color: "#16a34a" },
  denied: { label: "Negada", color: "#dc2626" },
  fulfilled: { label: "Atendida", color: "#2563eb" },
  canceled: { label: "Cancelada", color: "#6b7280" },
};

/**
 * "Comigo" (PERF-06): o que está com a pessoa, os termos dela e as
 * solicitações dela. É a tela do Colaborador, que não tem permissão de módulo
 * nenhuma — e serve a todo mundo, porque todo mundo tem coisa consigo.
 */
export default async function ComigoPage({
  searchParams,
}: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const s = await requireUser();
  const sp = await searchParams;
  const eu = await identidadeDe(s.orgId, s.userId);
  const [itens, termos, pedidos] = await Promise.all([
    itensComigo(s.orgId, eu), meusTermos(s.orgId, eu), minhasSolicitacoes(s.orgId, s.userId),
  ]);
  const hoje = new Date();
  const total = itens.bens.length + itens.conjuntos.length + itens.avulsos.length;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold"><HandHeart size={20} /> Comigo</h1>
        <p className="text-sm text-muted-foreground">
          O que está sob a sua responsabilidade, os termos que você assinou e os seus pedidos.
        </p>
      </div>

      {sp.ok && <Alert tone="success">{sp.ok}</Alert>}
      {sp.erro && <Alert>{sp.erro}</Alert>}

      <Card className="overflow-hidden p-0">
        <div className="border-b px-4 py-3">
          <h2 className="font-semibold">Itens com você ({total})</h2>
        </div>
        {total === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">Nenhum item está com você agora.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Item</th>
                  <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                  <th scope="col" className="px-3 py-2 font-medium">Desde</th>
                  <th scope="col" className="px-3 py-2 font-medium">Devolver até</th>
                </tr>
              </thead>
              <tbody>
                {itens.bens.map((b) => (
                  <tr key={`b${b.id}`} className="border-b last:border-0">
                    <td className="px-3 py-2">{b.nome}{b.etiqueta && <span className="ml-1 text-muted-foreground">· {b.etiqueta}</span>}</td>
                    <td className="px-3 py-2">Bem</td>
                    <td className="px-3 py-2">{formatDate(b.desde)}</td>
                    <td className="px-3 py-2">
                      {b.devolverAte ? (
                        <span className={b.devolverAte < hoje ? "font-medium text-destructive" : ""}>
                          {formatDate(b.devolverAte)}{b.devolverAte < hoje ? " (atrasado)" : ""}
                        </span>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
                {itens.conjuntos.map((k) => (
                  <tr key={`k${k.id}`} className="border-b last:border-0">
                    <td className="px-3 py-2">{k.nome}{k.codigo && <span className="ml-1 text-muted-foreground">· {k.codigo}</span>}</td>
                    <td className="px-3 py-2">Kit</td>
                    <td className="px-3 py-2">{formatDate(k.desde)}</td>
                    <td className="px-3 py-2">{k.devolverAte ? formatDate(k.devolverAte) : "—"}</td>
                  </tr>
                ))}
                {itens.avulsos.map((a) => (
                  <tr key={`a${a.id}`} className="border-b last:border-0">
                    <td className="px-3 py-2">{a.nome}</td>
                    <td className="px-3 py-2">Acessório</td>
                    <td className="px-3 py-2">{formatDate(a.desde)}</td>
                    <td className="px-3 py-2">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b px-4 py-3">
            <h2 className="flex items-center gap-2 font-semibold"><FileText size={16} /> Seus termos</h2>
          </div>
          {termos.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted-foreground">Nenhum termo em seu nome.</p>
          ) : (
            <ul className="divide-y text-sm">
              {termos.map((t) => (
                <li key={t.id} className="flex items-center gap-2 px-4 py-2">
                  <span className="min-w-0 flex-1 truncate">
                    {t.item ?? `Item #${t.itemId}`}{t.etiqueta && <span className="text-muted-foreground"> · {t.etiqueta}</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t.recusadoEm ? "recusado" : t.aceitoEm ? formatDate(t.aceitoEm) : "pendente"}
                  </span>
                  <Button asChild variant="outline" size="sm"><Link href={`/termos/${t.id}`}>Abrir</Link></Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b px-4 py-3">
            <h2 className="flex items-center gap-2 font-semibold"><Inbox size={16} /> Suas solicitações</h2>
          </div>
          {pedidos.length > 0 && (
            <ul className="divide-y border-b text-sm">
              {pedidos.map((p) => (
                <li key={p.id} className="flex items-center gap-2 px-4 py-2">
                  <span className="min-w-0 flex-1 truncate">{p.qty}× {p.item}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(p.em)}</span>
                  <Badge color={SITUACAO[p.status]?.color}>{SITUACAO[p.status]?.label ?? p.status}</Badge>
                </li>
              ))}
            </ul>
          )}
          <form action={createRequestAction} className="flex flex-col gap-3 p-4">
            <input type="hidden" name="volta" value="/comigo" />
            <Field label="Do que você precisa?" htmlFor="itemName" required>
              <Input id="itemName" name="itemName" required placeholder="Ex.: cadeira para a sala 3" />
            </Field>
            <Field label="Quantidade" htmlFor="qty"><Input id="qty" name="qty" type="number" min="1" defaultValue="1" /></Field>
            <Field label="Para quê" htmlFor="reason"><Textarea id="reason" name="reason" /></Field>
            <div><Button type="submit">Enviar pedido</Button></div>
          </form>
        </Card>
      </div>
    </div>
  );
}
