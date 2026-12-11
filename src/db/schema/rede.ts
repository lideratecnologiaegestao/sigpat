import {
  pgTable, bigint, varchar, text, boolean, integer, timestamp, index, uniqueIndex, type AnyPgColumn,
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
