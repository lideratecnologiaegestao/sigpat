import { sql } from "drizzle-orm";
import {
  pgTable, bigint, varchar, text, integer, numeric, timestamp, index, uniqueIndex, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId } from "./_shared";
import { organizations, locations } from "./org";
import { suppliers } from "./catalog";
import { vehicles } from "./phase3";

/**
 * Uso do veículo — o equivalente ao empréstimo de um bem, mas com o que só
 * veículo tem: hodômetro na saída e na volta, de onde para onde, por quê,
 * quem dirigiu e como dirigiu.
 */
export const viagemStatusEnum = pgEnum("viagem_status", ["em_andamento", "concluida", "cancelada"]);

/** Nível do tanque conferido a olho, na saída e na volta. */
export const nivelTanqueEnum = pgEnum("nivel_tanque", ["vazio", "1_4", "1_2", "3_4", "cheio"]);

export const pneuStatusEnum = pgEnum("pneu_status", [
  "novo", "em_uso", "estepe", "recapado", "descartado",
]);

/**
 * Uma saída e o respectivo retorno, no mesmo registro.
 *
 * Fica em uma linha só, e não em duas (saída + entrada), porque a quilometragem
 * percorrida, o consumo e a avaliação do condutor só existem quando os dois
 * lados se encontram. Enquanto `retornoEm` for nulo, o veículo está na rua.
 */
export const vehicleTrips = pgTable("vehicle_trips", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),

  // --- Condutor ---
  // Mesmo par polimórfico do empréstimo: quem dirige pode ser alguém do cadastro
  // de pessoas (motorista, voluntário) ou um usuário do sistema.
  condutorTipo: varchar("condutor_tipo", { length: 16 }).notNull().default("person"),
  condutorId: bigint("condutor_id", { mode: "number" }).notNull(),
  /** Nome e CNH copiados na hora: o cadastro muda, o registro da viagem não. */
  condutorNome: varchar("condutor_nome", { length: 255 }),
  condutorCnh: varchar("condutor_cnh", { length: 32 }),
  condutorCnhCategoria: varchar("condutor_cnh_categoria", { length: 8 }),

  // --- Saída ---
  saidaEm: timestamp("saida_em", { withTimezone: true }).notNull().defaultNow(),
  saidaPor: bigint("saida_por", { mode: "number" }),
  odometroSaida: integer("odometro_saida").notNull(),
  origem: varchar("origem", { length: 200 }),
  destino: varchar("destino", { length: 200 }),
  motivo: text("motivo"),
  /** Local de onde o veículo saiu, quando a frota é distribuída por filiais. */
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  nivelTanqueSaida: varchar("nivel_tanque_saida", { length: 64 }),
  observacaoSaida: text("observacao_saida"),
  fotoSaidaUrl: text("foto_saida_url"),
  previsaoRetorno: timestamp("previsao_retorno", { withTimezone: true }),
  passageiros: integer("passageiros"),

  // --- Retorno ---
  retornoEm: timestamp("retorno_em", { withTimezone: true }),
  retornoPor: bigint("retorno_por", { mode: "number" }),
  odometroRetorno: integer("odometro_retorno"),
  /** Para onde efetivamente foi, quando difere do destino previsto. */
  destinoReal: varchar("destino_real", { length: 200 }),
  nivelTanqueRetorno: varchar("nivel_tanque_retorno", { length: 64 }),
  observacaoRetorno: text("observacao_retorno"),
  fotoRetornoUrl: text("foto_retorno_url"),
  /** Avarias percebidas na devolução, que viram ordem de manutenção. */
  avarias: text("avarias"),

  // --- Avaliação do condutor ---
  /** 1 a 5. Preenchida no retorno por quem recebe o veículo. */
  avaliacaoNota: integer("avaliacao_nota"),
  avaliacaoObservacao: text("avaliacao_observacao"),

  status: viagemStatusEnum("status").notNull().default("em_andamento"),
  ...trail(),
}, (t) => [
  index("vehicle_trips_veic_idx").on(t.vehicleId, t.saidaEm),
  index("vehicle_trips_org_idx").on(t.organizationId, t.deletedAt),
  index("vehicle_trips_condutor_idx").on(t.condutorTipo, t.condutorId),
  // Um veículo não pode estar em duas viagens ao mesmo tempo. A regra é
  // conferida no módulo, mas o índice parcial é a garantia que sobrevive a
  // duas saídas simultâneas em janelas diferentes.
  uniqueIndex("vehicle_trips_uma_aberta_uq").on(t.vehicleId)
    .where(sql`retorno_em is null and deleted_at is null and status = 'em_andamento'`),
]);

/**
 * Pneu individual, seguido por posição.
 *
 * A posição é texto livre porque não cabe em enum: um carro tem quatro, um
 * caminhão pode ter dezoito, e cada frota nomeia os eixos do seu jeito.
 */
export const vehicleTires = pgTable("vehicle_tires", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),
  posicao: varchar("posicao", { length: 40 }).notNull(),
  marca: varchar("marca", { length: 80 }),
  medida: varchar("medida", { length: 40 }),
  /** Número de série ou DOT, quando a frota controla pneu a pneu. */
  serie: varchar("serie", { length: 64 }),
  status: pneuStatusEnum("status").notNull().default("em_uso"),
  instaladoEm: timestamp("instalado_em", { withTimezone: true }),
  odometroInstalacao: integer("odometro_instalacao"),
  removidoEm: timestamp("removido_em", { withTimezone: true }),
  odometroRemocao: integer("odometro_remocao"),
  /** Vida útil esperada, para avisar quando se aproxima da troca. */
  kmVidaUtil: integer("km_vida_util"),
  custo: numeric("custo", { precision: 12, scale: 2 }),
  sulcoMm: numeric("sulco_mm", { precision: 5, scale: 2 }),
  notas: text("notas"),
  ...trail(),
}, (t) => [
  index("vehicle_tires_veic_idx").on(t.vehicleId, t.status),
  index("vehicle_tires_org_idx").on(t.organizationId, t.deletedAt),
]);

