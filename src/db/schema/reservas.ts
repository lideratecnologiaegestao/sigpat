import {
  pgTable, bigint, varchar, text, timestamp, index, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations } from "./org";
import { assignedToTypeEnum } from "./enums";

/**
 * Ciclo de vida da reserva.
 *  solicitada → aguarda aprovação
 *  confirmada → ocupa a agenda e bloqueia o período
 *  fila       → quer o mesmo período, entra atrás de quem já confirmou
 *  em_uso     → foi retirada; virou empréstimo de verdade
 *  concluida  → devolvida
 *  cancelada  → desistência de quem pediu
 *  recusada   → negada por quem aprova
 */
export const reservaStatusEnum = pgEnum("reserva_status", [
  "solicitada", "confirmada", "fila", "em_uso", "concluida", "cancelada", "recusada",
]);

/** O que pode ser reservado. */
export const reservaItemEnum = pgEnum("reserva_item", ["asset", "kit", "location", "accessory"]);

/**
 * Reserva de um bem, kit, sala ou acessório num período.
 *
 * Só as reservas `confirmada` e `em_uso` bloqueiam a agenda — as demais
 * convivem no mesmo horário, que é o que permite a fila de espera.
 */
export const reservas = pgTable("reservas", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),

  itemType: reservaItemEnum("item_type").notNull(),
  itemId: bigint("item_id", { mode: "number" }).notNull(),

  /** Para quem é a reserva. */
  toType: assignedToTypeEnum("to_type").notNull(),
  toId: bigint("to_id", { mode: "number" }).notNull(),

  inicio: timestamp("inicio", { withTimezone: true }).notNull(),
  fim: timestamp("fim", { withTimezone: true }).notNull(),

  status: reservaStatusEnum("status").notNull().default("solicitada"),
  finalidade: varchar("finalidade", { length: 200 }),
  observacao: text("observacao"),

  decididoPor: bigint("decidido_por", { mode: "number" }),
  decididoEm: timestamp("decidido_em", { withTimezone: true }),
  motivoDecisao: text("motivo_decisao"),

  retiradoEm: timestamp("retirado_em", { withTimezone: true }),
  retiradoPor: bigint("retirado_por", { mode: "number" }),
  devolvidoEm: timestamp("devolvido_em", { withTimezone: true }),
  devolvidoPor: bigint("devolvido_por", { mode: "number" }),

  /** Empréstimo gerado na retirada (kit_loans.id ou checkout_acceptances.id). */
  emprestimoRef: bigint("emprestimo_ref", { mode: "number" }),

  ...trail(),
}, (t) => [
  index("reservas_item_idx").on(t.itemType, t.itemId, t.inicio),
  index("reservas_org_idx").on(t.organizationId, t.status, t.inicio),
]);
