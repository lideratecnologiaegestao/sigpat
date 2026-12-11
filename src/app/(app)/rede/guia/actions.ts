"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { tentar } from "@/lib/acao";
import { registrarConferencia } from "@/modules/guia";

/**
 * Marca ou desmarca uma entrada do guia como conferida (FR-04). Pede
 * `network:execute`: quem confere é quem testou o comando no equipamento.
 * O guia é da organização inteira, sem área — por isso não passa por
 * `autorizar` (está nas exceções de tests/guarda-das-acoes.test.ts).
 */
export async function conferirEntradaAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "network:execute");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => registrarConferencia(ctx, s.orgId, s.userId, id, {
    conferido: formData.get("conferido") === "1",
    nota: String(formData.get("nota") ?? ""),
  }));
  revalidatePath(`/rede/guia/${id}`);
  revalidatePath("/rede/guia");
  redirect(`/rede/guia/${id}${erro ? `?erro=${encodeURIComponent(erro)}` : "?ok=1"}`);
}
