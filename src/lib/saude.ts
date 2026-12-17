import "server-only";
import { monitorEventLoopDelay, type IntervalHistogram } from "node:perf_hooks";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { clienteAuditoria } from "@/db/auditoria";
import { estadoDaFila } from "@/db/auditoria/envio";

/**
 * Sondas de saúde e métricas do processo (V2-RES, §18).
 *
 * - liveness: o processo responde (`/api/saude`, sem banco);
 * - readiness: os dois bancos respondem e a fila da auditoria anda
 *   (`/api/saude/pronto`, interna);
 * - métricas: memória, atraso do event loop, latência dos bancos, fila
 *   (`/api/saude/metricas`, interna, formato Prometheus).
 *
 * Nada aqui expõe dado de organização ou de pessoa.
 */

/** Tempo máximo de uma sonda de banco: com o banco travado, a resposta não pode travar junto. */
export const TEMPO_DA_SONDA_MS = 2000;

const g = globalThis as unknown as { __sigpat_atraso_loop?: IntervalHistogram; __sigpat_inicio?: number };
g.__sigpat_inicio ??= Date.now();

function atrasoDoLoop(): IntervalHistogram {
  if (!g.__sigpat_atraso_loop) {
    g.__sigpat_atraso_loop = monitorEventLoopDelay({ resolution: 20 });
    g.__sigpat_atraso_loop.enable();
  }
  return g.__sigpat_atraso_loop;
}
atrasoDoLoop();

export type Sonda = { ok: boolean; ms: number };

async function cronometrar(fn: () => Promise<unknown>): Promise<Sonda> {
  const t0 = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      fn(),
      new Promise((_, rejeitar) => { timer = setTimeout(() => rejeitar(new Error("tempo esgotado")), TEMPO_DA_SONDA_MS); }),
    ]);
    return { ok: true, ms: Math.round(performance.now() - t0) };
  } catch {
    return { ok: false, ms: Math.round(performance.now() - t0) };
  } finally {
    clearTimeout(timer);
  }
}

export type Prontidao = {
  pronto: boolean;
  principal: Sonda;
  auditoria: Sonda;
  fila: { itens: number; atrasoSegundos: number } | null;
};

/** Limite de atraso da fila para o app se dizer pronto: o mesmo do alarme. */
const ATRASO_MAXIMO_DA_FILA_S = 300;

export async function prontidao(): Promise<Prontidao> {
  const [principal, auditoria] = await Promise.all([
    cronometrar(() => db.execute(sql`select 1`)),
    cronometrar(() => clienteAuditoria()`select 1`),
  ]);
  let fila: Prontidao["fila"] = null;
  if (principal.ok) {
    try {
      const f = await estadoDaFila();
      fila = { itens: f.itens, atrasoSegundos: f.atrasoSegundos };
    } catch { /* fica nulo: a sonda do banco já disse o essencial */ }
  }
  const pronto = principal.ok && auditoria.ok && (fila?.atrasoSegundos ?? 0) < ATRASO_MAXIMO_DA_FILA_S;
  return { pronto, principal, auditoria, fila };
}

/** Métricas no formato texto do Prometheus. */
export async function metricas(): Promise<string> {
  const p = await prontidao();
  const m = process.memoryUsage();
  const h = atrasoDoLoop();
  const ms = (ns: number) => (Number.isFinite(ns) ? ns / 1e6 : 0);
  const linhas: [string, string, number][] = [
    ["sigpat_pronto", "1 se os dois bancos respondem e a fila anda", p.pronto ? 1 : 0],
    ["sigpat_banco_principal_ok", "1 se o banco principal respondeu", p.principal.ok ? 1 : 0],
    ["sigpat_banco_principal_latencia_ms", "tempo do select 1 no banco principal", p.principal.ms],
    ["sigpat_banco_auditoria_ok", "1 se o banco de auditoria respondeu", p.auditoria.ok ? 1 : 0],
    ["sigpat_banco_auditoria_latencia_ms", "tempo do select 1 no banco de auditoria", p.auditoria.ms],
    ["sigpat_fila_auditoria_itens", "itens na fila da auditoria", p.fila?.itens ?? -1],
    ["sigpat_fila_auditoria_atraso_segundos", "idade do item mais antigo da fila", p.fila?.atrasoSegundos ?? -1],
    ["sigpat_processo_memoria_rss_bytes", "memória residente do processo", m.rss],
    ["sigpat_processo_heap_usado_bytes", "heap do V8 em uso", m.heapUsed],
    ["sigpat_processo_ativo_segundos", "tempo desde a partida", Math.round((Date.now() - g.__sigpat_inicio!) / 1000)],
    ["sigpat_event_loop_atraso_p50_ms", "atraso do event loop, mediana", ms(h.percentile(50))],
    ["sigpat_event_loop_atraso_p99_ms", "atraso do event loop, percentil 99", ms(h.percentile(99))],
    ["sigpat_event_loop_atraso_max_ms", "atraso máximo do event loop desde a última leitura", ms(h.max)],
  ];
  h.reset();
  return linhas.map(([nome, ajuda, valor]) =>
    `# HELP ${nome} ${ajuda}\n# TYPE ${nome} gauge\n${nome} ${Number(valor.toFixed(3))}`).join("\n") + "\n";
}
