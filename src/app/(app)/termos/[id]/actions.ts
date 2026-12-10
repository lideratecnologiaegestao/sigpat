"use server";
import { redirect } from "next/navigation";
import { autorizar } from "@/lib/guarda";
import { sendTermEmail } from "@/modules/mail-term";

export async function sendTermAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  // Até a PERF-03 qualquer usuário logado disparava o e-mail de qualquer termo.
  const { s } = await autorizar("asset:view", { tipo: "acceptance", id }, { basta: "ver" });
  const res = await sendTermEmail(s.orgId, id);
  redirect(`/termos/${id}?${res.ok ? `enviado=${res.mode}` : `erro=${encodeURIComponent(res.reason ?? "falha")}`}`);
}
