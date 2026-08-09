import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { listarKits } from "@/modules/kits";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { consumableFormOptions } from "@/modules/lookups";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { criarKitAction } from "./actions";
import { Boxes, PackageCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function KitsPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const [lista, categorias, opcoes] = await Promise.all([
    listarKits(s.orgId, abrangencia),
    arvoreDeCategorias(s.orgId, "asset"),
    consumableFormOptions(s.orgId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <h1 className="text-xl font-bold">Kits</h1>
        <p className="text-sm text-muted-foreground">
          Conjuntos que saem e voltam juntos — kit de microfone, de guitarra, de som.
          Cada kit tem código próprio e pode ser emprestado e inventariado por inteiro.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Código</th>
                    <th scope="col" className="px-3 py-2 font-medium">Kit</th>
                    <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Itens</th>
                    <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                    <th scope="col" className="px-3 py-2 font-medium">Último inventário</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                      <Boxes className="mx-auto mb-2 opacity-50" /> Nenhum kit. Monte o primeiro ao lado.
                    </td></tr>
                  )}
                  {lista.map((k) => (
                    <tr key={k.id} className="border-b last:border-0 hover:bg-muted/40">
                      <td className="px-3 py-2 font-mono text-xs">
                        <Link href={`/kits/${k.id}`} className="text-primary hover:underline">{k.codigo ?? "—"}</Link>
                      </td>
                      <td className="px-3 py-2 font-medium">
                        <Link href={`/kits/${k.id}`} className="hover:underline">{k.name}</Link>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{k.categoria ?? "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{Number(k.itens)}</td>
                      <td className="px-3 py-2">
                        {!k.loanable
                          ? <Badge color="#6b7280">não emprestável</Badge>
                          : Number(k.fora) > 0
                            ? <Badge color="#d97706">{Number(k.fora)} fora</Badge>
                            : <Badge color="#16a34a">completo</Badge>}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {k.lastInventoryAt
                          ? <span className="text-muted-foreground">{formatDateTime(k.lastInventoryAt)}</span>
                          : <Badge color="#d97706">nunca</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><PackageCheck size={16} /> Novo kit</h2>
          <form action={criarKitAction} className="flex flex-col gap-3">
            <Field label="Nome" htmlFor="name" required>
              <Input id="name" name="name" required placeholder="Ex.: Kit de microfone sem fio" />
            </Field>
            <Field label="Código" htmlFor="codigo" hint="Em branco gera KIT-#### automaticamente.">
              <Input id="codigo" name="codigo" placeholder="KIT-0001" />
            </Field>
            <Field label="Categoria" htmlFor="categoryId">
              <Select id="categoryId" name="categoryId" defaultValue="">
                <option value="">—</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Local de guarda" htmlFor="locationId">
              <Select id="locationId" name="locationId" defaultValue="">
                <option value="">—</option>
                {opcoes.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            <Field label="Observações" htmlFor="notes"><Textarea id="notes" name="notes" rows={2} /></Field>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="loanable" defaultChecked className="mt-1 h-4 w-4" />
              <span>Pode ser emprestado</span>
            </label>
            <Button type="submit">Criar kit</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
