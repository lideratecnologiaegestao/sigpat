import "server-only";
import { and, eq, inArray, isNull, isNotNull, or, ilike, asc, desc, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  assets, categories, manufacturers, statusLabels, locations,
  people, users, departments, checkoutAcceptances, movements,
} from "@/db/schema";
import { escopoDe_, type Escopo } from "./escopo";

const cat = alias(categories, "loan_cat");
const sub = alias(categories, "loan_sub");

export type FiltroEmprestimo = {
  busca?: string | null;
  categoryId?: number | null;
  subcategoryId?: number | null;
  /** Abrangência do grupo: sem ela a tela ofereceria bens de outra filial. */
  escopo?: Escopo;
  /**
   * Locais da unidade ativa no cabeçalho.
   *
   * Diferente da abrangência: aquela diz o que a pessoa **pode** ver, esta diz
   * onde ela **está**. Empréstimo é operação de balcão — quem atende em Coxipó
   * entrega o que está em Coxipó, e listar o que está a duzentos quilômetros só
   * atrapalha. A tela deixa ampliar num clique, e diz que está filtrando.
   */
  unidade?: number[] | null;
};

function filtros(f: FiltroEmprestimo): SQL[] {
  const cond: SQL[] = [];
  if (f.escopo) {
    const rec = escopoDe_.assets(f.escopo);
    if (rec) cond.push(rec);
  }
  if (f.unidade?.length) cond.push(inArray(assets.locationId, f.unidade));
  if (f.busca) {
    const t = `%${f.busca.trim()}%`;
    cond.push(or(ilike(assets.assetTag, t), ilike(assets.name, t), ilike(assets.serial, t))!);
  }
  if (f.categoryId) cond.push(eq(assets.categoryId, f.categoryId));
  if (f.subcategoryId) cond.push(eq(assets.subcategoryId, f.subcategoryId));
  return cond;
}

/** Bens liberados para empréstimo e que estão livres agora. */
export async function bensDisponiveis(orgId: number, f: FiltroEmprestimo = {}, limite = 200) {
  return db.select({
    id: assets.id, tag: assets.assetTag, name: assets.name, serial: assets.serial,
    categoria: cat.name, subcategoria: sub.name, marca: manufacturers.name,
    modelo: assets.modelName, local: locations.name,
    status: statusLabels.name, statusColor: statusLabels.color,
  })
    .from(assets)
    .leftJoin(cat, eq(cat.id, assets.categoryId))
    .leftJoin(sub, eq(sub.id, assets.subcategoryId))
    .leftJoin(manufacturers, eq(manufacturers.id, assets.manufacturerId))
    .leftJoin(locations, eq(locations.id, assets.locationId))
    .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
    .where(and(
      eq(assets.organizationId, orgId),
      isNull(assets.deletedAt),
      eq(assets.loanable, true),
      isNull(assets.assignedToId),
      ...filtros(f),
    ))
    .orderBy(asc(assets.name))
    .limit(limite);
}

export type BemEmprestado = Awaited<ReturnType<typeof bensEmprestados>>[number];

/**
 * Bens que estão em poder de alguém agora, com quem pegou, quando saiu e a
 * devolução prevista. A saída vem da última movimentação de check-out do bem.
 */
export async function bensEmprestados(orgId: number, f: FiltroEmprestimo = {}, limite = 200) {
  const saida = db.$with("saida").as(
    db.select({
      itemId: movements.itemId,
      saiuEm: sql<Date>`max(${movements.performedAt})`.as("saiu_em"),
    })
      .from(movements)
      .where(and(
        eq(movements.organizationId, orgId),
        eq(movements.itemType, "asset"),
        eq(movements.movementType, "checkout"),
      ))
      .groupBy(movements.itemId),
  );

  return db.with(saida).select({
    id: assets.id, tag: assets.assetTag, name: assets.name,
    categoria: cat.name, subcategoria: sub.name,
    responsavelTipo: assets.assignedToType, responsavelId: assets.assignedToId,
    pessoa: people.name, usuario: users.name, local: locations.name, depto: departments.name,
    saiuEm: assets.lastCheckout,
    previsto: assets.expectedCheckin,
    saidaRegistrada: saida.saiuEm,
  })
    .from(assets)
    .leftJoin(saida, eq(saida.itemId, assets.id))
    .leftJoin(cat, eq(cat.id, assets.categoryId))
    .leftJoin(sub, eq(sub.id, assets.subcategoryId))
    .leftJoin(people, and(eq(people.id, assets.assignedToId), eq(people.organizationId, assets.organizationId)))
    .leftJoin(users, eq(users.id, assets.assignedToId))
    .leftJoin(locations, eq(locations.id, assets.assignedToId))
    .leftJoin(departments, eq(departments.id, assets.assignedToId))
    .where(and(
      eq(assets.organizationId, orgId),
      isNull(assets.deletedAt),
      isNotNull(assets.assignedToId),
      ...filtros(f),
    ))
    .orderBy(asc(assets.expectedCheckin), asc(assets.name))
    .limit(limite);
}

