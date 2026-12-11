import {
  pgTable, bigint, varchar, text, boolean, integer, timestamp, jsonb, index, uniqueIndex, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { pk, trail, orgId } from "./_shared";
import { organizations, users } from "./org";
import { assets } from "./assets";

/**
 * Perfil de rede de um bem (FR-02, docs/16 §17): como o técnico chega até ele.
 *
 * Guarda o endereço, nunca o segredo. A senha mora no cofre do computador do
 * técnico (decisão de 10/12/2026); aqui fica só o NOME da entrada no cofre, quem
 * responde por ela e quando foi trocada — o bastante para cobrar a troca sem
 * que o SIGPAT vire um lugar de onde se rouba acesso à rede do cliente.
 *
 * Um bem tem no máximo um perfil vivo. O host de gerência não se repete na
 * organização, exceto na porta serial (COM3 existe em cada notebook).
 */
export const netProfiles = pgTable("net_profiles", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  assetId: bigint("asset_id", { mode: "number" }).notNull().references(() => assets.id),
  /** Catálogo em src/lib/rede/plataformas.ts (cisco-ios, mikrotik, linux…). */
  platform: varchar("platform", { length: 32 }).notNull(),
  /** IP ou nome de gerência; na serial, a porta (COM3, /dev/ttyUSB0). */
  host: varchar("host", { length: 255 }).notNull(),
  protocol: varchar("protocol", { length: 8 }).notNull().default("ssh"),
  port: integer("port"),
  serialBaud: integer("serial_baud"),
  /** Nome de login — só o nome. */
  username: varchar("username", { length: 128 }),
  /** Host intermediário (ProxyJump): outro perfil da mesma organização. */
  jumpProfileId: bigint("jump_profile_id", { mode: "number" }).references((): AnyPgColumn => netProfiles.id),
  /** Impressão digital da chave do host (SHA256:…), conferida no primeiro acesso. */
  hostKeyFingerprint: varchar("host_key_fingerprint", { length: 128 }),
  legacyAlgorithms: boolean("legacy_algorithms").notNull().default(false),
  /** Equipamento em que o terminal só consulta (o app, FR-08, respeita). */
  readOnly: boolean("read_only").notNull().default(false),
  /** Nome da entrada no cofre local do técnico. Nunca a senha. */
  credentialRef: varchar("credential_ref", { length: 255 }),
  credentialOwnerId: bigint("credential_owner_id", { mode: "number" }).references(() => users.id),
  credentialRotatedAt: timestamp("credential_rotated_at", { withTimezone: true }),
  notes: text("notes"),
  ...trail(),
}, (t) => [
  index("net_profiles_org_idx").on(t.organizationId, t.deletedAt),
  uniqueIndex("net_profiles_asset_vivo_uq").on(t.assetId).where(sql`deleted_at IS NULL`),
  uniqueIndex("net_profiles_host_vivo_uq").on(t.organizationId, t.host)
    .where(sql`deleted_at IS NULL AND protocol <> 'serial'`),
]);

/**
 * Instalação do app "SIGPAT Rede" (FR-07, docs/16 §17.3): um computador de um
 * técnico, com um token próprio.
 *
 * O login no app pede o 2º fator e cria UMA linha por computador. Guardamos só
 * o hash do token: quem lê o banco não se passa pelo app. Revogar é marcar
 * `revoked_at` — a pessoa revoga as suas em "Segurança da conta", e quem tem
 * `network:manage` revoga qualquer uma da organização. A cada chamada o token
 * é conferido de novo junto com a conta (ativa, da mesma organização) e com as
 * permissões do momento, então tirar a permissão vale na hora.
 */
