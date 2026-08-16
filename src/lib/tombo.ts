/**
 * As regras de forma do número de tombamento.
 *
 * Ficam aqui, longe do banco, porque tanto o cadastro de bens quanto a grade
 * de faixas por filial precisam delas — e uma depender da outra criaria um
 * ciclo entre os dois módulos.
 */

export const PREFIXO_PADRAO = "SIGPAT";

/**
 * Sanea um prefixo digitado. **String vazia é resposta legítima**: muita
 * entidade tomba só com número — a plaqueta diz `000123` e ponto. Por isso
 * aqui não há queda para um padrão; quem quiser um decide fora.
 */
export const normalizarPrefixo = (bruto?: string | null): string =>
  String(bruto ?? "").trim().replace(/[^A-Za-z0-9_]/g, "").toUpperCase();

/** Monta a etiqueta. Sem prefixo, sai só o número — nada de traço solto. */
export const formatarTag = (prefixo: string, n: number, digitos = 4) =>
  prefixo ? `${prefixo}-${String(n).padStart(digitos, "0")}` : String(n).padStart(digitos, "0");

/** Quantas casas o número tem. Fora de 1–8 não é configuração, é engano. */
export const digitosValidos = (v: unknown, padrao = 4) => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) && n >= 1 && n <= 8 ? n : padrao;
};
