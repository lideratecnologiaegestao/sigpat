import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { consumables, stockMovements, categories, locations, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { Badge, Button, Card } from "@/components/ui";
import { Field, Input, Textarea } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { stockInAction, stockOutAction } from "../actions";
import { ChevronLeft, ArrowDownToLine, ArrowUpFromLine, AlertTriangle } from "lucide-react";

const TYPE = {
  in: { label: "Entrada", color: "#16a34a" },
  out: { label: "Saída", color: "#d97706" },
  adjust: { label: "Ajuste", color: "#6b7280" },
} as const;

export default async function ConsumivelFichaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const cid = Number(id);
  const settings = await getOrgSettings(s.orgId);

  const [c] = await db
    .select({
      id: consumables.id, name: consumables.name, unit: consumables.unit, qty: consumables.qty,
      minQty: consumables.minQty, category: categories.name, location: locations.name,
      cost: consumables.purchaseCost, notes: consumables.notes,
    })
    .from(consumables)
    .leftJoin(categories, eq(categories.id, consumables.categoryId))
    .leftJoin(locations, eq(locations.id, consumables.locationId))
    .where(and(eq(consumables.id, cid), eq(consumables.organizationId, s.orgId)));
  if (!c) notFound();

  const kardex = await db
    .select({
      id: stockMovements.id, type: stockMovements.type, qty: stockMovements.qty,
      balance: stockMovements.balanceAfter, reason: stockMovements.reason,
      by: users.name, at: stockMovements.performedAt,
    })
    .from(stockMovements)
    .leftJoin(users, eq(users.id, stockMovements.performedBy))
    .where(eq(stockMovements.consumableId, cid))
    .orderBy(desc(stockMovements.id))
    .limit(100);

  const isLow = c.qty <= c.minQty;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/almoxarifado" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Almoxarifado
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">{c.name}</h1>
          <Badge color={isLow ? "#d97706" : "#16a34a"}>
            {isLow && <AlertTriangle size={12} />} Saldo: {c.qty} {c.unit}
          </Badge>
          <span className="text-sm text-muted-foreground">mínimo: {c.minQty} · {c.category ?? "sem categoria"} · {c.location ?? "sem local"}</span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><ArrowDownToLine size={16} /> Entrada</h2>
          <form action={stockInAction} className="flex flex-col gap-3">
            <input type="hidden" name="id" value={c.id} />
            <Field label="Quantidade" htmlFor="in-qty" required>
              <Input id="in-qty" name="qty" type="number" min="1" required />
            </Field>
            {settings.showValues && <Field label="Custo unitário (R$)" htmlFor="in-cost"><Input id="in-cost" name="unitCost" type="number" step="0.01" min="0" /></Field>}
            <Field label="Motivo/NF" htmlFor="in-reason"><Input id="in-reason" name="reason" placeholder="Compra NF 123" /></Field>
            <Button type="submit">Registrar entrada</Button>
          </form>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><ArrowUpFromLine size={16} /> Saída</h2>
          <form action={stockOutAction} className="flex flex-col gap-3">
            <input type="hidden" name="id" value={c.id} />
            <Field label="Quantidade" htmlFor="out-qty" required hint={`Disponível: ${c.qty} ${c.unit}`}>
              <Input id="out-qty" name="qty" type="number" min="1" max={c.qty} required />
            </Field>
            <Field label="Motivo/Destino" htmlFor="out-reason"><Textarea id="out-reason" name="reason" /></Field>
            <Button type="submit" variant="outline">Registrar saída</Button>
          </form>
        </Card>

        <Card className="p-4 lg:row-span-1">
          <h2 className="mb-2 text-sm font-semibold">Resumo</h2>
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Saldo atual</dt><dd className="font-medium tabular-nums">{c.qty} {c.unit}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Estoque mínimo</dt><dd className="tabular-nums">{c.minQty}</dd></div>
            {settings.showValues && <div className="flex justify-between"><dt className="text-muted-foreground">Custo unitário</dt><dd>{c.cost ? `R$ ${c.cost}` : "—"}</dd></div>}
          </dl>
          {c.notes && <p className="mt-3 border-t pt-3 text-sm text-muted-foreground">{c.notes}</p>}
        </Card>
      </div>

      <Card className="overflow-hidden">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Kardex (movimentações de estoque)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Qtd</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Saldo</th>
                <th scope="col" className="px-3 py-2 font-medium">Motivo</th>
                <th scope="col" className="px-3 py-2 font-medium">Por</th>
                <th scope="col" className="px-3 py-2 font-medium">Quando</th>
              </tr>
            </thead>
            <tbody>
              {kardex.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">Sem movimentações ainda.</td></tr>
              )}
              {kardex.map((k) => {
                const t = TYPE[k.type];
                return (
                  <tr key={k.id} className="border-b last:border-0">
                    <td className="px-3 py-2"><Badge color={t.color}>{t.label}</Badge></td>
                    <td className="px-3 py-2 text-right tabular-nums font-medium" style={{ color: k.qty < 0 ? "#dc2626" : undefined }}>
                      {k.qty > 0 ? "+" : ""}{k.qty}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{k.balance}</td>
                    <td className="px-3 py-2 text-muted-foreground">{k.reason ?? "—"}</td>
                    <td className="px-3 py-2">{k.by ?? "sistema"}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{formatDateTime(k.at)}</td>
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
