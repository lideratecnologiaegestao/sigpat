"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { recarregarCartoesAction } from "@/app/(app)/dashboard/actions";
import type { ChaveCartao, DadosCartao, DefinicaoCartao } from "@/modules/painel";

/** Sem conexão ao vivo, o painel consulta de novo nesse intervalo (`docs/21` §7.2). */
export const RECUO_MS = 60_000;

export type ItemDoPainel = { def: DefinicaoCartao; dados: DadosCartao };

/**
 * O motor do painel que se atualiza sozinho (PERF-08), usado pelo painel e
 * pelo modo TV (PERF-09).
 *
 * Escuta `/api/painel/eventos`; quando chega o aviso, pede de novo só os
 * cartões afetados. Se a conexão cai (rede, proxy), o navegador tenta
 * reconectar e, enquanto isso, o painel inteiro é consultado a cada 60 s.
 *
 * `confirmadoEm` é a última vez em que se soube que os números estavam em dia:
 * a conexão ao vivo abriu ou uma recarga voltou. A TV usa isso para não
 * mostrar número velho como se fosse de agora.
 */
export function usePainelAoVivo(inicial: ItemDoPainel[]) {
  const [itens, setItens] = useState(inicial);
  // O servidor mandou o painel de novo (navegação, personalização): vale o que veio.
  const [base, setBase] = useState(inicial);
  if (base !== inicial) {
    setBase(inicial);
    setItens(inicial);
  }
  const [aoVivo, setAoVivo] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null);
  const [confirmadoEm, setConfirmadoEm] = useState<Date | null>(null);

  // Uma recarga por vez; o que chegar enquanto isso espera a próxima rodada.
  const carregando = useRef(false);
  const fila = useRef(new Set<ChaveCartao>());

  const recarregar = useCallback(async (chaves: ChaveCartao[]) => {
    chaves.forEach((c) => fila.current.add(c));
    if (carregando.current) return;
    carregando.current = true;
    try {
      while (fila.current.size) {
        const pedidas = [...fila.current];
        fila.current.clear();
        const novos = await recarregarCartoesAction(pedidas);
        const porChave = new Map(novos.map((n) => [n.chave, n.dados]));
        setItens((atual) => atual.map((i) => (porChave.has(i.def.chave) ? { ...i, dados: porChave.get(i.def.chave)! } : i)));
        const agora = new Date();
        setAtualizadoEm(agora);
        setConfirmadoEm(agora);
      }
    } catch {
      // falha de rede: a próxima rodada (aviso ou recuo de 60 s) tenta de novo
    } finally {
      carregando.current = false;
    }
  }, []);

  useEffect(() => {
    const todas = inicial.map((i) => i.def.chave);
    let recuo: ReturnType<typeof setInterval> | null = null;
    const consultarDeTempos = () => {
      if (!recuo) recuo = setInterval(() => void recarregar(todas), RECUO_MS);
    };
    const pararConsulta = () => {
      if (recuo) clearInterval(recuo);
      recuo = null;
    };

    if (typeof EventSource === "undefined") {
      consultarDeTempos();
      return pararConsulta;
    }

    const fonte = new EventSource("/api/painel/eventos");
    fonte.addEventListener("pronto", () => {
      setAoVivo(true);
      setConfirmadoEm(new Date());
      pararConsulta();
    });
    fonte.addEventListener("mudanca", (e) => {
      try {
        const { cartoes } = JSON.parse((e as MessageEvent<string>).data) as { cartoes: ChaveCartao[] };
        if (Array.isArray(cartoes) && cartoes.length) void recarregar(cartoes);
      } catch { /* aviso malformado: ignora */ }
    });
    fonte.onerror = () => {
      setAoVivo(false);
      consultarDeTempos();
    };

    return () => {
      fonte.close();
      pararConsulta();
    };
  }, [inicial, recarregar]);

  return { itens, aoVivo, atualizadoEm, confirmadoEm };
}
