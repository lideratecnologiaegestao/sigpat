import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appSettings } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { exigirContextoDaPlataforma } from "@/lib/da-organizacao";

const CHAVE = "branding";

export type Branding = {
  /** Nome exibido na tela de login (razão social, paróquia, escola…). */
  entidade: string | null;
  /** Frase curta sob o nome. */
  chamada: string | null;
  /** Caminhos relativos dentro de storage/uploads. */
  imagemLogin: string | null;
  logo: string | null;
};

const VAZIO: Branding = { entidade: null, chamada: null, imagemLogin: null, logo: null };

export async function getBranding(): Promise<Branding> {
  const [row] = await db.select({ value: appSettings.value }).from(appSettings).where(eq(appSettings.key, CHAVE));
  return { ...VAZIO, ...((row?.value as Partial<Branding>) ?? {}) };
}

/** Grava apenas os campos informados, preservando o restante. */
export async function setBranding(ctx: AuditContext, patch: Partial<Branding>) {
  // a identidade visual é GLOBAL por decisão (uma tela de entrada só)
  exigirContextoDaPlataforma(ctx);
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.select({ id: appSettings.id, value: appSettings.value })
      .from(appSettings).where(eq(appSettings.key, CHAVE));
    const value = { ...((row?.value as Partial<Branding>) ?? {}), ...patch };
    if (row) {
      await tx.update(appSettings)
        .set({ value, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(eq(appSettings.id, row.id));
    } else {
      await tx.insert(appSettings).values({
        key: CHAVE, value, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      });
    }
  });
}
