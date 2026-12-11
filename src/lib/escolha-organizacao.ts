import "server-only";
import { cookies } from "next/headers";
import { selar, abrirSelo } from "./selo";

const COOKIE = "sigpat_escolha_org";
const VALIDADE_MIN = 5;

/**
 * Estado entre "a senha confere em mais de uma organização" e "é nesta que eu
 * quero entrar".
 *
 * Guardado assinado, e não no cliente: a senha já foi conferida neste ponto, e
 * a lista de contas candidatas é o que autoriza a próxima etapa. Se viesse do
 * navegador sem assinatura, bastaria trocar o número para entrar em conta
 * alheia.
 */
export async function abrirEscolha(userIds: number[]) {
  const token = await selar({ userIds }, "escolha-organizacao", `${VALIDADE_MIN}m`);
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: VALIDADE_MIN * 60,
  });
}

export async function lerEscolha(): Promise<number[] | null> {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (!t) return null;
  const payload = await abrirSelo(t, "escolha-organizacao");
  const ids = (payload as { userIds?: unknown } | null)?.userIds;
  return Array.isArray(ids) ? ids.map(Number).filter(Number.isFinite) : null;
}

export async function fecharEscolha() {
  const c = await cookies();
  c.delete(COOKIE);
}
