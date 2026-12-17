import "server-only";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, inventorySessions, inventoryCounts, users } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

/** Cria a sessão e monta a lista esperada (assets do escopo) como 'missing'. */
export async function createSession(ctx: AuditContext, data: { name: string; scopeLocationId?: number | null }) {
  return withAudit(ctx, async (tx) => {
    const [sess] = await tx.insert(inventorySessions).values({
      organizationId: ctx.orgId!, name: data.name, scopeLocationId: data.scopeLocationId ?? null,
      status: "counting", startedBy: ctx.userId ?? null, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: inventorySessions.id });

    const scope = [eq(assets.organizationId, ctx.orgId!), isNull(assets.deletedAt)];
    if (data.scopeLocationId) scope.push(eq(assets.locationId, data.scopeLocationId));
    const expected = await tx.select({ id: assets.id, loc: assets.locationId }).from(assets).where(and(...scope));

    if (expected.length) {
      await tx.insert(inventoryCounts).values(expected.map((a) => ({
        organizationId: ctx.orgId!, sessionId: sess.id, itemType: "asset", itemId: a.id,
        expectedLocationId: a.loc, status: "missing" as const, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      })));
    }
    return sess.id;
  });
}

/** Marca um item como encontrado pela etiqueta; fora do escopo vira 'unexpected'. Grava GPS se informado. */
export async function countByTag(ctx: AuditContext, sessionId: number, tag: string, geo?: { lat?: string | null; lng?: string | null }) {
  return withAudit(ctx, async (tx) => {
    // a sessão precisa ser desta organização e ainda estar aberta (SEC-17):
    // antes, a API gravava contagem na sessão de outra organização e em
    // inventário já encerrado, que é documento da comissão
    // FOR UPDATE: as leituras da mesma sessão entram uma de cada vez — duas
    // simultâneas do mesmo bem gravavam duas contagens (SEC-30)
    const [sess] = await tx.select({ status: inventorySessions.status })
      .from(inventorySessions)
      .where(and(
        eq(inventorySessions.id, sessionId),
        eq(inventorySessions.organizationId, ctx.orgId!),
        isNull(inventorySessions.deletedAt),
      ))
      .for("update");
    if (!sess) throw new Error("Sessão de inventário não encontrada nesta organização.");
    if (sess.status === "closed") throw new Error("Esta sessão de inventário já foi encerrada.");

    const [asset] = await tx.select({ id: assets.id, name: assets.name })
      .from(assets)
      .where(and(eq(assets.organizationId, ctx.orgId!), eq(assets.assetTag, tag.trim()), isNull(assets.deletedAt)));
    if (!asset) throw new Error(`Etiqueta "${tag}" não encontrada.`);

    const geoCols = geo?.lat && geo?.lng ? { geoLat: geo.lat, geoLng: geo.lng } : {};

    const [existing] = await tx.select({ id: inventoryCounts.id })
      .from(inventoryCounts)
      .where(and(
        eq(inventoryCounts.sessionId, sessionId), eq(inventoryCounts.itemId, asset.id),
        eq(inventoryCounts.itemType, "asset"), eq(inventoryCounts.organizationId, ctx.orgId!),
      ));

    const agora = new Date();
    if (existing) {
      await tx.update(inventoryCounts)
        .set({ status: "found", countedBy: ctx.userId ?? null, countedAt: agora, updatedBy: ctx.userId ?? null, ...geoCols })
        .where(and(eq(inventoryCounts.organizationId, ctx.orgId!), eq(inventoryCounts.id, existing.id)));
    } else {
      await tx.insert(inventoryCounts).values({
        organizationId: ctx.orgId!, sessionId, itemType: "asset", itemId: asset.id,
        status: "unexpected", countedBy: ctx.userId ?? null, countedAt: agora,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null, ...geoCols,
      });
    }

    // grava o resumo no próprio bem: é o que a ficha e a listagem mostram
    await tx.update(assets).set({
      lastInventoryAt: agora,
      lastInventoryBy: ctx.userId ?? null,
      lastInventorySessionId: sessionId,
      lastAuditDate: agora,
      updatedAt: agora, updatedBy: ctx.userId ?? null,
    }).where(and(eq(assets.id, asset.id), eq(assets.organizationId, ctx.orgId!)));

    return asset.name;
  });
}

/** Marca/desmarca um item manualmente (por id da linha de contagem). */
export async function toggleCount(ctx: AuditContext, countId: number, found: boolean) {
  return withAudit(ctx, async (tx) => {
    await tx.update(inventoryCounts)
      .set({ status: found ? "found" : "missing", countedBy: found ? ctx.userId ?? null : null, countedAt: found ? new Date() : null, updatedBy: ctx.userId ?? null })
      .where(and(eq(inventoryCounts.id, countId), eq(inventoryCounts.organizationId, ctx.orgId!)));
  });
}

type Condition = "good" | "fair" | "damaged" | "repair" | "discard";

/** Registra a contagem de um item com situação, observação e foto. */
export async function recordCount(
  ctx: AuditContext,
  input: { countId: number; condition?: Condition | null; note?: string | null; photoPath?: string | null },
) {
  return withAudit(ctx, async (tx) => {
    const agora = new Date();
    const [linha] = await tx.update(inventoryCounts)
      .set({
        status: "found",
        condition: input.condition ?? null,
        conditionNote: input.note ?? null,
        ...(input.photoPath ? { photoUrl: input.photoPath } : {}),
        countedBy: ctx.userId ?? null,
        countedAt: agora,
        updatedBy: ctx.userId ?? null,
      })
      .where(and(eq(inventoryCounts.id, input.countId), eq(inventoryCounts.organizationId, ctx.orgId!)))
      .returning({ itemId: inventoryCounts.itemId, itemType: inventoryCounts.itemType, sessionId: inventoryCounts.sessionId });

    if (linha?.itemType === "asset") {
      await tx.update(assets).set({
        lastInventoryAt: agora,
        lastInventoryBy: ctx.userId ?? null,
        lastInventorySessionId: linha.sessionId,
        lastInventoryCondition: input.condition ?? null,
        lastAuditDate: agora,
        updatedAt: agora, updatedBy: ctx.userId ?? null,
      }).where(and(eq(assets.id, linha.itemId), eq(assets.organizationId, ctx.orgId!)));
    }
  });
}

