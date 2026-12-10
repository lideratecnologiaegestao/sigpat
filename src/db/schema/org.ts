import {
  pgTable, bigint, varchar, text, boolean, jsonb, timestamp, uniqueIndex, index, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import {
  orgTypeEnum, permEffectEnum,
  naturezaJuridicaEnum, regimeTributarioEnum,
} from "./enums";

/** Organização = empresa/igreja/escola (multi-org na mesma instância). */
export const organizations = pgTable("organizations", {
  id: pk(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull(),
  type: orgTypeEnum("type").notNull().default("company"),
  /** Define qual plano de contas é instalado no cadastro da entidade. */
  naturezaJuridica: naturezaJuridicaEnum("natureza_juridica").notNull().default("outra"),
  regimeTributario: regimeTributarioEnum("regime_tributario").notNull().default("simples"),
  document: varchar("document", { length: 32 }),
  address: text("address"),
  logoUrl: text("logo_url"),
  timezone: varchar("timezone", { length: 64 }).notNull().default("America/Sao_Paulo"),
  locale: varchar("locale", { length: 10 }).notNull().default("pt-BR"),
  settings: jsonb("settings").default({}),
  isActive: boolean("is_active").notNull().default(true),
  ...trail(),
}, (t) => [uniqueIndex("organizations_slug_uq").on(t.slug)]);

/** Usuário. */
export const users = pgTable("users", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  username: varchar("username", { length: 120 }),
  passwordHash: text("password_hash").notNull(),
  avatarUrl: text("avatar_url"),
  phone: varchar("phone", { length: 32 }),
  employeeId: varchar("employee_id", { length: 64 }),
  isSuperAdmin: boolean("is_super_admin").notNull().default(false),
  activated: boolean("activated").notNull().default(true),
  /** Segredo TOTP em base32. Só vale depois de `twoFactorEnabled`. */
  twoFactorSecret: text("two_factor_secret"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  /**
   * Códigos de recuperação, guardados como hash — quem perde o celular usa um
   * deles para entrar. Guardar em claro seria guardar uma segunda senha em
   * texto puro.
   */
  twoFactorBackupCodes: jsonb("two_factor_backup_codes").$type<string[]>(),
  twoFactorConfirmedAt: timestamp("two_factor_confirmed_at", { withTimezone: true }),
  lastLoginAt: bigint("last_login_at", { mode: "number" }),
  locale: varchar("locale", { length: 10 }).notNull().default("pt-BR"),
  /**
   * Painel de cada um: quais cartões, em que ordem, e os atalhos que a pessoa
   * criou. É preferência individual, não configuração da organização — o
   * almoxarife e o tesoureiro olham para coisas diferentes na mesma entidade.
   */
  painel: jsonb("painel").$type<{ cartoes?: string[]; atalhos?: { rotulo: string; href: string }[] }>(),
  notes: text("notes"),
  ...trail(),
}, (t) => [
  // O e-mail é único **dentro da organização**, não na instalação inteira.
  // Global, a mesma pessoa não conseguiria ter conta na igreja e na escola que
  // funcionam na mesma instância — e é exatamente o caso de quem serve nas duas.
  uniqueIndex("users_org_email_uq").on(t.organizationId, t.email),
  index("users_org_deleted_idx").on(t.organizationId, t.deletedAt),
]);

/** Papel (role) por organização. */
export const roles = pgTable("roles", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull(),
  description: text("description"),
  isSystem: boolean("is_system").notNull().default(false),
  ...trail(),
}, (t) => [index("roles_org_idx").on(t.organizationId, t.deletedAt)]);

/** Catálogo global de permissões (recurso × ação). */
export const permissions = pgTable("permissions", {
  id: pk(),
  resource: varchar("resource", { length: 64 }).notNull(),
  action: varchar("action", { length: 32 }).notNull(),
  label: varchar("label", { length: 160 }).notNull(),
}, (t) => [uniqueIndex("permissions_res_act_uq").on(t.resource, t.action)]);

/**
 * Pivot papel × permissão. Concessão revogada é desativada (deletedAt), nunca apagada:
 * a trilha precisa mostrar quem tinha qual permissão e até quando.
 * O índice único cobre o par ativo+inativo — revogar e reconceder revive a mesma linha.
 */
export const rolePermissions = pgTable("role_permissions", {
  id: pk(),
  roleId: bigint("role_id", { mode: "number" }).notNull().references(() => roles.id),
  permissionId: bigint("permission_id", { mode: "number" }).notNull().references(() => permissions.id),
  effect: permEffectEnum("effect").notNull().default("allow"),
  ...trail(),
}, (t) => [uniqueIndex("role_permissions_uq").on(t.roleId, t.permissionId)]);

/** Pivot usuário × papel (escopo opcional por local). Mesma regra de revogação do pivot acima. */
export const userRoles = pgTable("user_roles", {
  id: pk(),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  roleId: bigint("role_id", { mode: "number" }).notNull().references(() => roles.id),
  /** Unidade do vínculo: estreita todos os recortes do grupo (docs/11). */
  locationId: bigint("location_id", { mode: "number" }),
  /**
   * Setor do vínculo: estreita só os recortes de ESCRITA — "vê tudo, altera só
   * o seu" (docs/21, 4.2). Um grupo "Agente patrimonial setorial" serve a todos
   * os setores, e o vínculo diz de qual setor é cada pessoa.
   */
  departmentId: bigint("department_id", { mode: "number" }).references(() => departments.id),
  ...trail(),
}, (t) => [uniqueIndex("user_roles_uq").on(t.userId, t.roleId)]);

/** Sessões (cookie JWT identifica; tabela permite revogação). */
export const sessions = pgTable("sessions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id),
  organizationId: orgId().references(() => organizations.id),
  ip: varchar("ip", { length: 64 }),
  userAgent: text("user_agent"),
  expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
  ...trail(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

/** Departamentos/setores (hierárquico), opcionalmente ligados a uma filial/local. */
export const departments = pgTable("departments", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  parentId: bigint("parent_id", { mode: "number" }).references((): AnyPgColumn => departments.id),
  managerId: bigint("manager_id", { mode: "number" }),
  locationId: bigint("location_id", { mode: "number" }),
  ...trail(),
}, (t) => [index("departments_org_idx").on(t.organizationId, t.deletedAt)]);

/** Locais físicos (empresa→filial→prédio→sala→prateleira). */
export const locations = pgTable("locations", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  parentId: bigint("parent_id", { mode: "number" }).references((): AnyPgColumn => locations.id),
  type: varchar("type", { length: 64 }).notNull().default("room"),
  code: varchar("code", { length: 64 }),
  address: text("address"),
  geoLat: varchar("geo_lat", { length: 32 }),
  geoLng: varchar("geo_lng", { length: 32 }),
  managerId: bigint("manager_id", { mode: "number" }),
  companyId: bigint("company_id", { mode: "number" }),
  notes: text("notes"),
  /**
   * Bloco reservado da numeração de bens desta filial.
   *
   * Existe para o caso da sequência única sem prefixo: o número sozinho já diz
   * de quem é o bem, porque cada unidade tomba dentro da sua faixa. Nulo = a
   * unidade não tem bloco próprio e segue a sequência geral da entidade.
   */
  tombamentoDe: bigint("tombamento_de", { mode: "number" }),
  tombamentoAte: bigint("tombamento_ate", { mode: "number" }),
  ...trail(),
}, (t) => [index("locations_org_idx").on(t.organizationId, t.deletedAt)]);

/** Pessoa jurídica / entidade proprietária (matriz→filial via parentId). */
export const companies = pgTable("companies", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  parentId: bigint("parent_id", { mode: "number" }).references((): AnyPgColumn => companies.id),
  document: varchar("document", { length: 32 }),
  address: text("address"),
  isBranch: boolean("is_branch").notNull().default(false),
  ...trail(),
}, (t) => [index("companies_org_idx").on(t.organizationId, t.deletedAt)]);
