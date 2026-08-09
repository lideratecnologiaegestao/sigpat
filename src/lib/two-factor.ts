import "server-only";
import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev-secret");
const COOKIE = "sigpat_2fa";
/** Tempo para responder o desafio antes de precisar entrar de novo. */
const VALIDADE_MIN = 5;

export type Desafio = { pergunta: string; resposta: number };

/** Monta uma conta simples de cabeça — soma, subtração ou multiplicação pequena. */
export function gerarDesafio(): Desafio {
  const op = crypto.randomInt(0, 3);
  if (op === 0) {
    const a = crypto.randomInt(3, 20), b = crypto.randomInt(2, 20);
    return { pergunta: `${a} + ${b}`, resposta: a + b };
  }
  if (op === 1) {
    // garante resultado não negativo, para não confundir quem responde
    const a = crypto.randomInt(10, 30), b = crypto.randomInt(2, 10);
    return { pergunta: `${a} − ${b}`, resposta: a - b };
  }
  const a = crypto.randomInt(2, 10), b = crypto.randomInt(2, 10);
  return { pergunta: `${a} × ${b}`, resposta: a * b };
}

/**
 * `tipo` diz qual etapa está pendente: a conta simples da organização ou o
 * código do aplicativo autenticador. Sem ele, a tela não saberia o que pedir.
 */
type Pendente = {
  userId: number; orgId: number; name: string; email: string; isSuperAdmin: boolean;
  tipo: "conta" | "totp";
  resposta: number; pergunta: string;
};

/**
 * Guarda a etapa intermediária num cookie assinado. A senha já foi conferida aqui,
 * mas a sessão só nasce depois da resposta certa — por isso o estado não pode ficar
 * no cliente sem assinatura nem virar sessão antes da hora.
 */
export async function abrirDesafio(
  p: Omit<Pendente, "resposta" | "pergunta" | "tipo">,
  d: Desafio | { tipo: "totp" },
) {
  const conteudo = "tipo" in d
    ? { ...p, tipo: "totp" as const, resposta: 0, pergunta: "" }
    : { ...p, tipo: "conta" as const, resposta: d.resposta, pergunta: d.pergunta };
  const token = await new SignJWT(conteudo)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${VALIDADE_MIN}m`)
    .sign(secret);
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: VALIDADE_MIN * 60,
  });
}

export async function lerDesafio(): Promise<Pendente | null> {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret);
    return payload as unknown as Pendente;
  } catch {
    return null;
  }
}

export async function fecharDesafio() {
  const c = await cookies();
  c.delete(COOKIE);
}
