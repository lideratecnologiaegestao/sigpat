import "server-only";
import { and, asc, desc, eq, isNotNull, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { kbCommands, kbGuides, kbReviews, kbScenarios, users } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { nomeDaCategoria, nomeDaPlataformaDoGuia } from "@/conteudo/guia/categorias";
import { IndiceDeBusca, type DocDeBusca } from "@/lib/rede/busca";

/**
 * Guia de consulta de comandos (FR-04, docs/16 §17).
 *
 * As entradas do sistema vêm do repositório (src/conteudo/guia) e entram no
 * banco pelo `npm run db:guia`, iguais para todas as organizações. Cada
 * organização confere as suas: a conferência guarda quem, quando e para qual
 * versão do comando — se o comando muda, a entrada volta a "requer conferência".
 */

export { NIVEIS, type Nivel } from "@/db/guia-sistema";

// ------------------------------------------------------------------ leitura

const visivel = (orgId: number) => and(
  isNull(kbCommands.deletedAt),
  or(isNull(kbCommands.organizationId), eq(kbCommands.organizationId, orgId)),
);

const colunasDaLista = {
  id: kbCommands.id, key: kbCommands.key, kind: kbCommands.kind, platform: kbCommands.platform,
  category: kbCommands.category, title: kbCommands.title, command: kbCommands.command,
  description: kbCommands.description, tags: kbCommands.tags, risk: kbCommands.risk,
  basic: kbCommands.basic, source: kbCommands.source, contentHash: kbCommands.contentHash,
};

type LinhaDaLista = { [K in keyof typeof colunasDaLista]: (typeof colunasDaLista)[K]["_"]["data"] };

/** Índice de busca por organização, refeito só quando o guia muda. */
const indices = new Map<number, { carimbo: string; linhas: LinhaDaLista[]; indice: IndiceDeBusca<LinhaDaLista> }>();

async function indiceDa(orgId: number) {
  const [c] = await db.select({
    n: sql<number>`count(*)::int`,
    ultima: sql<string>`coalesce(max(${kbCommands.updatedAt})::text, '')`,
  }).from(kbCommands).where(or(isNull(kbCommands.organizationId), eq(kbCommands.organizationId, orgId)));
  const carimbo = `${c.n}:${c.ultima}`;
  const guardado = indices.get(orgId);
  if (guardado?.carimbo === carimbo) return guardado;

  const linhas = await db.select(colunasDaLista).from(kbCommands).where(visivel(orgId))
    .orderBy(kbCommands.kind, kbCommands.category, desc(kbCommands.basic), kbCommands.title);
  const docs: DocDeBusca<LinhaDaLista>[] = linhas.map((l) => ({
    id: String(l.id),
    dado: l,
    campos: [
      { texto: l.title, peso: 3 },
      { texto: l.command, peso: 3 },
      { texto: l.tags.join(" "), peso: 2 },
      { texto: `${nomeDaCategoria(l.category)} ${nomeDaPlataformaDoGuia(l.platform)}`, peso: 1 },
      { texto: l.description, peso: 1 },
    ],
  }));
  const novo = { carimbo, linhas, indice: new IndiceDeBusca(docs) };
  indices.set(orgId, novo);
  return novo;
}

export interface Conferencia {
  conferido: boolean;
  /** Havia conferência, mas de outra versão do comando. */
  mudou: boolean;
  por?: string;
  em?: Date;
  nota?: string | null;
}

/** O que se confere no Manual de TI: um comando, um guia ou um roteiro. */
export type AlvoDaConferencia = "comando" | "guia" | "roteiro";

const COLUNA_DO_ALVO = {
  comando: kbReviews.commandId, guia: kbReviews.guideId, roteiro: kbReviews.scenarioId,
} as const;

/** A conferência atual de cada comando (ou guia, ou roteiro), para a organização. */
async function conferenciasDa(orgId: number, alvo: AlvoDaConferencia = "comando") {
  const coluna = COLUNA_DO_ALVO[alvo];
  const ultimas = await db.selectDistinctOn([coluna], {
    alvoId: coluna, status: kbReviews.status, contentHash: kbReviews.contentHash,
    note: kbReviews.note, em: kbReviews.createdAt, por: users.name,
  }).from(kbReviews).innerJoin(users, eq(users.id, kbReviews.reviewedBy))
    .where(and(eq(kbReviews.organizationId, orgId), isNotNull(coluna)))
    .orderBy(coluna, desc(kbReviews.id));
  return new Map(ultimas.map((u) => [u.alvoId!, u]));
}

/** O histórico de conferências de um item, do mais novo para o mais velho. */
async function historicoDe(orgId: number, alvo: AlvoDaConferencia, id: number) {
  return db.select({
    id: kbReviews.id, status: kbReviews.status, note: kbReviews.note, contentHash: kbReviews.contentHash,
    em: kbReviews.createdAt, por: users.name,
  }).from(kbReviews).innerJoin(users, eq(users.id, kbReviews.reviewedBy))
    .where(and(eq(kbReviews.organizationId, orgId), eq(COLUNA_DO_ALVO[alvo], id)))
    .orderBy(desc(kbReviews.id));
}

interface UltimaConferencia { status: string; contentHash: string; note: string | null; em: Date; por: string }

function situacao(hash: string, u: UltimaConferencia | undefined): Conferencia {
  if (!u || u.status !== "conferido") return { conferido: false, mudou: false };
  if (u.contentHash !== hash) return { conferido: false, mudou: true, por: u.por, em: u.em };
  return { conferido: true, mudou: false, por: u.por, em: u.em, nota: u.note };
}

export interface FiltroDoGuia {
  q?: string;
  tipo?: string;
  plataforma?: string;
  categoria?: string;
  risco?: string;
  situacao?: "conferido" | "requer";
  limite?: number;
}

export async function buscarNoGuia(orgId: number, f: FiltroDoGuia) {
  const { linhas, indice } = await indiceDa(orgId);
  const confs = await conferenciasDa(orgId);
  const consulta = f.q?.trim() ?? "";
  const base = consulta ? indice.buscar(consulta, { limite: 2000 }).map((a) => a.doc) : linhas;
  const filtradas = base
    .map((l) => ({ ...l, conferencia: situacao(l.contentHash, confs.get(l.id)) }))
    .filter((l) => (!f.tipo || l.kind === f.tipo)
      && (!f.plataforma || l.platform === f.plataforma)
      && (!f.categoria || l.category === f.categoria)
      && (!f.risco || l.risk === f.risco)
      && (!f.situacao || (f.situacao === "conferido") === l.conferencia.conferido));
  const limite = f.limite ?? 50;
  return {
    linhas: filtradas.slice(0, limite),
    total: filtradas.length,
    conferidas: linhas.filter((l) => situacao(l.contentHash, confs.get(l.id)).conferido).length,
    noGuia: linhas.length,
  };
}

/** Os valores existentes de cada filtro, para montar os seletores. */
export async function opcoesDoGuia(orgId: number) {
  const { linhas } = await indiceDa(orgId);
  const contar = (f: (l: LinhaDaLista) => string) => {
    const m = new Map<string, number>();
    for (const l of linhas) m.set(f(l), (m.get(f(l)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  };
  return { tipos: contar((l) => l.kind), plataformas: contar((l) => l.platform), categorias: contar((l) => l.category) };
}

export async function entradaDoGuia(orgId: number, id: number) {
  const [e] = await db.select().from(kbCommands).where(and(eq(kbCommands.id, id), visivel(orgId)));
  if (!e) return null;
  const historico = await historicoDe(orgId, "comando", id);
  const u = historico[0];
  const conferencia = situacao(e.contentHash, u);
  return { entrada: e, conferencia, historico };
}

/**
 * Marca (ou desmarca) um comando, guia ou roteiro como conferido pela
 * organização. Só acrescenta: o histórico inteiro fica, com quem e quando.
 */
export async function registrarConferencia(
  ctx: AuditContext, orgId: number, userId: number, id: number,
  dados: { conferido: boolean; nota?: string; alvo?: AlvoDaConferencia },
) {
  const alvo = dados.alvo ?? "comando";
  const nota = dados.nota?.trim().slice(0, 1000) || null;
  return withAudit(ctx, async (tx) => {
    const tabela = alvo === "guia" ? kbGuides : alvo === "roteiro" ? kbScenarios : kbCommands;
    const [e] = await tx.select({ id: tabela.id, hash: tabela.contentHash }).from(tabela).where(and(
      eq(tabela.id, id), isNull(tabela.deletedAt),
      or(isNull(tabela.organizationId), eq(tabela.organizationId, orgId)),
    ));
    if (!e) throw new Error("Item do Manual de TI não encontrado.");
    await tx.insert(kbReviews).values({
      organizationId: orgId,
      commandId: alvo === "comando" ? id : null,
      guideId: alvo === "guia" ? id : null,
      scenarioId: alvo === "roteiro" ? id : null,
      contentHash: e.hash,
      status: dados.conferido ? "conferido" : "requer-conferencia",
      note: nota, reviewedBy: userId, createdBy: userId, updatedBy: userId,
    });
  });
}

/**
 * O núcleo de redes (FR-05) lado a lado: para cada tópico e plataforma, a
 * entrada que o cobre (com o risco e a conferência) — ou nada, quando a
 * plataforma não tem o equivalente na linha de comando.
 */
export async function matrizDoNucleo(orgId: number) {
  const linhas = await db.select({
    id: kbCommands.id, platform: kbCommands.platform, risk: kbCommands.risk,
    contentHash: kbCommands.contentHash, nucleo: sql<string | null>`${kbCommands.details} ->> 'nucleo'`,
  }).from(kbCommands).where(and(visivel(orgId), eq(kbCommands.kind, "switch"), isNull(kbCommands.organizationId)));
  const confs = await conferenciasDa(orgId);
  const celulas = new Map<string, { id: number; risk: string; conferido: boolean }>();
  for (const l of linhas) {
    if (!l.nucleo) continue;
    celulas.set(`${l.nucleo}|${l.platform}`, {
      id: l.id, risk: l.risk, conferido: situacao(l.contentHash, confs.get(l.id)).conferido,
    });
  }
  return celulas;
}

// ------------------------------------------------------------ guias de aprendizado (FR-06)

const guiaVisivel = (orgId: number) => and(
  isNull(kbGuides.deletedAt),
  or(isNull(kbGuides.organizationId), eq(kbGuides.organizationId, orgId)),
);

/** Os guias de aprendizado, sem o texto, com a conferência da organização. */
export async function listarGuias(orgId: number) {
  const linhas = await db.select({
    id: kbGuides.id, key: kbGuides.key, section: kbGuides.section, level: kbGuides.level,
    title: kbGuides.title, summary: kbGuides.summary, tags: kbGuides.tags, contentHash: kbGuides.contentHash,
  }).from(kbGuides).where(guiaVisivel(orgId)).orderBy(asc(kbGuides.id));
  const confs = await conferenciasDa(orgId, "guia");
  return linhas.map((l) => ({
    ...l, slug: l.key.replace(/^guia:/, ""), conferencia: situacao(l.contentHash, confs.get(l.id)),
  }));
}

/** Um guia pelo apelido ("net-vlan"), com a conferência e o histórico. */
export async function guiaDoManual(orgId: number, slug: string) {
  const [g] = await db.select().from(kbGuides).where(and(eq(kbGuides.key, `guia:${slug}`), guiaVisivel(orgId)))
    .orderBy(sql`${kbGuides.organizationId} IS NULL`).limit(1);
  if (!g) return null;
  const historico = await historicoDe(orgId, "guia", g.id);
  return { guia: g, conferencia: situacao(g.contentHash, historico[0]), historico };
}

/** Título de cada guia pelo apelido, para mostrar os links [[id]] do texto. */
export async function titulosDosGuias(orgId: number) {
  const linhas = await db.select({ key: kbGuides.key, title: kbGuides.title }).from(kbGuides).where(guiaVisivel(orgId));
  return new Map(linhas.map((l) => [l.key.replace(/^guia:/, ""), l.title]));
}

// ------------------------------------------------------------ roteiros (FR-06)

const roteiroVisivel = (orgId: number) => and(
  isNull(kbScenarios.deletedAt),
  or(isNull(kbScenarios.organizationId), eq(kbScenarios.organizationId, orgId)),
);

export interface FiltroDeRoteiros {
  tipo?: string;
  plataforma?: string;
  tarefa?: string;
  /** "mudanca" = só os que alteram algo; "consulta" = só os que não alteram. */
  natureza?: "mudanca" | "consulta";
}

/** Os roteiros, sem os passos, com a conferência da organização. */
export async function listarRoteiros(orgId: number, f: FiltroDeRoteiros = {}) {
  const linhas = await db.select({
    id: kbScenarios.id, kind: kbScenarios.kind, platform: kbScenarios.platform, task: kbScenarios.task,
    title: kbScenarios.title, description: kbScenarios.description, risk: kbScenarios.risk,
    change: kbScenarios.change, contentHash: kbScenarios.contentHash,
    passos: sql<number>`jsonb_array_length(${kbScenarios.steps})`,
  }).from(kbScenarios).where(and(
    roteiroVisivel(orgId),
    f.tipo ? eq(kbScenarios.kind, f.tipo) : undefined,
    f.plataforma ? eq(kbScenarios.platform, f.plataforma) : undefined,
    f.tarefa ? eq(kbScenarios.task, f.tarefa) : undefined,
    f.natureza ? eq(kbScenarios.change, f.natureza === "mudanca") : undefined,
  )).orderBy(asc(kbScenarios.id));
  const confs = await conferenciasDa(orgId, "roteiro");
  return linhas.map((l) => ({ ...l, conferencia: situacao(l.contentHash, confs.get(l.id)) }));
}

/**
 * Um roteiro com os passos. Nos de rede, cada passo traz a entrada do guia de
 * onde veio (para abrir o comando) e se ela já foi conferida pela equipe.
 */
export async function roteiroDoManual(orgId: number, id: number) {
  const [r] = await db.select().from(kbScenarios).where(and(eq(kbScenarios.id, id), roteiroVisivel(orgId)));
  if (!r) return null;
  const chaves = r.steps.map((p) => p.entrada).filter((k): k is string => Boolean(k));
  const entradas = new Map<string, { id: number; conferido: boolean }>();
  if (chaves.length) {
    const linhas = await db.select({ id: kbCommands.id, key: kbCommands.key, contentHash: kbCommands.contentHash })
      .from(kbCommands).where(and(visivel(orgId), isNull(kbCommands.organizationId),
        sql`${kbCommands.key} = ANY(${chaves})`));
    const confs = await conferenciasDa(orgId);
    for (const l of linhas) entradas.set(l.key, { id: l.id, conferido: situacao(l.contentHash, confs.get(l.id)).conferido });
  }
  const outras = await db.select({ id: kbScenarios.id, platform: kbScenarios.platform })
    .from(kbScenarios).where(and(roteiroVisivel(orgId), eq(kbScenarios.task, r.task), eq(kbScenarios.kind, r.kind)))
    .orderBy(asc(kbScenarios.id));
  const historico = await historicoDe(orgId, "roteiro", r.id);
  return {
    roteiro: r,
    passos: r.steps.map((p) => ({ ...p, entradaDoGuia: p.entrada ? entradas.get(p.entrada) : undefined })),
    outrasPlataformas: outras.filter((o) => o.id !== r.id),
    conferencia: situacao(r.contentHash, historico[0]),
    historico,
  };
}
