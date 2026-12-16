import { headers } from "next/headers";
import { SemPermissao } from "@/components/sem-permissao";

/**
 * Para onde o middleware reescreve uma tela que a pessoa não pode abrir
 * (SEC-20). A tela pedida não chega a ser renderizada.
 */
export default async function SemPermissaoPage() {
  const exigida = (await headers()).get("x-sigpat-exigida") ?? "—";
  return <SemPermissao permissao={exigida} />;
}
