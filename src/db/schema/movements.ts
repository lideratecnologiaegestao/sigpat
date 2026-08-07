import {
  pgTable, bigint, varchar, text, integer, timestamp, index,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { movementTypeEnum, movementSourceEnum, assignedToTypeEnum } from "./enums";
import { organizations } from "./org";

/** Movimentação genérica de entrada/saída/transferência/baixa. */
export const movements = pgTable("movements", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  movementType: movementTypeEnum("movement_type").notNull(),
  itemType: varchar("item_type", { length: 32 }).notNull(), // asset|consumable|license|...
  itemId: bigint("item_id", { mode: "number" }).notNull(),
  fromType: assignedToTypeEnum("from_type"),
  fromId: bigint("from_id", { mode: "number" }),
  toType: assignedToTypeEnum("to_type"),
  toId: bigint("to_id", { mode: "number" }),
  qty: integer("qty").notNull().default(1),
  note: text("note"),
  /** Foto do bem no ato — tanto na saída quanto na devolução. */
  photoUrl: text("photo_url"),
  /** Estado do bem constatado na devolução. */
  condition: varchar("condition", { length: 16 }),
  expectedReturn: timestamp("expected_return", { withTimezone: true }),
  actualReturn: timestamp("actual_return", { withTimezone: true }),
  acceptanceId: bigint("acceptance_id", { mode: "number" }),
  performedBy: bigint("performed_by", { mode: "number" }),
  performedAt: timestamp("performed_at", { withTimezone: true }).notNull().defaultNow(),
  source: movementSourceEnum("source").notNull().default("web"),
  ...trail(),
}, (t) => [
  index("movements_org_idx").on(t.organizationId, t.deletedAt),
  index("movements_item_idx").on(t.itemType, t.itemId, t.performedAt),
]);

/** Termo de responsabilidade / aceite de retirada. */
export const checkoutAcceptances = pgTable("checkout_acceptances", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  movementId: bigint("movement_id", { mode: "number" }).references(() => movements.id),
  itemType: varchar("item_type", { length: 32 }).notNull(),
  itemId: bigint("item_id", { mode: "number" }).notNull(),
  assignedToId: bigint("assigned_to_id", { mode: "number" }),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  declinedAt: timestamp("declined_at", { withTimezone: true }),
  signatureUrl: text("signature_url"),
  eulaSnapshot: text("eula_snapshot"),
  pdfUrl: text("pdf_url"),
  note: text("note"),
  /** Foto registrada na entrega. */
  photoUrl: text("photo_url"),

  // A devolução fecha o MESMO termo, em vez de gerar um documento novo:
  // um único papel carrega a entrega e a baixa.
  returnedAt: timestamp("returned_at", { withTimezone: true }),
  returnedBy: bigint("returned_by", { mode: "number" }),
  returnMovementId: bigint("return_movement_id", { mode: "number" }),
  returnCondition: varchar("return_condition", { length: 16 }),
  returnNote: text("return_note"),
  returnPhotoUrl: text("return_photo_url"),
  ...trail(),
}, (t) => [index("acceptances_item_idx").on(t.itemType, t.itemId)]);
