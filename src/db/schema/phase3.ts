import {
  pgTable, bigint, varchar, text, boolean, integer, numeric, timestamp, jsonb, index, uniqueIndex, pgEnum,
} from "drizzle-orm/pg-core";
import { pk, trail, orgId, lastInventory } from "./_shared";
import { organizations, locations } from "./org";
import { categories } from "./catalog";
import { assignedToTypeEnum, origemBemEnum, veiculoSituacaoEnum } from "./enums";

export const fuelEnum = pgEnum("fuel_type", ["gasoline", "ethanol", "diesel", "flex", "electric", "gnv"]);
export const vehicleCategoryEnum = pgEnum("vehicle_category", ["car", "van", "bus", "truck", "motorcycle", "other"]);
export const realEstateKindEnum = pgEnum("real_estate_kind", ["land", "building", "room", "other"]);
export const occupancyEnum = pgEnum("occupancy_type", ["own", "rented", "lent"]);
/**
 * `months` existe porque é assim que a rotina é combinada na prática — "de seis
 * em seis meses", não "a cada 180 dias". Somar meses respeita o calendário:
 * 31/01 mais um mês é 28/02, e não 03/03.
 */
export const scheduleIntervalEnum = pgEnum("schedule_interval", ["days", "months", "km", "hours"]);
export const tagTypeEnum = pgEnum("tag_type", ["qr", "barcode", "rfid_uhf", "rfid_hf", "nfc"]);

/** Veículo (frota). */
export const vehicles = pgTable("vehicles", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  /**
   * Número de tombamento. Veículo é bem patrimonial como qualquer outro:
   * entra no inventário, recebe etiqueta e é depreciado. Nulo enquanto a
   * numeração não foi gerada — o índice único do Postgres aceita vários nulos.
   */
  assetTag: varchar("asset_tag", { length: 64 }),
  plate: varchar("plate", { length: 16 }).notNull(),
  renavam: varchar("renavam", { length: 24 }),
  chassi: varchar("chassi", { length: 32 }),
  brand: varchar("brand", { length: 80 }),
  model: varchar("model", { length: 120 }),
  yearManufacture: integer("year_manufacture"),
  yearModel: integer("year_model"),
  color: varchar("color", { length: 40 }),
  fuel: varchar("fuel", { length: 64 }).default("flex"),
  category: varchar("category", { length: 64 }).default("car"),
  odometer: integer("odometer").notNull().default(0),
  crlvExpiry: timestamp("crlv_expiry", { withTimezone: true }),
  insuranceExpiry: timestamp("insurance_expiry", { withTimezone: true }),
  driverId: bigint("driver_id", { mode: "number" }),
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  // Classificação pelo catálogo, igual aos demais bens, para os relatórios cruzarem
  // tudo pela mesma árvore. O enum `category` acima segue sendo o tipo de carroceria.
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  subcategoryId: bigint("subcategory_id", { mode: "number" }).references(() => categories.id),
  // ---- Operação ----
  situacao: veiculoSituacaoEnum("situacao").notNull().default("disponivel"),
  /** Se pode sair em viagem. Veículo em desmobilização fica de fora. */
  loanable: boolean("loanable").notNull().default(true),
  /** Exigir CNH com esta categoria para dirigir (A, B, C, D, E). */
  cnhCategoriaExigida: varchar("cnh_categoria_exigida", { length: 8 }),
  capacidadeTanque: numeric("capacidade_tanque", { precision: 8, scale: 2 }),
  /** Consumo de referência do fabricante, para comparar com o real. */
  consumoReferencia: numeric("consumo_referencia", { precision: 6, scale: 2 }),

  // ---- Contabilidade (só usados quando o módulo está habilitado) ----
  contaContabilId: bigint("conta_contabil_id", { mode: "number" }),
  origem: origemBemEnum("origem").notNull().default("compra"),
  purchaseDate: timestamp("purchase_date", { withTimezone: true }),
  purchaseCost: numeric("purchase_cost", { precision: 15, scale: 2 }),
  /** Valor justo na entrada — obrigatório em doação (ITG 2002). */
  valorJusto: numeric("valor_justo", { precision: 15, scale: 2 }),
  vidaUtilMeses: integer("vida_util_meses"),
  valorResidual: numeric("valor_residual", { precision: 15, scale: 2 }),
  inicioDepreciacao: timestamp("inicio_depreciacao", { withTimezone: true }),

  notes: text("notes"),
  imageUrl: text("image_url"),
  ...lastInventory(),
  ...trail(),
}, (t) => [
  uniqueIndex("vehicles_plate_uq").on(t.organizationId, t.plate),
  uniqueIndex("vehicles_org_tag_uq").on(t.organizationId, t.assetTag),
  index("vehicles_org_idx").on(t.organizationId, t.deletedAt),
  index("vehicles_situacao_idx").on(t.organizationId, t.situacao),
]);

