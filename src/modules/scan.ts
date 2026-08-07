import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assetTags, tagScans, assets } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

export type Resolved = { type: "asset"; id: number; name: string; tag: string | null } | null;

/** Resolve um código (RFID/QR/barcode) para um item — via asset_tags ou etiqueta do ativo. */
export async function resolveCode(org: number, code: string): Promise<Resolved> {
  const c = code.trim();
  const [t] = await db.select({ taggableId: assetTags.taggableId, taggableType: assetTags.taggableType })
    .from(assetTags)
    .where(and(eq(assetTags.organizationId, org), eq(assetTags.code, c), eq(assetTags.active, true), isNull(assetTags.deletedAt)));
  const assetId = t?.taggableType === "asset" ? t.taggableId : null;

  const [a] = await db.select({ id: assets.id, name: assets.name, tag: assets.assetTag })
    .from(assets)
    .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt),
      assetId ? eq(assets.id, assetId) : eq(assets.assetTag, c)));
  return a ? { type: "asset", ...a } : null;
}

/**
 * Resolve muitos códigos de uma vez.
 * Um portal UHF devolve dezenas de leituras por passagem; consultar um a um
 * geraria uma consulta por etiqueta. Aqui são duas consultas no total.
 */
export async function resolveCodes(org: number, codes: string[]): Promise<Map<string, { id: number; name: string; tag: string }>> {
  const limpos = [...new Set(codes.map((c) => c.trim()).filter(Boolean))];
  if (!limpos.length) return new Map();

  const [porEtiqueta, porTag] = await Promise.all([
    db.select({ code: assetTags.code, assetId: assetTags.taggableId })
      .from(assetTags)
      .where(and(
        eq(assetTags.organizationId, org),
        eq(assetTags.taggableType, "asset"),
        eq(assetTags.active, true),
        isNull(assetTags.deletedAt),
        inArray(assetTags.code, limpos),
      )),
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag })
      .from(assets)
      .where(and(
        eq(assets.organizationId, org),
        isNull(assets.deletedAt),
        inArray(assets.assetTag, limpos),
      )),
  ]);

  const mapa = new Map<string, { id: number; name: string; tag: string }>();
  // 1) códigos que batem direto com a etiqueta de patrimônio
  for (const a of porTag) if (a.tag) mapa.set(a.tag, { id: a.id, name: a.name, tag: a.tag });

  // 2) códigos vindos de etiquetas eletrônicas vinculadas
  const faltantes = porEtiqueta.filter((t) => !mapa.has(t.code));
  if (faltantes.length) {
    const ids = [...new Set(faltantes.map((t) => t.assetId))];
    const bens = await db.select({ id: assets.id, name: assets.name, tag: assets.assetTag })
      .from(assets)
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), inArray(assets.id, ids)));
    const porId = new Map(bens.map((b) => [b.id, b]));
    for (const t of faltantes) {
      const b = porId.get(t.assetId);
      if (b) mapa.set(t.code, { id: b.id, name: b.name, tag: b.tag ?? "" });
    }
  }
  return mapa;
}

/** Registra várias leituras num único insert. */
export async function logScans(
  ctx: AuditContext,
  codes: string[],
  meta: { source?: string; purpose?: string; deviceId?: string | null; locationId?: number | null },
) {
  if (!codes.length) return 0;
  return withAudit(ctx, async (tx) => {
    await tx.insert(tagScans).values(codes.map((code) => ({
      organizationId: ctx.orgId!,
      code: code.trim().slice(0, 128),
      source: meta.source ?? "portal",
      purpose: meta.purpose ?? "lookup",
      deviceId: meta.deviceId ?? null,
      locationId: meta.locationId ?? null,
      scannedBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    })));
    return codes.length;
  });
}

export async function logScan(
  ctx: AuditContext,
  input: { code: string; source?: string; purpose?: string; deviceId?: string | null; locationId?: number | null },
) {
  return withAudit(ctx, async (tx) => {
    await tx.insert(tagScans).values({
      organizationId: ctx.orgId!, code: input.code.trim(),
      source: input.source ?? "portal", purpose: input.purpose ?? "lookup",
      deviceId: input.deviceId ?? null, locationId: input.locationId ?? null,
      scannedBy: ctx.userId ?? null, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}

export async function registerTag(
  ctx: AuditContext,
  input: { taggableId: number; code: string; tagType: string },
) {
  return withAudit(ctx, async (tx) => {
    await tx.insert(assetTags).values({
      organizationId: ctx.orgId!, taggableType: "asset", taggableId: input.taggableId,
      code: input.code.trim(), tagType: input.tagType as "qr" | "barcode" | "rfid_uhf" | "rfid_hf" | "nfc",
      active: true, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}
