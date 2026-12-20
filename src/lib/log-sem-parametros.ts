import { erroParaLog, temParametros } from "@/lib/resposta-api";

const INSTALADO = Symbol.for("sigpat.log-sem-parametros");

/**
 * Filtro no `console.error` e no `console.warn` do processo (V2-AUD-03).
 *
 * Exceção que escapa de uma tela ou ação é escrita no log pelo PRÓPRIO Next,
 * com a mensagem inteira. Quando é uma falha de consulta, a mensagem traz os
 * parâmetros (o que a tela gravava). O filtro troca esse erro pela versão sem
 * parâmetros de `erroParaLog`. O resto passa como está.
 */
export function instalarLogSemParametros(alvo: Pick<Console, "error" | "warn"> = console): void {
  const marcado = alvo as typeof alvo & { [INSTALADO]?: true };
  if (marcado[INSTALADO]) return;
  marcado[INSTALADO] = true;
  for (const nivel of ["error", "warn"] as const) {
    const original = alvo[nivel].bind(alvo);
    alvo[nivel] = (...args: unknown[]) => original(...args.map(limpar));
  }
}

function limpar(a: unknown): unknown {
  if (a instanceof Error) return temParametros(a) ? erroParaLog(a) : a;
  if (typeof a === "string" && a.includes("\nparams: ")) return a.replace(/\nparams: [\s\S]*$/, "\nparams: [omitidos]");
  return a;
}
