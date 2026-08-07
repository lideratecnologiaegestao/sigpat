import {
  pgTable, bigint, varchar, text, boolean, integer, index, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { categoryKindEnum, statusTypeEnum } from "./enums";
import { organizations } from "./org";

/**
 * Categoria de bens. Hierárquica em dois níveis: quando `parentId` é nulo é uma
 * categoria; quando aponta para outra, é a subcategoria dela.
 */
export const categories = pgTable("categories", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  parentId: bigint("parent_id", { mode: "number" }).references((): AnyPgColumn => categories.id),
  name: varchar("name", { length: 200 }).notNull(),
  kind: categoryKindEnum("kind").notNull().default("asset"),
  icon: varchar("icon", { length: 64 }),
  /** Conta do imobilizado que os bens desta categoria herdam. */
  contaContabilId: bigint("conta_contabil_id", { mode: "number" }),
  /** Índice usado para atualizar o valor dos bens desta categoria. */
  indiceId: bigint("indice_id", { mode: "number" }),
  requireAcceptance: boolean("require_acceptance").notNull().default(false),
  eulaText: text("eula_text"),
  checkinEmail: boolean("checkin_email").notNull().default(false),
  ...trail(),
}, (t) => [
  index("categories_org_idx").on(t.organizationId, t.deletedAt),
  index("categories_parent_idx").on(t.parentId),
]);

export const manufacturers = pgTable("manufacturers", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  url: text("url"),
  supportPhone: varchar("support_phone", { length: 32 }),
  warrantyUrl: text("warranty_url"),
  ...trail(),
}, (t) => [index("manufacturers_org_idx").on(t.organizationId, t.deletedAt)]);

export const suppliers = pgTable("suppliers", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  contact: varchar("contact", { length: 200 }),
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 255 }),
  address: text("address"),
  document: varchar("document", { length: 32 }),
  ...trail(),
}, (t) => [index("suppliers_org_idx").on(t.organizationId, t.deletedAt)]);

export const statusLabels = pgTable("status_labels", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 120 }).notNull(),
  type: statusTypeEnum("type").notNull().default("deployable"),
  color: varchar("color", { length: 16 }),
  showInNav: boolean("show_in_nav").notNull().default(false),
  defaultLabel: boolean("default_label").notNull().default(false),
  ...trail(),
}, (t) => [index("status_labels_org_idx").on(t.organizationId, t.deletedAt)]);

export const assetModels = pgTable("asset_models", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  manufacturerId: bigint("manufacturer_id", { mode: "number" }).references(() => manufacturers.id),
  name: varchar("name", { length: 200 }).notNull(),
  modelNumber: varchar("model_number", { length: 120 }),
  eolMonths: integer("eol_months"),
  minQty: integer("min_qty").default(0),
  imageUrl: text("image_url"),
  requiresSerial: boolean("requires_serial").notNull().default(false),
  notes: text("notes"),
  ...trail(),
}, (t) => [index("asset_models_org_idx").on(t.organizationId, t.deletedAt)]);
