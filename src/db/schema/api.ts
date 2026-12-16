import { pgTable, bigint, varchar, text, timestamp, jsonb, index, uniqueIndex } from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, users } from "./org";

/**
 * Tokens da API v1 (integrações e o MCP de domínio), por organização (SEC-48).
 *
 * Substituem o token único da instalação (`MCP_API_TOKEN`), que valia para a
 * organização inteira, sem prazo, sem escopo e sem como revogar um só. Agora:
 *  - cada token é de UMA organização e nasce com os escopos que pode usar;
 *  - tem validade obrigatória (no máximo um ano);
 *  - é revogado sozinho, sem afetar os outros;
 *  - o banco guarda só o hash (SHA-256 — o token tem 256 bits aleatórios, não
 *    é senha de gente); o valor aparece uma vez, na emissão.
 *
 * Nada é apagado: revogar é marcar `revogado_em`. O gatilho de auditoria
 * guarda `token_hash` como "[sigiloso]" (COLUNAS_SIGILOSAS).
 */
export const apiTokens = pgTable("api_tokens", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  /** Para que serve — "Painel do almoxarifado", "MCP da TI". */
  nome: varchar("nome", { length: 120 }).notNull(),
  tokenHash: text("token_hash").notNull(),
  /** Começo do token, só para reconhecer qual é na lista. */
  prefixo: varchar("prefixo", { length: 16 }).notNull(),
  /** Escopos permitidos (`bens:ler`, `relatorios:ler`, `resumo:ler`). */
  escopos: jsonb("escopos").$type<string[]>().notNull(),
  expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
  ultimoUsoEm: timestamp("ultimo_uso_em", { withTimezone: true }),
  ultimoIp: varchar("ultimo_ip", { length: 64 }),
  revogadoEm: timestamp("revogado_em", { withTimezone: true }),
  revogadoPor: bigint("revogado_por", { mode: "number" }).references(() => users.id),
  ...trail(),
}, (t) => [
  uniqueIndex("api_tokens_hash_uq").on(t.tokenHash),
  index("api_tokens_org_idx").on(t.organizationId, t.revogadoEm),
]);
