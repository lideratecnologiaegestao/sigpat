import "server-only";
import { and, asc, eq, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { assets, categories, locations, statusLabels, manufacturers } from "@/db/schema";
import { condicaoDeEscopo, type Escopo } from "./escopo";

/**
 * Busca de bens para os campos que escolhem um bem.
 *
 * Existe porque a lista ordenada não escala: numa rede com quase quatro mil
 * bens, o `select` que servia a dez itens vira um paredão onde ninguém acha
 * nada. Quem opera conhece o **número de patrimônio** — é por ele que se
 * procura primeiro — e, quando não o tem em mãos, filtra.
 */

const cat = alias(categories, "b_cat");

export type FiltroBem = {
  /** Patrimônio, nome ou série. */
  termo?: string | null;
  categoriaId?: number | null;
  localId?: number | null;
  statusId?: number | null;
  /** Só os que estão livres — para empréstimo e reserva. */
  somenteLivres?: boolean;
  limite?: number;
};

export type BemEncontrado = {
  id: number; etiqueta: string | null; nome: string; serie: string | null;
  categoria: string | null; local: string | null; situacao: string | null;
  marca: string | null; emUso: boolean;
};

/**
 * `unidade` é a lista de locais da unidade ativa no cabeçalho. Quando vem
 * preenchida, a busca fica nela: quem está trabalhando em Manaus procura o
 * bem de Manaus, e oferecer a rede inteira só atrapalha. A tela deixa ampliar
 * para toda a área de atuação com um clique.
 */
export async function buscarBens(
  orgId: number, escopo: Escopo, filtro: FiltroBem, unidade?: number[] | null,
): Promise<BemEncontrado[]> {
  const cond: (SQL | undefined)[] = [
    eq(assets.organizationId, orgId),
    isNull(assets.deletedAt),
    condicaoDeEscopo(escopo, {
      locationId: assets.locationId, departmentId: assets.departmentId,
      companyId: assets.companyId, categoryId: assets.categoryId,
    }),
  ];

  if (unidade?.length) cond.push(inArray(assets.locationId, unidade));
  if (filtro.categoriaId) cond.push(eq(assets.categoryId, filtro.categoriaId));
  if (filtro.localId) cond.push(eq(assets.locationId, filtro.localId));
  if (filtro.statusId) cond.push(eq(assets.statusId, filtro.statusId));
  if (filtro.somenteLivres) cond.push(isNull(assets.assignedToId));

  const termo = filtro.termo?.trim();
  if (termo) {
    const como = `%${termo}%`;
    cond.push(or(
      ilike(assets.assetTag, como),
      ilike(assets.name, como),
      ilike(assets.serial, como),
    ) as SQL);
  }

  const linhas = await db.select({
    id: assets.id, etiqueta: assets.assetTag, nome: assets.name, serie: assets.serial,
    categoria: cat.name, local: locations.name, situacao: statusLabels.name,
    marca: manufacturers.name, atribuido: assets.assignedToId,
  })
    .from(assets)
    .leftJoin(cat, eq(cat.id, assets.categoryId))
    .leftJoin(locations, eq(locations.id, assets.locationId))
    .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
    .leftJoin(manufacturers, eq(manufacturers.id, assets.manufacturerId))
    .where(and(...cond))
    // o patrimônio primeiro: é a ordem em que a etiqueta foi colada no bem
    .orderBy(asc(assets.assetTag), asc(assets.name))
    .limit(Math.min(filtro.limite ?? 30, 100));

  return linhas.map(({ atribuido, ...r }) => ({ ...r, emUso: atribuido != null }));
}

/**
 * Um bem pelo número de patrimônio exato — o caminho de quem digita o código e
 * aperta Enter. Devolve nulo quando não existe ou está fora do alcance.
 */
export async function bemPorEtiqueta(
  orgId: number, escopo: Escopo, etiqueta: string,
): Promise<BemEncontrado | null> {
  const [achado] = await buscarBens(orgId, escopo, { termo: etiqueta, limite: 5 });
  if (!achado) return null;
  // Igualdade tem precedência sobre semelhança: "CS-000111" não deve trazer
  // "CS-0001110" só porque a busca é por trecho.
  const exato = await db.select({ id: assets.id }).from(assets)
    .where(and(
      eq(assets.organizationId, orgId), isNull(assets.deletedAt),
      sql`lower(${assets.assetTag}) = lower(${etiqueta.trim()})`,
    ));
  if (!exato.length) return achado;
  return (await buscarBens(orgId, escopo, { termo: etiqueta, limite: 20 }))
    .find((b) => b.id === exato[0].id) ?? null;
}
