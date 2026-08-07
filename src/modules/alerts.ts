import "server-only";
import { and, eq, isNull, isNotNull, lt, lte, sql, inArray } from "drizzle-orm";
import { db } from "@/db";
import { assets, consumables, licenses, maintenances } from "@/db/schema";

export type Alert = { id: number; title: string; detail: string; href: string };
export type AlertGroups = {
  overdueCheckins: Alert[];
  lowStock: Alert[];
  expiringLicenses: Alert[];
  overdueMaintenance: Alert[];
  total: number;
};

export async function computeAlerts(org: number): Promise<AlertGroups> {
  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 24 * 3600 * 1000);

  const [overdue, low, lic, maint] = await Promise.all([
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag, due: assets.expectedCheckin })
      .from(assets)
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), isNotNull(assets.assignedToId), lt(assets.expectedCheckin, now))),
    db.select({ id: consumables.id, name: consumables.name, qty: consumables.qty, min: consumables.minQty })
      .from(consumables)
      .where(and(eq(consumables.organizationId, org), isNull(consumables.deletedAt), sql`${consumables.qty} <= ${consumables.minQty}`)),
    db.select({ id: licenses.id, name: licenses.name, exp: licenses.expirationDate })
      .from(licenses)
      .where(and(eq(licenses.organizationId, org), isNull(licenses.deletedAt), isNotNull(licenses.expirationDate), lte(licenses.expirationDate, in30))),
    db.select({ id: maintenances.id, title: maintenances.title, due: maintenances.expectedCompletionDate })
      .from(maintenances)
      .where(and(eq(maintenances.organizationId, org), isNull(maintenances.deletedAt), inArray(maintenances.status, ["scheduled", "in_progress"]), isNotNull(maintenances.expectedCompletionDate), lt(maintenances.expectedCompletionDate, now))),
  ]);

  const fmt = (d: unknown) => (d ? new Date(d as string).toLocaleDateString("pt-BR") : "");

  const overdueCheckins: Alert[] = overdue.map((a) => ({ id: a.id, title: `${a.name} (${a.tag})`, detail: `Devolução prevista ${fmt(a.due)}`, href: `/ativos/${a.id}` }));
  const lowStock: Alert[] = low.map((c) => ({ id: c.id, title: c.name, detail: `Saldo ${c.qty} ≤ mínimo ${c.min}`, href: `/almoxarifado/${c.id}` }));
  const expiringLicenses: Alert[] = lic.map((l) => ({ id: l.id, title: l.name, detail: `Vence ${fmt(l.exp)}`, href: `/licencas/${l.id}` }));
  const overdueMaintenance: Alert[] = maint.map((m) => ({ id: m.id, title: m.title, detail: `Prevista ${fmt(m.due)}`, href: `/manutencao/${m.id}` }));

  const total = overdueCheckins.length + lowStock.length + expiringLicenses.length + overdueMaintenance.length;
  return { overdueCheckins, lowStock, expiringLicenses, overdueMaintenance, total };
}
