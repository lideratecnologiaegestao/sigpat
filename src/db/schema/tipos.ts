import {
  pgTable, varchar, text, boolean, integer, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations } from "./org";

/**
 * Cadastro único das listas de classificação do sistema.
 *
 * Em vez de uma tabela por lista, um registro por par domínio+código: o tipo de
 * pessoa de uma igreja (pastor, diácono, líder de célula) e o de uma escola
 * (aluno, professor, responsável) convivem sem alterar o código-fonte.
 *
 * `codigo` é o que fica gravado nos registros e nunca muda; `rotulo` é o que
 * aparece na tela e pode ser reescrito à vontade. Foi por isso que se separou
 * um do outro: renomear "Funcionário" para "Colaborador" não pode reescrever
 * milhares de linhas nem invalidar o histórico.
 *
 * `sistema = true` marca o tipo de que o programa depende — o código não pode
 * ser trocado nem removido, só o rótulo. É o caso das situações (em uso,
 * concluída, encerrada), que decidem o que o sistema faz em seguida.
 */
export const tipos = pgTable("tipos", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  /** Qual lista: person_type, vehicle_category, fuel_type… */
  dominio: varchar("dominio", { length: 40 }).notNull(),
  /** Valor gravado nos registros. Estável. */
  codigo: varchar("codigo", { length: 64 }).notNull(),
  /** Texto exibido. Livre. */
  rotulo: varchar("rotulo", { length: 120 }).notNull(),
  descricao: text("descricao"),
  /** Cor do selo na listagem, quando faz sentido destacar. */
  cor: varchar("cor", { length: 16 }),
  icone: varchar("icone", { length: 64 }),
  ordem: integer("ordem").notNull().default(0),
  ativo: boolean("ativo").notNull().default(true),
  /** Pré-selecionado nos formulários. Um por domínio. */
  padrao: boolean("padrao").notNull().default(false),
  /** Veio do sistema: código imutável, não pode ser excluído. */
  sistema: boolean("sistema").notNull().default(false),
  ...trail(),
}, (t) => [
  uniqueIndex("tipos_dominio_codigo_uq").on(t.organizationId, t.dominio, t.codigo),
  index("tipos_org_dominio_idx").on(t.organizationId, t.dominio, t.ativo),
]);
