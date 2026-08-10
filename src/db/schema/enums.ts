import { pgEnum } from "drizzle-orm/pg-core";

export const orgTypeEnum = pgEnum("org_type", ["church", "school", "company"]);

export const locationTypeEnum = pgEnum("location_type", [
  "branch", "building", "floor", "room", "shelf", "warehouse", "vehicle", "external",
]);

export const statusTypeEnum = pgEnum("status_type", [
  "deployable", "pending", "archived", "undeployable",
]);

export const categoryKindEnum = pgEnum("category_kind", [
  "asset", "license", "accessory", "consumable", "component", "vehicle", "real_estate",
]);

export const assignedToTypeEnum = pgEnum("assigned_to_type", ["user", "location", "asset", "department", "person"]);

export const movementTypeEnum = pgEnum("movement_type", [
  "checkout", "checkin", "transfer", "entry", "exit", "adjust", "dispose",
]);

export const movementSourceEnum = pgEnum("movement_source", ["web", "mobile", "portal", "api", "import"]);

/**
 * `AUDIT_VIEW` e `EXPORT` não vêm de gatilho: são gravados pela aplicação
 * quando alguém **consulta** ou **exporta** a trilha. A LGPD pede registro do
 * acesso a dado pessoal, e a trilha é o maior repositório deles no sistema —
 * quem olha também fica olhado.
 */
export const auditActionEnum = pgEnum("audit_action", [
  "INSERT", "UPDATE", "DELETE", "SOFT_DELETE", "RESTORE", "PURGE", "LOGIN", "LOGIN_FAIL",
  "AUDIT_VIEW", "EXPORT",
]);

export const permEffectEnum = pgEnum("perm_effect", ["allow", "deny"]);

// ---- Contabilidade ----
// Ficam aqui, e não em contabil.ts, porque org.ts e assets.ts também os usam:
// declarados no módulo folha, não há ciclo de importação entre os schemas.

/** Natureza jurídica da entidade — define qual plano de contas é instalado. */
export const naturezaJuridicaEnum = pgEnum("natureza_juridica", [
  "ltda", "sa", "eireli", "empresario_individual", "mei",
  "associacao", "fundacao", "igreja", "cooperativa", "outra",
]);

/** Regime tributário — muda obrigações acessórias e o tratamento de créditos. */
export const regimeTributarioEnum = pgEnum("regime_tributario", [
  "simples", "presumido", "real", "imune", "isenta",
]);

/** Grupo do plano de contas ao qual a conta pertence. */
export const grupoContaEnum = pgEnum("grupo_conta", [
  "imobilizado", "depreciacao_acumulada", "despesa_depreciacao",
  "receita_doacao", "patrimonio", "outro",
]);

export const naturezaSaldoEnum = pgEnum("natureza_saldo", ["devedora", "credora"]);

/** Como o bem entrou no patrimônio — muda o reconhecimento contábil. */
export const origemBemEnum = pgEnum("origem_bem", [
  "compra", "doacao", "comodato", "permuta", "producao_propria", "outra",
]);

// ---- Frota ----
// Aqui pelo mesmo motivo dos de contabilidade: phase3.ts (veículo) e frota.ts
// (viagens) precisam deste enum, e um importa o outro.

/** Situação operacional do veículo — separa "parado na oficina" de "disponível". */
export const veiculoSituacaoEnum = pgEnum("veiculo_situacao", [
  "disponivel", "em_uso", "manutencao", "indisponivel", "baixado",
]);
