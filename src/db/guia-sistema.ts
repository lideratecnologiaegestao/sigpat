import { createHash } from "node:crypto";
import { eq, inArray, isNull } from "drizzle-orm";
import { kbCommands, kbGuides, kbScenarios, type PassoDoRoteiro } from "./schema";
import type { Tx } from "./context";
import { GUIA_LINUX } from "../conteudo/guia/linux";
import { GUIA_SQL } from "../conteudo/guia/sql";
import { GUIA_REDES } from "../conteudo/guia/redes";
import { GUIAS_DE_APRENDIZADO } from "../conteudo/guia/aprender";
import { RECEITAS_DE_REDE } from "../conteudo/guia/roteiros-rede";
import { ROTEIROS_LINUX } from "../conteudo/guia/roteiros-linux";
import { PLATAFORMAS_DE_REDE } from "../conteudo/guia/nucleo";
import type { EntradaDoGuia, TipoDoGuia } from "../conteudo/guia/tipos";
import { classificarComando } from "../lib/rede/risco";

/**
 * Entradas do SISTEMA no guia de consulta (FR-04): do repositório
 * (src/conteudo/guia) para o banco. Vive em src/db, sem `server-only`, para o
 * `npm run db:guia` (tsx) poder carregar; a tela usa src/modules/guia.ts.
 */

export const NIVEIS = ["info", "change", "danger", "critical"] as const;
export type Nivel = (typeof NIVEIS)[number];

/** Resumo do que a conferência garante: o comando e o modelo. */
export function hashDoConteudo(comando: string, modelo?: string | null): string {
  return createHash("sha256").update(`${comando}\u0000${modelo ?? ""}`).digest("hex");
}

interface LinhaDoSistema {
  key: string;
  kind: TipoDoGuia;
  platform: string;
  category: string;
  title: string;
  command: string;
  template: string | null;
  description: string;
  details: EntradaDoGuia["detalhes"];
  tags: string[];
  risk: Nivel;
  basic: boolean;
  contentHash: string;
}

function paraLinha(kind: TipoDoGuia, e: EntradaDoGuia): LinhaDoSistema {
  return {
    // nas redes o mesmo tópico existe em cada plataforma: a chave leva a plataforma
    key: kind === "switch" ? `switch:${e.plataforma}:${e.id}` : `${kind}:${e.id}`,
    kind,
    platform: e.plataforma,
    category: e.categoria,
    title: e.titulo,
    command: e.comando,
    template: e.modelo ?? null,
    description: e.descricao,
    details: e.nucleo ? { ...e.detalhes, nucleo: e.nucleo } : e.detalhes,
    tags: e.tags,
    risk: e.risco ?? classificarComando(e.comando, kind).nivel,
    basic: e.basico ?? false,
    contentHash: hashDoConteudo(e.comando, e.modelo),
  };
}

/** As entradas do sistema, como devem estar no banco. */
export function entradasDoSistema(): LinhaDoSistema[] {
  return [
    ...GUIA_LINUX.map((e) => paraLinha("linux", e)),
    ...GUIA_SQL.map((e) => paraLinha("sql", e)),
    ...GUIA_REDES.map((e) => paraLinha("switch", e)),
  ];
}

/**
 * JSON com as chaves em ordem: o jsonb do Postgres devolve as chaves na ordem
 * dele (as curtas primeiro), e a comparação simples via tudo como alterado.
 */
export function canonico(v: unknown): string {
  return JSON.stringify(v, (_k, x: unknown) => (x && typeof x === "object" && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
    : x));
}

// ------------------------------------------------------------ guias e roteiros (FR-06)

interface LinhaDeGuia {
  key: string; section: string; level: string; title: string; summary: string; body: string;
  tags: string[]; contentHash: string;
}

/** Os guias de aprendizado do sistema, como devem estar no banco. */
export function guiasDoSistema(): LinhaDeGuia[] {
  return GUIAS_DE_APRENDIZADO.map((g) => ({
    key: `guia:${g.id}`, section: g.secao, level: g.nivel, title: g.titulo, summary: g.resumo,
    body: g.corpo, tags: g.tags,
    contentHash: createHash("sha256").update(`${g.titulo}\u0000${g.corpo}`).digest("hex"),
  }));
}

