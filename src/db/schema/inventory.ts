import {
  pgTable, bigint, varchar, text, integer, numeric, timestamp, index, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, locations } from "./org";
import { categories, manufacturers, suppliers } from "./catalog";

export const stockMoveTypeEnum = pgEnum("stock_move_type", ["in", "out", "adjust"]);

/** Consumível de almoxarifado (controlado por quantidade). */
export const consumables = pgTable("consumables", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  manufacturerId: bigint("manufacturer_id", { mode: "number" }).references(() => manufacturers.id),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  unit: varchar("unit", { length: 12 }).notNull().default("un"),
  qty: integer("qty").notNull().default(0),
  minQty: integer("min_qty").notNull().default(0),
  purchaseCost: numeric("purchase_cost", { precision: 15, scale: 2 }),
  itemNo: varchar("item_no", { length: 64 }),
  notes: text("notes"),
  ...trail(),
}, (t) => [index("consumables_org_idx").on(t.organizationId, t.deletedAt)]);

/** Kardex: cada entrada/saída/ajuste de estoque. */
export const stockMovements = pgTable("stock_movements", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  consumableId: bigint("consumable_id", { mode: "number" }).notNull().references(() => consumables.id),
  type: stockMoveTypeEnum("type").notNull(),
  qty: integer("qty").notNull(),
  balanceAfter: integer("balance_after").notNull(),
  unitCost: numeric("unit_cost", { precision: 15, scale: 2 }),
  reason: text("reason"),
  reference: varchar("reference", { length: 120 }),
  performedBy: bigint("performed_by", { mode: "number" }),
  performedAt: timestamp("performed_at", { withTimezone: true }).notNull().defaultNow(),
  ...trail(),
}, (t) => [index("stock_movements_consumable_idx").on(t.consumableId, t.performedAt)]);
