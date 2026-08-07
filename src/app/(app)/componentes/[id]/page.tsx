import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, desc, asc } from "drizzle-orm";
import { db } from "@/db";
import { components, componentAssets, assets, categories, locations } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { installedQty } from "@/modules/components";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/form";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDateTime } from "@/lib/utils";
import { instalarComponenteAction, retirarComponenteAction, desativarComponenteAction } from "../actions";
import { ChevronLeft, Cpu, Trash2, Wrench } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ComponentePage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const s = await requireUser();
  const compId = Number(id);

  const [c] = await db.select({
    id: components.id, name: components.name, serial: components.serial,
    qty: components.qty, minQty: components.minQty,
    category: categories.name, location: locations.name,
  })
    .from(components)
    .leftJoin(categories, eq(categories.id, components.categoryId))
    .leftJoin(locations, eq(locations.id, components.locationId))
    .where(and(eq(components.id, compId), eq(components.organizationId, s.orgId)));
  if (!c) notFound();

  const [instalacoes, instalado, bens] = await Promise.all([
    db.select({
      id: componentAssets.id, qty: componentAssets.qty, note: componentAssets.note,
      desde: componentAssets.assignedAt, retirado: componentAssets.removedAt,
      assetId: assets.id, assetName: assets.name, assetTag: assets.assetTag,
    })
      .from(componentAssets)
      .leftJoin(assets, eq(assets.id, componentAssets.assetId))
      .where(and(
        eq(componentAssets.componentId, compId),
        eq(componentAssets.organizationId, s.orgId),
        isNull(componentAssets.deletedAt),
      ))
      .orderBy(desc(componentAssets.id)).limit(100),
    installedQty(s.orgId, compId),
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag }).from(assets)
      .where(and(eq(assets.organizationId, s.orgId), isNull(assets.deletedAt)))
      .orderBy(asc(assets.name)).limit(500),
  ]);

  const livre = c.qty - instalado;

  return (
    <div className="flex flex-col gap-5">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div>
        <Link href="/componentes" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Componentes
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{c.name}</h1>
          <Badge color={livre <= c.minQty ? "#dc2626" : "#16a34a"}>{livre} livre(s) de {c.qty}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {[c.category, c.location, c.serial].filter(Boolean).join(" · ") || "sem categoria/local"}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Instalar num bem</h2>
          {livre <= 0 ? (
            <p className="text-sm text-muted-foreground">
              Todas as {c.qty} unidade(s) já estão instaladas. Retire alguma para liberar saldo.
            </p>
          ) : (
            <form action={instalarComponenteAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={c.id} />
              <Field label="Bem" htmlFor="assetId" required>
                <Select id="assetId" name="assetId" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  {bens.map((b) => <option key={b.id} value={b.id}>{b.tag} — {b.name}</option>)}
                </Select>
              </Field>
              <Field label="Quantidade" htmlFor="qty" hint={`${livre} disponível(is)`}>
                <Input id="qty" name="qty" type="number" min="1" max={livre} defaultValue="1" />
              </Field>
              <Field label="Observação" htmlFor="note"><Textarea id="note" name="note" rows={2} /></Field>
              <Button type="submit"><Wrench size={16} /> Instalar</Button>
            </form>
          )}

          <form action={desativarComponenteAction} className="mt-4 border-t pt-4">
            <input type="hidden" name="id" value={c.id} />
            <ConfirmButton variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"
              message={`Desativar "${c.name}"? Ele vai para Desativados e pode ser restaurado.`}>
              <Trash2 size={14} /> Desativar componente
            </ConfirmButton>
          </form>
        </Card>

        <Card className="overflow-hidden p-0 lg:col-span-2">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Onde está instalado</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Qtd</th>
                  <th scope="col" className="px-3 py-2 font-medium">Desde</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {instalacoes.length === 0 && (
                  <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                    <Cpu className="mx-auto mb-2 opacity-50" /> Nenhuma instalação registrada.
                  </td></tr>
                )}
                {instalacoes.map((i) => (
                  <tr key={i.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">
                      {i.assetId
                        ? <Link href={`/ativos/${i.assetId}`} className="hover:underline">{i.assetTag} — {i.assetName}</Link>
                        : "—"}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{i.qty}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {formatDateTime(i.desde)}
                      {i.retirado && <span className="ml-1">· retirado {formatDateTime(i.retirado)}</span>}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {!i.retirado && (
                        <form action={retirarComponenteAction} className="inline">
                          <input type="hidden" name="assignmentId" value={i.id} />
                          <input type="hidden" name="id" value={c.id} />
                          <Button type="submit" variant="outline" size="sm">Retirar</Button>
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