interface LinhaDeRoteiro {
  key: string; kind: "switch" | "linux"; platform: string; task: string; title: string; description: string;
  steps: PassoDoRoteiro[]; risk: Nivel; change: boolean; contentHash: string;
}

const maiorRisco = (passos: PassoDoRoteiro[]): Nivel =>
  passos.reduce<Nivel>((m, p) => (NIVEIS.indexOf(p.risco as Nivel) > NIVEIS.indexOf(m) ? p.risco as Nivel : m), "info");

function linhaDeRoteiro(base: Omit<LinhaDeRoteiro, "risk" | "change" | "contentHash">): LinhaDeRoteiro {
  return {
    ...base,
    risk: maiorRisco(base.steps),
    // roteiro de MUDANÇA: algum passo altera o equipamento
    change: base.steps.some((p) => p.risco !== "info"),
    contentHash: createHash("sha256").update(canonico(base.steps)).digest("hex"),
  };
}

/**
 * Os roteiros do sistema: os de rede montados do núcleo em cada plataforma que
 * tem todos os passos (o comando é a entrada do guia daquela plataforma) e os
 * de Linux como estão no conteúdo.
 */
export function roteirosDoSistema(): LinhaDeRoteiro[] {
  const porNucleo = new Map<string, EntradaDoGuia>();
  for (const e of GUIA_REDES) if (e.nucleo) porNucleo.set(`${e.plataforma}|${e.nucleo}`, e);

  const rede: LinhaDeRoteiro[] = [];
  for (const r of RECEITAS_DE_REDE) {
    for (const p of PLATAFORMAS_DE_REDE) {
      const entradas = r.passos.map((ps) => porNucleo.get(`${p}|${ps.nucleo}`));
      if (entradas.some((e) => !e)) continue;
      const steps: PassoDoRoteiro[] = r.passos.map((ps, i) => {
        const e = entradas[i]!;
        return limpo({
          titulo: ps.titulo, comando: e.comando, modelo: e.modelo, nota: ps.nota,
          risco: e.risco ?? classificarComando(e.comando, "switch").nivel,
          esperaSegundos: ps.esperaSegundos, entrada: `switch:${p}:${e.id}`,
        });
      });
      rede.push(linhaDeRoteiro({
        key: `roteiro:switch:${r.id}:${p}`, kind: "switch", platform: p, task: r.id,
        title: r.titulo, description: r.descricao, steps,
      }));
    }
  }
  const linux = ROTEIROS_LINUX.map((r) => linhaDeRoteiro({
    key: `roteiro:linux:${r.id}`, kind: "linux", platform: "linux", task: r.id, title: r.titulo,
    description: r.descricao,
    steps: r.passos.map((ps) => limpo({
      titulo: ps.titulo, comando: ps.comando, nota: ps.nota, esperaSegundos: ps.esperaSegundos,
      risco: classificarComando(ps.comando, "linux").nivel,
    })),
  }));
  return [...rede, ...linux];
}

/** Tira os campos vazios, para o jsonb guardado ser igual ao calculado. */
function limpo<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "")) as T;
}

// ------------------------------------------------------------ sincronização

interface Contagem { criadas: number; alteradas: number; retiradas: number; iguais: number }

/**
 * O núcleo comum: compara o que o repositório quer com o que o banco tem (só
 * as linhas do sistema) e devolve o que criar, alterar e retirar.
 */