/** Abastecimento de veículo. */
export const vehicleFuelings = pgTable("vehicle_fuelings", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  vehicleId: bigint("vehicle_id", { mode: "number" }).notNull().references(() => vehicles.id),
  date: timestamp("date", { withTimezone: true }).notNull().defaultNow(),
  odometer: integer("odometer"),
  liters: numeric("liters", { precision: 10, scale: 2 }),
  pricePerLiter: numeric("price_per_liter", { precision: 10, scale: 3 }),
  total: numeric("total", { precision: 12, scale: 2 }),
  station: varchar("station", { length: 160 }),
  driverId: bigint("driver_id", { mode: "number" }),
  ...trail(),
}, (t) => [index("fuelings_vehicle_idx").on(t.vehicleId, t.date)]);

/** Bem imóvel. */
export const realEstate = pgTable("real_estate", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  kind: varchar("kind", { length: 64 }).notNull().default("building"),
  registrationNumber: varchar("registration_number", { length: 80 }),
  address: text("address"),
  geoLat: varchar("geo_lat", { length: 32 }),
  geoLng: varchar("geo_lng", { length: 32 }),
  areaTotal: numeric("area_total", { precision: 12, scale: 2 }),
  areaBuilt: numeric("area_built", { precision: 12, scale: 2 }),
  acquisitionDate: timestamp("acquisition_date", { withTimezone: true }),
  acquisitionValue: numeric("acquisition_value", { precision: 15, scale: 2 }),
  venalValue: numeric("venal_value", { precision: 15, scale: 2 }),
  iptuRegistration: varchar("iptu_registration", { length: 80 }),
  /**
   * Local na hierarquia da organização. Sem isto o imóvel não podia ser
   * recortado por filial — só por categoria —, e um grupo da filial A
   * enxergaria os imóveis de todas.
   */
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  /** `own` (próprio), `rented` (alugado), `lent` (cedido/comodato). */
  occupancy: varchar("occupancy", { length: 64 }).notNull().default("own"),

  /*
   * Contrato de locação. Um patrimônio de rede é metade próprio e metade
   * alugado, e o aluguel é a despesa que mais dói quando vence sem aviso —
   * por isso a data de fim e o dia do vencimento entram no cadastro do imóvel
   * e viram alerta, como garantia e manutenção já viravam.
   */
  locador: varchar("locador", { length: 200 }),
  locadorContato: varchar("locador_contato", { length: 120 }),
  contratoInicio: timestamp("contrato_inicio", { withTimezone: true }),
  contratoFim: timestamp("contrato_fim", { withTimezone: true }),
  aluguelValor: numeric("aluguel_valor", { precision: 15, scale: 2 }),
  /** Dia do mês em que o aluguel vence (1–31). */
  aluguelDiaVencimento: integer("aluguel_dia_vencimento"),
  /** Índice de reajuste anual do contrato: IGPM, IPCA, INCC… */
  reajusteIndice: varchar("reajuste_indice", { length: 32 }),
  contratoNotas: text("contrato_notas"),
  responsibleId: bigint("responsible_id", { mode: "number" }),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  subcategoryId: bigint("subcategory_id", { mode: "number" }).references(() => categories.id),
  notes: text("notes"),
  imageUrl: text("image_url"),
  ...lastInventory(),
  ...trail(),
}, (t) => [index("real_estate_org_idx").on(t.organizationId, t.deletedAt)]);

