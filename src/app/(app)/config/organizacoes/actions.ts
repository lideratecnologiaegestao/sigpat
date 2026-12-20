"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auditContextFrom } from "@/lib/auth";
import { exigirPlataforma } from "@/lib/guarda";
import { destinoDe } from "@/lib/acao";
import { createOrganization, softDeleteOrganization } from "@/modules/organizations";

export async function createOrganizationAction(formData: FormData) {
  // criar organização é da plataforma, não de um cliente (SEC-11)
  const s = await exigirPlataforma();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const adminEmail = String(formData.get("adminEmail") ?? "").trim();
  const adminPassword = String(formData.get("adminPassword") ?? "");
  const ctx = await auditContextFrom(s);
  // Com e-mail do administrador, a senha passa pela política (V2-AUTH-01).
  // Antes, senha com menos de 6 caracteres fazia o administrador SUMIR em
  // silêncio: a organização nascia sem ninguém dentro.
  const destino = await destinoDe(async () => {
    await createOrganization(ctx, {
      name,
      type: (String(formData.get("type") ?? "company")) as "church" | "school" | "company",
      document: String(formData.get("document") ?? "").trim() || null,
      naturezaJuridica: String(formData.get("naturezaJuridica") ?? "outra"),
      regimeTributario: String(formData.get("regimeTributario") ?? "simples"),
      admin: adminEmail
        ? { name: String(formData.get("adminName") ?? "").trim(), email: adminEmail, password: adminPassword }
        : undefined,
    });
    return "/config/organizacoes";
  }, (m) => `/config/organizacoes/novo?erro=${encodeURIComponent(m)}`);
  revalidatePath("/config/organizacoes");
  redirect(destino);
}

export async function deactivateOrganizationAction(formData: FormData) {
  const s = await exigirPlataforma();
  const id = Number(formData.get("id"));
  if (!id || id === s.orgId) return; // não desativar a própria organização atual
  const ctx = await auditContextFrom(s);
  await softDeleteOrganization(ctx, id);
  revalidatePath("/config/organizacoes");
}