/** Apólice de seguro do veículo. */
export const vehicleInsurances = pgTable("vehicle_insurances", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),
  seguradora: varchar("seguradora", { length: 160 }).notNull(),
  apolice: varchar("apolice", { length: 80 }),
  corretor: varchar("corretor", { length: 160 }),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  inicioVigencia: timestamp("inicio_vigencia", { withTimezone: true }),
  fimVigencia: timestamp("fim_vigencia", { withTimezone: true }),
  premio: numeric("premio", { precision: 12, scale: 2 }),
  franquia: numeric("franquia", { precision: 12, scale: 2 }),
  coberturas: text("coberturas"),
  telefoneAssistencia: varchar("telefone_assistencia", { length: 40 }),
  notas: text("notas"),
  ...trail(),
}, (t) => [
  index("vehicle_insurances_veic_idx").on(t.vehicleId, t.fimVigencia),
  index("vehicle_insurances_org_idx").on(t.organizationId, t.deletedAt),
]);

/**
 * Peça, óleo ou serviço aplicado ao veículo.
 *
 * Um só cadastro para tudo que é trocado ou reposto — filtro de óleo, pastilha,
 * correia, lubrificante — porque todos respondem às mesmas perguntas: o que foi,
 * quando, com que quilometragem, quanto custou e quando vence de novo.
 * `manutencaoId` liga à ordem de manutenção quando a troca veio de uma.
 */
export const vehicleParts = pgTable("vehicle_parts", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),
  manutencaoId: bigint("manutencao_id", { mode: "number" }),
  /** Domínio `vehicle_part_type` do cadastro de tipos. */
  tipo: varchar("tipo", { length: 64 }).notNull().default("peca"),
  descricao: varchar("descricao", { length: 200 }).notNull(),
  marca: varchar("marca", { length: 80 }),
  codigoPeca: varchar("codigo_peca", { length: 64 }),
  quantidade: numeric("quantidade", { precision: 10, scale: 2 }).notNull().default("1"),
  unidade: varchar("unidade", { length: 16 }).notNull().default("un"),
  custoUnitario: numeric("custo_unitario", { precision: 12, scale: 2 }),
  custoTotal: numeric("custo_total", { precision: 12, scale: 2 }),
  trocadoEm: timestamp("trocado_em", { withTimezone: true }).notNull().defaultNow(),
  odometro: integer("odometro"),
  supplierId: bigint("supplier_id", { mode: "number" }).references(() => suppliers.id),
  // Próxima troca: por quilometragem, por data, ou os dois — o que vencer antes.
  proximaKm: integer("proxima_km"),
  proximaEm: timestamp("proxima_em", { withTimezone: true }),
  garantiaMeses: integer("garantia_meses"),
  notas: text("notas"),
  ...trail(),
}, (t) => [
  index("vehicle_parts_veic_idx").on(t.vehicleId, t.trocadoEm),
  index("vehicle_parts_proxima_idx").on(t.proximaKm, t.proximaEm),
  index("vehicle_parts_org_idx").on(t.organizationId, t.deletedAt),
]);

/**
 * Multa de trânsito.
 *
 * Fica aqui, e não em despesas genéricas, porque precisa apontar para o
 * condutor: sem isso não há como indicar o responsável no prazo legal.
 */
export const vehicleFines = pgTable("vehicle_fines", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),
  tripId: bigint("trip_id", { mode: "number" }),
  autoInfracao: varchar("auto_infracao", { length: 64 }),
  descricao: varchar("descricao", { length: 255 }).notNull(),
  ocorridaEm: timestamp("ocorrida_em", { withTimezone: true }),
  local: varchar("local", { length: 200 }),
  valor: numeric("valor", { precision: 12, scale: 2 }),
  pontos: integer("pontos"),
  vencimento: timestamp("vencimento", { withTimezone: true }),
  pagaEm: timestamp("paga_em", { withTimezone: true }),
  condutorTipo: varchar("condutor_tipo", { length: 16 }),
  condutorId: bigint("condutor_id", { mode: "number" }),
  condutorIndicadoEm: timestamp("condutor_indicado_em", { withTimezone: true }),
  notas: text("notas"),
  ...trail(),
}, (t) => [
  index("vehicle_fines_veic_idx").on(t.vehicleId, t.ocorridaEm),
  index("vehicle_fines_org_idx").on(t.organizationId, t.deletedAt),
]);

/** Documento do veículo com validade — IPVA, licenciamento, tacógrafo, ANTT. */
export const vehicleDocs = pgTable("vehicle_docs", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),
  /** Domínio `vehicle_doc_type` do cadastro de tipos. */
  tipo: varchar("tipo", { length: 64 }).notNull(),
  numero: varchar("numero", { length: 80 }),
  emitidoEm: timestamp("emitido_em", { withTimezone: true }),
  validoAte: timestamp("valido_ate", { withTimezone: true }),
  valor: numeric("valor", { precision: 12, scale: 2 }),
  arquivoUrl: text("arquivo_url"),
  notas: text("notas"),
  ...trail(),
}, (t) => [
  index("vehicle_docs_veic_idx").on(t.vehicleId, t.validoAte),
  index("vehicle_docs_org_idx").on(t.organizationId, t.deletedAt),
]);
