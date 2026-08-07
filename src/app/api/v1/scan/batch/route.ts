import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { autenticarDispositivo } from "@/modules/devices";
import { resolveCodes, logScans } from "@/modules/scan";
import { contarLote } from "@/modules/inventory-sessions";
import type { AuditContext } from "@/db/context";

/** Teto por chamada: um portal pode disparar milhares de leituras em rajada. */
const MAX_CODIGOS = 1000;

type Origem =
  | { tipo: "dispositivo"; orgId: number; nome: string; deviceId: number; locationId: number | null }
  | { tipo: "sessao"; orgId: number; userId: number };

/** Aceita token de aparelho (coletor/portal) ou sessão de navegador. */
async function identificar(req: NextRequest): Promise<Origem | null> {
  const auth = req.headers.get("authorization") ?? "";
  if (auth.startsWith("Bearer ")) {
    const d = await autenticarDispositivo(auth.slice(7).trim());
    return d ? { tipo: "dispositivo", orgId: d.orgId, nome: d.nome, deviceId: d.deviceId, locationId: d.locationId } : null;
  }
  const s = await getSession();
  return s ? { tipo: "sessao", orgId: s.orgId, userId: s.userId } : null;
}

/**
 * Recebe um lote de leituras de um coletor UHF, portal ou catraca.
 *
 * POST /api/v1/scan/batch
 * Authorization: Bearer <token do aparelho>
 * {
 *   "codes": ["E28011700000...", "SIGPAT-0001", ...],
 *   "sessionId": 3,          // opcional: alimenta esta sessão de inventário
 *   "purpose": "inventory",  // lookup | inventory | movement
 *   "locationId": 5,         // opcional: sobrepõe o local do aparelho
 *   "lat": "-15.60", "lng": "-56.09"
 * }
 */
export async function POST(req: NextRequest) {
  const origem = await identificar(req);
  if (!origem) {
    return NextResponse.json({ error: "Token de aparelho inválido ou sessão ausente." }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }

  // aceita ["ABC"] ou [{ code: "ABC" }] — coletores variam no formato
  const bruto = Array.isArray(body.codes) ? body.codes : [];
  const codigos = [...new Set(
    bruto
      .map((c) => (typeof c === "string" ? c : (c as { code?: unknown })?.code))
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .map((c) => c.trim()),
  )];

  if (!codigos.length) return NextResponse.json({ error: "Envie ao menos um código em 'codes'." }, { status: 400 });
  if (codigos.length > MAX_CODIGOS) {
    return NextResponse.json(
      { error: `Máximo de ${MAX_CODIGOS} códigos por chamada. Divida o lote.`, recebidos: codigos.length },
      { status: 413 },
    );
  }

  const purpose = String(body.purpose ?? "lookup");
  const locationId = body.locationId != null
    ? Number(body.locationId)
    : (origem.tipo === "dispositivo" ? origem.locationId : null);

  const ctx: AuditContext = {
    userId: origem.tipo === "sessao" ? origem.userId : null,
    orgId: origem.orgId,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    requestId: crypto.randomUUID(),
  };

  const encontrados = await resolveCodes(origem.orgId, codigos);
  const desconhecidos = codigos.filter((c) => !encontrados.has(c));

  await logScans(ctx, codigos, {
    source: origem.tipo === "dispositivo" ? "portal" : "web",
    purpose,
    deviceId: origem.tipo === "dispositivo" ? `#${origem.deviceId} ${origem.nome}`.slice(0, 64) : null,
    locationId: Number.isFinite(locationId) ? locationId : null,
  });

  // Sem sessão de inventário, a chamada é só consulta + registro das leituras.
  const sessionId = Number(body.sessionId);
  if (!sessionId) {
    return NextResponse.json({
      ok: true,
      recebidos: codigos.length,
      identificados: encontrados.size,
      desconhecidos,
      itens: [...encontrados.entries()].map(([code, a]) => ({ code, ...a })),
    });
  }

  try {
    const geo = body.lat && body.lng ? { lat: String(body.lat), lng: String(body.lng) } : undefined;
    const r = await contarLote(ctx, sessionId, [...encontrados.values()].map((a) => a.id), geo);
    return NextResponse.json({
      ok: true,
      sessionId,
      recebidos: codigos.length,
      identificados: encontrados.size,
      contados: r.contados,
      jaContados: r.jaContados,
      desconhecidos,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message, recebidos: codigos.length }, { status: 409 });
  }
}
