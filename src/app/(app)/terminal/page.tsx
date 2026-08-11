import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { assets, statusLabels } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { checkoutTargets } from "@/modules/lookups";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Select } from "@/components/form";
import { checkoutAssetAction, checkinAssetAction } from "../ativos/actions";
import { ScanLine, LogOut, LogIn } from "lucide-react";

export default async function TerminalPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const { tag } = await searchParams;

  let asset: { id: number; name: string; tag: string; status: string | null; assignedId: number | null } | null = null;
  if (tag) {
    const [a] = await db.select({
      id: assets.id, name: assets.name, tag: sql<string>`coalesce(${assets.assetTag}, '(sem tombamento)')`, status: statusLabels.name, assignedId: assets.assignedToId,
    }).from(assets).leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
      .where(and(eq(assets.organizationId, s.orgId), eq(assets.assetTag, tag.trim()), isNull(assets.deletedAt)));
    asset = a ?? null;
  }
  const targets = asset ? await checkoutTargets(s.orgId, abrangencia) : { people: [], users: [], locations: [], departments: [] };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5 py-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Terminal de Entrada / Saída</h1>
        <p className="text-sm text-muted-foreground">Leia ou digite a etiqueta do bem.</p>
      </div>

      <Card className="p-4">
        <form method="get" className="flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="flex items-center gap-1 font-medium"><ScanLine size={14} /> Etiqueta</span>
            <Input name="tag" defaultValue={tag ?? ""} autoFocus autoComplete="off" placeholder="SIGPAT-0001" className="h-11 text-lg" />
          </label>
          <Button type="submit" className="h-11">Buscar</Button>
        </form>
      </Card>

      {tag && !asset && (
        <Card className="p-6 text-center text-muted-foreground">Etiqueta <b className="font-mono">{tag}</b> não encontrada.</Card>
      )}

      {asset && (
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <div>
              <div className="text-lg font-bold">{asset.name}</div>
              <div className="font-mono text-sm text-muted-foreground">{asset.tag}</div>
            </div>
            {asset.assignedId
              ? <Badge color="#2563eb">Em uso</Badge>
              : <Badge color="#16a34a">Disponível</Badge>}
          </div>

          {asset.assignedId ? (
            <form action={checkinAssetAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={asset.id} />
              <p className="text-sm text-muted-foreground">Registrar a devolução deste item?</p>
              <Field label="Local de retorno" htmlFor="locationId">
                <Select id="locationId" name="locationId"><option value="">— manter —</option>
                  {targets.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>
              </Field>
              <Button type="submit" className="h-11"><LogIn size={16} /> Confirmar devolução</Button>
            </form>
          ) : (
            <form action={checkoutAssetAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={asset.id} />
              <Field label="Entregar para" htmlFor="target" required>
                <Select id="target" name="target" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  <optgroup label="Pessoas">{targets.people.map((pp) => <option key={pp.id} value={`person:${pp.id}`}>{pp.name}</option>)}</optgroup>
                  <optgroup label="Usuários">{targets.users.map((u) => <option key={u.id} value={`user:${u.id}`}>{u.name}</option>)}</optgroup>
                  <optgroup label="Locais">{targets.locations.map((l) => <option key={l.id} value={`location:${l.id}`}>{l.name}</option>)}</optgroup>
                </Select>
              </Field>
              <Button type="submit" className="h-11"><LogOut size={16} /> Confirmar saída</Button>
            </form>
          )}
        </Card>
      )}
    </div>
  );
}
