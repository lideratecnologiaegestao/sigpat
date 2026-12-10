import "server-only";
import { and, desc, eq, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  accessories, accessoryCheckouts, assets, checkoutAcceptances, kits, movements, people, requests,
} from "@/db/schema";

/**
 * O que é da própria pessoa (PERF-06): os itens que estão com ela, os termos
 * que assinou e as solicitações que abriu — sem precisar de `asset:view`.
 *
 * A pessoa responde por um item de duas formas: como **usuário** do sistema, ou
 * como a **pessoa do cadastro** ligada à conta dela (`people.user_id`). O
 * colaborador que recebeu o notebook antes de ganhar login continua vendo o
 * notebook depois.
 */

export type Identidade = { userId: number; pessoas: number[] };

export async function identidadeDe(orgId: number, userId: number): Promise<Identidade> {
  const ps = await db.select({ id: people.id }).from(people)
    .where(and(eq(people.organizationId, orgId), eq(people.userId, userId), isNull(people.deletedAt)));
  return { userId, pessoas: ps.map((p) => p.id) };
}

/** "Está com ela": atribuído ao usuário ou a uma das pessoas ligadas à conta. */
function comAPessoa(eu: Identidade, tipo: PgColumn, id: PgColumn): SQL {
  const partes: SQL[] = [and(eq(tipo, "user"), eq(id, eu.userId)) as SQL];
  if (eu.pessoas.length) partes.push(and(eq(tipo, "person"), inArray(id, eu.pessoas)) as SQL);
  return or(...partes) as SQL;
}

export async function itensComigo(orgId: number, eu: Identidade) {
  const [bens, conjuntos, avulsos] = await Promise.all([
    db.select({
      id: assets.id, nome: assets.name, etiqueta: assets.assetTag, serie: assets.serial,
      desde: assets.lastCheckout, devolverAte: assets.expectedCheckin,
    }).from(assets)
      .where(and(eq(assets.organizationId, orgId), isNull(assets.deletedAt),
        comAPessoa(eu, assets.assignedToType, assets.assignedToId)))
      .orderBy(assets.name),
    db.select({
      id: kits.id, nome: kits.name, codigo: kits.codigo,
      desde: kits.lastCheckout, devolverAte: kits.expectedCheckin,
    }).from(kits)
      .where(and(eq(kits.organizationId, orgId), isNull(kits.deletedAt),
        comAPessoa(eu, kits.assignedToType, kits.assignedToId)))
      .orderBy(kits.name),
    db.select({
      id: accessoryCheckouts.id, nome: accessories.name, desde: accessoryCheckouts.checkedOutAt,
    }).from(accessoryCheckouts)
      .innerJoin(accessories, eq(accessories.id, accessoryCheckouts.accessoryId))
      .where(and(eq(accessoryCheckouts.organizationId, orgId), isNull(accessoryCheckouts.deletedAt),
        isNull(accessoryCheckouts.checkedInAt),
        comAPessoa(eu, accessoryCheckouts.assignedToType, accessoryCheckouts.assignedToId)))
      .orderBy(desc(accessoryCheckouts.checkedOutAt)),
  ]);
  return { bens, conjuntos, avulsos };
}

/**
 * Termo é da pessoa quando o aceite aponta para uma pessoa ligada a ela, ou
 * quando a entrega que o gerou foi para o próprio usuário (o aceite de
 * entrega a usuário não guarda o responsável; a movimentação guarda).
 */
function doMeuTermo(eu: Identidade): SQL {
  const partes: SQL[] = [
    sql`exists (select 1 from ${movements}
                 where ${movements.id} = ${checkoutAcceptances.movementId}
                   and ${movements.toType} = 'user' and ${movements.toId} = ${eu.userId})`,
  ];
  if (eu.pessoas.length) partes.push(inArray(checkoutAcceptances.assignedToId, eu.pessoas) as SQL);
  return or(...partes) as SQL;
}

export async function meusTermos(orgId: number, eu: Identidade) {
  return db.select({
    id: checkoutAcceptances.id, itemId: checkoutAcceptances.itemId, item: assets.name, etiqueta: assets.assetTag,
    aceitoEm: checkoutAcceptances.acceptedAt, recusadoEm: checkoutAcceptances.declinedAt,
  }).from(checkoutAcceptances)
    .leftJoin(assets, and(eq(checkoutAcceptances.itemType, "asset"), eq(assets.id, checkoutAcceptances.itemId)))
    .where(and(eq(checkoutAcceptances.organizationId, orgId), isNull(checkoutAcceptances.deletedAt), doMeuTermo(eu)))
    .orderBy(desc(checkoutAcceptances.id))
    .limit(100);
}

export async function ehMeuTermo(orgId: number, termoId: number, eu: Identidade) {
  const [r] = await db.select({ id: checkoutAcceptances.id }).from(checkoutAcceptances)
    .where(and(eq(checkoutAcceptances.id, termoId), eq(checkoutAcceptances.organizationId, orgId), doMeuTermo(eu)));
  return Boolean(r);
}

export async function minhasSolicitacoes(orgId: number, userId: number) {
  return db.select({
    id: requests.id, item: requests.itemName, qty: requests.qty, status: requests.status,
    em: requests.createdAt, nota: requests.decisionNote,
  }).from(requests)
    .where(and(eq(requests.organizationId, orgId), eq(requests.requesterId, userId), isNull(requests.deletedAt)))
    .orderBy(desc(requests.id))
    .limit(50);
}
