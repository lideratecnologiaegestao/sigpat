import "server-only";
import crypto from "node:crypto";
import { and, desc, eq, isNull, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { apiTokens, organizations, users } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

/**
 * Tokens da API v1 por organização (SEC-48): escopo, validade e revogação.
 * A tabela está em `src/db/schema/api.ts`.
 */

/** O que um token pode fazer. Cada rota da API v1 exige um destes. */
export const ESCOPOS = {
  "bens:ler": "Consultar bens e resolver etiquetas",
  "relatorios:ler": "Gerar relatórios (os de permissão própria, como a trilha, nunca saem)",
  "resumo:ler": "Ler o resumo e os alertas do painel",
} as const;
export type EscopoDaApi = keyof typeof ESCOPOS;

/** Validades oferecidas na emissão, em dias. Sem "nunca expira". */
export const VALIDADES = [30, 90, 180, 365] as const;

const PREFIXO_DO_TOKEN = "sgp_";
/** O uso é registrado no máximo a cada 10 minutos: cada registro passa pela trilha. */
const INTERVALO_DO_USO_MS = 10 * 60_000;

const digest = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export function eEscopo(v: string): v is EscopoDaApi {
  return Object.hasOwn(ESCOPOS, v);
}

/**
 * Emite um token. Devolve o valor UMA vez — o banco guarda só o hash.
 */
export async function emitirToken(
  ctx: AuditContext,
  input: { nome: string; escopos: string[]; dias: number },
): Promise<{ id: number; token: string; expiraEm: Date }> {
  const nome = input.nome.trim();
  if (!nome) throw new Error("Dê um nome ao token: para que ele serve.");
  if (nome.length > 120) throw new Error("Nome longo demais (até 120 caracteres).");
  const escopos = [...new Set(input.escopos)];
  if (!escopos.length) throw new Error("Escolha ao menos um escopo.");
  if (!escopos.every(eEscopo)) throw new Error("Escopo desconhecido.");
  if (!(VALIDADES as readonly number[]).includes(input.dias)) throw new Error("Validade inválida.");

  const token = `${PREFIXO_DO_TOKEN}${crypto.randomBytes(32).toString("base64url")}`;
  const expiraEm = new Date(Date.now() + input.dias * 86_400_000);
  const id = await withAudit(ctx, async (tx) => {
    const [t] = await tx.insert(apiTokens).values({
      organizationId: ctx.orgId!, nome, tokenHash: digest(token), prefixo: token.slice(0, 12),
      escopos, expiraEm, createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: apiTokens.id });
    return t.id;
  });
  return { id, token, expiraEm };
}

/** Revoga um token da organização de quem pede. Revogar de novo não muda nada. */
export async function revogarToken(ctx: AuditContext, id: number): Promise<void> {
  await withAudit(ctx, async (tx) => {
    const r = await tx.update(apiTokens).set({
      revogadoEm: new Date(), revogadoPor: ctx.userId ?? null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(
      eq(apiTokens.id, id), eq(apiTokens.organizationId, ctx.orgId!), isNull(apiTokens.revogadoEm),
    )).returning({ id: apiTokens.id });
    if (!r.length) {
      const [existe] = await tx.select({ id: apiTokens.id }).from(apiTokens)
        .where(and(eq(apiTokens.id, id), eq(apiTokens.organizationId, ctx.orgId!)));
      if (!existe) throw new Error("Token não encontrado.");
    }
  });
}

/** Tokens da organização, do mais novo ao mais antigo. Nunca devolve o hash. */
export async function listarTokens(orgId: number) {
  return db.select({
    id: apiTokens.id, nome: apiTokens.nome, prefixo: apiTokens.prefixo, escopos: apiTokens.escopos,
    criadoEm: apiTokens.createdAt, expiraEm: apiTokens.expiraEm,
    ultimoUsoEm: apiTokens.ultimoUsoEm, ultimoIp: apiTokens.ultimoIp,
    revogadoEm: apiTokens.revogadoEm, criadoPor: users.name,
  }).from(apiTokens)
    .leftJoin(users, eq(users.id, apiTokens.createdBy))
    .where(and(eq(apiTokens.organizationId, orgId), isNull(apiTokens.deletedAt)))
    .orderBy(desc(apiTokens.id));
}

/**
 * Confere um token apresentado à API v1 para o `escopo` pedido.
 * Recusa (null) se não existir, estiver revogado, vencido, sem o escopo, ou se
 * a organização tiver sido desativada.
 */
export async function conferirToken(
  apresentado: string, escopo: EscopoDaApi, ip: string | null,
): Promise<{ orgId: number; tokenId: number } | null> {
  if (!apresentado.startsWith(PREFIXO_DO_TOKEN) || apresentado.length > 200) return null;
  const agora = new Date();
  const [t] = await db.select({
    id: apiTokens.id, orgId: apiTokens.organizationId, escopos: apiTokens.escopos,
    expiraEm: apiTokens.expiraEm, revogadoEm: apiTokens.revogadoEm, deletedAt: apiTokens.deletedAt,
    orgApagada: organizations.deletedAt,
  }).from(apiTokens)
    .innerJoin(organizations, eq(organizations.id, apiTokens.organizationId))
    .where(eq(apiTokens.tokenHash, digest(apresentado)));
  if (!t || t.revogadoEm || t.deletedAt || t.orgApagada) return null;
  if (t.expiraEm <= agora) return null;
  if (!Array.isArray(t.escopos) || !t.escopos.includes(escopo)) return null;

  // registra o uso no máximo a cada 10 min (condicional no banco: duas
  // chamadas juntas não gravam duas vezes)
  const limite = new Date(agora.getTime() - INTERVALO_DO_USO_MS);
  await withAudit({ orgId: t.orgId, userId: null, requestId: `api-v1:token:${t.id}`, ip }, (tx) =>
    tx.update(apiTokens).set({ ultimoUsoEm: agora, ultimoIp: ip?.slice(0, 64) ?? null })
      .where(and(eq(apiTokens.id, t.id), or(isNull(apiTokens.ultimoUsoEm), lt(apiTokens.ultimoUsoEm, limite)))));

  return { orgId: t.orgId, tokenId: t.id };
}

