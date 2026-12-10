"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizar, recusaDeArea } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { reservas } from "@/db/schema";
import {
  criarReserva, confirmarReserva, recusarReserva, cancelarReserva,
  retirarReserva, concluirReserva, promoverFila, type TipoReservavel,
} from "@/modules/reservas";
import { emprestarKit, devolverKit } from "@/modules/kits";
import { checkoutAsset, checkinAsset } from "@/modules/assets";
import { tentar } from "@/lib/acao";


const RESERVAVEIS: TipoReservavel[] = ["asset", "kit", "location", "accessory"];

async function pediuAReserva(s: { userId: number; orgId: number }, id: number) {
  const [r] = await db.select({ por: reservas.createdBy }).from(reservas)
    .where(and(eq(reservas.id, id), eq(reservas.organizationId, s.orgId)));
  return r?.por === s.userId;
}

const voltar = (msg: string, erro = false, id?: number) =>
  redirect(`${id ? `/agenda/${id}` : "/agenda"}?${erro ? "erro" : "ok"}=${encodeURIComponent(msg)}`);

export async function criarReservaAction(formData: FormData) {
  const itemType = String(formData.get("itemType") ?? "") as TipoReservavel;
  const itemId = Number(formData.get("itemId"));
  if (!RESERVAVEIS.includes(itemType) || !itemId) voltar("Escolha o que será reservado.", true);
  // Pedir reserva não altera o item: basta enxergá-lo. Quem confirma é a área dele.
  const { s } = await autorizar("asset:checkout", { tipo: itemType, id: itemId }, { basta: "ver" });
  const alvo = String(formData.get("target") ?? "");
  const m = alvo.match(/^(person|user|department):(\d+)$/);
  const inicio = String(formData.get("inicio") ?? "");
  const fim = String(formData.get("fim") ?? "");

  if (!itemType || !itemId) voltar("Escolha o que será reservado.", true);
  if (!m) voltar("Escolha para quem é a reserva.", true);
  if (!inicio || !fim) voltar("Informe o início e o término.", true);

  const ctx = await auditContextFrom(s);
  let res: { id: number; status: string; colisoes: unknown[] } | null = null;
  const erro = await tentar(async () => {
    res = await criarReserva(ctx, {
      itemType, itemId,
      toType: m![1] as "person" | "user" | "department",
      toId: Number(m![2]),
      inicio: new Date(inicio), fim: new Date(fim),
      finalidade: String(formData.get("finalidade") ?? "").trim() || null,
      observacao: String(formData.get("observacao") ?? "").trim() || null,
    });
  });
  revalidatePath("/agenda");
  if (erro) voltar(erro, true);

  const r = res as unknown as { id: number; status: string; colisoes: unknown[] };
  voltar(
    r.status === "fila"
      ? `Período já ocupado — sua reserva entrou na fila (#${r.id}). Se o primeiro desistir, ela avança sozinha.`
      : `Reserva #${r.id} registrada, aguardando aprovação.`,
    false, r.id,
  );
}

export async function confirmarAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("asset:checkout", { tipo: "reserva", id });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => confirmarReserva(ctx, id));
  revalidatePath("/agenda"); revalidatePath(`/agenda/${id}`);
  voltar(erro ?? "Reserva confirmada.", Boolean(erro), id);
}

export async function recusarAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("asset:checkout", { tipo: "reserva", id });
  const ctx = await auditContextFrom(s);
  const motivo = String(formData.get("motivo") ?? "").trim() || null;

  let alvo: { itemType: string; itemId: number } | null = null;
  const erro = await tentar(async () => { alvo = await recusarReserva(ctx, id, motivo) as never; });
  // vaga liberada: quem estava na fila pode avançar
  if (!erro && alvo) await promoverFila(ctx, (alvo as { itemType: TipoReservavel }).itemType, (alvo as { itemId: number }).itemId);

  revalidatePath("/agenda"); revalidatePath(`/agenda/${id}`);
  voltar(erro ?? "Reserva recusada.", Boolean(erro), id);
}

export async function cancelarAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // Cancela quem altera o item ou quem pediu a reserva — desistir do próprio
  // pedido não pode depender da área do item.
  const s = await requireUser();
  await assertCan(s, "asset:checkout");
  const recusa = await recusaDeArea(s, await escopoDe(s), { tipo: "reserva", id });
  if (recusa && !(await pediuAReserva(s, id))) voltar(recusa, true, id);
  const ctx = await auditContextFrom(s);

  let alvo: unknown = null;
  const erro = await tentar(async () => { alvo = await cancelarReserva(ctx, id, String(formData.get("motivo") ?? "").trim() || null); });
  if (!erro && alvo) {
    const a = alvo as { itemType: TipoReservavel; itemId: number };
    await promoverFila(ctx, a.itemType, a.itemId);
  }
  revalidatePath("/agenda"); revalidatePath(`/agenda/${id}`);
  voltar(erro ?? "Reserva cancelada.", Boolean(erro), id);
}

/** Retirada: a reserva vira empréstimo de verdade no módulo correspondente. */
export async function retirarAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("asset:checkout", { tipo: "reserva", id });
  const ctx = await auditContextFrom(s);

  let msg = "Retirada registrada.";
  const erro = await tentar(async () => {
    const r = await retirarReserva(ctx, id);
    const alvo = r as unknown as { itemType: string; itemId: number; toType: string; toId: number; fim: Date; finalidade: string | null };

    if (alvo.itemType === "kit") {
      const k = await emprestarKit(ctx, {
        kitId: alvo.itemId,
        toType: alvo.toType as "person" | "user" | "department",
        toId: alvo.toId,
        expectedReturn: alvo.fim,
        note: alvo.finalidade ? `Reserva #${id} — ${alvo.finalidade}` : `Reserva #${id}`,
      });
      msg = `Kit retirado — ${k.bens} bem(ns) entregue(s).`;
    } else if (alvo.itemType === "asset") {
      await checkoutAsset(ctx, {
        assetId: alvo.itemId,
        toType: alvo.toType as "person" | "user" | "department",
        toId: alvo.toId,
        expectedReturn: alvo.fim,
        note: `Reserva #${id}`,
      });
      msg = "Bem entregue.";
    } else {
      // sala e acessório não têm baixa individual: a própria reserva registra o uso
      msg = "Retirada registrada na agenda.";
    }
  });

  revalidatePath("/agenda"); revalidatePath(`/agenda/${id}`); revalidatePath("/emprestimos");
  voltar(erro ?? msg, Boolean(erro), id);
}

export async function concluirAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  const { s } = await autorizar("asset:checkin", { tipo: "reserva", id });
  const ctx = await auditContextFrom(s);
  const condicao = String(formData.get("condition") ?? "").trim() || null;

  let msg = "Reserva concluída.";
  const erro = await tentar(async () => {
    const r = await concluirReserva(ctx, id);
    const alvo = r as unknown as { itemType: string; itemId: number };

    if (alvo.itemType === "kit") {
      const k = await devolverKit(ctx, { kitId: alvo.itemId, condition: condicao });
      msg = `Kit devolvido — ${k.bens} bem(ns).`;
    } else if (alvo.itemType === "asset") {
      await checkinAsset(ctx, { assetId: alvo.itemId, condition: condicao }).catch(() => {});
      msg = "Bem devolvido.";
    }
    await promoverFila(ctx, alvo.itemType as TipoReservavel, alvo.itemId);
  });

  revalidatePath("/agenda"); revalidatePath(`/agenda/${id}`); revalidatePath("/emprestimos");
  voltar(erro ?? msg, Boolean(erro), id);
}
