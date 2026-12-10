"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Maximize, Pause, Play, SlidersHorizontal, X } from "lucide-react";
import { CartaoView } from "@/components/painel-cartoes";
import { LogoSigpat } from "@/components/marca";
import { Button } from "@/components/ui";
import { usePainelAoVivo, type ItemDoPainel } from "@/components/use-painel-ao-vivo";
import { estaDesatualizado, proximaTela, telasDoRodizio } from "@/lib/modo-tv";

/*
 * Letras grandes: o sistema todo é medido em rem, então basta crescer a letra
 * da raiz enquanto a TV está aberta. Sai junto com a tela.
 */
const LETRA_DA_TV = "html{font-size:clamp(16px,1.15vw,28px)}";

const hora = (d: Date) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/**
 * O painel na TV (PERF-09): tela cheia, sem menu, cartões em rodízio.
 *
 * Os números chegam pelo mesmo motor do painel (`usePainelAoVivo`). Quando a
 * conexão some e nem a consulta de 60 s volta, a TV diz que os números podem
 * estar velhos, em vez de exibi-los como se fossem de agora. Sessão vencida
 * leva à tela de entrar: a recarga passa pela sessão de novo.
 */
export function PainelTv({ inicial, organizacao, segundos, porTela, contaDeTv }: {
  inicial: ItemDoPainel[];
  organizacao: string;
  segundos: number;
  porTela: number;
  /** A conta é da TV: não há "sair do modo TV", só escolher os cartões. */
  contaDeTv: boolean;
}) {
  const { itens, aoVivo, confirmadoEm } = usePainelAoVivo(inicial);
  const telas = telasDoRodizio(itens, porTela);
  const total = telas.length;
  const [tela, setTela] = useState(0);
  const atual = total ? Math.min(tela, total - 1) : 0;
  const [pausado, setPausado] = useState(false);
  const [agora, setAgora] = useState<Date | null>(null);
  const [velhoDesde, setVelhoDesde] = useState<Date | null>(null);
  const [telaCheia, setTelaCheia] = useState(false);
  const abertaEm = useRef(0);

  // Rodízio.
  useEffect(() => {
    if (pausado || total <= 1) return;
    const id = setInterval(() => setTela((t) => proximaTela(t, total)), segundos * 1000);
    return () => clearInterval(id);
  }, [pausado, total, segundos]);

  // Relógio, e a conferência de que os números ainda estão em dia.
  useEffect(() => {
    if (!abertaEm.current) abertaEm.current = Date.now();
    const confirmado = confirmadoEm?.getTime() ?? null;
    const tique = () => {
      const d = new Date();
      setAgora(d);
      setVelhoDesde(estaDesatualizado(aoVivo, confirmado, abertaEm.current, d.getTime())
        ? new Date(confirmado ?? abertaEm.current) : null);
    };
    const primeiro = setTimeout(tique, 0);
    const id = setInterval(tique, 1000);
    return () => {
      clearTimeout(primeiro);
      clearInterval(id);
    };
  }, [aoVivo, confirmadoEm]);

  // Setas trocam a tela; espaço pausa. Não rouba a tecla de botão ou link.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("a, button, input, select, textarea")) return;
      if (e.key === "ArrowRight") setTela((t) => proximaTela(t, total));
      else if (e.key === "ArrowLeft") setTela((t) => proximaTela(t, total, -1));
      else if (e.key === " ") {
        e.preventDefault();
        setPausado((p) => !p);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [total]);

  // A TV não deve apagar a tela sozinha (onde o navegador deixa).
  useEffect(() => {
    let trava: WakeLockSentinel | null = null;
    const pedir = async () => {
      try {
        if (document.visibilityState === "visible" && "wakeLock" in navigator) {
          trava = await navigator.wakeLock.request("screen");
        }
      } catch { /* sem permissão ou sem suporte: a TV segue, só pode apagar */ }
    };
    void pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      document.removeEventListener("visibilitychange", pedir);
      void trava?.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const mudou = () => setTelaCheia(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", mudou);
    return () => document.removeEventListener("fullscreenchange", mudou);
  }, []);

  const situacao = [
    aoVivo ? "Ao vivo" : "Atualiza a cada minuto",
    total > 1 ? `tela ${atual + 1} de ${total}${pausado ? " (parada)" : ""}` : null,
  ].filter(Boolean).join(" · ");

  return (
    <div className="flex min-h-screen flex-col gap-5 bg-background p-6">
      <style>{LETRA_DA_TV}</style>

      <header className="flex flex-wrap items-center gap-4">
        <LogoSigpat className="h-10" />
        <div className="min-w-0">
          <p className="truncate text-2xl font-bold">{organizacao}</p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${aoVivo ? "bg-green-600" : "bg-muted-foreground/50"}`} aria-hidden />
            {situacao}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {agora && <time className="mr-2 text-4xl font-bold tabular-nums" dateTime={agora.toISOString()}>{hora(agora)}</time>}
          {total > 1 && (
            <Button variant="outline" size="sm" onClick={() => setPausado((p) => !p)}>
              {pausado ? <><Play size={15} /> Continuar</> : <><Pause size={15} /> Parar o rodízio</>}
            </Button>
          )}
          {!telaCheia && (
            <Button variant="outline" size="sm" onClick={() => void document.documentElement.requestFullscreen?.().catch(() => {})}>
              <Maximize size={15} /> Tela cheia
            </Button>
          )}
          {contaDeTv ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/personalizar"><SlidersHorizontal size={15} /> Cartões</Link>
            </Button>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard"><X size={15} /> Sair do modo TV</Link>
            </Button>
          )}
        </div>
      </header>

      {velhoDesde && (
        <div role="alert" className="rounded-md border-2 border-destructive bg-destructive/10 p-4 text-xl font-bold text-destructive">
          Sem contato com o SIGPAT desde {hora(velhoDesde)}. Os números abaixo podem estar desatualizados.
        </div>
      )}

      {total === 0 ? (
        <p className="text-xl text-muted-foreground">
          Nenhum cartão para mostrar. {contaDeTv ? "Use \"Cartões\" para escolher o que aparece na TV." : "Monte o seu painel em Personalizar."}
        </p>
      ) : (
        <main className={`grid flex-1 content-start gap-5 ${porTela > 1 ? "lg:grid-cols-2" : ""}`}>
          {telas[atual].map((c) => <CartaoView key={c.def.chave} def={c.def} dados={c.dados} />)}
        </main>
      )}

      {total > 1 && (
        <nav className="flex justify-center gap-3" aria-label="Telas do rodízio">
          {telas.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Tela ${i + 1} de ${total}`}
              aria-current={i === atual ? "true" : undefined}
              onClick={() => setTela(i)}
              className={`h-3.5 w-3.5 rounded-full ${i === atual ? "bg-primary" : "bg-muted-foreground/30 hover:bg-muted-foreground/60"}`}
            />
          ))}
        </nav>
      )}
    </div>
  );
}
