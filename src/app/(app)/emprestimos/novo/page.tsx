import Link from "next/link";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, categories, manufacturers, locations } from "@/db/schema";
import { alias } from "drizzle-orm/pg-core";
import { requireUserComEscopo } from "@/lib/auth";
import { contextoAtivo, locaisDaFilial } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { bensDisponiveis } from "@/modules/loans";
import { checkoutTargets } from "@/modules/lookups";
import { resolveTermForAsset } from "@/modules/term-service";
import { Alert, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { SignaturePad } from "@/components/signature-pad";
import { PhotoCapture } from "@/components/photo-capture";
import { emprestarAction } from "../actions";
import { ChevronLeft, HandCoins, Search } from "lucide-react";

export const dynamic = "force-dynamic";

const c1 = alias(categories, "n_cat");
const c2 = alias(categories, "n_sub");

type Params = { bem?: string; busca?: string; cat?: string; sub?: string; erro?: string; todas?: string };

export default async function NovoEmprestimoPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const bemId = sp.bem ? Number(sp.bem) : null;

  // Bem já escolhido: mostra o formulário do empréstimo.
  if (bemId) {
    const [bem] = await db.select({
      id: assets.id, tag: assets.assetTag, name: assets.name, serial: assets.serial,
      categoria: c1.name, subcategoria: c2.name, marca: manufacturers.name,
      modelo: assets.modelName, local: locations.name,
      loanable: assets.loanable, assignedId: assets.assignedToId,
    })
      .from(assets)
      .leftJoin(c1, eq(c1.id, assets.categoryId))
      .leftJoin(c2, eq(c2.id, assets.subcategoryId))
      .leftJoin(manufacturers, eq(manufacturers.id, assets.manufacturerId))
      .leftJoin(locations, eq(locations.id, assets.locationId))
      .where(and(eq(assets.id, bemId), eq(assets.organizationId, s.orgId), isNull(assets.deletedAt)));

    const [alvos, term] = await Promise.all([checkoutTargets(s.orgId, abrangencia), resolveTermForAsset(s.orgId, bemId)]);

    return (
      <div className="flex flex-col gap-4">
        {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
        <div>
          <Link href="/emprestimos/novo" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Escolher outro bem
          </Link>
          <h1 className="text-xl font-bold">Registrar empréstimo</h1>
        </div>

        {!bem ? (
          <Alert tone="error">Bem não encontrado nesta organização.</Alert>
        ) : bem.assignedId ? (
          <Alert tone="error">Este bem já está emprestado. Registre a devolução antes de emprestá-lo de novo.</Alert>
        ) : !bem.loanable ? (
          <Alert tone="error">Este bem está marcado como <b>não emprestável</b> no cadastro.</Alert>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-4">
              <h2 className="mb-3 text-sm font-semibold">Bem selecionado</h2>
              <div className="text-lg font-bold">{bem.name}</div>
              <div className="font-mono text-sm text-muted-foreground">{bem.tag}</div>
              <dl className="mt-4 flex flex-col gap-2 text-sm">
                {[
                  ["Categoria", bem.categoria ? `${bem.categoria}${bem.subcategoria ? ` › ${bem.subcategoria}` : ""}` : null],
                  ["Marca / modelo", [bem.marca, bem.modelo].filter(Boolean).join(" ") || null],
                  ["Série", bem.serial], ["Local", bem.local],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                    <dd>{(v as string) ?? "—"}</dd>
                  </div>
                ))}
              </dl>
            </Card>

            <Card className="p-5 lg:col-span-2">
              <form action={emprestarAction} className="flex flex-col gap-4">
                <input type="hidden" name="assetId" value={bem.id} />

                <Field label="Emprestar para" htmlFor="target" required>
                  <Select id="target" name="target" required defaultValue="">
                    <option value="" disabled>Selecione…</option>
                    <optgroup label="Pessoas">
                      {alvos.people.map((p) => <option key={`p${p.id}`} value={`person:${p.id}`}>{p.name}</option>)}
                    </optgroup>
                    <optgroup label="Usuários">
                      {alvos.users.map((u) => <option key={`u${u.id}`} value={`user:${u.id}`}>{u.name}</option>)}
                    </optgroup>
                    <optgroup label="Locais">
                      {alvos.locations.map((l) => <option key={`l${l.id}`} value={`location:${l.id}`}>{l.name}</option>)}
                    </optgroup>
                    <optgroup label="Departamentos">
                      {alvos.departments.map((d) => <option key={`d${d.id}`} value={`department:${d.id}`}>{d.name}</option>)}
                    </optgroup>
                  </Select>
                </Field>

                <Field label="Devolução prevista" htmlFor="expectedReturn" hint="Deixe em branco para empréstimo sem prazo.">
                  <Input id="expectedReturn" name="expectedReturn" type="date" />
                </Field>

                <Field label="Observação da saída" htmlFor="note">
                  <Textarea id="note" name="note" rows={2} placeholder="Ex.: acompanha maleta e carregador" />
                </Field>

                <PhotoCapture destino={`loans/${bem.id}`} rotulo={`Entrega — ${bem.tag} ${bem.name}`} />

                <div className="border-t pt-4">
                  <SignaturePad name="signature" />
                  {term.required
                    ? <p className="mt-1 text-xs font-medium text-destructive">Assinatura obrigatória para bens desta categoria.</p>
                    : <p className="mt-1 text-xs text-muted-foreground">Ao assinar, o responsável aceita o termo e o PDF fica disponível.</p>}
                </div>

                <div><Button type="submit"><HandCoins size={16} /> Confirmar empréstimo</Button></div>
              </form>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // Nenhum bem escolhido ainda: busca por patrimônio ou lista com filtros.
  // A lista começa na unidade do cabeçalho — é de lá que o bem sai.
  const contexto = await contextoAtivo(s, abrangencia);
  const soDaUnidade = sp.todas !== "1" && contexto.locationId != null;
  const unidade = soDaUnidade
    ? (await locaisDaFilial(s.orgId, contexto.locationId!)).map((l) => l.id)
    : null;

  const [categorias, lista] = await Promise.all([
    arvoreDeCategorias(s.orgId, "asset"),
    bensDisponiveis(s.orgId, {
      unidade,
      escopo: abrangencia,
      busca: sp.busca ?? null,
      categoryId: sp.cat ? Number(sp.cat) : null,
      subcategoryId: sp.sub ? Number(sp.sub) : null,
    }),
  ]);

  return (
    <div className="flex flex-col gap-4">
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      <div>
        <Link href="/emprestimos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Empréstimos
        </Link>
        <h1 className="text-xl font-bold">Novo empréstimo</h1>
        <p className="text-sm text-muted-foreground">Localize o bem pelo número de patrimônio ou pelos filtros.</p>
      </div>

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/emprestimos/novo"
        params={{ busca: sp.busca, cat: sp.cat, sub: sp.sub }} />

      <Card className="p-3">
        <form className="flex flex-wrap items-end gap-2">
          {sp.todas === "1" && <input type="hidden" name="todas" value="1" />}
          <label className="flex flex-1 flex-col gap-1 text-sm sm:max-w-xs">
            <span className="font-medium">Patrimônio, nome ou série</span>
            <input name="busca" defaultValue={sp.busca ?? ""} autoFocus placeholder="SIGPAT-0001"
              className="h-10 rounded-md border bg-background px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Categoria</span>
            <select name="cat" defaultValue={sp.cat ?? ""} className="h-10 rounded-md border bg-background px-3 text-sm">
              <option value="">Todas</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Subcategoria</span>
            <select name="sub" defaultValue={sp.sub ?? ""} className="h-10 rounded-md border bg-background px-3 text-sm">
              <option value="">Todas</option>
              {categorias.flatMap((c) => c.subcategorias.map((x) => (
                <option key={x.id} value={x.id}>{c.name} › {x.name}</option>
              )))}
            </select>
          </label>
          <Button type="submit"><Search size={15} /> Buscar</Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Patrimônio</th>
                <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                <th scope="col" className="px-3 py-2 font-medium">Categoria</th>
                <th scope="col" className="px-3 py-2 font-medium">Marca / modelo</th>
                <th scope="col" className="px-3 py-2 font-medium">Local</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {lista.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                  Nada encontrado. Só aparecem bens <b>emprestáveis</b> e que estejam livres.
                </td></tr>
              )}
              {lista.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-mono text-xs">{r.tag}</td>
                  <td className="px-3 py-2 font-medium">{r.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {r.categoria ?? "—"}{r.subcategoria && <span className="text-xs"> › {r.subcategoria}</span>}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{[r.marca, r.modelo].filter(Boolean).join(" ") || "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.local ?? "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <Button asChild size="sm"><Link href={`/emprestimos/novo?bem=${r.id}`}>Selecionar</Link></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
