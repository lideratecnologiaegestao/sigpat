import {
  pgTable, bigint, varchar, text, boolean, numeric, timestamp, index, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations } from "./org";
import { suppliers } from "./catalog";

export const maintenanceTypeEnum = pgEnum("maintenance_type", [
  "repair", "preventive", "inspection", "calibration", "upgrade",
]);
export const maintenanceStatusEnum = pgEnum("maintenance_status", [
  "scheduled", "in_progress", "done", "canceled",
]);

/** Ordem de manutenção de um ativo (ou veículo, na Fase 3). */
export const maintenances = pgTable("maintenances", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  itemType: varchar("item_type", { length: 32 }).notNull().default("asset"),
  itemId: bigint("item_id", { mode: "number" }).notNull(),
  maintenanceType: varchar("maintenance_type", { length: 64 }).notNull().default("repair"),
  title: varchar("title", { length: 255 }).notNull(),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  cost: numeric("cost", { precision: 15, scale: 2 }),
  startDate: timestamp("start_date", { withTimezone: true }),
  expectedCompletionDate: timestamp("expected_completion_date", { withTimezone: true }),
  completionDate: timestamp("completion_date", { withTimezone: true }),
  isWarranty: boolean("is_warranty").notNull().default(false),
  status: maintenanceStatusEnum("status").notNull().default("scheduled"),
  notes: text("notes"),
  url: text("url"),
  ...trail(),
}, (t) => [
  index("maintenances_org_idx").on(t.organizationId, t.deletedAt),
  index("maintenances_item_idx").on(t.itemType, t.itemId),
]);
