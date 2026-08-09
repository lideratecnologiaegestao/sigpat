import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { people, departments, assets, statusLabels, checkoutAcceptances } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { alcanca } from "@/modules/escopo";
import { rotulosDe } from "@/modules/tipos";
import { Badge, Button, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { checkinAssetAction } from "../../ativos/actions";
import { deactivatePersonAction } from "../actions";
import { ChevronLeft, Pencil, Trash2, Package, AlertTriangle, LogIn, FileSignature } from "lucide-react";


export default async function PessoaFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const personId = Number(id);

  const [p] = await db.select({
    id: people.id, name: people.name, type: people.type, document: people.document, rg: people.rg,
    email: people.email, phone: people.phone, registration: people.registration, notes: people.notes,
    departmentId: people.departmentId,   // usado só para conferir a abrangência
    dept: departments.name,
  }).from(people).leftJoin(departments, eq(departments.id, people.departmentId))
    .where(and(eq(people.id, personId), eq(people.organizationId, s.orgId)));
  if (!p) notFound();
  // esconder da lista não basta: sem esta conferência bastaria saber o
  // id para abrir a ficha pela barra de endereços
  if (!alcanca(abrangencia, { departmentId: p.departmentId })) notFound();
  const TYPE = await rotulosDe(s.orgId, "person_type");

  const holdings = await db.select({
    id: assets.id, tag: assets.assetTag, name: assets.name, status: statusLabels.name,
    since: assets.lastCheckout, due: assets.expectedCheckin,
  }).from(assets).leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
    .where(and(eq(assets.organizationId, s.orgId), isNull(assets.deletedAt),
      eq(assets.assignedToType, "person"), eq(assets.assignedToId, personId)))
    .orderBy(desc(assets.lastCheckout));

  // termos assinados por esta pessoa (mapa itemId -> acceptanceId mais recente)
  const accs = await db.select({ id: checkoutAcceptances.id, itemId: checkoutAcceptances.itemId })
    .from(checkoutAcceptances)
    .where(and(eq(checkoutAcceptances.organizationId, s.orgId), eq(checkoutAcceptances.assignedToId, personId)))
    .orderBy(desc(checkoutAcceptances.id));
  const termByAsset = new Map<number, number>();
  for (const x of accs) if (!termByAsset.has(x.itemId)) termByAsset.set(x.itemId, x.id);

  const now = Date.now();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/pessoas" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Pessoas</Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{p.name}</h1>
          <Badge color="#0d9488">{TYPE[p.type] ?? p.type}</Badge>
          {holdings.length > 0 && <Badge color="#2563eb">{holdings.length} bem(ns) sob guarda</Badge>}
          <div className="ml-auto flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href={`/pessoas/${p.id}/editar`}><Pencil size={14} /> Editar</Link></Button>
            <form action={deactivatePersonAction}><input type="hidden" name="id" value={p.id} /><Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button></form>
          </div>
        </div>
      </div>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold">Dados</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {[
            ["CPF", p.document], ["RG", p.rg], ["Matrícula", p.registration],
            ["E-mail", p.email], ["Telefone", p.phone], ["Departamento", p.dept],
          ].map(([k, v]) => (
            <div key={k as string}><dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="mt-0.5">{(v as string) ?? "—"}</dd></div>
          ))}
        </dl>
        {p.notes && <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{p.notes}</p>}
      </Card>

      <Card className="overflow-hidden">
        <h2 className="flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold"><Package size={16} /> Bens sob responsabilidade / empréstimo</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Etiqueta</th>
                <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                <th scope="col" className="px-3 py-2 font-medium">Desde</th>
                <th scope="col" className="px-3 py-2 font-medium">Devolução prevista</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {holdings.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">Nenhum bem sob responsabilidade.</td></tr>}
              {holdings.map((h) => {
                const overdue = h.due && new Date(h.due).getTime() < now;
                return (
                  <tr key={h.id} className="border-b last:border-0">
                    <td className="px-3 py-2 font-mono text-xs"><Link href={`/ativos/${h.id}`} className="text-primary hover:underline">{h.tag}</Link></td>
                    <td className="px-3 py-2">{h.name}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{h.since ? formatDateTime(h.since) : "—"}</td>
                    <td className="px-3 py-2">
                      {h.due
                        ? (overdue ? <Badge color="#dc2626"><AlertTriangle size={12} /> {formatDateTime(h.due)}</Badge> : <span className="text-xs text-muted-foreground">{formatDateTime(h.due)}</span>)
                        : "—"}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {termByAsset.has(h.id) && (
                          <Button asChild variant="ghost" size="sm"><Link href={`/termos/${termByAsset.get(h.id)}`}><FileSignature size={14} /> Termo</Link></Button>
                        )}
                        <form action={checkinAssetAction} className="inline">
                          <input type="hidden" name="id" value={h.id} />
                          <Button variant="ghost" size="sm" type="submit"><LogIn size={14} /> Devolver</Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
