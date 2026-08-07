"use server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendTermEmail } from "@/modules/mail-term";

export async function sendTermAction(formData: FormData) {
  const s = await requireUser();
  const id = Number(formData.get("id"));
  if (!id) return;
  const res = await sendTermEmail(s.orgId, id);
  redirect(`/termos/${id}?${res.ok ? `enviado=${res.mode}` : `erro=${encodeURIComponent(res.reason ?? "falha")}`}`);
}
