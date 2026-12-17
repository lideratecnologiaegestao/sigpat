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
  // Drizzle 0.44+: a falha do driver chega embrulhada (DrizzleQueryError,
  // "Failed query: …"), com o erro original em `cause`
  if (x.cause instanceof Error && eErroInterno(x.cause)) return true;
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
    console.error("[erro interno]", erroParaLog(e));
    // conta para o alerta de erros recorrentes (V2-AUD-02); import tardio: este
    // arquivo não depende do banco
    void import("@/lib/contadores-de-seguranca").then((m) => m.contarErro()).catch(() => {});
    return padrao;
  }
  return (e as Error).message || padrao;
}

const PARAMETROS = /\nparams: [\s\S]*$/;

/** Verdadeiro se o erro (ou a causa dele) traz os parâmetros de uma consulta. */
export function temParametros(e: unknown): boolean {
  for (let x = e, n = 0; x instanceof Error && n < 5; x = x.cause, n++) {
    if (PARAMETROS.test(x.message) || "params" in x || "parameters" in x) return true;
  }
  return false;
}

/**
 * O erro como pode ir para o log (V2-AUD-03).
 *
 * A mensagem do erro de consulta do Drizzle é `Failed query: <sql>\nparams:
 * <valores>`. Os valores são o que a tela gravava: hash de senha, CPF,
 * e-mail, endereço. Aqui saem o nome, o código SQLSTATE, o SQL (que só tem
 * `$1`, `$2`…) e a mensagem do PostgreSQL, que não traz valores (o `detail`,
 * que traz, fica de fora), mais as linhas da pilha.
 */
export function erroParaLog(e: unknown): string {
  if (!(e instanceof Error)) return String(e).slice(0, 500);
  const partes: string[] = [];
  for (let x: unknown = e, n = 0; x instanceof Error && n < 5; x = x.cause, n++) {
    const c = x as Error & { code?: unknown; query?: unknown };
    const texto = typeof c.query === "string"
      ? `Failed query: ${c.query.slice(0, 300)} (parâmetros omitidos)`
      : c.message.replace(PARAMETROS, "\nparams: [omitidos]").slice(0, 500);
    partes.push(`${c.name}${typeof c.code === "string" ? ` [${c.code}]` : ""}: ${texto}`);
  }
  const pilha = (e.stack ?? "").split("\n").filter((l) => /^\s+at /.test(l)).slice(0, 8);
  return [partes.join(" <- causa: "), ...pilha].join("\n");
}

/**
 * CSRF nas rotas POST que se autenticam pelo cookie (SEC-24). O `SameSite=Lax`
 * já barra o POST vindo de OUTRO site; esta conferência fecha o resto: a
 * requisição de navegador traz `Origin`, e ele tem de ser o próprio endereço
 * — a mesma regra que o Next aplica às Server Actions (`Origin` contra
 * `x-forwarded-host`/`host`). Sem `Origin` (cliente que não é navegador) a
 * rota segue como antes, porque aí não há cookie de vítima em jogo.
 */
export function origemConfere(req: Request): boolean {
  const origem = req.headers.get("origin");
  if (!origem) return true;
  if (origem === "null") return false;
  const host = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || req.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origem).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
