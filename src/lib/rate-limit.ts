import "server-only";

/**
 * Limitador de tentativas em memória, por processo.
 * Complementa o bloqueio por conta (que é lido do audit_log e sobrevive a reinícios):
 * este aqui existe para conter enxurrada de tentativas vindas de um mesmo endereço,
 * inclusive contra e-mails que nem existem — caso em que não há conta para contar.
 * Numa implantação com várias instâncias, troque por Redis.
 */
type Janela = { hits: number; ate: number };
const janelas = new Map<string, Janela>();

let ultimaLimpeza = 0;
function limpar(agora: number) {
  if (agora - ultimaLimpeza < 60_000) return;
  ultimaLimpeza = agora;
  for (const [k, j] of janelas) if (j.ate <= agora) janelas.delete(k);
}

/**
 * Contabiliza uma tentativa e diz se o limite foi estourado.
 * @param chave identificador do balde (ex.: `login:<ip>`)
 * @param limite tentativas permitidas dentro da janela
 * @param janelaMs duração da janela
 */
export function consumir(chave: string, limite: number, janelaMs: number): { bloqueado: boolean; esperaSeg: number } {
  const agora = Date.now();
  limpar(agora);

  const atual = janelas.get(chave);
  if (!atual || atual.ate <= agora) {
    janelas.set(chave, { hits: 1, ate: agora + janelaMs });
    return { bloqueado: false, esperaSeg: 0 };
  }
  atual.hits += 1;
  if (atual.hits > limite) {
    return { bloqueado: true, esperaSeg: Math.max(1, Math.ceil((atual.ate - agora) / 1000)) };
  }
  return { bloqueado: false, esperaSeg: 0 };
}

/** Zera o balde após um acesso bem-sucedido. */
export function liberar(chave: string) {
  janelas.delete(chave);
}
