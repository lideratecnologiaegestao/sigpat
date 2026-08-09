import "server-only";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { withAudit, type AuditContext } from "@/db/context";
import { getResource, RESOURCES, type ResourceDef } from "./registry";
import { exigirDestinoExterno } from "@/lib/destino-externo";

type Row = Record<string, unknown>;

/**
 * Conferências que o formulário genérico não sabe fazer sozinho.
 * O webhook é o único caso hoje: o endereço de destino sai do sistema e vai
 * bater em outra máquina, então precisa ser conferido antes de ser guardado.
 */
const VALIDADORES: Record<string, (v: Row) => Promise<void>> = {
  webhooks: async (v) => {
    if (typeof v.url === "string" && v.url.trim()) await exigirDestinoExterno(v.url.trim());
  },
};

async function conferir(def: ResourceDef, values: Row) {
  await VALIDADORES[def.key]?.(values);
}

export async function listRows(def: ResourceDef, org: number): Promise<Row[]> {
  const t = def.table;
  return db.select().from(t)
    .where(and(eq(t.organizationId, org), isNull(t.deletedAt)))
    .orderBy(asc(t[def.orderColumn]));
}

export async function getRow(def: ResourceDef, org: number, id: number): Promise<Row | null> {
  const t = def.table;
  const rows = await db.select().from(t).where(and(eq(t.id, id), eq(t.organizationId, org))).limit(1);
  return (rows[0] as Row) ?? null;
}

/** Opções (id+nome) para campos "ref" do formulário. */
export async function refOptionsFor(def: ResourceDef, org: number): Promise<Record<string, { id: number; name: string }[]>> {
  const out: Record<string, { id: number; name: string }[]> = {};
  for (const f of def.fields) {
    if (f.type === "ref" && f.ref) {
      const rdef = getResource(f.ref);
      if (!rdef) continue;
      const t = rdef.table;
      out[f.name] = (await db.select({ id: t.id, name: t.name }).from(t)
        .where(and(eq(t.organizationId, org), isNull(t.deletedAt))).orderBy(asc(t.name))) as { id: number; name: string }[];
    }
  }
  return out;
}

export async function createRow(def: ResourceDef, ctx: AuditContext, values: Row) {
  await conferir(def, values);
  return withAudit(ctx, async (tx) => {
    const [row] = await tx.insert(def.table).values({
      ...values, organizationId: ctx.orgId!, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: def.table.id });
    return row.id as number;
  });
}

export async function updateRow(def: ResourceDef, ctx: AuditContext, id: number, values: Row) {
  await conferir(def, values);
  return withAudit(ctx, async (tx) => {
    await tx.update(def.table)
      .set({ ...values, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(def.table.id, id), eq(def.table.organizationId, ctx.orgId!)));
  });
}

export async function softDeleteRow(def: ResourceDef, ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(def.table)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(def.table.id, id), eq(def.table.organizationId, ctx.orgId!)));
  });
}

/** Contagem de itens por recurso (para a página inicial de config). */
export async function resourceCounts(org: number): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  await Promise.all(Object.values(RESOURCES).map(async (def) => {
    const t = def.table;
    const rows = await db.select({ id: t.id }).from(t).where(and(eq(t.organizationId, org), isNull(t.deletedAt)));
    out[def.key] = rows.length;
  }));
  return out;
}
