import Link from "next/link";
import { and, eq, inArray, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { accessories, categories, locations } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { escopoDe_ } from "@/modules/escopo";
import { recorteDaUnidade } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { getOrgSettings } from "@/modules/org-settings";
import { consumableFormOptions } from "@/modules/lookups";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { Paginacao } from "@/components/pagination";
import { PAGE_SIZE, offsetFor, pageFrom } from "@/lib/paginate";
import { criarAcessorioAction } from "./actions";
import { Headphones, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AcessoriosPage({ searchParams }: { searchParams: Promise<{ page?: string; todas?: string; ok?: string; erro?: string }> }) {
  const { page: pageParam, ok, erro, todas } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const page = pageFrom(pageParam);
  const settings = await getOrgSettings(s.orgId);
  // o recorte do grupo entra aqui: quem só responde por uma filial
  // não vê o que é das outras
  // Estoque fica numa prateleira: a lista começa pela unidade do cabeçalho.
  const { contexto, soDaUnidade, unidade } = await recorteDaUnidade(s, abrangencia, todas);
  const escopo = and(eq(accessories.organizationId, s.orgId), isNull(accessories.deletedAt),
    escopoDe_.accessories(abrangencia),
    unidade?.length ? inArray(accessories.locationId, unidade) : undefined);

  const [rows, [{ total }], opcoes] = await Promise.all([
    db.select({
      id: accessories.id, name: accessories.name, modelNumber: accessories.modelNumber,
      qty: accessories.qty, minQty: accessories.minQty, cost: accessories.purchaseCost,
      category: categories.name, location: locations.name,
      emUso: sql<number>`(
        select count(*) from accessory_checkouts ac
        where ac.accessory_id = ${accessories.id} and ac.checked_in_at is null and ac.deleted_at is null
      )::int`,
    })
      .from(accessories)
      .leftJoin(categories, eq(categories.id, accessories.categoryId))
      .leftJoin(locations, eq(locations.id, accessories.locationId))
      .where(escopo)
      .orderBy(desc(accessories.id))
      .limit(PAGE_SIZE).offset(offsetFor(page)),
    db.select({ total: sql<number>`count(*)::int` }).from(accessories).where(escopo),
    consumableFormOptions(s.orgId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <h1 className="text-xl font-bold">Acessórios</h1>
        <p className="text-sm text-muted-foreground">
          {total} acessório(s). Itens com quantidade que são <b>emprestados e devolvidos</b> — mouse, teclado, fone.
        </p>
      </div>

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/acessorios" />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="px-3 py-2 font-medium">Acessório</th>
                    <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                    <th scope="col" className="px-3 py-2 font-medium">Local</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Disponível</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                      <Headphones className="mx-auto mb-2 opacity-50" /> Nenhum acessório. Cadastre ao lado.
                    </td></tr>
                  )}
                  {rows.map((r) => {
                    const livre = r.qty - Number(r.emUso);
                    const baixo = livre <= r.minQty;
                    return (
                      <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                        <td className="px-3 py-2 font-medium">
                          <Link href={`/acessorios/${r.id}`} className="hover:underline">{r.name}</Link>
                          {r.modelNumber && <span className="ml-2 font-mono text-xs text-muted-foreground">{r.modelNumber}</span>}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{r.category ?? "—"}</td>
                        <td className="px-3 py-2 text-muted-foreground">{r.location ?? "—"}</td>
                        <td className="px-3 py-2 text-right">
                          <span className="inline-flex items-center gap-2">
                            {baixo && <AlertTriangle size={14} className="text-destructive" aria-label="estoque baixo" />}
                            <Badge color={baixo ? "#dc2626" : "#16a34a"}>{livre} de {r.qty}</Badge>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <Paginacao base="/acessorios" page={page} total={total} extra={{ todas }} />
        </div>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Novo acessório</h2>
          <form action={criarAcessorioAction} className="flex flex-col gap-3">
            <Field label="Nome" htmlFor="name" required>
              <Input id="name" name="name" required placeholder="Ex.: Mouse sem fio" />
            </Field>
            <Field label="Modelo" htmlFor="modelNumber"><Input id="modelNumber" name="modelNumber" /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Quantidade" htmlFor="qty"><Input id="qty" name="qty" type="number" min="0" defaultValue="0" /></Field>
              <Field label="Mínimo" htmlFor="minQty"><Input id="minQty" name="minQty" type="number" min="0" defaultValue="0" /></Field>
            </div>
            <Field label="Categoria" htmlFor="categoryId">
              <Select id="categoryId" name="categoryId" defaultValue="">
                <option value="">—</option>
                {opcoes.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Local" htmlFor="locationId">
              <Select id="locationId" name="locationId" defaultValue="">
                <option value="">—</option>
                {opcoes.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
            </Field>
            {settings.showValues && (
              <Field label="Custo unitário" htmlFor="purchaseCost">
                <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" min="0" />
              </Field>
            )}
            <Button type="submit">Cadastrar acessório</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
