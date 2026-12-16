import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { resolveCode, logScan } from "@/modules/scan";
import { existeNaOrganizacao } from "@/lib/da-organizacao";
import { locations } from "@/db/schema";
import { semCache, origemConfere } from "@/lib/resposta-api";

/**
 * Leitura avulsa de etiqueta (QR/código de barras/RFID) pela sessão do navegador.
 * POST { code, source?, purpose?, deviceId?, locationId? }
 * Aparelhos (coletor, portal) usam /api/v1/scan/batch com token próprio.
 *
 * Pede `asset:view` (SEC-26) — antes bastava estar logado — e o local
 * informado tem de ser desta organização.
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return semCache(NextResponse.json({ error: "Não autenticado" }, { status: 401 }));
  if (!origemConfere(req)) return semCache(NextResponse.json({ error: "Origem recusada" }, { status: 403 }));
  if (!(await can(session, "asset:view"))) return semCache(NextResponse.json({ error: "Sem permissão" }, { status: 403 }));

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }
  const code = String(body.code ?? "").trim();
  if (!code) return semCache(NextResponse.json({ error: "code obrigatório" }, { status: 400 }));
  if (code.length > 128) return semCache(NextResponse.json({ error: "code longo demais" }, { status: 400 }));

  const locationId = body.locationId != null && body.locationId !== "" ? Number(body.locationId) : null;
  if (locationId != null && !(await existeNaOrganizacao(locations, locationId, session.orgId))) {
    return semCache(NextResponse.json({ error: "Local não encontrado" }, { status: 400 }));
  }

  const ctx = {
    userId: session.userId, orgId: session.orgId,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    requestId: crypto.randomUUID(),
  };

  const item = await resolveCode(session.orgId, code);
  await logScan(ctx, {
    code, source: String(body.source ?? "portal").slice(0, 24), purpose: String(body.purpose ?? "lookup").slice(0, 24),
    deviceId: body.deviceId ? String(body.deviceId).slice(0, 64) : null,
    locationId,
  });

  return semCache(NextResponse.json({ found: Boolean(item), item }));
}
