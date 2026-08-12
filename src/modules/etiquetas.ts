import "server-only";
import { and, asc, eq, gte, ilike, inArray, isNotNull, isNull, lte, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { escopoDe_, type Escopo } from "./escopo";

/**
 * Etiquetas em folha, para inventariar um acervo inteiro.
 *
 * A tela de etiqueta individual serve para repor uma que descolou. Para numerar
 * três mil bens ela é inviável: são três mil impressões. Aqui saem dezenas por
 * folha A4, na ordem do tombo, prontas para destacar e colar numa passada só.
 */

/** Formatos de folha adesiva vendidos no Brasil. */
export const FORMATOS = {
  "24": { rotulo: "24 por folha — 64 × 34 mm (Pimaco A4360)", colunas: 3, altura: "33.9mm", qr: 26 },
  "33": { rotulo: "33 por folha — 64 × 25 mm (Pimaco A4260)", colunas: 3, altura: "25.4mm", qr: 20 },
  "40": { rotulo: "40 por folha — 48 × 25 mm", colunas: 4, altura: "25.4mm", qr: 20 },
  "10": { rotulo: "10 por folha — 101 × 50 mm (bens grandes)", colunas: 2, altura: "50.8mm", qr: 42 },
} as const;

export type Formato = keyof typeof FORMATOS;

export const FORMATO_PADRAO: Formato = "33";

/** Teto por impressão: acima disso o navegador engasga e a folha sai torta. */
export const MAXIMO = 500;

/** O formato pedido, ou o padrão quando veio lixo pela URL. */
export function formatoValido(bruto?: string | null): Formato {
  return bruto && bruto in FORMATOS ? (bruto as Formato) : FORMATO_PADRAO;
}

export type FiltroEtiqueta = {
  /** Faixa de tombo — é assim que se imprime um acervo grande, em blocos. */
  de?: string | null;
  ate?: string | null;
  localId?: number | null;
  categoriaId?: number | null;
  nome?: string | null;
};

export type EtiquetaDeBem = { id: number; tag: string; nome: string };

/**
 * Os bens que entram na folha.
 *
 * Sai sempre na ordem do tombo: a folha impressa precisa casar com a sequência
 * em que a pessoa vai percorrer as salas. `excedeu` avisa que o filtro trouxe
 * mais do que cabe numa impressão — quem chama mostra o recado em vez de
 * cortar em silêncio.
 */
export async function bensParaEtiquetas(
  orgId: number,
  escopo: Escopo,
  filtro: FiltroEtiqueta = {},
  unidade?: number[] | null,
): Promise<{ etiquetas: EtiquetaDeBem[]; excedeu: boolean }> {
  const cond: (SQL | undefined)[] = [
    eq(assets.organizationId, orgId),
    isNull(assets.deletedAt),
    // sem tombamento não há etiqueta: o número é o conteúdo dela
    isNotNull(assets.assetTag),
    escopoDe_.assets(escopo),
    unidade?.length ? inArray(assets.locationId, unidade) : undefined,
  ];
  if (filtro.de?.trim()) cond.push(gte(assets.assetTag, filtro.de.trim()));
  if (filtro.ate?.trim()) cond.push(lte(assets.assetTag, filtro.ate.trim()));
  if (filtro.localId) cond.push(eq(assets.locationId, filtro.localId));
  if (filtro.categoriaId) cond.push(eq(assets.categoryId, filtro.categoriaId));
  if (filtro.nome?.trim()) cond.push(ilike(assets.name, `%${filtro.nome.trim()}%`));

  const linhas = await db
    .select({ id: assets.id, tag: assets.assetTag, nome: assets.name })
    .from(assets)
    .where(and(...cond))
    .orderBy(asc(assets.assetTag))
    .limit(MAXIMO + 1);

  return {
    etiquetas: linhas.slice(0, MAXIMO).map((l) => ({ id: l.id, tag: l.tag!, nome: l.nome })),
    excedeu: linhas.length > MAXIMO,
  };
}
