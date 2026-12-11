import "server-only";
import { cookies } from "next/headers";
import { selar, abrirSelo } from "./selo";

const COOKIE = "sigpat_session";

export type SessionPayload = {
  userId: number;
  orgId: number;
  isSuperAdmin: boolean;
  name: string;
  email: string;
};

export async function createSession(p: SessionPayload) {
  const token = await selar({ ...p }, "sessao", "7d");
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (!t) return null;
  // Só o selo de SESSÃO abre a sessão: o da etapa do 2º fator também traz
  // userId e orgId, e aceitá-lo aqui pulava o código do autenticador.
  const payload = await abrirSelo(t, "sessao");
  if (!payload || typeof payload.userId !== "number" || typeof payload.orgId !== "number") return null;
  return payload as unknown as SessionPayload;
}

export async function destroySession() {
  const c = await cookies();
  c.delete(COOKIE);
}
