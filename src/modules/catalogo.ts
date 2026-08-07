import "server-only";
import { and, eq, isNull, asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, manufacturers } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { CATEGORIAS_PADRAO, FABRICANTES_PADRAO } from "@/db/catalogo-padrao";

export type ResultadoCatalogo = {
  categoriasCriadas: number;
  subcategoriasCriadas: number;
  fabricantesCriados: number;
  jaExistiam: number;
};

/**
 * Instala o catálogo padrão numa organização.
 * É idempotente: o que já existe (mesmo nome) é preservado, nada é sobrescrito
 * nem duplicado — dá para rodar de novo depois de uma atualização da lista.
 */
export async function instalarCatalogoPadrao(ctx: AuditContext): Promise<ResultadoCatalogo> {
  const org = ctx.orgId!;
  const res: ResultadoCatalogo = { categoriasCriadas: 0, subcategoriasCriadas: 0, fabricantesCriados: 0, jaExistiam: 0 };
  const trilha = { createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null };

  await withAudit(ctx, async (tx) => {
    // fabricantes
    const existentesFab = await tx.select({ name: manufacturers.name }).from(manufacturers)
      .where(and(eq(manufacturers.organizationId, org), isNull(manufacturers.deletedAt)));
    const setFab = new Set(existentesFab.map((f) => f.name.toLowerCase()));
    const novosFab = FABRICANTES_PADRAO.filter((n) => !setFab.has(n.toLowerCase()));
    if (novosFab.length) {
      await tx.insert(manufacturers).values(novosFab.map((name) => ({ organizationId: org, name, ...trilha })));
    }
    res.fabricantesCriados = novosFab.length;
    res.jaExistiam += FABRICANTES_PADRAO.length - novosFab.length;

    // categorias e subcategorias
    const existentesCat = await tx.select({ id: categories.id, name: categories.name, parentId: categories.parentId })
      .from(categories)
      .where(and(eq(categories.organizationId, org), isNull(categories.deletedAt)));
    const chave = (nome: string, pai: number | null) => `${pai ?? 0}::${nome.toLowerCase()}`;
    const mapa = new Map(existentesCat.map((c) => [chave(c.name, c.parentId), c.id]));

    for (const cat of CATEGORIAS_PADRAO) {
      let paiId = mapa.get(chave(cat.nome, null));
      if (!paiId) {
        const [nova] = await tx.insert(categories)
          .values({ organizationId: org, name: cat.nome, kind: cat.tipo, parentId: null, ...trilha })
          .returning({ id: categories.id });
        paiId = nova.id;
        mapa.set(chave(cat.nome, null), paiId);
        res.categoriasCriadas++;
      } else {
        res.jaExistiam++;
      }

      const faltando = cat.subcategorias.filter((s) => !mapa.has(chave(s, paiId!)));
      if (faltando.length) {
        await tx.insert(categories).values(faltando.map((name) => ({
          organizationId: org, name, kind: cat.tipo, parentId: paiId!, ...trilha,
        })));
        res.subcategoriasCriadas += faltando.length;
      }
      res.jaExistiam += cat.subcategorias.length - faltando.length;
    }
  });

  return res;
}

export type CategoriaArvore = {
  id: number; name: string; kind: string;
  subcategorias: { id: number; name: string }[];
};

/** Categorias da organização em árvore de dois níveis, opcionalmente por tipo. */
export async function arvoreDeCategorias(orgId: number, tipo?: string): Promise<CategoriaArvore[]> {
  const cond = [eq(categories.organizationId, orgId), isNull(categories.deletedAt)];
  if (tipo) cond.push(eq(categories.kind, tipo as never));

  const linhas = await db.select({
    id: categories.id, name: categories.name, kind: categories.kind, parentId: categories.parentId,
  }).from(categories).where(and(...cond)).orderBy(asc(categories.name));

  const pais = linhas.filter((l) => l.parentId == null);
  return pais.map((p) => ({
    id: p.id, name: p.name, kind: p.kind,
    subcategorias: linhas.filter((l) => l.parentId === p.id).map((s) => ({ id: s.id, name: s.name })),
  }));
}

/** Confere que a subcategoria realmente pertence à categoria informada. */
export async function validarSubcategoria(orgId: number, categoryId: number | null, subcategoryId: number | null) {
  if (!subcategoryId) return true;
  if (!categoryId) return false;
  const [sub] = await db.select({ parentId: categories.parentId }).from(categories)
    .where(and(eq(categories.id, subcategoryId), eq(categories.organizationId, orgId), isNull(categories.deletedAt)));
  return sub?.parentId === categoryId;
}

/** Quantas categorias/fabricantes a organização já tem — usado na tela de configuração. */
export async function contarCatalogo(orgId: number) {
  const [[cat], [fab]] = await Promise.all([
    db.select({
      total: sql<number>`count(*)::int`,
      raiz: sql<number>`count(*) filter (where ${categories.parentId} is null)::int`,
    }).from(categories).where(and(eq(categories.organizationId, orgId), isNull(categories.deletedAt))),
    db.select({ total: sql<number>`count(*)::int` }).from(manufacturers)
      .where(and(eq(manufacturers.organizationId, orgId), isNull(manufacturers.deletedAt))),
  ]);
  return {
    categorias: Number(cat.raiz), subcategorias: Number(cat.total) - Number(cat.raiz),
    fabricantes: Number(fab.total),
  };
}