export type ResultadoLote = {
  contados: number;
  jaContados: number;
  desconhecidos: string[];
  sessaoFechada?: boolean;
};

/**
 * Marca vários bens como encontrados numa passada — é assim que um portal ou
 * coletor UHF alimenta o inventário: ele lê a sala inteira e manda tudo junto.
 *
 * Recebe os ids já resolvidos (ver resolveCodes) para não repetir consultas.
 */
export async function contarLote(
  ctx: AuditContext,
  sessionId: number,
  assetIds: number[],
  geo?: { lat?: string | null; lng?: string | null },
): Promise<ResultadoLote> {
  const unicos = [...new Set(assetIds)];
  if (!unicos.length) return { contados: 0, jaContados: 0, desconhecidos: [] };

  return withAudit(ctx, async (tx) => {
    // a sessão precisa ser desta organização e ainda estar aberta
    const [sess] = await tx.select({ id: inventorySessions.id, status: inventorySessions.status })
      .from(inventorySessions)
      .where(and(
        eq(inventorySessions.id, sessionId),
        eq(inventorySessions.organizationId, ctx.orgId!),
        isNull(inventorySessions.deletedAt),
      ))
      .for("update"); // um lote de cada vez por sessão (SEC-30)
    if (!sess) throw new Error("Sessão de inventário não encontrada nesta organização.");
    if (sess.status === "closed") throw new Error("Esta sessão de inventário já foi encerrada.");

    const agora = new Date();
    const geoCols = geo?.lat && geo?.lng ? { geoLat: geo.lat, geoLng: geo.lng } : {};

    const existentes = await tx.select({ id: inventoryCounts.id, itemId: inventoryCounts.itemId, status: inventoryCounts.status })
      .from(inventoryCounts)
      .where(and(
        eq(inventoryCounts.sessionId, sessionId),
        eq(inventoryCounts.itemType, "asset"),
        inArray(inventoryCounts.itemId, unicos),
      ));
    const porItem = new Map(existentes.map((e) => [e.itemId, e]));

    const paraAtualizar = existentes.filter((e) => e.status !== "found").map((e) => e.id);
    const jaContados = existentes.length - paraAtualizar.length;
    const inéditos = unicos.filter((id) => !porItem.has(id));

    if (paraAtualizar.length) {
      await tx.update(inventoryCounts)
        .set({ status: "found", countedBy: ctx.userId ?? null, countedAt: agora, updatedBy: ctx.userId ?? null, ...geoCols })
        .where(and(eq(inventoryCounts.organizationId, ctx.orgId!), inArray(inventoryCounts.id, paraAtualizar)));
    }

    // lidos fora do escopo da sessão entram como 'unexpected', para aparecerem na conciliação
    if (inéditos.length) {
      await tx.insert(inventoryCounts).values(inéditos.map((itemId) => ({
        organizationId: ctx.orgId!, sessionId, itemType: "asset", itemId,
        status: "unexpected" as const, countedBy: ctx.userId ?? null, countedAt: agora,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null, ...geoCols,
      })));
    }

    await tx.update(assets).set({
      lastInventoryAt: agora,
      lastInventoryBy: ctx.userId ?? null,
      lastInventorySessionId: sessionId,
      lastAuditDate: agora,
      updatedAt: agora, updatedBy: ctx.userId ?? null,
    }).where(and(inArray(assets.id, unicos), eq(assets.organizationId, ctx.orgId!)));

    return { contados: paraAtualizar.length + inéditos.length, jaContados, desconhecidos: [] };
  });
}

/**
 * Histórico de inventário de um bem: toda vez que ele foi (ou deveria ter sido)
 * conferido, em qual sessão, por quem e em que estado.
 */
export async function historicoDeInventario(orgId: number, itemId: number, itemType = "asset") {
  return db.select({
    id: inventoryCounts.id,
    sessionId: inventoryCounts.sessionId,
    sessao: inventorySessions.name,
    sessaoStatus: inventorySessions.status,
    status: inventoryCounts.status,
    condicao: inventoryCounts.condition,
    observacao: inventoryCounts.conditionNote,
    foto: inventoryCounts.photoUrl,
    geoLat: inventoryCounts.geoLat,
    geoLng: inventoryCounts.geoLng,
    contadoEm: inventoryCounts.countedAt,
    contadoPor: users.name,
    iniciadaEm: inventorySessions.startedAt,
  })
    .from(inventoryCounts)
    .innerJoin(inventorySessions, eq(inventorySessions.id, inventoryCounts.sessionId))
    .leftJoin(users, eq(users.id, inventoryCounts.countedBy))
    .where(and(
      eq(inventoryCounts.organizationId, orgId),
      eq(inventoryCounts.itemId, itemId),
      eq(inventoryCounts.itemType, itemType),
      isNull(inventoryCounts.deletedAt),
    ))
    .orderBy(desc(inventorySessions.startedAt))
    .limit(50);
}

export async function closeSession(ctx: AuditContext, sessionId: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(inventorySessions)
      .set({ status: "closed", closedAt: new Date(), updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(inventorySessions.id, sessionId), eq(inventorySessions.organizationId, ctx.orgId!)));
  });
}
