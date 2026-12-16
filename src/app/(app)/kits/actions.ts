"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { autorizar, autorizarCriacao, recusaDeDestino, recusaDosItensDoKit } from "@/lib/guarda";
import { contextoAtivo, localDoContexto } from "@/modules/contexto";
import {
  criarKit, atualizarKit, adicionarItem, removerItem, desativarKit,
  emprestarKit, devolverKit, type TipoItem,
} from "@/modules/kits";
import { saveUpload } from "@/lib/uploads";
import { tentar } from "@/lib/acao";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};


const MAX_FOTO = 8 * 1024 * 1024;

/**
 * Converte os campos de foto do formulário em caminhos no disco.
 * Cada item chega como um JSON com `path` (já enviada pelo celular) ou
 * `dataUrl` (capturada pela webcam) — os dois caminhos terminam igual aqui.
 */
async function resolverFotos(formData: FormData, kitId: number, momento: string) {
  const brutas = formData.getAll("fotos").map(String).filter(Boolean);
  const saida: { ordem: number; rotulo: string; path: string }[] = [];

  for (const linha of brutas) {
    let f: { ordem?: number; rotulo?: string; path?: string; dataUrl?: string };
    try { f = JSON.parse(linha); } catch { continue; }
    const ordem = Number(f.ordem ?? 0);
    const rotulo = String(f.rotulo ?? `Item ${ordem + 1}`);

    if (f.path) {
      // veio do celular: aceita só caminhos dentro da pasta deste kit
      if (!new RegExp(`^kits/${kitId}/[\\w.-]+$`).test(f.path)) {
        throw new Error("Caminho de foto inválido.");
      }
      saida.push({ ordem, rotulo, path: f.path });
      continue;
    }
    if (f.dataUrl?.startsWith("data:image/")) {
      const b64 = f.dataUrl.split(",")[1] ?? "";
      const bytes = Buffer.from(b64, "base64");
      if (bytes.length > MAX_FOTO) throw new Error(`Foto do item ${ordem + 1} acima de 8 MB.`);
      const tipo = f.dataUrl.slice(5, f.dataUrl.indexOf(";")) || "image/jpeg";
      const arquivo = new File([new Uint8Array(bytes)], `item.${tipo.split("/")[1] ?? "jpg"}`, { type: tipo });
      saida.push({ ordem, rotulo, path: await saveUpload(arquivo, `kits/${kitId}`, `${momento}-${ordem}-${Date.now()}`) });
    }
  }
  return saida.sort((a, b) => a.ordem - b.ordem);
}

function ler(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    codigo: String(formData.get("codigo") ?? "").trim() || null,
    categoryId: num(formData.get("categoryId")),
    locationId: num(formData.get("locationId")),
    loanable: formData.get("loanable") != null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  };
}

export async function criarKitAction(formData: FormData) {
  const s = await requireUser();
  const bruto = ler(formData);
  if (!bruto.name) redirect(`/kits?erro=${encodeURIComponent("Dê um nome ao kit.")}`);
  const data = { ...bruto, locationId: localDoContexto(bruto.locationId, await contextoAtivo(s)) };
  await autorizarCriacao("kit:create", { locationId: data.locationId, categoryId: data.categoryId });

  const ctx = await auditContextFrom(s);
  let id: number | null = null;
  const erro = await tentar(async () => { id = await criarKit(ctx, data); });
  revalidatePath("/kits");
  redirect(erro || id == null
    ? `/kits?erro=${encodeURIComponent(erro ?? "Falha ao criar o kit.")}`
    : `/kits/${id}`);
}

export async function atualizarKitAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s, escopo } = await autorizar("kit:update", { tipo: "kit", id });
  const data = ler(formData);
  // o destino da mudança também precisa ser da sua área (SEC-41)
  const recusa = recusaDeDestino(escopo, { locationId: data.locationId, categoryId: data.categoryId });
  if (recusa) redirect(`/kits/${id}?erro=${encodeURIComponent(recusa)}`);
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => atualizarKit(ctx, id, data));
  revalidatePath(`/kits/${id}`); revalidatePath("/kits");
  redirect(erro ? `/kits/${id}?erro=${encodeURIComponent(erro)}` : `/kits/${id}?ok=${encodeURIComponent("Kit atualizado.")}`);
}

/** Tipos de peça do kit que apontam para um cadastro com área ("avulso" não aponta). */
const ITEM_DO_KIT = {
  asset: "asset", accessory: "accessory", consumable: "consumable", component: "component", location: "location",
} as const;

export async function adicionarItemAction(formData: FormData) {
  const kitId = Number(formData.get("kitId"));
  if (!kitId) return;
  const tipo = String(formData.get("itemType") ?? "asset") as TipoItem;
  const { s } = await autorizar("kit:update", { tipo: "kit", id: kitId });
  // a peça incluída não muda de área, mas precisa estar à vista de quem monta
  const itemId = num(formData.get(`itemId_${tipo}`)) ?? num(formData.get("itemId"));
  if (itemId && tipo in ITEM_DO_KIT) {
    await autorizar("kit:update", { tipo: ITEM_DO_KIT[tipo as keyof typeof ITEM_DO_KIT], id: itemId }, { basta: "ver" });
  }

  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => adicionarItem(ctx, {
    kitId,
    itemType: tipo,
    // cada tipo tem seu próprio seletor no formulário
    itemId,
    descricao: String(formData.get("descricao") ?? "").trim() || null,
    qty: Number(formData.get("qty") ?? 1),
    unidade: String(formData.get("unidade") ?? "un"),
    obrigatorio: formData.get("obrigatorio") != null,
  }));
  revalidatePath(`/kits/${kitId}`);
  redirect(erro ? `/kits/${kitId}?erro=${encodeURIComponent(erro)}` : `/kits/${kitId}?ok=${encodeURIComponent("Item incluído no kit.")}`);
}

