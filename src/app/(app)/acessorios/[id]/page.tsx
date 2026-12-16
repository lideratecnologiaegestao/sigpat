import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { accessories, accessoryCheckouts, categories, locations, people, users, departments } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { checkoutTargets } from "@/modules/lookups";
import { checkedOutCount } from "@/modules/accessories";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Select, Textarea } from "@/components/form";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDateTime } from "@/lib/utils";
import { entregarAcessorioAction, devolverAcessorioAction, desativarAcessorioAction } from "../actions";
import { ChevronLeft, LogOut, Trash2, Headphones } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AcessorioPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const acId = Number(id);

  const [a] = await db.select({
    id: accessories.id, name: accessories.name, modelNumber: accessories.modelNumber,
    qty: accessories.qty, minQty: accessories.minQty, notes: accessories.notes,
    category: categories.name, location: locations.name,
  })
    .from(accessories)
    .leftJoin(categories, eq(categories.id, accessories.categoryId))
    .leftJoin(locations, eq(locations.id, accessories.locationId))
    .where(and(eq(accessories.id, acId), eq(accessories.organizationId, s.orgId)));
  if (!a) notFound();

  const [entregas, emUso, alvos] = await Promise.all([
    db.select({
      id: accessoryCheckouts.id, tipo: accessoryCheckouts.assignedToType, alvoId: accessoryCheckouts.assignedToId,
      note: accessoryCheckouts.note, saiuEm: accessoryCheckouts.checkedOutAt, voltouEm: accessoryCheckouts.checkedInAt,
      pessoa: people.name, usuario: users.name, local: locations.name, depto: departments.name,
    })
      .from(accessoryCheckouts)
      .leftJoin(people, and(eq(people.id, accessoryCheckouts.assignedToId), eq(people.organizationId, accessoryCheckouts.organizationId)))
      .leftJoin(users, eq(users.id, accessoryCheckouts.assignedToId))
      .leftJoin(locations, eq(locations.id, accessoryCheckouts.assignedToId))
      .leftJoin(departments, eq(departments.id, accessoryCheckouts.assignedToId))
      .where(and(
        eq(accessoryCheckouts.accessoryId, acId),
        eq(accessoryCheckouts.organizationId, s.orgId),
        isNull(accessoryCheckouts.deletedAt),
      ))
      .orderBy(desc(accessoryCheckouts.id)).limit(100),
    checkedOutCount(s.orgId, acId),
    checkoutTargets(s.orgId, abrangencia),
  ]);

  const livre = a.qty - emUso;
  const nomeDoAlvo = (e: typeof entregas[number]) =>
    e.tipo === "person" ? e.pessoa : e.tipo === "user" ? e.usuario
    : e.tipo === "location" ? e.local : e.tipo === "department" ? e.depto : `#${e.alvoId}`;

  return (
    <div className="flex flex-col gap-5">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <Link href="/acessorios" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Acessórios
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{a.name}</h1>
          <Badge color={livre <= a.minQty ? "#dc2626" : "#16a34a"}>{livre} disponível(is) de {a.qty}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {[a.category, a.location, a.modelNumber].filter(Boolean).join(" · ") || "sem categoria/local"}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Entregar uma unidade</h2>
          {livre <= 0 ? (
            <p className="text-sm text-muted-foreground">
              Todas as {a.qty} unidade(s) já estão entregues. Registre uma devolução para liberar.
            </p>
          ) : (
            <form action={entregarAcessorioAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={a.id} />
              <Field label="Entregar para" htmlFor="target" required>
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
              <Field label="Observação" htmlFor="note"><Textarea id="note" name="note" rows={2} /></Field>
              <Button type="submit"><LogOut size={16} /> Entregar</Button>
            </form>
          )}

          <form action={desativarAcessorioAction} className="mt-4 border-t pt-4">
            <input type="hidden" name="id" value={a.id} />
            <ConfirmButton variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"
              message={`Desativar "${a.name}"? Ele vai para Desativados e pode ser restaurado.`}>
              <Trash2 size={14} /> Desativar acessório
            </ConfirmButton>
          </form>
        </Card>

        <Card className="overflow-hidden p-0 lg:col-span-2">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Histórico de entregas</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Responsável</th>
                  <th scope="col" className="px-3 py-2 font-medium">Saída</th>
                  <th scope="col" className="px-3 py-2 font-medium">Devolução</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {entregas.length === 0 && (
                  <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                    <Headphones className="mx-auto mb-2 opacity-50" /> Nenhuma entrega registrada.
                  </td></tr>
                )}
                {entregas.map((e) => (
                  <tr key={e.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">{nomeDoAlvo(e) ?? `#${e.alvoId}`}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(e.saiuEm)}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {e.voltouEm ? formatDateTime(e.voltouEm) : <Badge color="#d97706">em uso</Badge>}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {!e.voltouEm && (
                        <form action={devolverAcessorioAction} className="inline">
                          <input type="hidden" name="checkoutId" value={e.id} />
                          <input type="hidden" name="id" value={a.id} />
                          <Button type="submit" variant="outline" size="sm">Devolver</Button>
                        </form>
                      )}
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
