"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { setBranding } from "@/modules/branding";
import { saveUpload } from "@/lib/uploads";

const MAX_BYTES = 4 * 1024 * 1024;

export async function salvarIdentidadeAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const ctx = await auditContextFrom(s);

  const patch: Record<string, string | null> = {
    entidade: String(formData.get("entidade") ?? "").trim() || null,
    chamada: String(formData.get("chamada") ?? "").trim() || null,
  };

  for (const [campo, subdir] of [["logo", "branding"], ["imagemLogin", "branding"]] as const) {
    const file = formData.get(campo);
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_BYTES) {
        redirect(`/config/identidade?erro=${encodeURIComponent("Imagem acima de 4 MB. Envie um arquivo menor.")}`);
      }
      patch[campo] = await saveUpload(file, subdir, campo === "logo" ? "logo" : "login");
    }
  }
  if (formData.get("removerLogo") === "on") patch.logo = null;
  if (formData.get("removerImagem") === "on") patch.imagemLogin = null;

  await setBranding(ctx, patch);
  revalidatePath("/config/identidade");
  revalidatePath("/login");
  redirect(`/config/identidade?ok=${encodeURIComponent("Identidade visual atualizada.")}`);
}
