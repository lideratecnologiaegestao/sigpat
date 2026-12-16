import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { autenticarDispositivo } from "@/modules/devices";
import { resolveCodes, logScans } from "@/modules/scan";
import { contarLote } from "@/modules/inventory-sessions";
import type { AuditContext } from "@/db/context";
import type { SessionPayload } from "@/lib/session";
import { can } from "@/lib/rbac";
import { recusaDeArea } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { existeNaOrganizacao } from "@/lib/da-organizacao";
import { locations } from "@/db/schema";
import { semCache, origemConfere, mensagemSegura } from "@/lib/resposta-api";

/** Teto por chamada: um portal pode disparar milhares de leituras em rajada. */
const MAX_CODIGOS = 1000;

type Origem =
  | { tipo: "dispositivo"; orgId: number; nome: string; deviceId: number; locationId: number | null }
  | { tipo: "sessao"; orgId: number; userId: number; sessao: SessionPayload };

/** Aceita token de aparelho (coletor/portal) ou sessão de navegador. */
async function identificar(req: NextRequest): Promise<Origem | null> {
  const auth = req.headers.get("authorization") ?? "";
  if (auth.startsWith("Bearer ")) {
    const d = await autenticarDispositivo(auth.slice(7).trim());
    return d ? { tipo: "dispositivo", orgId: d.orgId, nome: d.nome, deviceId: d.deviceId, locationId: d.locationId } : null;
  }
  const s = await getSession();
  return s ? { tipo: "sessao", orgId: s.orgId, userId: s.userId, sessao: s } : null;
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
    return semCache(NextResponse.json({ error: "Token de aparelho inválido ou sessão ausente." }, { status: 401 }));
  }
  // Pela sessão do navegador valem as regras de quem está logado (SEC-26):
  // mesma origem, e `asset:view` para consultar o acervo.
  if (origem.tipo === "sessao") {
    if (!origemConfere(req)) return semCache(NextResponse.json({ error: "Origem recusada" }, { status: 403 }));
    if (!(await can(origem.sessao, "asset:view"))) return semCache(NextResponse.json({ error: "Sem permissão" }, { status: 403 }));
  }

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }

  // aceita ["ABC"] ou [{ code: "ABC" }] — coletores variam no formato
  const bruto = Array.isArray(body.codes) ? body.codes : [];
  const codigos = [...new Set(
    bruto
      .map((c) => (typeof c === "string" ? c : (c as { code?: unknown })?.code))
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0 && c.trim().length <= 128)
      .map((c) => c.trim()),
  )];

  if (!codigos.length) return semCache(NextResponse.json({ error: "Envie ao menos um código em 'codes' (até 128 caracteres cada)." }, { status: 400 }));
  if (codigos.length > MAX_CODIGOS) {
    return semCache(NextResponse.json(
      { error: `Máximo de ${MAX_CODIGOS} códigos por chamada. Divida o lote.`, recebidos: codigos.length },
      { status: 413 },
    ));
  }

  const purpose = String(body.purpose ?? "lookup").slice(0, 24);
  const locationId = body.locationId != null
    ? Number(body.locationId)
    : (origem.tipo === "dispositivo" ? origem.locationId : null);
  // o local informado no corpo tem de ser desta organização
  if (body.locationId != null && !(await existeNaOrganizacao(locations, locationId, origem.orgId))) {
    return semCache(NextResponse.json({ error: "Local não encontrado." }, { status: 400 }));
  }

  // Alimentar uma sessão de inventário é CONTAR: pela sessão do navegador pede
  // `asset:audit` e o inventário dentro da área de quem conta, como a contagem
  // pela tela (SEC-17). O aparelho já é da organização e é cadastrado por ela.
  const sessionId = Number(body.sessionId);
  if (sessionId && origem.tipo === "sessao") {
    if (!(await can(origem.sessao, "asset:audit"))) return semCache(NextResponse.json({ error: "Sem permissão para contar inventário." }, { status: 403 }));
    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) return semCache(NextResponse.json({ error: "sessionId inválido." }, { status: 400 }));
    const recusa = await recusaDeArea(origem.sessao, await escopoDe(origem.sessao), { tipo: "inventory_session", id: sessionId });
    if (recusa) return semCache(NextResponse.json({ error: recusa }, { status: 404 }));
  }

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
  if (!sessionId) {
    return semCache(NextResponse.json({
      ok: true,
      recebidos: codigos.length,
      identificados: encontrados.size,
      desconhecidos,
      itens: [...encontrados.entries()].map(([code, a]) => ({ code, ...a })),
    }));
  }

  try {
    const geo = body.lat && body.lng ? { lat: String(body.lat), lng: String(body.lng) } : undefined;
    const r = await contarLote(ctx, sessionId, [...encontrados.values()].map((a) => a.id), geo);
    return semCache(NextResponse.json({
      ok: true,
      sessionId,
      recebidos: codigos.length,
      identificados: encontrados.size,
      contados: r.contados,
      jaContados: r.jaContados,
      desconhecidos,
    }));
  } catch (e) {
    return semCache(NextResponse.json({ error: mensagemSegura(e), recebidos: codigos.length }, { status: 409 }));
  }
}
