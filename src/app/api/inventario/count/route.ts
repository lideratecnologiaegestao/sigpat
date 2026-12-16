import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { recusaDeArea } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { countByTag } from "@/modules/inventory-sessions";
import { semCache, mensagemSegura, origemConfere } from "@/lib/resposta-api";

/**
 * Contagem de inventário pela câmera (leitura de etiqueta).
 *
 * É a mesma operação de `countAction` e pede o mesmo: `asset:audit` e a
 * sessão de inventário dentro da área de quem conta (SEC-17). Antes bastava
 * estar logado — até a conta da TV contava.
 */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return semCache(NextResponse.json({ error: "Não autenticado" }, { status: 401 }));
  if (!origemConfere(req)) return semCache(NextResponse.json({ error: "Origem recusada" }, { status: 403 }));
  if (!(await can(session, "asset:audit"))) return semCache(NextResponse.json({ error: "Sem permissão" }, { status: 403 }));

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* vazio */ }
  const sessionId = Number(body.sessionId);
  const tag = String(body.tag ?? "").trim().slice(0, 120);
  if (!Number.isSafeInteger(sessionId) || sessionId <= 0 || !tag) {
    return semCache(NextResponse.json({ error: "sessionId e tag obrigatórios" }, { status: 400 }));
  }

  const recusa = await recusaDeArea(session, await escopoDe(session), { tipo: "inventory_session", id: sessionId });
  if (recusa) return semCache(NextResponse.json({ ok: false, error: recusa }, { status: 404 }));

  const ctx = {
    userId: session.userId, orgId: session.orgId,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    requestId: crypto.randomUUID(),
  };
  try {
    const coord = (v: unknown) => (typeof v === "number" || typeof v === "string") && /^-?\d{1,3}(\.\d{1,10})?$/.test(String(v)) ? String(v) : null;
    const lat = coord(body.lat), lng = coord(body.lng);
    const geo = lat && lng ? { lat, lng } : undefined;
    const name = await countByTag(ctx, sessionId, tag, geo);
    return semCache(NextResponse.json({ ok: true, name }));
  } catch (e) {
    return semCache(NextResponse.json({ ok: false, error: mensagemSegura(e) }, { status: 422 }));
  }
}