export const netInstallations = pgTable("net_installations", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  /** Nome do computador, como o app informou. */
  machineName: varchar("machine_name", { length: 160 }).notNull(),
  /** Sistema do computador (windows, macos, linux). */
  system: varchar("system", { length: 32 }),
  appVersion: varchar("app_version", { length: 32 }),
  tokenHash: text("token_hash").notNull(),
  /** Começo do token, só para a pessoa reconhecer qual é na lista. */
  prefixo: varchar("prefixo", { length: 16 }).notNull(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  lastIp: varchar("last_ip", { length: 64 }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  revokedBy: bigint("revoked_by", { mode: "number" }).references(() => users.id),
  ...trail(),
}, (t) => [
  uniqueIndex("net_installations_hash_uq").on(t.tokenHash),
  index("net_installations_user_idx").on(t.organizationId, t.userId, t.revokedAt),
]);

/** De onde veio o comando que o app executou. */
export type OrigemDoComando = "guia" | "roteiro" | "digitado";

/**
 * Comando executado pelo app num equipamento (só acréscimo).
 *
 * Registra quem, em qual bem, de qual computador, o texto (com as senhas
 * mascaradas), o risco e o código de saída. A **saída** do comando não sobe:
 * pode ter segredo (docs/16 §17.1).
 */
export const netCommands = pgTable("net_commands", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  assetId: bigint("asset_id", { mode: "number" }).notNull().references(() => assets.id),
  profileId: bigint("profile_id", { mode: "number" }).references(() => netProfiles.id),
  installationId: bigint("installation_id", { mode: "number" }).notNull().references(() => netInstallations.id),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  command: text("command").notNull(),
  /** info | change | danger | critical — o maior entre o que o app e o servidor calcularam. */
  risk: varchar("risk", { length: 16 }).notNull(),
  /** guia | roteiro | digitado */
  origin: varchar("origin", { length: 16 }).notNull(),
  /** Chave da entrada do Manual de TI, quando veio do guia ou de um roteiro. */
  originKey: varchar("origin_key", { length: 160 }),
  exitCode: integer("exit_code"),
  executedAt: timestamp("executed_at", { withTimezone: true }).notNull(),
  ...trail(),
}, (t) => [
  index("net_commands_bem_idx").on(t.organizationId, t.assetId, t.executedAt),
  index("net_commands_inst_idx").on(t.installationId),
]);

/**
 * Cópia da configuração de um equipamento (só acréscimo), com os segredos
 * mascarados no computador do técnico antes de sair (FR-11). O diff é
 * calculado na tela; aqui fica o texto, o hash e o tamanho.
 */
export const netConfigBackups = pgTable("net_config_backups", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  assetId: bigint("asset_id", { mode: "number" }).notNull().references(() => assets.id),
  profileId: bigint("profile_id", { mode: "number" }).references(() => netProfiles.id),
  installationId: bigint("installation_id", { mode: "number" }).notNull().references(() => netInstallations.id),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  content: text("content").notNull(),
  /** sha256 do conteúdo, em hexadecimal. */
  contentHash: varchar("content_hash", { length: 64 }).notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  capturedAt: timestamp("captured_at", { withTimezone: true }).notNull(),
  ...trail(),
}, (t) => [
  index("net_config_backups_bem_idx").on(t.organizationId, t.assetId, t.capturedAt),
]);

/**
 * Execução de um diagnóstico pelo app (só acréscimo): qual perfil de
 * diagnóstico, os achados e, quando houver, a comparação com a anterior (FR-12).
 */
export const netDiagnostics = pgTable("net_diagnostics", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  assetId: bigint("asset_id", { mode: "number" }).notNull().references(() => assets.id),
  profileId: bigint("profile_id", { mode: "number" }).references(() => netProfiles.id),
  installationId: bigint("installation_id", { mode: "number" }).notNull().references(() => netInstallations.id),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  /** Perfil de diagnóstico (ex.: switch-saude, linux-disco). */
  kind: varchar("kind", { length: 64 }).notNull(),
  /** Achados: [{ item, valor, situacao }], no formato que o app envia. */
  findings: jsonb("findings").notNull(),
  /** Pior situação entre os achados: ok | atencao | falha. */
  status: varchar("status", { length: 16 }).notNull(),
  executedAt: timestamp("executed_at", { withTimezone: true }).notNull(),
  ...trail(),
}, (t) => [
  index("net_diagnostics_bem_idx").on(t.organizationId, t.assetId, t.executedAt),
]);
