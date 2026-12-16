"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao } from "@/lib/guarda";
import { createSession, countByTag, toggleCount, recordCount, closeSession } from "@/modules/inventory-sessions";
import { contarKitNoInventario } from "@/modules/kits";
import { saveUpload } from "@/lib/uploads";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { inventoryCounts } from "@/db/schema";

export async function createSessionAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const loc = Number(formData.get("scopeLocationId"));
  // inventário sem local é o da organização inteira: só quem altera tudo abre
  const { s } = await autorizarCriacao("asset:audit", { locationId: loc || null });
  const ctx = await auditContextFrom(s);
  const id = await createSession(ctx, { name, scopeLocationId: loc || null });
  revalidatePath("/inventario");
  redirect(`/inventario/${id}`);
}

export async function countAction(formData: FormData) {
  const sessionId = Number(formData.get("sessionId"));
  const tag = String(formData.get("tag") ?? "").trim();
  if (!sessionId || !tag) return;
  const { s } = await autorizar("asset:audit", { tipo: "inventory_session", id: sessionId });
  const ctx = await auditContextFrom(s);
  try {
    await countByTag(ctx, sessionId, tag);
  } catch {
    // etiqueta inválida — apenas revalida (poderia exibir toast futuramente)
  }
  revalidatePath(`/inventario/${sessionId}`);
}

/** Conta um kit inteiro: todos os bens dele entram como encontrados de uma vez. */
export async function contarKitAction(formData: FormData) {
  const sessionId = Number(formData.get("sessionId"));
  const kitId = Number(formData.get("kitId"));
  if (!sessionId || !kitId) return;
  const { s } = await autorizar("asset:audit", { tipo: "inventory_session", id: sessionId });

  const ctx = await auditContextFrom(s);
  let msg = "";
  try {
    const r = await contarKitNoInventario(ctx, sessionId, kitId);
    msg = `Kit conferido: ${r.contados} bem(ns) marcado(s)${r.jaContados ? `, ${r.jaContados} já estava(m)` : ""}.`;
  } catch (e) {
    msg = (e as Error).message;
    revalidatePath(`/inventario/${sessionId}`);
    redirect(`/inventario/${sessionId}?erro=${encodeURIComponent(msg)}`);
  }
  revalidatePath(`/inventario/${sessionId}`);
  redirect(`/inventario/${sessionId}?ok=${encodeURIComponent(msg)}`);
}

export async function toggleCountAction(formData: FormData) {
  const sessionId = Number(formData.get("sessionId"));
  const countId = Number(formData.get("countId"));
  const found = formData.get("found") === "1";
  if (!countId) return;
  const { s } = await autorizar("asset:audit", { tipo: "inventory_count", id: countId });
  const ctx = await auditContextFrom(s);
  await toggleCount(ctx, countId, found);
  revalidatePath(`/inventario/${sessionId}`);
}

export async function recordCountAction(formData: FormData) {
  const sessionId = Number(formData.get("sessionId"));
  const countId = Number(formData.get("countId"));
  if (!countId) return;
  const { s } = await autorizar("asset:audit", { tipo: "inventory_count", id: countId });

  const condition = (String(formData.get("condition") ?? "") || null) as "good" | "fair" | "damaged" | "repair" | "discard" | null;
  const note = String(formData.get("note") ?? "").trim() || null;

  let photoPath: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    // a pasta é a da sessão DA CONTAGEM (já autorizada acima), não o
    // `sessionId` do formulário — senão a foto ia parar na pasta de outro
    // inventário (SEC-43)
    const [cont] = await db.select({ sessao: inventoryCounts.sessionId }).from(inventoryCounts)
      .where(and(eq(inventoryCounts.id, countId), eq(inventoryCounts.organizationId, s.orgId)));
    if (!cont) throw new Error("Contagem não encontrada.");
    photoPath = await saveUpload(photo, `inventory/${cont.sessao}`, `${countId}`);
  }

  const ctx = await auditContextFrom(s);
  await recordCount(ctx, { countId, condition, note, photoPath });
  revalidatePath(`/inventario/${sessionId}`);
}

export async function closeSessionAction(formData: FormData) {
  const id = Number(formData.get("sessionId"));
  if (!id) return;
  const { s } = await autorizar("asset:audit", { tipo: "inventory_session", id });
  const ctx = await auditContextFrom(s);
  await closeSession(ctx, id);
  revalidatePath(`/inventario/${id}`); revalidatePath("/inventario");
}
