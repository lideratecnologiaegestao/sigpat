import {
  pgTable, bigint, varchar, text, timestamp, index, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, locations } from "./org";

export const invSessionStatusEnum = pgEnum("inv_session_status", ["counting", "reconciling", "closed"]);
export const invCountStatusEnum = pgEnum("inv_count_status", ["missing", "found", "unexpected"]);
export const invConditionEnum = pgEnum("inv_condition", ["good", "fair", "damaged", "repair", "discard"]);

/** Sessão de inventário (contagem de um escopo). */
export const inventorySessions = pgTable("inventory_sessions", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  scopeLocationId: bigint("scope_location_id", { mode: "number" }).references(() => locations.id),
  status: invSessionStatusEnum("status").notNull().default("counting"),
  startedBy: bigint("started_by", { mode: "number" }),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  ...trail(),
}, (t) => [index("inv_sessions_org_idx").on(t.organizationId, t.deletedAt)]);

/** Item esperado/contado numa sessão. */
export const inventoryCounts = pgTable("inventory_counts", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  sessionId: bigint("session_id", { mode: "number" }).notNull().references(() => inventorySessions.id),
  itemType: varchar("item_type", { length: 32 }).notNull().default("asset"),
  itemId: bigint("item_id", { mode: "number" }).notNull(),
  expectedLocationId: bigint("expected_location_id", { mode: "number" }),
  status: invCountStatusEnum("status").notNull().default("missing"),
  condition: varchar("condition", { length: 64 }),
  conditionNote: text("condition_note"),
  photoUrl: text("photo_url"),
  geoLat: varchar("geo_lat", { length: 32 }),
  geoLng: varchar("geo_lng", { length: 32 }),
  countedBy: bigint("counted_by", { mode: "number" }),
  countedAt: timestamp("counted_at", { withTimezone: true }),
  ...trail(),
}, (t) => [index("inv_counts_session_idx").on(t.sessionId, t.status)]);
