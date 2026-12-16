import { NextResponse, type NextRequest } from "next/server";
import { isNull } from "drizzle-orm";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { runJobs } from "@/modules/jobs";
import { segredoConfere } from "@/lib/segredo-confere";

/**
 * Runner das rotinas periódicas. Agende um cron externo para chamar:
 *   POST /api/cron/run   header: x-cron-secret: <CRON_SECRET>
 * Roda para todas as organizações ativas.
 */
export async function POST(req: NextRequest) {
  // comparação em tempo constante; sem CRON_SECRET a rota fica fechada
  if (!segredoConfere(req.headers.get("x-cron-secret"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const orgs = await db.select({ id: organizations.id }).from(organizations).where(isNull(organizations.deletedAt));
  const results: Record<number, unknown> = {};
  for (const o of orgs) results[o.id] = await runJobs(o.id);
  return NextResponse.json({ ok: true, orgs: orgs.length, results });
}
