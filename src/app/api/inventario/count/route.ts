import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { countByTag } from "@/modules/inventory-sessions";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* vazio */ }
  const sessionId = Number(body.sessionId);
  const tag = String(body.tag ?? "").trim();
  if (!sessionId || !tag) return NextResponse.json({ error: "sessionId e tag obrigatórios" }, { status: 400 });

  const ctx = {
    userId: session.userId, orgId: session.orgId,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    requestId: crypto.randomUUID(),
  };
  try {
    const geo = body.lat && body.lng ? { lat: String(body.lat), lng: String(body.lng) } : undefined;
    const name = await countByTag(ctx, sessionId, tag, geo);
    return NextResponse.json({ ok: true, name });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 200 });
  }
}
