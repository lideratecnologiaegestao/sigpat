import { headers } from "next/headers";
import { SemPermissao } from "@/components/sem-permissao";
import { getSession } from "@/lib/session";
import { contarRecusa } from "@/lib/contadores-de-seguranca";

/**
 * Para onde o middleware reescreve uma tela que a pessoa não pode abrir
 * (SEC-20). A tela pedida não chega a ser renderizada.
 */
export default async function SemPermissaoPage() {
  const exigida = (await headers()).get("x-sigpat-exigida") ?? "—";
  // conta para o alerta de recusas repetidas (V2-AUD-02)
  const s = await getSession();
  if (s) await contarRecusa(s.orgId, s.userId);
  return <SemPermissao permissao={exigida} />;
}
