import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, asc } from "drizzle-orm";
import { db } from "@/db";
import { inventorySessions, inventoryCounts, assets, locations } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { alcanca } from "@/modules/escopo";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Input, Select } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { listarKits } from "@/modules/kits";
import { countAction, recordCountAction, closeSessionAction, contarKitAction } from "../actions";
import { ChevronLeft, ScanLine, XCircle, Lock, Smartphone, CheckCircle2, Camera, Boxes } from "lucide-react";

const CONDITION: Record<string, { label: string; color: string }> = {
  good: { label: "Bom", color: "#16a34a" },
  fair: { label: "Regular", color: "#2563eb" },
  damaged: { label: "Danificado", color: "#d97706" },
  repair: { label: "Precisa reparo", color: "#dc2626" },
  discard: { label: "Descartar", color: "#6b7280" },
};

export default async function SessaoInventarioPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const sessionId = Number(id);

  const [sess] = await db.select({
    id: inventorySessions.id, name: inventorySessions.name, status: inventorySessions.status,
    startedAt: inventorySessions.startedAt, closedAt: inventorySessions.closedAt, scopeName: locations.name,
    scopeLocationId: inventorySessions.scopeLocationId,   // usado só para conferir a abrangência
  })
    .from(inventorySessions)
    .leftJoin(locations, eq(locations.id, inventorySessions.scopeLocationId))
    .where(and(eq(inventorySessions.id, sessionId), eq(inventorySessions.organizationId, s.orgId)));
  if (!sess) notFound();
  if (!alcanca(abrangencia, { locationId: sess.scopeLocationId })) notFound();

  const counts = await db.select({
    id: inventoryCounts.id, status: inventoryCounts.status, itemId: inventoryCounts.itemId,
    condition: inventoryCounts.condition, note: inventoryCounts.conditionNote, photo: inventoryCounts.photoUrl,
    countedAt: inventoryCounts.countedAt, name: assets.name, tag: assets.assetTag,
    locId: inventoryCounts.expectedLocationId, locName: locations.name,
  })
    .from(inventoryCounts)
    .leftJoin(assets, eq(assets.id, inventoryCounts.itemId))
    .leftJoin(locations, eq(locations.id, inventoryCounts.expectedLocationId))
    .where(eq(inventoryCounts.sessionId, sessionId))
    .orderBy(asc(locations.name), asc(assets.name));

  // kits com ao menos um bem patrimoniado podem ser conferidos de uma vez
  const kitsDisponiveis = (await listarKits(s.orgId)).filter((k) => Number(k.itens) > 0);

  const expected = counts.filter((c) => c.status !== "unexpected");
  const unexpected = counts.filter((c) => c.status === "unexpected");
  const found = expected.filter((c) => c.status === "found").length;
  const missing = expected.length - found;
  const pct = expected.length ? Math.round((found / expected.length) * 100) : 0;
  const closed = sess.status === "closed";

  // agrupa por setor (local esperado)
  const sectors = new Map<string, typeof expected>();
  for (const c of expected) {
    const key = c.locName ?? "Sem local";
    if (!sectors.has(key)) sectors.set(key, []);
    sectors.get(key)!.push(c);
  }
  const sectorList = [...sectors.entries()].map(([name, items]) => ({
    name, items, total: items.length, found: items.filter((i) => i.status === "found").length,
  }));
  const sectorsDone = sectorList.filter((x) => x.found === x.total).length;

  return (
    <div className="flex flex-col gap-5">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}
      <div>
        <Link href="/inventario" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Inventário
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{sess.name}</h1>
          <span className="text-sm text-muted-foreground">Escopo: {sess.scopeName ?? "toda a organização"}</span>
          {closed && <Badge color="#6b7280"><Lock size={12} /> Fechada · {formatDateTime(sess.closedAt)}</Badge>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <Card className="p-4"><div className="text-xs uppercase tracking-wide text-muted-foreground">Progresso</div><div className="mt-1 text-3xl font-bold tabular-nums">{pct}%</div></Card>
        <Card className="p-4"><div className="text-xs uppercase tracking-wide text-muted-foreground">Encontrados</div><div className="mt-1 text-3xl font-bold tabular-nums text-green-600">{found}</div></Card>
        <Card className="p-4"><div className="text-xs uppercase tracking-wide text-muted-foreground">Faltando</div><div className="mt-1 text-3xl font-bold tabular-nums text-amber-600">{missing}</div></Card>
        <Card className="p-4"><div className="text-xs uppercase tracking-wide text-muted-foreground">Inesperados</div><div className="mt-1 text-3xl font-bold tabular-nums text-red-600">{unexpected.length}</div></Card>
        <Card className="p-4"><div className="text-xs uppercase tracking-wide text-muted-foreground">Setores</div><div className="mt-1 text-3xl font-bold tabular-nums">{sectorsDone}/{sectorList.length}</div></Card>
      </div>

      {!closed && (
        <Card className="flex flex-wrap items-end gap-3 p-4">
          <form action={countAction} className="flex flex-1 items-end gap-2">
            <input type="hidden" name="sessionId" value={sess.id} />
            <label className="flex flex-1 flex-col gap-1 text-sm">
              <span className="flex items-center gap-1 font-medium"><ScanLine size={14} /> Leitura rápida (marca encontrado)</span>
              <Input name="tag" placeholder="SIGPAT-0001" autoComplete="off" />
            </label>
            <Button type="submit">Contar</Button>
          </form>
          <Button asChild variant="outline"><Link href={`/inventario/${sess.id}/campo`}><Smartphone size={14} /> Modo campo (offline)</Link></Button>
          <form action={closeSessionAction}>
            <input type="hidden" name="sessionId" value={sess.id} />
            <Button variant="outline" type="submit"><Lock size={14} /> Fechar sessão</Button>
          </form>
        </Card>
      )}

      {!closed && kitsDisponiveis.length > 0 && (
        <Card className="p-4">
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><Boxes size={16} /> Conferir um kit inteiro</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Marca de uma vez todos os bens patrimoniados do conjunto — útil quando o kit está fechado no case.
          </p>
          <form action={contarKitAction} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="sessionId" value={sess.id} />
            <label className="flex flex-1 flex-col gap-1 text-sm sm:max-w-sm">
              <span className="font-medium">Kit</span>
              <Select name="kitId" required defaultValue="">
                <option value="" disabled>Selecione…</option>
                {kitsDisponiveis.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.codigo ? `${k.codigo} — ` : ""}{k.name} ({Number(k.itens)} itens)
                  </option>
                ))}
              </Select>
            </label>
            <Button type="submit" variant="outline"><Boxes size={15} /> Conferir kit</Button>
          </form>
        </Card>
      )}

      {/* Setores */}
      {sectorList.map((sector) => {
        const done = sector.found === sector.total;
        return (
          <Card key={sector.name} className="overflow-hidden">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <h2 className="text-sm font-semibold">{sector.name}</h2>
              <span className="text-xs text-muted-foreground">{sector.found}/{sector.total}</span>
              {done && <Badge color="#16a34a"><CheckCircle2 size={12} /> Setor concluído</Badge>}
            </div>
            <ul className="divide-y">
              {sector.items.map((c) => (
                <li key={c.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 sm:w-56">
                    <div className="font-medium">{c.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">{c.tag}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === "found"
                      ? <Badge color="#16a34a">Encontrado</Badge>
                      : <Badge color="#d97706">Faltando</Badge>}
                    {c.condition && <Badge color={CONDITION[c.condition].color}>{CONDITION[c.condition].label}</Badge>}
                    {c.photo && (
                      <a href={`/api/media/${c.photo}`} target="_blank" rel="noopener noreferrer" className="inline-flex">
                        {/* miniatura da conferência: 36px, sem otimização a fazer */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/api/media/${c.photo}`} alt="Foto do bem" className="h-9 w-9 rounded object-cover" />
                      </a>
                    )}
                  </div>
                  {!closed && (
                    <form action={recordCountAction} className="ml-auto flex flex-wrap items-center gap-2">
                      <input type="hidden" name="sessionId" value={sess.id} />
                      <input type="hidden" name="countId" value={c.id} />
                      <Select name="condition" defaultValue={c.condition ?? ""} className="h-9 w-40">
                        <option value="">Situação…</option>
                        {Object.entries(CONDITION).map(([v, x]) => <option key={v} value={v}>{x.label}</option>)}
                      </Select>
                      <Input name="note" placeholder="obs." className="h-9 w-28" defaultValue={c.note ?? ""} />
                      <label className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs hover:bg-muted" title="Tirar foto">
                        <Camera size={14} /> Foto
                        <input type="file" name="photo" accept="image/*" capture="environment" className="sr-only" />
                      </label>
                      <Button type="submit" size="sm">Registrar</Button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        );
      })}

      {unexpected.length > 0 && (
        <Card className="overflow-hidden">
          <h2 className="flex items-center gap-2 border-b px-4 py-3 text-sm font-semibold text-red-600"><XCircle size={15} /> Inesperados (fora do escopo)</h2>
          <ul className="divide-y text-sm">
            {unexpected.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-2">
                <span className="font-mono text-xs">{c.tag}</span><span>{c.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{formatDateTime(c.countedAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
