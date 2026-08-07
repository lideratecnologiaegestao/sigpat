import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { resolveCode, logScan } from "@/modules/scan";

/**
 * Endpoint para portais/leitores RFID e handhelds.
 * POST { code, source?, purpose?, deviceId?, locationId? }
 * Autenticação: sessão (para testes) — em produção, use token de dispositivo com escopo 'scan'.
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }
  const code = String(body.code ?? "").trim();
  if (!code) return NextResponse.json({ error: "code obrigatório" }, { status: 400 });

  const ctx = {
    userId: session.userId, orgId: session.orgId,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    requestId: crypto.randomUUID(),
  };

  const item = await resolveCode(session.orgId, code);
  await logScan(ctx, {
    code, source: String(body.source ?? "portal"), purpose: String(body.purpose ?? "lookup"),
    deviceId: body.deviceId ? String(body.deviceId) : null,
    locationId: body.locationId ? Number(body.locationId) : null,
  });

  return NextResponse.json({ found: Boolean(item), item });
}
