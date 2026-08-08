import {
  pgTable, bigint, varchar, text, boolean, timestamp, index, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, departments } from "./org";

export const personTypeEnum = pgEnum("person_type", ["member", "student", "employee", "third_party", "other"]);

/**
 * Pessoa (cadastro): membro/aluno/funcionário/terceiro que pode ter bens
 * sob responsabilidade ou por empréstimo, sem necessariamente ter login (users).
 */
export const people = pgTable("people", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 64 }).notNull().default("member"),
  document: varchar("document", { length: 32 }),   // CPF
  rg: varchar("rg", { length: 32 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 32 }),
  registration: varchar("registration", { length: 64 }), // matrícula/nº
  // Habilitação — preenchida só para quem dirige veículos da frota.
  cnh: varchar("cnh", { length: 32 }),
  cnhCategoria: varchar("cnh_categoria", { length: 8 }),
  cnhValidade: timestamp("cnh_validade", { withTimezone: true }),
  departmentId: bigint("department_id", { mode: "number" }).references(() => departments.id),
  userId: bigint("user_id", { mode: "number" }), // vínculo opcional com conta de login
  notes: text("notes"),
  active: boolean("active").notNull().default(true),
  ...trail(),
}, (t) => [index("people_org_idx").on(t.organizationId, t.deletedAt)]);
