/**
 * Apoio às Server Actions.
 *
 * O Next sinaliza `redirect()` e `notFound()` lançando uma exceção com
 * `digest` começando em `NEXT_`. Um `catch` comum engole esse sinal e o
 * transforma em mensagem de erro — foi assim que a tela de catálogo passou a
 * exibir "NEXT_REDIRECT" no lugar do resultado. Tudo aqui deixa esse sinal
 * subir.
 */

import { mensagemSegura } from "./resposta-api";

/** Verdadeiro para as exceções de controle do próprio Next, que não são falhas. */
export function eSinalDoNext(e: unknown): boolean {
  const digest = (e as { digest?: unknown } | null)?.digest;
  return typeof digest === "string" && digest.startsWith("NEXT_");
}

/**
 * Roda a operação e devolve a mensagem de erro em vez de deixar a exceção subir.
 * A mensagem é mostrada na própria tela — a exceção viraria a página de erro
 * genérica, que em produção ainda esconde o motivo.
 *
 * Redirecionamentos disparados lá dentro continuam funcionando: são relançados.
 */
export async function tentar(fn: () => Promise<unknown>): Promise<string | null> {
  try {
    await fn();
    return null;
  } catch (e) {
    if (eSinalDoNext(e)) throw e;
    // erro do banco ou do disco não vai para a tela (nem para a URL): SEC-19
    return mensagemSegura(e);
  }
}

/**
 * Monta o destino de uma ação que pode falhar, sem redirecionar de dentro do
 * `try`. Quem chama faz `redirect(await destinoDe(...))` — o `redirect` fica
 * fora do bloco protegido, que é a única forma de o sinal chegar ao Next.
 */
export async function destinoDe(
  fn: () => Promise<string>,
  aoFalhar: (mensagem: string) => string,
): Promise<string> {
  try {
    return await fn();
  } catch (e) {
    if (eSinalDoNext(e)) throw e;
    return aoFalhar(mensagemSegura(e));
  }
}
