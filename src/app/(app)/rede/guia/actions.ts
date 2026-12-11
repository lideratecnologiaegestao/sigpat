"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { tentar } from "@/lib/acao";
import { registrarConferencia, type AlvoDaConferencia } from "@/modules/guia";

/**
 * Marca ou desmarca como conferido um comando do guia (FR-04), um guia de
 * aprendizado ou um roteiro (FR-06). Pede `network:execute`: quem confere é
 * quem testou no equipamento. O Manual de TI é da organização inteira, sem
 * área — por isso não passa por `autorizar` (está nas exceções de
 * tests/guarda-das-acoes.test.ts).
 */
export async function conferirEntradaAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "network:execute");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  const pedido = String(formData.get("alvo") ?? "comando");
  const alvo: AlvoDaConferencia = pedido === "guia" || pedido === "roteiro" ? pedido : "comando";
  const slug = String(formData.get("slug") ?? "");
  if (alvo === "guia" && !/^[\w.-]{1,120}$/.test(slug)) return;

  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => registrarConferencia(ctx, s.orgId, s.userId, id, {
    alvo,
    conferido: formData.get("conferido") === "1",
    nota: String(formData.get("nota") ?? ""),
  }));
  const volta = alvo === "guia" ? `/rede/guia/aprender/${slug}`
    : alvo === "roteiro" ? `/rede/guia/roteiros/${id}` : `/rede/guia/${id}`;
  revalidatePath(volta);
  revalidatePath(alvo === "guia" ? "/rede/guia/aprender" : alvo === "roteiro" ? "/rede/guia/roteiros" : "/rede/guia");
  redirect(`${volta}${erro ? `?erro=${encodeURIComponent(erro)}` : "?ok=1"}`);
}
