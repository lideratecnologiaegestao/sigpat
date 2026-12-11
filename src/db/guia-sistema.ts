import { createHash } from "node:crypto";
import { eq, inArray, isNull } from "drizzle-orm";
import { kbCommands } from "./schema";
import type { Tx } from "./context";
import { GUIA_LINUX } from "../conteudo/guia/linux";
import { GUIA_SQL } from "../conteudo/guia/sql";
import { GUIA_REDES } from "../conteudo/guia/redes";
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

const CAMPOS = ["kind", "platform", "category", "title", "command", "template", "description",
  "details", "tags", "risk", "basic", "contentHash"] as const;

/**
 * Leva as entradas do sistema ao banco: cria as novas, altera as que mudaram e
 * retira (exclusão lógica) as que saíram do repositório. Idempotente.
 */
export async function sincronizarGuia(tx: Tx) {
  const queremos = entradasDoSistema();
  const chaves = new Set<string>();
  for (const q of queremos) {
    if (chaves.has(q.key)) throw new Error(`Chave repetida no guia: ${q.key}`);
    chaves.add(q.key);
  }
  const temos = await tx.select().from(kbCommands).where(isNull(kbCommands.organizationId));
  const porChave = new Map(temos.map((t) => [t.key, t]));
  let criadas = 0, alteradas = 0, retiradas = 0, iguais = 0;

  const novas = queremos.filter((q) => !porChave.has(q.key));
  for (let i = 0; i < novas.length; i += 200) {
    await tx.insert(kbCommands).values(novas.slice(i, i + 200).map((q) => ({ ...q, source: "sistema" })));
  }
  criadas = novas.length;

  for (const q of queremos) {
    const t = porChave.get(q.key);
    if (!t) continue;
    const mudou = CAMPOS.some((c) => canonico(t[c]) !== canonico(q[c]));
    if (!mudou && !t.deletedAt) { iguais++; continue; }
    await tx.update(kbCommands).set({ ...q, deletedAt: null, deletedBy: null, updatedAt: new Date() })
      .where(eq(kbCommands.id, t.id));
    alteradas++;
  }

  const sairam = temos.filter((t) => !chaves.has(t.key) && !t.deletedAt).map((t) => t.id);
  if (sairam.length) {
    await tx.update(kbCommands).set({ deletedAt: new Date() }).where(inArray(kbCommands.id, sairam));
    retiradas = sairam.length;
  }
  return { criadas, alteradas, retiradas, iguais };
}
