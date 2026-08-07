import {
  pgTable, bigint, varchar, text, boolean, numeric, integer, timestamp, jsonb, uniqueIndex, index,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId, lastInventory } from "./_shared";
import { assignedToTypeEnum, origemBemEnum } from "./enums";
import { organizations, locations, departments, companies } from "./org";
import { assetModels, statusLabels, suppliers, categories, manufacturers } from "./catalog";

/** Ativo físico unitário. */
export const assets = pgTable("assets", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  /**
   * Número de tombamento. Nulo quando o bem entrou por lote e a numeração
   * ainda será gerada — no Postgres o índice único aceita vários nulos,
   * então mil cadeiras podem aguardar numeração ao mesmo tempo.
   */
  assetTag: varchar("asset_tag", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  serial: varchar("serial", { length: 255 }),
  // Classificação explícita no próprio bem: nem toda organização cadastra
  // modelos, e o relatório precisa filtrar por categoria/marca sem depender disso.
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  subcategoryId: bigint("subcategory_id", { mode: "number" }).references(() => categories.id),
  manufacturerId: bigint("manufacturer_id", { mode: "number" }).references(() => manufacturers.id),
  modelId: bigint("model_id", { mode: "number" }).references(() => assetModels.id),
  /** Modelo em texto livre, para quem não mantém o cadastro de modelos. */
  modelName: varchar("model_name", { length: 200 }),
  statusId: bigint("status_id", { mode: "number" }).references(() => statusLabels.id),
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  rtdLocationId: bigint("rtd_location_id", { mode: "number" }).references(() => locations.id),
  departmentId: bigint("department_id", { mode: "number" }).references(() => departments.id),
  companyId: bigint("company_id", { mode: "number" }).references(() => companies.id),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  // ---- Contabilidade (só usados quando o módulo está habilitado) ----
  /** Conta analítica do imobilizado. Herdada da categoria quando em branco. */
  contaContabilId: bigint("conta_contabil_id", { mode: "number" }),
  origem: origemBemEnum("origem").notNull().default("compra"),
  /** Valor justo na entrada — obrigatório em doação (ITG 2002). */
  valorJusto: numeric("valor_justo", { precision: 15, scale: 2 }),
  /** Vida útil em meses; sem isso a depreciação não é calculada. */
  vidaUtilMeses: integer("vida_util_meses"),
  valorResidual: numeric("valor_residual", { precision: 15, scale: 2 }),
  /** Data em que a depreciação começa a contar — normalmente a entrada em uso. */
  inicioDepreciacao: timestamp("inicio_depreciacao", { withTimezone: true }),

  purchaseDate: timestamp("purchase_date", { withTimezone: true }),
  purchaseCost: numeric("purchase_cost", { precision: 15, scale: 2 }),
  orderNumber: varchar("order_number", { length: 120 }),
  warrantyMonths: integer("warranty_months"),
  eolExplicitDate: timestamp("eol_explicit_date", { withTimezone: true }),
  notes: text("notes"),
  imageUrl: text("image_url"),
  byod: boolean("byod").notNull().default(false),
  // estado de atribuição (polimórfico)
  assignedToType: assignedToTypeEnum("assigned_to_type"),
  assignedToId: bigint("assigned_to_id", { mode: "number" }),
  lastCheckout: timestamp("last_checkout", { withTimezone: true }),
  lastCheckin: timestamp("last_checkin", { withTimezone: true }),
  expectedCheckin: timestamp("expected_checkin", { withTimezone: true }),
  nextAuditDate: timestamp("next_audit_date", { withTimezone: true }),
  lastAuditDate: timestamp("last_audit_date", { withTimezone: true }),
  requestable: boolean("requestable").notNull().default(false),
  /** Se o bem pode sair em empréstimo. Bens fixos (ex.: ar-condicionado) ficam de fora. */
  loanable: boolean("loanable").notNull().default(true),
  archived: boolean("archived").notNull().default(false),
  custom: jsonb("custom").default({}),
  ...lastInventory(),
  ...trail(),
}, (t) => [
  uniqueIndex("assets_org_tag_uq").on(t.organizationId, t.assetTag),
  index("assets_org_deleted_idx").on(t.organizationId, t.deletedAt),
  index("assets_status_idx").on(t.statusId),
  index("assets_location_idx").on(t.locationId),
  index("assets_assigned_idx").on(t.assignedToType, t.assignedToId),
  index("assets_next_audit_idx").on(t.nextAuditDate),
]);
