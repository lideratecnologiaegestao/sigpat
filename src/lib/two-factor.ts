import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { selar, abrirSelo, resumoComChave, resumosIguais } from "./selo";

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
 *
 * O RESULTADO da conta não viaja no cookie: o selo é assinado, não cifrado, e
 * qualquer um lê o conteúdo de um JWT. Vai só a `prova` (HMAC do resultado com
 * o segredo do servidor) e o `nonce`, que torna o desafio de uso único.
 */
type Pendente = {
  userId: number; orgId: number; name: string; email: string; isSuperAdmin: boolean;
  tipo: "conta" | "totp";
  pergunta: string;
  /** Identificador do desafio: consumido na resposta certa (`usarUmaVez`). */
  nonce: string;
  /** HMAC(nonce|resultado) — vazio na etapa do autenticador. */
  prova: string;
};

/** Validade do desafio, para a marca de uso único durar o mesmo tanto. */
export const VALIDADE_DESAFIO_MS = VALIDADE_MIN * 60_000;

/**
 * Guarda a etapa intermediária num cookie assinado. A senha já foi conferida aqui,
 * mas a sessão só nasce depois da resposta certa — por isso o estado não pode ficar
 * no cliente sem assinatura nem virar sessão antes da hora.
 */
export async function abrirDesafio(
  p: Omit<Pendente, "pergunta" | "tipo" | "nonce" | "prova">,
  d: Desafio | { tipo: "totp" },
) {
  const nonce = crypto.randomBytes(18).toString("base64url");
  const conteudo: Pendente = "tipo" in d
    ? { ...p, tipo: "totp", pergunta: "", nonce, prova: "" }
    : { ...p, tipo: "conta", pergunta: d.pergunta, nonce, prova: resumoComChave("segundo-fator", `${nonce}|${d.resposta}`) };
  const token = await selar(conteudo, "segundo-fator", `${VALIDADE_MIN}m`);
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: VALIDADE_MIN * 60,
  });
}

/** Confere a resposta da conta contra a prova do selo, sem o resultado em claro. */
export function respostaConfere(p: Pick<Pendente, "nonce" | "prova">, digitado: string): boolean {
  const limpo = digitado.trim();
  // só algarismos: "4.2e1", "0x2a" e afins não viram 42
  if (!p.prova || !p.nonce || !/^\d{1,5}$/.test(limpo)) return false;
  return resumosIguais(resumoComChave("segundo-fator", `${p.nonce}|${Number(limpo)}`), p.prova);
}

export async function lerDesafio(): Promise<Pendente | null> {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (!t) return null;
  const payload = await abrirSelo(t, "segundo-fator");
  // selo do formato antigo (com o resultado em claro e sem nonce) não vale mais
  if (!payload || typeof payload.nonce !== "string" || typeof payload.userId !== "number") return null;
  return payload as unknown as Pendente;
}

export async function fecharDesafio() {
  const c = await cookies();
  c.delete(COOKIE);
}
