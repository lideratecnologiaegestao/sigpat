"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { criarDispositivo, revogarDispositivo } from "@/modules/devices";

export async function criarDispositivoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const nome = String(formData.get("nome") ?? "").trim();
  if (!nome) redirect(`/rfid/dispositivos?erro=${encodeURIComponent("Dê um nome ao aparelho.")}`);

  const ctx = await auditContextFrom(s);

  // O redirect fica FORA do try: ele funciona lançando uma exceção interna do
  // Next, e um catch em volta a engoliria — foi o que aconteceu aqui antes.
  let token = "";
  let erro: string | null = null;
  try {
    token = await criarDispositivo(ctx, {
      nome,
      locationId: Number(formData.get("locationId")) || null,
      diasValidade: Number(formData.get("diasValidade")) || null,
    });
  } catch (e) {
    erro = (e as Error).message;
  }

  revalidatePath("/rfid/dispositivos");
  // o token viaja uma única vez, na URL, para ser exibido e copiado
  redirect(erro
    ? `/rfid/dispositivos?erro=${encodeURIComponent(erro)}`
    : `/rfid/dispositivos?novo=${encodeURIComponent(token)}`);
}

export async function revogarDispositivoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  await revogarDispositivo(ctx, id);
  revalidatePath("/rfid/dispositivos");
  redirect(`/rfid/dispositivos?ok=${encodeURIComponent("Aparelho revogado. O token deixou de funcionar.")}`);
}
