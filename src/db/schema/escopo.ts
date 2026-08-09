import { sql } from "drizzle-orm";
import {
  pgTable, bigint, varchar, boolean, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, roles, locations, departments, companies } from "./org";
import { categories } from "./catalog";

/**
 * Abrangência de um grupo: até onde os seus membros enxergam.
 *
 * Cada linha é um recorte. Dentro da linha, as dimensões preenchidas se somam
 * como condição — filial B **e** departamento Louvor **e** categoria
 * Instrumentos significa "os instrumentos do louvor na filial B". Entre linhas,
 * vale a união: dois recortes ampliam o alcance do grupo.
 *
 * Grupo sem nenhuma linha enxerga a organização inteira. É o padrão, e é o que
 * mantém o comportamento de quem já usava o sistema antes desta divisão.
 *
 * As dimensões descem a hierarquia: dar a filial dá também os prédios, andares
 * e salas abaixo dela; dar um departamento dá os seus subdepartamentos.
 */
export const roleScopes = pgTable("role_scopes", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  roleId: bigint("role_id", { mode: "number" }).notNull().references(() => roles.id),

  /** Unidade/filial ou qualquer local abaixo dela. */
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  /** Setor, ministério ou equipe — e os seus subordinados. */
  departmentId: bigint("department_id", { mode: "number" }).references(() => departments.id),
  /** Pessoa jurídica proprietária, quando a entidade separa por CNPJ. */
  companyId: bigint("company_id", { mode: "number" }).references(() => companies.id),
  /** Categoria de bem — "o louvor responde pelos instrumentos, não pelas cadeiras". */
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),

  /**
   * Recorte que só concede leitura. Serve para o grupo acompanhar o que é de
   * outra área sem poder alterar — um coordenador que confere a filial toda
   * mas só opera a sua.
   */
  somenteLeitura: boolean("somente_leitura").notNull().default(false),
  descricao: varchar("descricao", { length: 200 }),
  ...trail(),
}, (t) => [
  index("role_scopes_role_idx").on(t.roleId, t.deletedAt),
  index("role_scopes_org_idx").on(t.organizationId, t.deletedAt),
  // O mesmo recorte não se repete no grupo.
  // O COALESCE é indispensável: sem ele o Postgres trata cada nulo como valor
  // distinto e deixaria cadastrar "filial B, sem departamento" quantas vezes
  // quisessem — as dimensões em branco são justamente as mais comuns aqui.
  uniqueIndex("role_scopes_uq").on(
    t.roleId,
    sql`coalesce(${t.locationId}, -1)`,
    sql`coalesce(${t.departmentId}, -1)`,
    sql`coalesce(${t.companyId}, -1)`,
    sql`coalesce(${t.categoryId}, -1)`,
  ),
]);
