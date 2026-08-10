import "server-only";
import { and, desc, eq, gt, gte, lte, ilike, inArray, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, users } from "@/db/schema";
import type { SessionPayload } from "@/lib/session";
import { condicaoAuditoria, type Escopo } from "./escopo";

/**
 * Consulta da trilha de auditoria.
 *
 * A trilha é o maior depósito de dado pessoal do sistema: ela guarda o retrato
 * de cada linha antes e depois de cada alteração, incluindo CPF, RG, telefone,
 * e-mail e hash de senha. Por isso três decisões atravessam este módulo:
 *
 *  1. quem consulta precisa de permissão própria (`audit:view`);
 *  2. o que é sigiloso nunca aparece, e o que é pessoal aparece mascarado;
 *  3. **a consulta também é registrada** — quem olha fica olhado.
 */

/** Nunca são exibidos, em hipótese alguma. Mostrar não serve a auditoria nenhuma. */
const SIGILOSOS = new Set([
  "password_hash", "two_factor_secret", "two_factor_backup_codes",
  "token_hash", "secret", "api_token", "signature_url",
]);

/** Dado pessoal: aparece parcialmente, o bastante para conferir sem expor. */
const PESSOAIS = new Set([
  "document", "rg", "email", "phone", "cnh", "condutor_cnh", "registration",
  "employee_id", "actor_ip", "requested_ip", "avatar_url",
]);

export function mascarar(campo: string, valor: unknown): string {
  if (valor === null || valor === undefined) return "—";
  const texto = typeof valor === "object" ? JSON.stringify(valor) : String(valor);

  if (SIGILOSOS.has(campo)) return "•••••••• (não exibido)";
  if (!PESSOAIS.has(campo)) return texto;

  if (campo === "email") {
    const [nome, dominio] = texto.split("@");
    if (!dominio) return `${texto.slice(0, 1)}•••`;
    return `${nome.slice(0, 1)}•••@${dominio}`;
  }
  // Duas pontas visíveis bastam para reconhecer o registro sem revelar o número.
  if (texto.length <= 4) return "•".repeat(texto.length);
  return `${texto.slice(0, 2)}${"•".repeat(Math.max(3, texto.length - 4))}${texto.slice(-2)}`;
}

/** Compara antes e depois, já mascarado, só nos campos que mudaram. */
export function diferencas(
  antes: Record<string, unknown> | null,
  depois: Record<string, unknown> | null,
  campos: string[] | null,
): { campo: string; antes: string; depois: string }[] {
  const chaves = campos?.length
    ? campos
    : [...new Set([...Object.keys(antes ?? {}), ...Object.keys(depois ?? {})])];

  return chaves
    .filter((c) => !c.startsWith("updated_at") && c !== "updated_by")
    .map((campo) => ({
      campo,
      antes: mascarar(campo, antes?.[campo]),
      depois: mascarar(campo, depois?.[campo]),
    }));
}

// --------------------------------------------------------------------- consulta

export type FiltroTrilha = {
  acao?: string | null;
  tabela?: string | null;
  atorId?: number | null;
  de?: Date | null;
  ate?: Date | null;
  registro?: string | null;
};

export function condicoesDaConsulta(orgId: number, escopo: Escopo, f: FiltroTrilha): SQL {
  const cond: (SQL | undefined)[] = [eq(auditLog.organizationId, orgId), condicaoAuditoria(escopo)];
  if (f.acao) cond.push(eq(auditLog.action, f.acao as typeof auditLog.$inferSelect.action));
  if (f.tabela) cond.push(eq(auditLog.tableName, f.tabela));
  if (f.atorId) cond.push(eq(auditLog.actorId, f.atorId));
  if (f.de) cond.push(gte(auditLog.occurredAt, f.de));
  if (f.ate) cond.push(lte(auditLog.occurredAt, f.ate));
  if (f.registro && /^\d+$/.test(f.registro)) cond.push(eq(auditLog.recordId, Number(f.registro)));
  else if (f.registro) cond.push(ilike(auditLog.tableName, `%${f.registro}%`));
  return and(...cond) as SQL;
}

/** Tabelas e atores que de fato aparecem na trilha — alimentam os filtros. */
export async function opcoesDeFiltro(orgId: number, escopo: Escopo) {
  const base = condicoesDaConsulta(orgId, escopo, {});
  const [tabelas, atores] = await Promise.all([
    db.selectDistinct({ tabela: auditLog.tableName }).from(auditLog).where(base).orderBy(auditLog.tableName),
    db.selectDistinct({ id: users.id, nome: users.name })
      .from(auditLog).innerJoin(users, eq(users.id, auditLog.actorId)).where(base).orderBy(users.name),
  ]);
  return { tabelas: tabelas.map((t) => t.tabela), atores };
}

// ------------------------------------------------------- registro do acesso

