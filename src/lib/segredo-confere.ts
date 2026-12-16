import "server-only";
import crypto from "node:crypto";

/**
 * Compara um segredo recebido (cabeçalho, token) com o esperado em tempo
 * constante. A comparação com `!==` para no primeiro caractere diferente, e o
 * tempo de resposta conta quantos do início acertaram (CWE-208). Os dois lados
 * viram resumos SHA-256 de tamanho fixo, que é o que o `timingSafeEqual` exige.
 * Segredo esperado vazio nunca confere.
 */
export function segredoConfere(recebido: string | null | undefined, esperado: string | null | undefined): boolean {
  if (!esperado || !recebido) return false;
  const a = crypto.createHash("sha256").update(recebido).digest();
  const b = crypto.createHash("sha256").update(esperado).digest();
  return crypto.timingSafeEqual(a, b);
}
