import type { ChaveCartao } from "@/modules/painel";

/**
 * A parte pura do painel ao vivo (PERF-08, `docs/21` §7.2): ler o aviso do
 * banco, agrupar os avisos de cada organização e saber quais cartões mudaram.
 * Sem banco e sem rede — por isso testável sozinha.
 */

export const CANAL_DO_PAINEL = "sigpat_mudanca";

/** Janela de agrupamento: uma rajada de alterações vira um aviso só. */
export const JANELA_MS = 2_000;

/**
 * O aviso é "<organização>:<tabela>" e nada mais. Qualquer outra forma é
 * descartada — o canal não é lugar de carregar dado.
 */
export function lerAviso(payload: string): { org: number; tabela: string } | null {
  const m = /^(\d{1,18}):([a-z_][a-z0-9_]{0,62})$/.exec(payload);
  if (!m) return null;
  return { org: Number(m[1]), tabela: m[2] };
}

/** Junta as tabelas avisadas de cada organização e entrega tudo de uma vez ao fim da janela. */
export class Agrupador {
  private pendentes = new Map<number, Set<string>>();
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  constructor(
    private readonly entregar: (org: number, tabelas: Set<string>) => void,
    private readonly janelaMs = JANELA_MS,
  ) {}

  avisar(org: number, tabela: string) {
    let tabelas = this.pendentes.get(org);
    if (!tabelas) this.pendentes.set(org, (tabelas = new Set()));
    tabelas.add(tabela);
    if (this.timers.has(org)) return;
    this.timers.set(org, setTimeout(() => {
      const juntas = this.pendentes.get(org) ?? new Set<string>();
      this.pendentes.delete(org);
      this.timers.delete(org);
      this.entregar(org, juntas);
    }, this.janelaMs));
  }
}

/**
 * De que tabelas cada cartão depende. O tipo obriga a listar todos: cartão novo
 * sem entrada aqui não compila.
 */
export const TABELAS_DO_CARTAO: Record<ChaveCartao, string[]> = {
  "resumo": ["assets", "status_labels"],
  "pendencias": ["assets", "consumables", "licenses", "maintenances", "real_estate"],
  "meus-emprestimos": ["assets"],
  "valores": ["assets", "real_estate", "maintenances"],
  "por-categoria": ["assets", "categories", "asset_models"],
  "por-situacao": ["assets", "status_labels"],
  "movimentacoes": ["movements"],
  "frota": ["vehicles", "vehicle_trips"],
  "agenda": ["reservas"],
  "inventario": ["inventory_sessions", "inventory_counts"],
  "contabil": ["fechamentos", "assets"],
  "atalhos": [],
  "movimentacoes-agora": ["movements", "assets"],
  "emprestimos-atrasados": ["assets"],
  "sem-responsavel": ["assets", "status_labels"],
  "garantias": ["assets"],
  "viagens-atrasadas": ["vehicle_trips", "vehicles"],
  "documentos-vencendo": ["vehicles", "vehicle_docs", "vehicle_insurances"],
  "consumo-frota": ["vehicle_fuelings", "vehicle_trips"],
  "multas-sem-condutor": ["vehicle_fines"],
  "licencas": ["licenses", "license_seats"],
  "saude-sistema": ["notifications", "webhook_deliveries"],
  "contabil-posicao": ["fechamentos", "bem_competencias"],
  "baixas": ["assets", "status_labels", "inventory_sessions", "inventory_counts"],
  "por-setor": ["assets", "departments"],
};

/** Dos cartões do painel da pessoa, os que dependem de alguma tabela avisada. */
export function cartoesAfetados(tabelas: Iterable<string>, cartoes: ChaveCartao[]): ChaveCartao[] {
  const mudou = new Set(tabelas);
  return cartoes.filter((c) => (TABELAS_DO_CARTAO[c] ?? []).some((t) => mudou.has(t)));
}

/** Uma linha do protocolo SSE com os cartões a recarregar — só as chaves, nunca números. */
export function eventoDeMudanca(cartoes: ChaveCartao[]): string {
  return `event: mudanca\ndata: ${JSON.stringify({ cartoes })}\n\n`;
}
