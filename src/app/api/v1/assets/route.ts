import { NextResponse, type NextRequest } from "next/server";
import { and, eq, isNull, or, ilike, desc } from "drizzle-orm";
import { db } from "@/db";
import { assets, statusLabels, locations } from "@/db/schema";
import { apiAuth } from "@/lib/api-auth";

export async function GET(req: NextRequest) {
  const auth = await apiAuth(req, "bens:ler");
  if (!auth) return NextResponse.json({ error: "não autorizado" }, { status: 401 });

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const where = [eq(assets.organizationId, auth.orgId), isNull(assets.deletedAt)];
  if (q) where.push(or(ilike(assets.name, `%${q}%`), ilike(assets.assetTag, `%${q}%`), ilike(assets.serial, `%${q}%`))!);

  const rows = await db.select({
    id: assets.id, tag: assets.assetTag, name: assets.name, serial: assets.serial,
    status: statusLabels.name, location: locations.name,
    assignedTo: assets.assignedToId, assignedType: assets.assignedToType,
  }).from(assets)
    .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
    .leftJoin(locations, eq(locations.id, assets.locationId))
    .where(and(...where)).orderBy(desc(assets.id)).limit(50);

  return NextResponse.json({ data: rows, meta: { count: rows.length } });
}
