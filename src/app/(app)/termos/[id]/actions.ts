"use server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { recusaDoTermo } from "@/lib/guarda";
import { sendTermEmail } from "@/modules/mail-term";

export async function sendTermAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // o dono do termo reenvia o seu; os outros, só quem enxerga o item (PERF-06)
  const s = await requireUser();
  const recusa = await recusaDoTermo(s, id);
  if (recusa) redirect(`/termos/${id}?erro=${encodeURIComponent(recusa)}`);
  const res = await sendTermEmail(s.orgId, id);
  redirect(`/termos/${id}?${res.ok ? `enviado=${res.mode}` : `erro=${encodeURIComponent(res.reason ?? "falha")}`}`);
}
