"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { tentar } from "@/lib/acao";
import { definirContexto } from "@/modules/contexto";

/**
 * Troca a unidade e o departamento em que a pessoa está trabalhando.
 *
 * O destino volta para a tela de onde veio: trocar de filial no meio de uma
 * consulta e ser jogado no painel obrigaria a refazer o caminho.
 */
export async function trocarContextoAction(formData: FormData) {
  const s = await requireUser();
  const num = (v: FormDataEntryValue | null) => {
    const n = Number(v);
    return v == null || v === "" || Number.isNaN(n) ? null : n;
  };
  const volta = String(formData.get("volta") ?? "/dashboard");

  const erro = await tentar(() => definirContexto(s, {
    locationId: num(formData.get("locationId")),
    departmentId: num(formData.get("departmentId")),
  }));

  // o contexto alimenta formulários em toda parte; nada fica em cache
  revalidatePath("/", "layout");

  const destino = volta.startsWith("/") ? volta : "/dashboard";
  redirect(erro ? `${destino}${destino.includes("?") ? "&" : "?"}erro=${encodeURIComponent(erro)}` : destino);
}
