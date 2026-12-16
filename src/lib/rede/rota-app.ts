import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { consumir, contagem } from "@/lib/rate-limit";
import { autenticarInstalacao, type Falha, type Instalacao } from "@/modules/rede-app";
import { primeiroErro } from "./api-app";

/**
 * Peças comuns às rotas da API do app SIGPAT Rede (`/api/v1/rede/*`, FR-07).
 * Respostas no padrão do docs/08: `{ data }` no sucesso, `{ error: { code, message } }`
 * no erro, sempre sem cache.
 */

/** Chamadas por minuto de uma instalação: o app sincroniza em lote, não em rajada. */
const MAX_POR_MINUTO = 300;
/** Tokens inválidos por minuto de um mesmo endereço: cada um custa uma consulta ao banco. */
const MAX_FALHAS_POR_IP = 30;

const SEM_CACHE = { "Cache-Control": "no-store" };

export function ipDe(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
}

export function agenteDe(req: NextRequest): string | null {
  return req.headers.get("user-agent");
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ data }, { status, headers: SEM_CACHE });
}

export function erro(status: number, code: string, message: string, extra?: Record<string, string>) {
  return NextResponse.json({ error: { code, message } }, { status, headers: { ...SEM_CACHE, ...extra } });
}

export function deFalha(f: Falha) {
  return erro(f.status, f.codigo, f.mensagem);
}

/**
 * Lê o corpo JSON com teto de tamanho e valida com o esquema. O teto é
 * conferido no texto, antes do `JSON.parse`: um corpo enorme não chega a
 * ocupar a memória como objeto.
 */
export async function lerCorpo<S extends z.ZodTypeAny>(
  req: NextRequest, esquema: S, teto: number,
): Promise<{ ok: true; dados: z.output<S> } | { ok: false; resposta: NextResponse }> {
  const declarado = Number(req.headers.get("content-length") ?? "0");
  if (declarado > teto) return { ok: false, resposta: erro(413, "corpo-grande", "Corpo da requisição grande demais.") };
  const texto = await req.text();
  if (Buffer.byteLength(texto, "utf8") > teto) {
    return { ok: false, resposta: erro(413, "corpo-grande", "Corpo da requisição grande demais.") };
  }
  let json: unknown;
  try { json = JSON.parse(texto); } catch {
    return { ok: false, resposta: erro(400, "json-invalido", "O corpo não é um JSON válido.") };
  }
  const r = esquema.safeParse(json);
  if (!r.success) return { ok: false, resposta: erro(422, "dados-invalidos", primeiroErro(r.error)) };
  return { ok: true, dados: r.data };
}

/** Confere o `Authorization: Bearer` do app e o limite por instalação. */
export async function autenticar(
  req: NextRequest,
): Promise<{ ok: true; inst: Instalacao } | { ok: false; resposta: NextResponse }> {
  const ip = ipDe(req);
  // Conta só tokens INVÁLIDOS, e um válido não zera: senão quem tem um token
  // bom o intercalaria para testar tokens alheios sem limite.
  const falhas = await contagem(`rede-app-token:${ip}`);
  if (falhas.total >= MAX_FALHAS_POR_IP) {
    return {
      ok: false,
      resposta: erro(429, "muitas-chamadas", "Muitos tokens inválidos deste endereço. Aguarde um pouco.",
        { "Retry-After": String(falhas.esperaSeg) }),
    };
  }
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const inst = token ? await autenticarInstalacao(token, ip) : null;
  if (!inst) {
    await consumir(`rede-app-token:${ip}`, MAX_FALHAS_POR_IP, 60_000);
    return {
      ok: false,
      resposta: erro(401, "token-invalido", "Token do app inválido ou revogado. Entre novamente no SIGPAT Rede.",
        { "WWW-Authenticate": 'Bearer realm="sigpat-rede"' }),
    };
  }
  const limite = await consumir(`rede-app:${inst.id}`, MAX_POR_MINUTO, 60_000);
  if (limite.bloqueado) {
    return {
      ok: false,
      resposta: erro(429, "muitas-chamadas", "Muitas chamadas deste computador. Aguarde um pouco.",
        { "Retry-After": String(limite.esperaSeg) }),
    };
  }
  return { ok: true, inst };
}
