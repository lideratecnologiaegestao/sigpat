/**
 * Mensagem da falha de uma operação no banco, inclusive a embrulhada.
 *
 * Desde o Drizzle 0.44 a falha do driver chega como `DrizzleQueryError`
 * ("Failed query: …"), com o erro do Postgres em `cause` — o texto do gatilho
 * ("DELETE físico bloqueado…", "permission denied…") fica um nível abaixo.
 * Junta a mensagem de cada nível para o teste conferir a que importa.
 */
export async function falhaDoBanco(operacao: PromiseLike<unknown>): Promise<string> {
  try {
    await operacao;
  } catch (e) {
    const partes: string[] = [];
    let x: unknown = e;
    while (x instanceof Error) {
      partes.push(x.message);
      x = x.cause;
    }
    return partes.join(" | ");
  }
  throw new Error("A operação devia ter sido recusada pelo banco e passou.");
}
