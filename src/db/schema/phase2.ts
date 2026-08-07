import {
  pgTable, bigint, varchar, text, boolean, integer, numeric, timestamp, jsonb, index, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations } from "./org";

export const depreciationMethodEnum = pgEnum("depreciation_method", ["straight", "declining"]);
export const customFieldTypeEnum = pgEnum("custom_field_type", ["text", "number", "date", "list", "checkbox"]);
export const requestStatusEnum = pgEnum("request_status", ["pending", "approved", "denied", "fulfilled", "canceled"]);

/** Regra de depreciação. */
export const depreciations = pgTable("depreciations", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  months: integer("months").notNull().default(12),
  method: depreciationMethodEnum("method").notNull().default("straight"),
  residualPercent: numeric("residual_percent", { precision: 5, scale: 2 }).notNull().default("0"),
  ...trail(),
}, (t) => [index("depreciations_org_idx").on(t.organizationId, t.deletedAt)]);

/** Campo personalizado (aplica-se aos ativos; valor guardado em assets.custom). */
export const customFields = pgTable("custom_fields", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  type: customFieldTypeEnum("type").notNull().default("text"),
  options: text("options"),           // lista separada por vírgula (para type=list)
  required: boolean("required").notNull().default(false),
  showInList: boolean("show_in_list").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  ...trail(),
}, (t) => [index("custom_fields_org_idx").on(t.organizationId, t.deletedAt)]);

/** Solicitação de item (colaborador → aprovação). */
export const requests = pgTable("requests", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  requesterId: bigint("requester_id", { mode: "number" }),
  itemType: varchar("item_type", { length: 32 }),
  itemId: bigint("item_id", { mode: "number" }),
  itemName: varchar("item_name", { length: 255 }).notNull(),
  qty: integer("qty").notNull().default(1),
  reason: text("reason"),
  status: requestStatusEnum("status").notNull().default("pending"),
  decidedBy: bigint("decided_by", { mode: "number" }),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  decisionNote: text("decision_note"),
  ...trail(),
}, (t) => [index("requests_org_idx").on(t.organizationId, t.status)]);

/** Notificação in-app. */
export const notifications = pgTable("notifications", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  userId: bigint("user_id", { mode: "number" }),
  type: varchar("type", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  body: text("body"),
  data: jsonb("data"),
  readAt: timestamp("read_at", { withTimezone: true }),
  channel: varchar("channel", { length: 24 }).notNull().default("inapp"),
  ...trail(),
}, (t) => [
  index("notifications_user_idx").on(t.userId, t.readAt),
  // a consulta real (sino do topo e listagem) filtra por organização + não lida
  index("notifications_org_unread_idx").on(t.organizationId, t.readAt),
]);
