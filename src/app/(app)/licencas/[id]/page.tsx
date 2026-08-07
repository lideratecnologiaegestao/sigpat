import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { licenses, licenseSeats, categories, manufacturers } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { licenseAssignTargets } from "@/modules/lookups";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Select, Input } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { assignSeatAction, freeSeatAction, deactivateLicenseAction } from "../actions";
import { ChevronLeft, Trash2, UserPlus } from "lucide-react";

export default async function LicencaFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const licenseId = Number(id);

  const [lic] = await db
    .select({
      id: licenses.id, name: licenses.name, seats: licenses.seats, productKey: licenses.productKey,
      category: categories.name, manufacturer: manufacturers.name,
      expiration: licenses.expirationDate, maintained: licenses.maintained, notes: licenses.notes,
    })
    .from(licenses)
    .leftJoin(categories, eq(categories.id, licenses.categoryId))
    .leftJoin(manufacturers, eq(manufacturers.id, licenses.manufacturerId))
    .where(and(eq(licenses.id, licenseId), eq(licenses.organizationId, s.orgId)));
  if (!lic) notFound();

  const [seats, targets] = await Promise.all([
    db.select().from(licenseSeats)
      .where(and(eq(licenseSeats.licenseId, licenseId), isNull(licenseSeats.deletedAt)))
      .orderBy(asc(licenseSeats.id)),
    licenseAssignTargets(s.orgId),
  ]);

  const userMap = new Map(targets.users.map((u) => [u.id, u.name]));
  const assetMap = new Map(targets.assets.map((a) => [a.id, `${a.name} (${a.tag})`]));
  const resolve = (t: string | null, i: number | null) =>
    !t || !i ? null : t === "user" ? userMap.get(i) ?? `user#${i}` : assetMap.get(i) ?? `asset#${i}`;

  const used = seats.filter((x) => x.assignedToId).length;
  const free = lic.seats - used;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/licencas" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Licenças
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{lic.name}</h1>
          <Badge color={free <= 0 ? "#dc2626" : "#16a34a"}>{free} livre / {lic.seats}</Badge>
          <div className="ml-auto flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href={`/licencas/${lic.id}/editar`}>Editar</Link></Button>
            <form action={deactivateLicenseAction}>
              <input type="hidden" name="id" value={lic.id} />
              <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 size={14} /> Desativar</Button>
            </form>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">Detalhes</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {[
              ["Categoria", lic.category], ["Fabricante", lic.manufacturer],
              ["Chave", lic.productKey ? "••••••••" : null],
              ["Vencimento", lic.expiration ? formatDateTime(lic.expiration) : null],
              ["Manutenção", lic.maintained ? "Sim" : "Não"],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{(v as string) ?? "—"}</dd>
              </div>
            ))}
          </dl>
          {lic.notes && <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{lic.notes}</p>}
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><UserPlus size={16} /> Atribuir assento</h2>
          {free > 0 ? (
            <form action={assignSeatAction} className="flex flex-col gap-3">
              <input type="hidden" name="licenseId" value={lic.id} />
              <Field label="Atribuir a" htmlFor="target" required>
                <Select id="target" name="target" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  <optgroup label="Usuários">
                    {targets.users.map((u) => <option key={`u${u.id}`} value={`user:${u.id}`}>{u.name}</option>)}
                  </optgroup>
                  <optgroup label="Ativos">
                    {targets.assets.map((a) => <option key={`a${a.id}`} value={`asset:${a.id}`}>{a.name} ({a.tag})</option>)}
                  </optgroup>
                </Select>
              </Field>
              <Field label="Observação" htmlFor="note"><Input id="note" name="note" /></Field>
              <Button type="submit">Atribuir</Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">Todos os assentos estão em uso.</p>
          )}
        </Card>
      </div>

      <Card className="overflow-hidden">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Assentos ({lic.seats})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">#</th>
                <th scope="col" className="px-3 py-2 font-medium">Atribuído a</th>
                <th scope="col" className="px-3 py-2 font-medium">Observação</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {seats.map((seat, i) => {
                const who = resolve(seat.assignedToType, seat.assignedToId);
                return (
                  <tr key={seat.id} className="border-b last:border-0">
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{i + 1}</td>
                    <td className="px-3 py-2">{who ? <Badge color="#2563eb">{who}</Badge> : <span className="text-muted-foreground">livre</span>}</td>
                    <td className="px-3 py-2 text-muted-foreground">{seat.note ?? "—"}</td>
                    <td className="px-3 py-2 text-right">
                      {who && (
                        <form action={freeSeatAction} className="inline">
                          <input type="hidden" name="seatId" value={seat.id} />
                          <input type="hidden" name="licenseId" value={lic.id} />
                          <Button variant="ghost" size="sm" type="submit">Liberar</Button>
                        </form>
                      )}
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
