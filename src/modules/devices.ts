import "server-only";
import crypto from "node:crypto";
import { and, eq, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { deviceTokens, locations, organizations } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

const digest = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export type Dispositivo = {
  orgId: number;
  deviceId: number;
  nome: string;
  locationId: number | null;
};

/**
 * Confere o token enviado por um leitor.
 * Compara pelo hash — o token em claro nunca fica no banco. Devolve null quando
 * o token não existe, foi revogado ou venceu.
 */
export async function autenticarDispositivo(token: string): Promise<Dispositivo | null> {
  if (!token) return null;
  const [row] = await db.select({
    id: deviceTokens.id,
    orgId: deviceTokens.organizationId,
    nome: deviceTokens.name,
    locationId: deviceTokens.locationId,
    expiresAt: deviceTokens.expiresAt,
    revokedAt: deviceTokens.revokedAt,
  })
    .from(deviceTokens)
    // leitor de organização desativada para de ler (V2-RBAC-05)
    .innerJoin(organizations, and(eq(organizations.id, deviceTokens.organizationId), isNull(organizations.deletedAt)))
    .where(and(eq(deviceTokens.tokenHash, digest(token)), isNull(deviceTokens.deletedAt)));

  if (!row || row.revokedAt) return null;
  if (row.expiresAt && row.expiresAt < new Date()) return null;

  // marca o uso fora de transação: é só telemetria, não pode atrasar a leitura
  void db.update(deviceTokens).set({ lastUsedAt: new Date() }).where(eq(deviceTokens.id, row.id));

  return { orgId: row.orgId, deviceId: row.id, nome: row.nome, locationId: row.locationId };
}

/** Cria um token. O valor em claro é devolvido UMA vez — depois só resta o hash. */
export async function criarDispositivo(
  ctx: AuditContext,
  data: { nome: string; locationId?: number | null; diasValidade?: number | null },
): Promise<string> {
  const token = `sigpat_dev_${crypto.randomBytes(24).toString("base64url")}`;
  const expira = data.diasValidade && data.diasValidade > 0
    ? new Date(Date.now() + data.diasValidade * 864e5)
    : null;

  await withAudit(ctx, async (tx) => {
    await tx.insert(deviceTokens).values({
      organizationId: ctx.orgId!,
      name: data.nome,
      tokenHash: digest(token),
      prefixo: token.slice(0, 16),
      locationId: data.locationId ?? null,
      expiresAt: expira,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
  return token;
}

export async function revogarDispositivo(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(deviceTokens)
      .set({ revokedAt: new Date(), updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(deviceTokens.id, id), eq(deviceTokens.organizationId, ctx.orgId!)));
  });
}

export async function listarDispositivos(orgId: number) {
  return db.select({
    id: deviceTokens.id,
    nome: deviceTokens.name,
    prefixo: deviceTokens.prefixo,
    local: locations.name,
    lastUsedAt: deviceTokens.lastUsedAt,
    expiresAt: deviceTokens.expiresAt,
    revokedAt: deviceTokens.revokedAt,
    criadoEm: deviceTokens.createdAt,
  })
    .from(deviceTokens)
    .leftJoin(locations, eq(locations.id, deviceTokens.locationId))
    .where(and(eq(deviceTokens.organizationId, orgId), isNull(deviceTokens.deletedAt)))
    .orderBy(desc(deviceTokens.id));
}
