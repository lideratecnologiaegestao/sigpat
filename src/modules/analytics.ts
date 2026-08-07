import "server-only";
import { and, eq, isNull, sql, desc } from "drizzle-orm";
import { db } from "@/db";
import { assets, statusLabels, assetModels, categories, movements } from "@/db/schema";

export async function analytics(org: number) {
  const [byCategory, byStatus, byMonth, kpi, valueRows] = await Promise.all([
    db.select({ label: categories.name, value: sql<number>`count(*)` })
      .from(assets)
      .leftJoin(assetModels, eq(assetModels.id, assets.modelId))
      .leftJoin(categories, eq(categories.id, assetModels.categoryId))
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt)))
      .groupBy(categories.name).orderBy(desc(sql`count(*)`)).limit(8),

    db.select({ label: statusLabels.name, color: statusLabels.color, value: sql<number>`count(*)` })
      .from(assets)
      .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt)))
      .groupBy(statusLabels.name, statusLabels.color).orderBy(desc(sql`count(*)`)),

    db.select({ month: sql<string>`to_char(date_trunc('month', ${movements.performedAt}), 'MM/YYYY')`, value: sql<number>`count(*)` })
      .from(movements)
      .where(and(eq(movements.organizationId, org), isNull(movements.deletedAt), sql`${movements.performedAt} > now() - interval '6 months'`))
      .groupBy(sql`date_trunc('month', ${movements.performedAt})`).orderBy(sql`date_trunc('month', ${movements.performedAt})`),

    db.select({
      totalAssets: sql<number>`(select count(*) from assets where organization_id=${org} and deleted_at is null)`,
      inUse: sql<number>`(select count(*) from assets where organization_id=${org} and deleted_at is null and assigned_to_id is not null)`,
      vehicles: sql<number>`(select count(*) from vehicles where organization_id=${org} and deleted_at is null)`,
      properties: sql<number>`(select count(*) from real_estate where organization_id=${org} and deleted_at is null)`,
    }).from(sql`(select 1) as x`),

    db.select({
      assetsValue: sql<string>`coalesce((select sum(purchase_cost) from assets where organization_id=${org} and deleted_at is null),0)`,
      realEstateValue: sql<string>`coalesce((select sum(coalesce(venal_value, acquisition_value)) from real_estate where organization_id=${org} and deleted_at is null),0)`,
      maintenanceCost: sql<string>`coalesce((select sum(cost) from maintenances where organization_id=${org} and deleted_at is null),0)`,
    }).from(sql`(select 1) as y`),
  ]);

  return {
    byCategory: byCategory.map((r) => ({ label: r.label ?? "Sem categoria", value: Number(r.value) })),
    byStatus: byStatus.map((r) => ({ label: r.label ?? "—", color: r.color ?? "#6b7280", value: Number(r.value) })),
    byMonth: byMonth.map((r) => ({ label: r.month, value: Number(r.value) })),
    kpi: kpi[0],
    value: valueRows[0],
  };
}
