import type { NextResponse } from "next/server";

/**
 * Apoio às respostas que saem para o cliente.
 *
 * Endurecimento de 16/12/2026 (SEC-18 e SEC-19):
 *  - resposta com dado de quem está logado não fica em cache de ninguém no
 *    caminho (Cloudflare, proxy, navegador compartilhado);
 *  - erro INTERNO (do banco, do sistema de arquivos) não vai para a tela: a
 *    mensagem do Postgres traz nome de tabela e restrição, e a do disco traz o
 *    caminho absoluto. Vai uma frase genérica, e o detalhe fica no log.
 */

export function semCache<T extends NextResponse | Response>(res: T): T {
  res.headers.set("Cache-Control", "no-store, private");
  return res;
}

const GENERICA = "Não foi possível concluir a operação. Se continuar, fale com o suporte.";

/** Verdadeiro para erro de infraestrutura (banco, disco, rede), que não se mostra ao usuário. */
export function eErroInterno(e: unknown): boolean {
  if (!(e instanceof Error)) return true;
  const x = e as Error & { code?: unknown; severity?: unknown; errno?: unknown; syscall?: unknown };
  if (x.name === "PostgresError" || typeof x.severity === "string") return true;
  if (typeof x.code === "string" && /^[0-9A-Z]{5}$/.test(x.code)) return true; // SQLSTATE
  if (typeof x.syscall === "string" || typeof x.errno === "number") return true; // fs/rede
  if (typeof x.code === "string" && /^E[A-Z]+$/.test(x.code)) return true; // ENOENT, EACCES…
  // o Drizzle embrulha a falha do driver numa mensagem "Failed query: …"
  if (/^Failed query|violates|syntax error|relation ".*" does not exist|duplicate key|invalid input (value|syntax)|out of range for type/i.test(x.message)) return true;
  return false;
}

/**
 * A mensagem que pode ir para o cliente: a de negócio (as que o sistema
 * escreve, em português) passa; a interna vira a genérica e é registrada.
 */
export function mensagemSegura(e: unknown, padrao = GENERICA): string {
  if (eErroInterno(e)) {
    console.error("[erro interno]", e);
    return padrao;
  }
  return (e as Error).message || padrao;
}
