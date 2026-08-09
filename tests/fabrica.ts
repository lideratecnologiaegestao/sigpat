import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  organizations, users, roles, userRoles, locations, departments, categories,
  statusLabels,
} from "@/db/schema";
import type { AuditContext } from "@/db/context";

/**
 * Monta o mínimo que qualquer teste de integração precisa: uma organização com
 * uma árvore de unidades e departamentos.
 *
 * Cada teste cria a sua própria organização. Isolar por organização é mais
 * barato que limpar tabelas entre testes, e exercita justamente o filtro por
 * `organizationId` que o sistema promete.
 */

let sequencia = 0;
const proximo = () => ++sequencia;

export type Cenario = Awaited<ReturnType<typeof criarCenario>>;

export async function criarCenario(nome = "Entidade de Teste") {
  const n = proximo();

  const [org] = await db.insert(organizations).values({
    name: `${nome} ${n}`, slug: `teste-${n}-${Date.now()}`, type: "church",
    naturezaJuridica: "associacao",
  }).returning();

  const ctx: AuditContext = { orgId: org.id, userId: null, requestId: `teste:${n}`, ip: "127.0.0.1" };

  // Matriz › Filial A › Filial AA, mais a Filial B. É a árvore que os testes de
  // abrangência precisam para provar que o recorte desce e não vaza de lado.
  const [matriz] = await db.insert(locations).values({
    organizationId: org.id, name: "Matriz", type: "branch",
  }).returning();
  const [filialA] = await db.insert(locations).values({
    organizationId: org.id, name: "Filial A", type: "branch", parentId: matriz.id,
  }).returning();
  const [filialAA] = await db.insert(locations).values({
    organizationId: org.id, name: "Filial AA", type: "branch", parentId: filialA.id,
  }).returning();
  const [filialB] = await db.insert(locations).values({
    organizationId: org.id, name: "Filial B", type: "branch", parentId: matriz.id,
  }).returning();
  const [salaA] = await db.insert(locations).values({
    organizationId: org.id, name: "Sala 1 (A)", type: "room", parentId: filialA.id,
  }).returning();

  const [louvor] = await db.insert(departments).values({
    organizationId: org.id, name: "Louvor",
  }).returning();
  const [midia] = await db.insert(departments).values({
    organizationId: org.id, name: "Mídia",
  }).returning();

  const [catInstrumentos] = await db.insert(categories).values({
    organizationId: org.id, name: "Instrumentos", kind: "asset",
  }).returning();
  const [catInformatica] = await db.insert(categories).values({
    organizationId: org.id, name: "Informática", kind: "asset",
  }).returning();

  const [disponivel] = await db.insert(statusLabels).values({
    organizationId: org.id, name: "Disponível", type: "deployable", defaultLabel: true,
  }).returning();

  return {
    org, ctx,
    locais: { matriz, filialA, filialAA, filialB, salaA },
    deptos: { louvor, midia },
    categorias: { instrumentos: catInstrumentos, informatica: catInformatica },
    status: { disponivel },
  };
}

/** Usuário com um papel próprio — a base de qualquer teste de abrangência. */
export async function criarUsuarioComPapel(orgId: number, nomePapel: string) {
  const n = proximo();
  const [papel] = await db.insert(roles).values({
    organizationId: orgId, name: `${nomePapel} ${n}`, slug: `papel-${n}`,
  }).returning();
  const [usuario] = await db.insert(users).values({
    organizationId: orgId, name: `Usuário ${n}`, email: `u${n}@teste.local`,
    passwordHash: "x", activated: true,
  }).returning();
  await db.insert(userRoles).values({ userId: usuario.id, roleId: papel.id });

  return {
    papel, usuario,
    sessao: {
      userId: usuario.id, orgId, isSuperAdmin: false,
      name: usuario.name, email: usuario.email,
    },
  };
}

/** Liga o módulo contábil da organização. */
export async function ligarContabilidade(orgId: number) {
  const [o] = await db.select({ settings: organizations.settings })
    .from(organizations).where(eq(organizations.id, orgId));
  await db.update(organizations)
    .set({ settings: { ...((o?.settings as object) ?? {}), contabilAtivo: true } })
    .where(eq(organizations.id, orgId));
}
