import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { kits, assets, accessories, consumables, components } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { alcanca } from "@/modules/escopo";
import { disponibilidadeDoKit, TIPOS_ITEM, UNIDADES } from "@/modules/kits";
import { checkoutTargets, consumableFormOptions } from "@/modules/lookups";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { ConfirmButton } from "@/components/confirm-button";
import { SignaturePad } from "@/components/signature-pad";
import { PhotoSequence } from "@/components/photo-sequence";
import { KitItemForm } from "./kit-item-form";
import {
  adicionarItemAction, removerItemAction, desativarKitAction,
  emprestarKitAction, devolverKitAction,
} from "../actions";
import { ChevronLeft, Trash2, HandCoins, Undo2, Boxes, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

const ROTULO_TIPO: Record<string, string> = {
  asset: "Bem", location: "Sala", accessory: "Acessório", consumable: "Almoxarifado",
  component: "Componente", avulso: "Avulso",
};
const COR_TIPO: Record<string, string> = {
  asset: "#2563eb", location: "#0891b2", accessory: "#0d9488", consumable: "#6b7280",
  component: "#7c3aed", avulso: "#d97706",
};

export default async function KitFichaPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const kitId = Number(id);

  const [kit] = await db.select().from(kits)
    .where(and(eq(kits.id, kitId), eq(kits.organizationId, s.orgId), isNull(kits.deletedAt)));
  if (!kit) notFound();
  if (!alcanca(abrangencia, { locationId: kit.locationId, categoryId: kit.categoryId })) notFound();

  const [sit, alvos, opcoes, bens, acess, cons, comps] = await Promise.all([
    disponibilidadeDoKit(s.orgId, kitId),
    checkoutTargets(s.orgId, abrangencia),
    consumableFormOptions(s.orgId),
    db.select({ id: assets.id, nome: assets.name, tag: sql<string>`coalesce(${assets.assetTag}, '(sem tombamento)')` }).from(assets)
      .where(and(eq(assets.organizationId, s.orgId), isNull(assets.deletedAt))).orderBy(asc(assets.name)),
    db.select({ id: accessories.id, nome: accessories.name }).from(accessories)
      .where(and(eq(accessories.organizationId, s.orgId), isNull(accessories.deletedAt))).orderBy(asc(accessories.name)),
    db.select({ id: consumables.id, nome: consumables.name }).from(consumables)
      .where(and(eq(consumables.organizationId, s.orgId), isNull(consumables.deletedAt))).orderBy(asc(consumables.name)),
    db.select({ id: components.id, nome: components.name }).from(components)
      .where(and(eq(components.organizationId, s.orgId), isNull(components.deletedAt))).orderBy(asc(components.name)),
  ]);

  const roteiroFotos = sit.itens.map((i, idx) => ({ ordem: idx, rotulo: `${i.nome}${i.etiqueta ? ` (${i.etiqueta})` : ""}` }));

  const faltando = sit.itens.filter((i) => i.obrigatorio && i.itemType === "asset" && i.emprestadoPara);

  return (
    <div className="flex flex-col gap-5">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <Link href="/kits" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Kits
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{kit.name}</h1>
          <span className="font-mono text-sm text-muted-foreground">{kit.codigo}</span>
          {!kit.loanable
            ? <Badge color="#6b7280">não emprestável</Badge>
            : sit.disponivel
              ? <Badge color="#16a34a">completo e disponível</Badge>
              : <Badge color="#d97706">{sit.ocupados.length} item(ns) fora</Badge>}
          <form action={desativarKitAction} className="ml-auto">
            <input type="hidden" name="id" value={kit.id} />
            <ConfirmButton variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"
              message={`Desativar o kit "${kit.name}"? Ele vai para Desativados; os bens em si não são afetados.`}>
              <Trash2 size={14} /> Desativar kit
            </ConfirmButton>
          </form>
        </div>
        {kit.notes && <p className="mt-1 text-sm text-muted-foreground">{kit.notes}</p>}
      </div>

      {faltando.length > 0 && (
        <Alert tone="error">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle size={15} />
            Kit incompleto: {faltando.map((f) => `${f.nome} está com ${f.emprestadoPara}`).join("; ")}.
          </span>
        </Alert>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="overflow-hidden p-0 lg:col-span-2">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Composição ({sit.itens.length} itens)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                  <th scope="col" className="px-3 py-2 font-medium">Item</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Qtd</th>
                  <th scope="col" className="px-3 py-2 font-medium">Situação</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {sit.itens.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                    <Boxes className="mx-auto mb-2 opacity-50" /> Kit vazio. Inclua as peças ao lado.
                  </td></tr>
                )}
                {sit.itens.map((it) => (
                  <tr key={it.rowId} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2">
                      <Badge color={COR_TIPO[it.itemType]}>{ROTULO_TIPO[it.itemType]}</Badge>
                    </td>
                    <td className="px-3 py-2">
                      <span className="font-medium">
                        {it.itemType === "asset" && it.itemId
                          ? <Link href={`/ativos/${it.itemId}`} className="hover:underline">{it.nome}</Link>
                          : it.nome}
                      </span>
                      {it.etiqueta && <span className="ml-2 font-mono text-xs text-muted-foreground">{it.etiqueta}</span>}
                      {it.descricao && it.itemType !== "avulso" && (
                        <span className="block text-xs text-muted-foreground">{it.descricao}</span>
                      )}
                      {!it.obrigatorio && <span className="ml-2 text-xs text-muted-foreground">(opcional)</span>}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{it.qty} {it.unidade}</td>
                    <td className="px-3 py-2 text-xs">
                      {it.itemType !== "asset"
                        ? <span className="text-muted-foreground">—</span>
                        : it.emprestadoPara
                          ? <span className="text-amber-600">com {it.emprestadoPara}</span>
                          : <span className="text-emerald-600">disponível</span>}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <form action={removerItemAction} className="inline">
                        <input type="hidden" name="kitId" value={kit.id} />
                        <input type="hidden" name="rowId" value={it.rowId} />
                        <Button type="submit" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
                          Remover
                        </Button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <KitItemForm
          kitId={kit.id}
          salas={opcoes.locations.map((l) => ({ id: l.id, nome: l.name }))}
          action={adicionarItemAction}
          tipos={TIPOS_ITEM}
          unidades={UNIDADES}
          bens={bens}
          acessorios={acess}
          consumiveis={cons}
          componentes={comps}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><HandCoins size={16} /> Emprestar o kit inteiro</h2>
          {!kit.loanable ? (
            <p className="text-sm text-muted-foreground">Este kit está marcado como não emprestável.</p>
          ) : sit.itens.length === 0 ? (
            <p className="text-sm text-muted-foreground">Inclua ao menos um item para poder emprestar o conjunto.</p>
          ) : !sit.disponivel ? (
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>O kit só sai completo. Registre a devolução dos itens que estão fora.</p>
              {sit.estoque.faltando.length > 0 && (
                <div>
                  <p className="font-medium text-foreground">Falta saldo no estoque:</p>
                  <ul className="ml-4 list-disc">
                    {sit.estoque.faltando.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <form action={emprestarKitAction} className="flex flex-col gap-3">
              <input type="hidden" name="kitId" value={kit.id} />
              <Field label="Emprestar para" htmlFor="target" required>
                <Select id="target" name="target" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  <optgroup label="Pessoas">
                    {alvos.people.map((p) => <option key={`p${p.id}`} value={`person:${p.id}`}>{p.name}</option>)}
                  </optgroup>
                  <optgroup label="Usuários">
                    {alvos.users.map((u) => <option key={`u${u.id}`} value={`user:${u.id}`}>{u.name}</option>)}
                  </optgroup>
                  <optgroup label="Departamentos">
                    {alvos.departments.map((d) => <option key={`d${d.id}`} value={`department:${d.id}`}>{d.name}</option>)}
                  </optgroup>
                </Select>
              </Field>
              <Field label="Devolução prevista" htmlFor="expectedReturn">
                <Input id="expectedReturn" name="expectedReturn" type="date" />
              </Field>
              <Field label="Observação" htmlFor="note"><Textarea id="note" name="note" rows={2} /></Field>
              <PhotoSequence destino={`kits/${kit.id}`} itens={roteiroFotos}
                rotuloBase={`Entrega — ${kit.codigo ?? ""} ${kit.name}`} />

              <div className="border-t pt-3">
                <SignaturePad name="signature" />
                <p className="mt-1 text-xs text-muted-foreground">
                  O termo lista toda a composição do kit, item por item.
                </p>
              </div>
              <Button type="submit"><HandCoins size={16} /> Emprestar o conjunto ({sit.itens.length} itens)</Button>
            </form>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Undo2 size={16} /> Devolver o kit</h2>
          {!sit.emprestado ? (
            <p className="text-sm text-muted-foreground">Este kit não está emprestado no momento.</p>
          ) : (
            <form action={devolverKitAction} className="flex flex-col gap-3">
              <input type="hidden" name="kitId" value={kit.id} />
              <p className="text-sm text-muted-foreground">
                O conjunto volta de uma vez, com foto de cada item conferido.
              </p>
              <Field label="Estado na devolução" htmlFor="condition" required>
                <Select id="condition" name="condition" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  <option value="good">Bom — sem avarias</option>
                  <option value="fair">Regular — desgaste de uso</option>
                  <option value="damaged">Danificado</option>
                  <option value="repair">Precisa de reparo</option>
                </Select>
              </Field>
              <Field label="Devolver ao local" htmlFor="locationId">
                <Select id="locationId" name="locationId" defaultValue="">
                  <option value="">Manter o local atual</option>
                  {opcoes.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </Select>
              </Field>
              <Field label="Observações" htmlFor="dnote"><Textarea id="dnote" name="note" rows={2} /></Field>

              <PhotoSequence destino={`kits/${kit.id}`} itens={roteiroFotos}
                rotuloBase={`Devolução — ${kit.codigo ?? ""} ${kit.name}`} />

              <Button type="submit" variant="outline"><Undo2 size={16} /> Registrar devolução</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
