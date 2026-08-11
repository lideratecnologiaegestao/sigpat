import "server-only";
import { and, eq, isNull, asc, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { assetModels, statusLabels, locations, departments, users, categories, manufacturers, suppliers, assets, customFields, people, contasContabeis } from "@/db/schema";
import { arvoreDeCategorias } from "./catalogo";
import type { Escopo } from "./escopo";

export type CustomFieldDef = { id: number; name: string; type: string; options: string | null; required: boolean; showInList: boolean };

export async function activeCustomFields(org: number): Promise<CustomFieldDef[]> {
  return db.select({ id: customFields.id, name: customFields.name, type: customFields.type, options: customFields.options, required: customFields.required, showInList: customFields.showInList })
    .from(customFields)
    .where(and(eq(customFields.organizationId, org), isNull(customFields.deletedAt)))
    .orderBy(asc(customFields.displayOrder), asc(customFields.id));
}

/**
 * Opções dos formulários e dos filtros de bens.
 *
 * `escopo` recorta locais e departamentos. Sem ele, a lista de filtros de quem
 * responde por uma congregação em Manaus mostrava, num `select`, o nome de
 * todas as unidades da rede — a listagem já isolava, mas o menu suspenso
 * entregava a existência e o nome do que estava do outro lado.
 */
export async function assetFormOptions(org: number, escopo?: Escopo) {
  const dentroDeLocais = escopo && !escopo.irrestrito
    ? (escopo.locais.length ? inArray(locations.id, escopo.locais) : sql`false`)
    : undefined;
  const dentroDeDeptos = escopo && !escopo.irrestrito && escopo.departamentos.length
    ? inArray(departments.id, escopo.departamentos)
    : undefined;

  const [models, statuses, locs, deps, custom, cats, fabs, contas] = await Promise.all([
    db.select({ id: assetModels.id, name: assetModels.name }).from(assetModels)
      .where(and(eq(assetModels.organizationId, org), isNull(assetModels.deletedAt))).orderBy(asc(assetModels.name)),
    db.select({ id: statusLabels.id, name: statusLabels.name }).from(statusLabels)
      .where(and(eq(statusLabels.organizationId, org), isNull(statusLabels.deletedAt))).orderBy(asc(statusLabels.name)),
    db.select({ id: locations.id, name: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, org), isNull(locations.deletedAt), dentroDeLocais))
      .orderBy(asc(locations.name)),
    db.select({ id: departments.id, name: departments.name }).from(departments)
      .where(and(eq(departments.organizationId, org), isNull(departments.deletedAt), dentroDeDeptos))
      .orderBy(asc(departments.name)),
    activeCustomFields(org),
    arvoreDeCategorias(org, "asset"),
    db.select({ id: manufacturers.id, name: manufacturers.name }).from(manufacturers)
      .where(and(eq(manufacturers.organizationId, org), isNull(manufacturers.deletedAt))).orderBy(asc(manufacturers.name)),
    // só as analíticas do imobilizado — as sintéticas não recebem bem
    db.select({
      id: contasContabeis.id, codigo: contasContabeis.codigo, nome: contasContabeis.nome,
      taxaDepreciacaoAnual: contasContabeis.taxaDepreciacaoAnual,
    }).from(contasContabeis)
      .where(and(
        eq(contasContabeis.organizationId, org), isNull(contasContabeis.deletedAt),
        eq(contasContabeis.permiteLancamento, true), eq(contasContabeis.grupo, "imobilizado"),
      )).orderBy(asc(contasContabeis.codigo)),
  ]);
  return {
    models, statuses, locations: locs, departments: deps, customFields: custom,
    categorias: cats, manufacturers: fabs, contas,
  };
}

export async function maintenanceFormOptions(org: number) {
  const [ast, sups] = await Promise.all([
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag }).from(assets)
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt))).orderBy(asc(assets.name)),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers)
      .where(and(eq(suppliers.organizationId, org), isNull(suppliers.deletedAt))).orderBy(asc(suppliers.name)),
  ]);
  return { assets: ast, suppliers: sups };
}

export async function licenseFormOptions(org: number) {
  const [cats, mfs, sups] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories)
      .where(and(eq(categories.organizationId, org), isNull(categories.deletedAt))).orderBy(asc(categories.name)),
    db.select({ id: manufacturers.id, name: manufacturers.name }).from(manufacturers)
      .where(and(eq(manufacturers.organizationId, org), isNull(manufacturers.deletedAt))).orderBy(asc(manufacturers.name)),
    db.select({ id: suppliers.id, name: suppliers.name }).from(suppliers)
      .where(and(eq(suppliers.organizationId, org), isNull(suppliers.deletedAt))).orderBy(asc(suppliers.name)),
  ]);
  return { categories: cats, manufacturers: mfs, suppliers: sups };
}

/** Alvos de atribuição de assento de licença: usuários e ativos. */
export async function licenseAssignTargets(org: number) {
  const [us, ast] = await Promise.all([
    db.select({ id: users.id, name: users.name }).from(users)
      .where(and(eq(users.organizationId, org), isNull(users.deletedAt))).orderBy(asc(users.name)),
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag }).from(assets)
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt))).orderBy(asc(assets.name)),
  ]);
  return { users: us, assets: ast };
}

export async function consumableFormOptions(org: number) {
  const [cats, locs] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories)
      .where(and(eq(categories.organizationId, org), isNull(categories.deletedAt))).orderBy(asc(categories.name)),
    db.select({ id: locations.id, name: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, org), isNull(locations.deletedAt))).orderBy(asc(locations.name)),
  ]);
  return { categories: cats, locations: locs };
}

/** Alvos possíveis de check-out: pessoas, usuários, locais e departamentos. */
/**
 * Para quem se pode entregar um bem.
 *
 * `escopo` recorta as pessoas, os locais e os departamentos. Entregar a alguém
 * de outra filial não é operação legítima de quem responde só pela sua, e a
 * lista aberta ainda entregaria os nomes de lá.
 */
export async function checkoutTargets(org: number, escopo?: Escopo) {
  const dentroDeLocais = escopo && !escopo.irrestrito
    ? (escopo.locais.length ? inArray(locations.id, escopo.locais) : sql`false`)
    : undefined;
  const dentroDeDeptos = escopo && !escopo.irrestrito && escopo.departamentos.length
    ? inArray(departments.id, escopo.departamentos)
    : undefined;
  // Pessoa só tem departamento; quando o recorte é só por filial, ela continua
  // inteira — é a mesma regra de `alcanca`.
  const pessoasNoAlcance = escopo && !escopo.irrestrito && escopo.departamentos.length
    ? inArray(people.departmentId, escopo.departamentos)
    : undefined;

  const [ppl, us, locs, deps] = await Promise.all([
    db.select({ id: people.id, name: people.name }).from(people)
      .where(and(eq(people.organizationId, org), isNull(people.deletedAt), eq(people.active, true), pessoasNoAlcance))
      .orderBy(asc(people.name)),
    db.select({ id: users.id, name: users.name }).from(users)
      .where(and(eq(users.organizationId, org), isNull(users.deletedAt))).orderBy(asc(users.name)),
    db.select({ id: locations.id, name: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, org), isNull(locations.deletedAt), dentroDeLocais))
      .orderBy(asc(locations.name)),
    db.select({ id: departments.id, name: departments.name }).from(departments)
      .where(and(eq(departments.organizationId, org), isNull(departments.deletedAt), dentroDeDeptos))
      .orderBy(asc(departments.name)),
  ]);
  return { people: ppl, users: us, locations: locs, departments: deps };
}
