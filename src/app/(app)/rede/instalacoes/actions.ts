"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { tentar } from "@/lib/acao";
import { revogarInstalacao } from "@/modules/rede-app";

/** Desconecta qualquer computador da organização do app SIGPAT Rede (FR-07). */
export async function revogarInstalacaoAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "network:manage");
  const id = Number(formData.get("id"));
  if (!id) return;
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => revogarInstalacao(ctx, id, { userId: s.userId, gestor: true }));
  revalidatePath("/rede/instalacoes");
  redirect(erro
    ? `/rede/instalacoes?erro=${encodeURIComponent(erro)}`
    : `/rede/instalacoes?ok=${encodeURIComponent("Computador desconectado. O token deixou de funcionar.")}`);
}
