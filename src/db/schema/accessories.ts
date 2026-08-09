import {
  pgTable, bigint, varchar, text, integer, numeric, timestamp, index,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, locations } from "./org";
import { categories, manufacturers, suppliers } from "./catalog";
import { assets } from "./assets";
import { assignedToTypeEnum } from "./enums";

/**
 * Acessório: item de estoque com quantidade que é EMPRESTADO e DEVOLVIDO
 * (mouse, teclado, fone). Difere do consumível, onde a saída é definitiva.
 */
export const accessories = pgTable("accessories", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  modelNumber: varchar("model_number", { length: 120 }),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  manufacturerId: bigint("manufacturer_id", { mode: "number" }).references(() => manufacturers.id),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  qty: integer("qty").notNull().default(0),
  minQty: integer("min_qty").notNull().default(0),
  purchaseCost: numeric("purchase_cost", { precision: 15, scale: 2 }),
  purchaseDate: timestamp("purchase_date", { withTimezone: true }),
  notes: text("notes"),
  ...trail(),
}, (t) => [index("accessories_org_idx").on(t.organizationId, t.deletedAt)]);

/**
 * Uma unidade de acessório entregue a alguém. `checkedInAt` nulo = ainda em poder
 * do responsável; é a contagem dessas linhas que define quantas unidades restam.
 */
export const accessoryCheckouts = pgTable("accessory_checkouts", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  accessoryId: bigint("accessory_id", { mode: "number" }).notNull().references(() => accessories.id),
  assignedToType: assignedToTypeEnum("assigned_to_type").notNull(),
  assignedToId: bigint("assigned_to_id", { mode: "number" }).notNull(),
  /**
   * Empréstimo de kit que gerou esta entrega. É o que permite devolver as
   * unidades certas quando o kit volta — sem isso, a devolução teria de
   * adivinhar quais das entregas àquela pessoa pertenciam ao conjunto.
   */
  kitLoanId: bigint("kit_loan_id", { mode: "number" }),
  note: text("note"),
  checkedOutAt: timestamp("checked_out_at", { withTimezone: true }).notNull().defaultNow(),
  checkedOutBy: bigint("checked_out_by", { mode: "number" }),
  checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
  checkedInBy: bigint("checked_in_by", { mode: "number" }),
  ...trail(),
}, (t) => [
  index("accessory_checkouts_acc_idx").on(t.accessoryId, t.checkedInAt),
  index("accessory_checkouts_org_idx").on(t.organizationId, t.deletedAt),
]);

/**
 * Componente: peça que se ACOPLA a um bem consumindo quantidade
 * (memória, HD, placa). O saldo cai quando é instalado num ativo.
 */
export const components = pgTable("components", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  serial: varchar("serial", { length: 190 }),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  qty: integer("qty").notNull().default(0),
  minQty: integer("min_qty").notNull().default(0),
  purchaseCost: numeric("purchase_cost", { precision: 15, scale: 2 }),
  purchaseDate: timestamp("purchase_date", { withTimezone: true }),
  notes: text("notes"),
  ...trail(),
}, (t) => [index("components_org_idx").on(t.organizationId, t.deletedAt)]);

/** Quantidade de um componente instalada num bem. `removedAt` nulo = ainda instalado. */
export const componentAssets = pgTable("component_assets", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  componentId: bigint("component_id", { mode: "number" }).notNull().references(() => components.id),
  assetId: bigint("asset_id", { mode: "number" }).notNull().references(() => assets.id),
  qty: integer("qty").notNull().default(1),
  note: text("note"),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  assignedBy: bigint("assigned_by", { mode: "number" }),
  removedAt: timestamp("removed_at", { withTimezone: true }),
  removedBy: bigint("removed_by", { mode: "number" }),
  ...trail(),
}, (t) => [
  index("component_assets_comp_idx").on(t.componentId, t.removedAt),
  index("component_assets_asset_idx").on(t.assetId, t.removedAt),
]);