/** Plano de manutenção preventiva (recorrente). */
export const maintenanceSchedules = pgTable("maintenance_schedules", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  itemType: varchar("item_type", { length: 32 }).notNull().default("asset"),
  itemId: bigint("item_id", { mode: "number" }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  /**
   * Que serviço é: limpeza, preventiva, calibração, troca de filtro. Vem da
   * lista cadastrável `maintenance_type`, a mesma da ordem de manutenção — um
   * bem tem vários planos, e o tipo é o que os distingue na lista.
   */
  maintenanceType: varchar("maintenance_type", { length: 64 }).notNull().default("preventive"),
  intervalType: scheduleIntervalEnum("interval_type").notNull().default("days"),
  intervalValue: integer("interval_value").notNull().default(30),
  nextDueAt: timestamp("next_due_at", { withTimezone: true }),
  nextDueValue: integer("next_due_value"),
  lastDoneAt: timestamp("last_done_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  ...trail(),
}, (t) => [index("maint_sched_org_idx").on(t.organizationId, t.deletedAt)]);

/** Kit (conjunto de itens). */
/**
 * Conjunto que sai e volta junto — kit de microfone, de guitarra, de som.
 * Tem código próprio para ganhar etiqueta e ser lido como se fosse um bem.
 */
export const kits = pgTable("kits", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  codigo: varchar("codigo", { length: 64 }),
  name: varchar("name", { length: 200 }).notNull(),
  categoryId: bigint("category_id", { mode: "number" }).references(() => categories.id),
  locationId: bigint("location_id", { mode: "number" }).references(() => locations.id),
  /** Se o kit inteiro pode sair em empréstimo. */
  loanable: boolean("loanable").notNull().default(true),
  notes: text("notes"),

  // O kit é a unidade emprestada: um auditório pode ser cedido mesmo sem
  // nenhum bem patrimoniado dentro, e é o kit que fica marcado como ocupado.
  assignedToType: assignedToTypeEnum("assigned_to_type"),
  assignedToId: bigint("assigned_to_id", { mode: "number" }),
  lastCheckout: timestamp("last_checkout", { withTimezone: true }),
  expectedCheckin: timestamp("expected_checkin", { withTimezone: true }),

  ...lastInventory(),
  ...trail(),
}, (t) => [
  index("kits_org_idx").on(t.organizationId, t.deletedAt),
  uniqueIndex("kits_codigo_uq").on(t.organizationId, t.codigo),
]);

/** Um empréstimo do kit: o conjunto sai e volta como um só documento. */
export const kitLoans = pgTable("kit_loans", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  kitId: bigint("kit_id", { mode: "number" }).notNull().references(() => kits.id),
  toType: assignedToTypeEnum("to_type").notNull(),
  toId: bigint("to_id", { mode: "number" }).notNull(),
  expectedReturn: timestamp("expected_return", { withTimezone: true }),
  note: text("note"),
  signatureUrl: text("signature_url"),
  termSnapshot: text("term_snapshot"),
  checkedOutAt: timestamp("checked_out_at", { withTimezone: true }).notNull().defaultNow(),
  checkedOutBy: bigint("checked_out_by", { mode: "number" }),
  returnedAt: timestamp("returned_at", { withTimezone: true }),
  returnedBy: bigint("returned_by", { mode: "number" }),
  returnCondition: varchar("return_condition", { length: 16 }),
  returnNote: text("return_note"),
  ...trail(),
}, (t) => [
  index("kit_loans_kit_idx").on(t.kitId, t.returnedAt),
  index("kit_loans_org_idx").on(t.organizationId, t.deletedAt),
]);

/**
 * Foto de UM item do kit, na saída ou na volta.
 * É o registro que sustenta a conferência peça a peça: sem uma foto por item,
 * uma avaria só aparece quando já não dá para saber quando aconteceu.
 */
export const kitLoanPhotos = pgTable("kit_loan_photos", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  kitLoanId: bigint("kit_loan_id", { mode: "number" }).notNull().references(() => kitLoans.id),
  kitItemId: bigint("kit_item_id", { mode: "number" }),
  /** Nome do item no momento da foto — o kit pode mudar depois. */
  rotulo: varchar("rotulo", { length: 200 }).notNull(),
  ordem: integer("ordem").notNull().default(0),
  momento: varchar("momento", { length: 16 }).notNull().default("saida"),
  photoUrl: text("photo_url").notNull(),
  ...trail(),
}, (t) => [index("kit_loan_photos_loan_idx").on(t.kitLoanId, t.momento)]);