/** Nome de quem está com o bem, seja pessoa, usuário, local ou departamento. */
export function nomeDoResponsavel(r: {
  responsavelTipo: string | null; responsavelId: number | null;
  pessoa: string | null; usuario: string | null; local: string | null; depto: string | null;
}) {
  switch (r.responsavelTipo) {
    case "person": return r.pessoa;
    case "user": return r.usuario;
    case "location": return r.local;
    case "department": return r.depto;
    default: return r.responsavelId ? `#${r.responsavelId}` : null;
  }
}

/** Histórico de empréstimos já encerrados, para a aba "todos". */
export async function emprestimosEncerrados(orgId: number, escopo?: Escopo, limite = 200) {
  return db.select({
    acceptanceId: checkoutAcceptances.id,
    assetId: assets.id, tag: assets.assetTag, name: assets.name,
    pessoa: people.name,
    entregueEm: checkoutAcceptances.acceptedAt,
    devolvidoEm: checkoutAcceptances.returnedAt,
    estado: checkoutAcceptances.returnCondition,
    observacao: checkoutAcceptances.returnNote,
  })
    .from(checkoutAcceptances)
    .innerJoin(assets, eq(assets.id, checkoutAcceptances.itemId))
    .leftJoin(people, and(eq(people.id, checkoutAcceptances.assignedToId), eq(people.organizationId, checkoutAcceptances.organizationId)))
    .where(and(
      eq(checkoutAcceptances.organizationId, orgId),
      eq(checkoutAcceptances.itemType, "asset"),
      isNotNull(checkoutAcceptances.returnedAt),
      isNull(checkoutAcceptances.deletedAt),
      // o histórico segue o bem: quem não vê o bem não vê o empréstimo dele
      escopo ? escopoDe_.assets(escopo) : undefined,
    ))
    .orderBy(desc(checkoutAcceptances.returnedAt))
    .limit(limite);
}

/** Termo em aberto de um bem — usado para oferecer o PDF na tela de devolução. */
export async function termoEmAberto(orgId: number, assetId: number) {
  const [row] = await db.select({ id: checkoutAcceptances.id })
    .from(checkoutAcceptances)
    .where(and(
      eq(checkoutAcceptances.organizationId, orgId),
      eq(checkoutAcceptances.itemType, "asset"),
      eq(checkoutAcceptances.itemId, assetId),
      isNull(checkoutAcceptances.returnedAt),
      isNull(checkoutAcceptances.deletedAt),
    ))
    .orderBy(desc(checkoutAcceptances.id)).limit(1);
  return row?.id ?? null;
}

/** Contadores do painel de empréstimos, dentro da abrangência de quem olha. */
export async function resumoEmprestimos(orgId: number, escopo?: Escopo, unidade?: number[] | null) {
  // sem o recorte, o número contaria bens de filiais que a pessoa nem vê;
  // sem a unidade, contaria o que não está no balcão de quem olha
  const rec = escopo ? escopoDe_.assets(escopo) : undefined;
  const naUnidade = unidade?.length ? inArray(assets.locationId, unidade) : undefined;
  const [[disp], [empr], [atraso]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(assets).where(and(
      eq(assets.organizationId, orgId), isNull(assets.deletedAt),
      eq(assets.loanable, true), isNull(assets.assignedToId), rec, naUnidade)),
    db.select({ n: sql<number>`count(*)::int` }).from(assets).where(and(
      eq(assets.organizationId, orgId), isNull(assets.deletedAt), isNotNull(assets.assignedToId), rec, naUnidade)),
    db.select({ n: sql<number>`count(*)::int` }).from(assets).where(and(
      eq(assets.organizationId, orgId), isNull(assets.deletedAt), isNotNull(assets.assignedToId),
      sql`${assets.expectedCheckin} < now()`, rec, naUnidade)),
  ]);
  return { disponiveis: Number(disp.n), emprestados: Number(empr.n), atrasados: Number(atraso.n) };
}
