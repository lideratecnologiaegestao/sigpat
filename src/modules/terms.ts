import "server-only";
import { and, eq, desc, asc, isNull } from "drizzle-orm";
import { db } from "@/db";
import { termTemplates, users } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { slugify } from "@/lib/utils";

/** Termos atuais (versão corrente de cada termo). */
export async function listTerms(orgId: number) {
  return db.select({
    id: termTemplates.id, key: termTemplates.key, name: termTemplates.name,
    version: termTemplates.version, isDefault: termTemplates.isDefault, updatedAt: termTemplates.updatedAt,
  }).from(termTemplates)
    .where(and(eq(termTemplates.organizationId, orgId), eq(termTemplates.isCurrent, true), isNull(termTemplates.deletedAt)))
    .orderBy(asc(termTemplates.name));
}

export async function getCurrentTerm(orgId: number, key: string) {
  const [row] = await db.select().from(termTemplates)
    .where(and(eq(termTemplates.organizationId, orgId), eq(termTemplates.key, key), eq(termTemplates.isCurrent, true), isNull(termTemplates.deletedAt)));
  return row ?? null;
}

/** Histórico completo de versões de um termo (nada é apagado). */
export async function getTermVersions(orgId: number, key: string) {
  return db.select({
    id: termTemplates.id, version: termTemplates.version, body: termTemplates.body,
    isCurrent: termTemplates.isCurrent, at: termTemplates.createdAt, author: users.name,
  }).from(termTemplates)
    .leftJoin(users, eq(users.id, termTemplates.createdBy))
    .where(and(eq(termTemplates.organizationId, orgId), eq(termTemplates.key, key), isNull(termTemplates.deletedAt)))
    .orderBy(desc(termTemplates.version));
}

/** Corpo do termo marcado como padrão da organização (ou null). */
export async function getDefaultTermBody(orgId: number): Promise<string | null> {
  const [row] = await db.select({ body: termTemplates.body }).from(termTemplates)
    .where(and(eq(termTemplates.organizationId, orgId), eq(termTemplates.isCurrent, true), eq(termTemplates.isDefault, true), isNull(termTemplates.deletedAt)));
  return row?.body ?? null;
}

export async function createTerm(ctx: AuditContext, name: string, body: string) {
  return withAudit(ctx, async (tx) => {
    // chave única
    const existing = await tx.select({ key: termTemplates.key }).from(termTemplates).where(eq(termTemplates.organizationId, ctx.orgId!));
    const keys = new Set(existing.map((e) => e.key));
    const base = slugify(name) || "termo";
    let key = base, i = 2;
    while (keys.has(key)) key = `${base}-${i++}`;

    // se ainda não há termo padrão, este vira o padrão
    const [def] = await tx.select({ id: termTemplates.id }).from(termTemplates)
      .where(and(eq(termTemplates.organizationId, ctx.orgId!), eq(termTemplates.isCurrent, true), eq(termTemplates.isDefault, true)));

    const [row] = await tx.insert(termTemplates).values({
      organizationId: ctx.orgId!, key, name, version: 1, body, isCurrent: true, isDefault: !def,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ key: termTemplates.key });
    return row.key;
  });
}

/** Cria uma NOVA VERSÃO do termo (a anterior é preservada como histórico). */
export async function saveNewVersion(ctx: AuditContext, key: string, body: string) {
  return withAudit(ctx, async (tx) => {
    const [cur] = await tx.select().from(termTemplates)
      .where(and(eq(termTemplates.organizationId, ctx.orgId!), eq(termTemplates.key, key), eq(termTemplates.isCurrent, true)));
    if (!cur) throw new Error("Termo não encontrado");

    await tx.update(termTemplates).set({ isCurrent: false, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(termTemplates.organizationId, ctx.orgId!), eq(termTemplates.id, cur.id)));

    await tx.insert(termTemplates).values({
      organizationId: ctx.orgId!, key, name: cur.name, version: cur.version + 1, body,
      isCurrent: true, isDefault: cur.isDefault, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}

export async function setDefaultTerm(ctx: AuditContext, key: string) {
  return withAudit(ctx, async (tx) => {
    await tx.update(termTemplates).set({ isDefault: false, updatedBy: ctx.userId ?? null })
      .where(and(eq(termTemplates.organizationId, ctx.orgId!), eq(termTemplates.isCurrent, true), eq(termTemplates.isDefault, true)));
    await tx.update(termTemplates).set({ isDefault: true, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(termTemplates.organizationId, ctx.orgId!), eq(termTemplates.key, key), eq(termTemplates.isCurrent, true)));
  });
}
