"use server";
import { requireUserComEscopo } from "@/lib/auth";
import { painelDe, carregarCartao, type ChaveCartao, type DadosCartao } from "@/modules/painel";

/**
 * Recarrega cartões do painel ao vivo (PERF-08). Só os que estão no painel da
 * própria pessoa — o que ela não pode ver já caiu fora em `painelDe` —, e cada
 * um com o recorte dela. Pedir a chave de outro cartão não traz nada.
 */
export async function recarregarCartoesAction(chaves: string[]): Promise<{ chave: ChaveCartao; dados: DadosCartao }[]> {
  const { s, escopo } = await requireUserComEscopo();
  const painel = await painelDe(s);
  const pedidas = new Set(Array.isArray(chaves) ? chaves.slice(0, 50) : []);
  const recarregar = painel.cartoes.filter((c) => pedidas.has(c));
  return Promise.all(recarregar.map(async (chave) => ({
    chave, dados: await carregarCartao(chave, s, escopo, painel.atalhos),
  })));
}