export async function removerItemAction(formData: FormData) {
  const kitId = Number(formData.get("kitId"));
  const rowId = Number(formData.get("rowId"));
  if (!rowId) return;
  // a área é a do kit DA LINHA, não a do `kitId` do formulário
  const { s } = await autorizar("kit:update", { tipo: "kit_item", id: rowId });
  const ctx = await auditContextFrom(s);
  await removerItem(ctx, rowId);
  revalidatePath(`/kits/${kitId}`);
  redirect(`/kits/${kitId}?ok=${encodeURIComponent("Item removido do kit.")}`);
}

export async function desativarKitAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // confere permissão E área: poder editar não é poder editar *este*
  const { s } = await autorizar("kit:delete", { tipo: "kit", id });
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await desativarKit(ctx, id);
  revalidatePath("/kits");
  redirect(`/kits?ok=${encodeURIComponent("Kit desativado.")}`);
}

export async function emprestarKitAction(formData: FormData) {
  const kitId = Number(formData.get("kitId"));
  const alvo = String(formData.get("target") ?? "");
  const m = alvo.match(/^(person|user|location|department):(\d+)$/);
  if (!kitId) redirect(`/kits?erro=${encodeURIComponent("Kit não informado.")}`);
  if (!m) redirect(`/kits/${kitId}?erro=${encodeURIComponent("Escolha para quem será o empréstimo.")}`);
  const { s, escopo } = await autorizar("asset:checkout", { tipo: "kit", id: kitId });
  const recusaItem = await recusaDosItensDoKit(s, escopo, kitId);
  if (recusaItem) redirect(`/kits/${kitId}?erro=${encodeURIComponent(recusaItem)}`);

  const exp = String(formData.get("expectedReturn") ?? "");
  const ctx = await auditContextFrom(s);

  let fotos: { ordem: number; rotulo: string; path: string }[] = [];
  try { fotos = await resolverFotos(formData, kitId, "saida"); }
  catch (e) { redirect(`/kits/${kitId}?erro=${encodeURIComponent((e as Error).message)}`); }

  let res: { bens: number; termos: number[]; avisos: string[] } | null = null;
  const erro = await tentar(async () => {
    res = await emprestarKit(ctx, {
      kitId,
      toType: m![1] as "person" | "user" | "location" | "department",
      toId: Number(m![2]),
      expectedReturn: exp ? new Date(exp) : null,
      note: String(formData.get("note") ?? "").trim() || null,
      signature: String(formData.get("signature") ?? "").trim() || null,
      fotos,
    });
  });

  for (const p of ["/kits", `/kits/${kitId}`, "/ativos", "/emprestimos", "/movimentacoes", "/auditoria"]) revalidatePath(p);
  if (erro) redirect(`/kits/${kitId}?erro=${encodeURIComponent(erro)}`);

  const r = res as unknown as { bens: number; termos: number[]; avisos: string[] };
  const msg = r.avisos.length
    ? `${r.bens} bem(ns) entregue(s), ${r.avisos.length} com problema.`
    : `Kit emprestado — ${r.bens} bem(ns) entregue(s).`;
  redirect(`/kits/${kitId}?${r.avisos.length ? "erro" : "ok"}=${encodeURIComponent(msg)}`);
}

export async function devolverKitAction(formData: FormData) {
  const kitId = Number(formData.get("kitId"));
  if (!kitId) return;
  const { s, escopo } = await autorizar("asset:checkin", { tipo: "kit", id: kitId });
  const recusaItem = await recusaDosItensDoKit(s, escopo, kitId);
  if (recusaItem) redirect(`/kits/${kitId}?erro=${encodeURIComponent(recusaItem)}`);
  // devolver num local é pôr o kit (e os bens dele) naquela área (SEC-41)
  const localDaVolta = num(formData.get("locationId"));
  if (localDaVolta != null) {
    const recusa = recusaDeDestino(escopo, { locationId: localDaVolta });
    if (recusa) redirect(`/kits/${kitId}?erro=${encodeURIComponent(recusa)}`);
  }

  const ctx = await auditContextFrom(s);

  let fotos: { ordem: number; rotulo: string; path: string }[] = [];
  try { fotos = await resolverFotos(formData, kitId, "devolucao"); }
  catch (e) { redirect(`/kits/${kitId}?erro=${encodeURIComponent((e as Error).message)}`); }

  let res: { bens: number; avisos: string[] } | null = null;
  const erro = await tentar(async () => {
    res = await devolverKit(ctx, {
      kitId,
      condition: String(formData.get("condition") ?? "").trim() || null,
      note: String(formData.get("note") ?? "").trim() || null,
      locationId: num(formData.get("locationId")),
      fotos,
    });
  });

  for (const p of ["/kits", `/kits/${kitId}`, "/ativos", "/emprestimos", "/movimentacoes", "/auditoria"]) revalidatePath(p);
  if (erro) redirect(`/kits/${kitId}?erro=${encodeURIComponent(erro)}`);

  const r = res as unknown as { bens: number; avisos: string[] };
  redirect(`/kits/${kitId}?ok=${encodeURIComponent(`${r.bens} bem(ns) devolvido(s).`)}`);
}