/**
 * Uma linha da composição do kit.
 *
 * `itemType` diz de onde vem a peça:
 *  - asset      → bem com patrimônio próprio (guitarra, pedaleira, microfone)
 *  - accessory  → item de estoque emprestável (case, bateria recarregável)
 *  - consumable → item do almoxarifado (pilha, fita)
 *  - avulso     → não é controlado individualmente; vale a descrição e a medida
 *                 (ex.: "Cabo XLR/P10 — 10 m")
 */
export const kitItems = pgTable("kit_items", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  kitId: bigint("kit_id", { mode: "number" }).notNull().references(() => kits.id),
  itemType: varchar("item_type", { length: 32 }).notNull().default("asset"),
  /** Zero quando itemType = 'avulso' (não aponta para cadastro nenhum). */
  itemId: bigint("item_id", { mode: "number" }).notNull().default(0),
  /** Texto do item avulso, e complemento dos demais. */
  descricao: varchar("descricao", { length: 200 }),
  qty: integer("qty").notNull().default(1),
  /** Unidade da quantidade: un, m, par, kg… */
  unidade: varchar("unidade", { length: 16 }).notNull().default("un"),
  /** Sem este item o kit não está completo. */
  obrigatorio: boolean("obrigatorio").notNull().default(true),
  ...trail(),
}, (t) => [index("kit_items_kit_idx").on(t.kitId, t.deletedAt)]);

/** Etiqueta física (QR/barcode/RFID) polimórfica. */
export const assetTags = pgTable("asset_tags", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  taggableType: varchar("taggable_type", { length: 32 }).notNull().default("asset"),
  taggableId: bigint("taggable_id", { mode: "number" }).notNull(),
  tagType: varchar("tag_type", { length: 64 }).notNull().default("rfid_uhf"),
  code: varchar("code", { length: 128 }).notNull(),
  isPrimary: boolean("is_primary").notNull().default(false),
  active: boolean("active").notNull().default(true),
  ...trail(),
}, (t) => [
  uniqueIndex("asset_tags_code_uq").on(t.organizationId, t.code),
  index("asset_tags_taggable_idx").on(t.taggableType, t.taggableId),
]);

/** Leitura de etiqueta (portal/handheld/mobile). */
export const tagScans = pgTable("tag_scans", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  code: varchar("code", { length: 128 }).notNull(),
  source: varchar("source", { length: 24 }).notNull().default("portal"),
  purpose: varchar("purpose", { length: 24 }).notNull().default("lookup"),
  locationId: bigint("location_id", { mode: "number" }),
  deviceId: varchar("device_id", { length: 64 }),
  scannedBy: bigint("scanned_by", { mode: "number" }),
  scannedAt: timestamp("scanned_at", { withTimezone: true }).notNull().defaultNow(),
  ...trail(),
}, (t) => [index("tag_scans_code_idx").on(t.code, t.scannedAt)]);

/** Webhook de saída. */
export const webhooks = pgTable("webhooks", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 160 }).notNull(),
  url: text("url").notNull(),
  secret: varchar("secret", { length: 120 }),
  events: text("events"), // lista separada por vírgula
  active: boolean("active").notNull().default(true),
  ...trail(),
}, (t) => [index("webhooks_org_idx").on(t.organizationId, t.deletedAt)]);

export const webhookDeliveries = pgTable("webhook_deliveries", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  webhookId: bigint("webhook_id", { mode: "number" }).notNull().references(() => webhooks.id),
  event: varchar("event", { length: 64 }).notNull(),
  payload: jsonb("payload"),
  statusCode: integer("status_code"),
  success: boolean("success").notNull().default(false),
  attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull().defaultNow(),
  ...trail(),
}, (t) => [index("webhook_deliveries_hook_idx").on(t.webhookId, t.attemptedAt)]);

/** Template salvo do construtor de relatórios. */
export const reportTemplates = pgTable("report_templates", {
  id: pk(),
  organizationId: orgId().references(() => organizations.id),
  name: varchar("name", { length: 200 }).notNull(),
  baseKey: varchar("base_key", { length: 64 }).notNull(),
  columns: jsonb("columns"),
  filters: jsonb("filters"),
  schedule: varchar("schedule", { length: 64 }),
  recipients: text("recipients"),
  ...trail(),
}, (t) => [index("report_templates_org_idx").on(t.organizationId, t.deletedAt)]);