/**
 * Por quanto tempo uma consulta seguida não gera novo registro.
 *
 * Sem a janela, paginar dez páginas gravaria dez linhas iguais e o registro de
 * acesso — que existe para ser lido por quem fiscaliza — viraria ruído. Com
 * ela, fica um evento por sessão de trabalho, que é o que a LGPD quer saber:
 * quem foi lá, quando, e atrás do quê.
 */
const JANELA_MIN = 10;

export async function registrarConsulta(
  s: SessionPayload, contexto: { ip: string | null; agente: string | null; filtro: FiltroTrilha; acao?: "AUDIT_VIEW" | "EXPORT" },
) {
  const acao = contexto.acao ?? "AUDIT_VIEW";
  const desde = new Date(Date.now() - JANELA_MIN * 60_000);

  if (acao === "AUDIT_VIEW") {
    const [recente] = await db.select({ id: auditLog.id }).from(auditLog)
      .where(and(
        eq(auditLog.organizationId, s.orgId),
        eq(auditLog.action, "AUDIT_VIEW"),
        eq(auditLog.actorId, s.userId),
        gt(auditLog.occurredAt, desde),
      ))
      .orderBy(desc(auditLog.id)).limit(1);
    if (recente) return false;
  }

  // Escrita direta, sem `withAudit`: este evento não vem de gatilho, e passar
  // por uma transação com contexto só para inserir uma linha seria cerimônia.
  await db.insert(auditLog).values({
    organizationId: s.orgId,
    tableName: "audit_log",
    recordId: null,
    action: acao,
    newData: { filtro: JSON.parse(JSON.stringify(contexto.filtro)) },
    actorId: s.userId,
    actorIp: contexto.ip,
    actorUserAgent: contexto.agente,
    requestId: `auditoria:${acao.toLowerCase()}`,
  });
  return true;
}

/** Quem andou consultando a trilha — a auditoria da auditoria. */
export async function consultasRecentes(orgId: number, limite = 20) {
  return db.select({
    id: auditLog.id, quando: auditLog.occurredAt, acao: auditLog.action,
    ator: users.name, ip: auditLog.actorIp,
  })
    .from(auditLog)
    .leftJoin(users, eq(users.id, auditLog.actorId))
    .where(and(
      eq(auditLog.organizationId, orgId),
      inArray(auditLog.action, ["AUDIT_VIEW", "EXPORT"]),
    ))
    .orderBy(desc(auditLog.occurredAt))
    .limit(limite);
}

export const ACOES = [
  "INSERT", "UPDATE", "SOFT_DELETE", "RESTORE", "DELETE", "PURGE",
  "LOGIN", "LOGIN_FAIL", "AUDIT_VIEW", "EXPORT",
] as const;

export const ROTULO_ACAO: Record<string, string> = {
  INSERT: "Criação", UPDATE: "Alteração", SOFT_DELETE: "Desativação", RESTORE: "Restauração",
  DELETE: "Exclusão", PURGE: "Purga", LOGIN: "Entrada", LOGIN_FAIL: "Entrada recusada",
  AUDIT_VIEW: "Consulta à trilha", EXPORT: "Exportação",
};

export const COR_ACAO: Record<string, string> = {
  INSERT: "#16a34a", UPDATE: "#2563eb", SOFT_DELETE: "#d97706", RESTORE: "#0d9488",
  DELETE: "#dc2626", PURGE: "#dc2626", LOGIN: "#6b7280", LOGIN_FAIL: "#dc2626",
  AUDIT_VIEW: "#7c3aed", EXPORT: "#7c3aed",
};

/** Nome legível das tabelas — "assets" não diz nada a quem opera. */
export const ROTULO_TABELA: Record<string, string> = {
  assets: "Bens móveis", vehicles: "Veículos", real_estate: "Bens imóveis", kits: "Kits",
  accessories: "Acessórios", consumables: "Almoxarifado", components: "Componentes",
  licenses: "Licenças", people: "Pessoas", users: "Usuários", roles: "Grupos",
  role_permissions: "Permissões de grupo", role_scopes: "Áreas de grupo", user_roles: "Grupos do usuário",
  movements: "Movimentações", maintenances: "Manutenção", reservas: "Reservas",
  inventory_sessions: "Inventário", inventory_counts: "Contagens", stock_movements: "Estoque",
  vehicle_trips: "Viagens", vehicle_parts: "Peças", vehicle_tires: "Pneus",
  vehicle_insurances: "Seguros", vehicle_fines: "Multas", vehicle_docs: "Documentos de veículo",
  contas_contabeis: "Plano de contas", bem_competencias: "Apuração contábil", fechamentos: "Fechamentos",
  locations: "Locais", departments: "Departamentos", categories: "Categorias", tipos: "Listas do sistema",
  organizations: "Organização", audit_log: "Trilha de auditoria",
};

export const rotuloTabela = (t: string) => ROTULO_TABELA[t] ?? t;
