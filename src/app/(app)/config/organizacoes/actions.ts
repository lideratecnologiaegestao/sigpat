"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { createOrganization, softDeleteOrganization } from "@/modules/organizations";

export async function createOrganizationAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:create");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const adminEmail = String(formData.get("adminEmail") ?? "").trim();
  const adminPassword = String(formData.get("adminPassword") ?? "");
  const ctx = await auditContextFrom(s);
  await createOrganization(ctx, {
    name,
    type: (String(formData.get("type") ?? "company")) as "church" | "school" | "company",
    document: String(formData.get("document") ?? "").trim() || null,
    naturezaJuridica: String(formData.get("naturezaJuridica") ?? "outra"),
    regimeTributario: String(formData.get("regimeTributario") ?? "simples"),
    admin: adminEmail && adminPassword.length >= 6
      ? { name: String(formData.get("adminName") ?? "").trim(), email: adminEmail, password: adminPassword }
      : undefined,
  });
  revalidatePath("/config/organizacoes");
  redirect("/config/organizacoes");
}

export async function deactivateOrganizationAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "org:delete");
  const id = Number(formData.get("id"));
  if (!id || id === s.orgId) return; // não desativar a própria organização atual
  const ctx = await auditContextFrom(s);
  await softDeleteOrganization(ctx, id);
  revalidatePath("/config/organizacoes");
}
