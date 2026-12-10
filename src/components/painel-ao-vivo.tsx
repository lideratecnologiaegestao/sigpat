"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CartaoView } from "@/components/painel-cartoes";
import { recarregarCartoesAction } from "@/app/(app)/dashboard/actions";
import type { ChaveCartao, DadosCartao, DefinicaoCartao } from "@/modules/painel";

/** Sem conexão ao vivo, o painel consulta de novo nesse intervalo (`docs/21` §7.2). */
const RECUO_MS = 60_000;

type Item = { def: DefinicaoCartao; dados: DadosCartao };

/**
 * O painel que se atualiza sozinho (PERF-08).
 *
 * Escuta `/api/painel/eventos`; quando chega o aviso, pede de novo só os
 * cartões afetados. Se a conexão cai (rede, proxy), o navegador tenta
 * reconectar e, enquanto isso, o painel inteiro é consultado a cada 60 s.
 */
export function PainelAoVivo({ inicial }: { inicial: Item[] }) {
  const [itens, setItens] = useState(inicial);
  // O servidor mandou o painel de novo (navegação, personalização): vale o que veio.
  const [base, setBase] = useState(inicial);
  if (base !== inicial) {
    setBase(inicial);
    setItens(inicial);
  }
  const [aoVivo, setAoVivo] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null);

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
        setAtualizadoEm(new Date());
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

  return (
    <>
      <p className="-mt-3 flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
        <span className={`inline-block h-2 w-2 rounded-full ${aoVivo ? "bg-green-600" : "bg-muted-foreground/50"}`} aria-hidden />
        {aoVivo ? "Ao vivo: os cartões se atualizam sozinhos." : "Atualiza a cada minuto."}
        {atualizadoEm && <span>Última atualização às {atualizadoEm.toLocaleTimeString("pt-BR")}.</span>}
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {itens.map((c) => <CartaoView key={c.def.chave} def={c.def} dados={c.dados} />)}
      </div>
    </>
  );
}
