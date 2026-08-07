import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, assetModels, categories, organizations } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { DEFAULT_TERM } from "@/lib/term";
import { getDefaultTermBody } from "./terms";

/**
 * Termo padrão da organização, em cascata:
 * cadastro versionado (termo marcado como padrão) → settings.termText (legado) → padrão do sistema.
 */
export async function getOrgDefaultTerm(orgId: number): Promise<string> {
  const fromRegistry = await getDefaultTermBody(orgId);
  if (fromRegistry && fromRegistry.trim()) return fromRegistry;
  const [o] = await db.select({ settings: organizations.settings }).from(organizations).where(eq(organizations.id, orgId));
  const t = (o?.settings as { termText?: string } | null)?.termText;
  return t && t.trim() ? t : DEFAULT_TERM;
}

export async function setOrgDefaultTerm(ctx: AuditContext, text: string) {
  return withAudit(ctx, async (tx) => {
    const [o] = await tx.select({ settings: organizations.settings }).from(organizations).where(eq(organizations.id, ctx.orgId!));
    const settings = { ...((o?.settings as Record<string, unknown>) ?? {}), termText: text.trim() || null };
    await tx.update(organizations).set({ settings, updatedAt: new Date(), updatedBy: ctx.userId ?? null }).where(eq(organizations.id, ctx.orgId!));
  });
}

/** Resolve, para um ativo: se a categoria exige termo e qual o texto (categoria → org → padrão). */
export async function resolveTermForAsset(orgId: number, assetId: number): Promise<{ required: boolean; termText: string }> {
  const [row] = await db.select({ require: categories.requireAcceptance, eula: categories.eulaText })
    .from(assets)
    .leftJoin(assetModels, eq(assetModels.id, assets.modelId))
    .leftJoin(categories, eq(categories.id, assetModels.categoryId))
    .where(and(eq(assets.id, assetId), eq(assets.organizationId, orgId)));
  const orgDefault = await getOrgDefaultTerm(orgId);
  const termText = row?.eula && row.eula.trim() ? row.eula : orgDefault;
  return { required: Boolean(row?.require), termText };
}
