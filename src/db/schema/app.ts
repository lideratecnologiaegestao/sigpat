import { pgTable, bigint, varchar, text, timestamp, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { users, organizations } from "./org";

/**
 * Configuração da instalação (não de uma organização).
 * A tela de login precisa de identidade visual antes de saber quem é o usuário —
 * e, portanto, antes de saber a organização — então ela não pode morar em organizations.settings.
 */
export const appSettings = pgTable("app_settings", {
  id: pk(),
  key: varchar("key", { length: 64 }).notNull(),
  value: jsonb("value"),
  ...trail(),
}, (t) => [uniqueIndex("app_settings_key_uq").on(t.key)]);

/**
 * Credencial de um leitor sem navegador: coletor UHF, portal de porta, catraca.
 * Esses aparelhos não fazem login, então cada um recebe seu próprio token —
 * assim dá para revogar um leitor perdido sem derrubar os demais, e a trilha
 * mostra de qual equipamento veio cada leitura.
 * Guardamos apenas o hash: quem lê o banco não consegue se passar pelo coletor.
 */
export const deviceTokens = pgTable("device_tokens", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 160 }).notNull(),
  tokenHash: text("token_hash").notNull(),
  /** Começo do token, só para a pessoa reconhecer qual é na lista. */
  prefixo: varchar("prefixo", { length: 16 }).notNull(),
  /** Local associado às leituras deste aparelho (ex.: portal do almoxarifado). */
  locationId: bigint("location_id", { mode: "number" }),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  ...trail(),
}, (t) => [
  uniqueIndex("device_tokens_hash_uq").on(t.tokenHash),
  index("device_tokens_org_idx").on(t.organizationId, t.deletedAt),
]);

/**
 * Captura de foto pelo celular durante o preenchimento de um formulário no
 * computador. O token vai num QR Code; o celular envia a imagem e o formulário
 * aberto no PC busca o resultado sem recarregar — assim nada do que foi digitado
 * se perde. Vida curta e uso único, porque o token é o que autoriza o envio.
 */
export const captureSessions = pgTable("capture_sessions", {
  id: pk(),
  token: varchar("token", { length: 64 }).notNull(),
  organizationId: bigint("organization_id", { mode: "number" }).notNull(),
  /** Para onde a foto vai (ex.: "loans/2"). Definido por quem abre a sessão. */
  destino: varchar("destino", { length: 120 }).notNull(),
  rotulo: varchar("rotulo", { length: 200 }),
  photoPath: text("photo_path"),
  /** Roteiro da captura: [{ordem, rotulo}] — uma foto por item do kit. */
  itens: jsonb("itens"),
  /** Fotos já recebidas: [{ordem, rotulo, path}]. */
  fotos: jsonb("fotos"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  ...trail(),
}, (t) => [
  uniqueIndex("capture_sessions_token_uq").on(t.token),
  index("capture_sessions_exp_idx").on(t.expiresAt),
]);

/**
 * Pedidos de redefinição de senha.
 * Guarda o hash do token, nunca o token em si: quem lê o banco não consegue
 * redefinir a senha de ninguém.
 */
export const passwordResets = pgTable("password_resets", {
  id: pk(),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  requestedIp: varchar("requested_ip", { length: 64 }),
  ...trail(),
}, (t) => [
  index("password_resets_user_idx").on(t.userId, t.expiresAt),
  uniqueIndex("password_resets_token_uq").on(t.tokenHash),
]);