async function sincronizar<Q extends { key: string }, T extends { id: number; key: string; deletedAt: Date | null }>(
  rotulo: string, queremos: Q[], temos: T[], campos: readonly (keyof Q & keyof T)[],
  ops: {
    inserir: (lote: Q[]) => Promise<unknown>;
    atualizar: (id: number, q: Q) => Promise<unknown>;
    retirar: (ids: number[]) => Promise<unknown>;
  },
): Promise<Contagem> {
  const chaves = new Set<string>();
  for (const q of queremos) {
    if (chaves.has(q.key)) throw new Error(`Chave repetida (${rotulo}): ${q.key}`);
    chaves.add(q.key);
  }
  const porChave = new Map(temos.map((x) => [x.key, x]));
  const novas = queremos.filter((q) => !porChave.has(q.key));
  for (let i = 0; i < novas.length; i += 200) await ops.inserir(novas.slice(i, i + 200));

  let alteradas = 0, iguais = 0;
  for (const q of queremos) {
    const x = porChave.get(q.key);
    if (!x) continue;
    const mudou = campos.some((c) => canonico(x[c]) !== canonico(q[c]));
    if (!mudou && !x.deletedAt) { iguais++; continue; }
    await ops.atualizar(x.id, q);
    alteradas++;
  }
  const sairam = temos.filter((x) => !chaves.has(x.key) && !x.deletedAt).map((x) => x.id);
  if (sairam.length) await ops.retirar(sairam);
  return { criadas: novas.length, alteradas, retiradas: sairam.length, iguais };
}

const CAMPOS_DO_COMANDO = ["kind", "platform", "category", "title", "command", "template", "description",
  "details", "tags", "risk", "basic", "contentHash"] as const;
const CAMPOS_DO_GUIA = ["section", "level", "title", "summary", "body", "tags", "contentHash"] as const;
const CAMPOS_DO_ROTEIRO = ["kind", "platform", "task", "title", "description", "steps", "risk", "change",
  "contentHash"] as const;

/**
 * Leva os comandos do sistema ao banco: cria os novos, altera os que mudaram e
 * retira (exclusão lógica) os que saíram do repositório. Idempotente.
 */
export async function sincronizarGuia(tx: Tx) {
  const temos = await tx.select().from(kbCommands).where(isNull(kbCommands.organizationId));
  return sincronizar("guia de comandos", entradasDoSistema(), temos, CAMPOS_DO_COMANDO, {
    inserir: (lote) => tx.insert(kbCommands).values(lote.map((q) => ({ ...q, source: "sistema" }))),
    atualizar: (id, q) => tx.update(kbCommands).set({ ...q, deletedAt: null, deletedBy: null, updatedAt: new Date() })
      .where(eq(kbCommands.id, id)),
    retirar: (ids) => tx.update(kbCommands).set({ deletedAt: new Date() }).where(inArray(kbCommands.id, ids)),
  });
}

/** O mesmo para os guias de aprendizado (FR-06). */
export async function sincronizarGuias(tx: Tx) {
  const temos = await tx.select().from(kbGuides).where(isNull(kbGuides.organizationId));
  return sincronizar("guias", guiasDoSistema(), temos, CAMPOS_DO_GUIA, {
    inserir: (lote) => tx.insert(kbGuides).values(lote.map((q) => ({ ...q, source: "sistema" }))),
    atualizar: (id, q) => tx.update(kbGuides).set({ ...q, deletedAt: null, deletedBy: null, updatedAt: new Date() })
      .where(eq(kbGuides.id, id)),
    retirar: (ids) => tx.update(kbGuides).set({ deletedAt: new Date() }).where(inArray(kbGuides.id, ids)),
  });
}

/** O mesmo para os roteiros (FR-06). */
export async function sincronizarRoteiros(tx: Tx) {
  const temos = await tx.select().from(kbScenarios).where(isNull(kbScenarios.organizationId));
  return sincronizar("roteiros", roteirosDoSistema(), temos, CAMPOS_DO_ROTEIRO, {
    inserir: (lote) => tx.insert(kbScenarios).values(lote.map((q) => ({ ...q, source: "sistema" }))),
    atualizar: (id, q) => tx.update(kbScenarios).set({ ...q, deletedAt: null, deletedBy: null, updatedAt: new Date() })
      .where(eq(kbScenarios.id, id)),
    retirar: (ids) => tx.update(kbScenarios).set({ deletedAt: new Date() }).where(inArray(kbScenarios.id, ids)),
  });
}
