import {
  pgTable, bigint, varchar, text, boolean, integer, numeric, timestamp, index,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { assignedToTypeEnum } from "./enums";
import { organizations } from "./org";
import { categories, manufacturers, suppliers } from "./catalog";

/** Licença de software. */
export const licenses = pgTable("licenses", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  productKey: text("product_key"),
  seats: integer("seats").notNull().default(1),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  manufacturerId: bigint("manufacturer_id", { mode: "number" }).references(() => manufacturers.id),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  purchaseDate: timestamp("purchase_date", { withTimezone: true }),
  purchaseCost: numeric("purchase_cost", { precision: 15, scale: 2 }),
  expirationDate: timestamp("expiration_date", { withTimezone: true }),
  maintained: boolean("maintained").notNull().default(false),
  reassignable: boolean("reassignable").notNull().default(true),
  notes: text("notes"),
  ...trail(),
}, (t) => [index("licenses_org_idx").on(t.organizationId, t.deletedAt)]);

/** Assento de licença (gerado por licença; atribuível a usuário ou ativo). */
export const licenseSeats = pgTable("license_seats", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  licenseId: bigint("license_id", { mode: "number" }).notNull().references(() => licenses.id),
  assignedToType: assignedToTypeEnum("assigned_to_type"),
  assignedToId: bigint("assigned_to_id", { mode: "number" }),
  note: text("note"),
  unavailable: boolean("unavailable").notNull().default(false),
  ...trail(),
}, (t) => [index("license_seats_license_idx").on(t.licenseId, t.deletedAt)]);
