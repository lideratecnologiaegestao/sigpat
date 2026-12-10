/**
 * Regras do modo TV (PERF-09, `docs/21` §7.3), sem banco e sem React, para
 * poderem ser testadas sozinhas.
 */

/** Slug do papel da conta de TV. Quem tem este papel só abre a TV. */
export const PERFIL_TV = "painel-tv";

/** Rodízio: quanto tempo cada tela fica, e quantos cartões cabem nela. */
export const SEGUNDOS_PADRAO = 20;
export const POR_TELA_PADRAO = 4;
const SEGUNDOS = { min: 8, max: 300 };
const POR_TELA = { min: 1, max: 6 };

/**
 * Sem conexão ao vivo e sem recarga que tenha voltado há mais que isto, a TV
 * avisa que os números podem estar velhos. Passa de duas rodadas do recuo de
 * 60 s, para uma recarga perdida não acender o aviso.
 */
export const LIMITE_DESATUALIZADO_MS = 3 * 60_000;

function inteiroEntre(valor: unknown, faixa: { min: number; max: number }, padrao: number): number {
  const texto = Array.isArray(valor) ? valor[0] : valor;
  if (typeof texto !== "string" || !/^\d{1,4}$/.test(texto)) return padrao;
  return Math.min(faixa.max, Math.max(faixa.min, Number(texto)));
}

/** `?segundos=30&por=2` no endereço da TV; o que vier fora da faixa é ajustado. */
export function opcoesDaTv(params: Record<string, string | string[] | undefined>) {
  return {
    segundos: inteiroEntre(params.segundos, SEGUNDOS, SEGUNDOS_PADRAO),
    porTela: inteiroEntre(params.por, POR_TELA, POR_TELA_PADRAO),
  };
}

/** Os cartões repartidos em telas, na ordem do painel. */
export function telasDoRodizio<T>(itens: T[], porTela: number): T[][] {
  const n = Math.max(1, Math.floor(porTela));
  const telas: T[][] = [];
  for (let i = 0; i < itens.length; i += n) telas.push(itens.slice(i, i + n));
  return telas;
}

/** A tela seguinte (ou a anterior, com `passo` -1), dando a volta. */
export function proximaTela(atual: number, total: number, passo = 1): number {
  if (total <= 0) return 0;
  return (((atual + passo) % total) + total) % total;
}

/**
 * Os números podem estar velhos? Ao vivo, não: o aviso de mudança chega
 * sozinho. Fora disso, conta desde a última confirmação (ou desde que a tela
 * abriu, se nunca houve uma).
 */
export function estaDesatualizado(aoVivo: boolean, confirmadoEm: number | null, abertaEm: number, agora: number): boolean {
  if (aoVivo) return false;
  return agora - (confirmadoEm ?? abertaEm) > LIMITE_DESATUALIZADO_MS;
}

/**
 * A conta de TV só abre a TV. Dentro do sistema, a única tela que ela alcança
 * é a de escolher os cartões, para quem instala a TV montar o que aparece.
 */
const LIBERADAS_PARA_TV = ["/dashboard/personalizar"];

export function rotaLiberadaParaTv(rota: string): boolean {
  return LIBERADAS_PARA_TV.some((r) => rota === r || rota.startsWith(`${r}/`));
}
