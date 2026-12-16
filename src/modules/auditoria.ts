import "server-only";
import { and, desc, eq, gt, gte, lte, ilike, inArray, notInArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { auditOutbox, users } from "@/db/schema";
import { dbAuditoria } from "@/db/auditoria";
import { auditLog as trilha } from "@/db/auditoria/schema";
import { registrarEvento } from "@/db/evento";
import type { SessionPayload } from "@/lib/session";
import {
  abrangenciaDaTrilha, condicaoAuditoria, condicaoNaTrilha,
  type AbrangenciaDaTrilha, type Escopo,
} from "./escopo";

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
  // 16/12/2026 (SEC-29): chave de licença de software; token da captura por
  // QR (autoriza envio); configuração salva de equipamento de rede (traz
  // senhas, PSK, comunidades SNMP) e comando digitado no terminal do app.
  "product_key", "token", "content", "command",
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
//
// A trilha mora no **banco de auditoria**, separado do principal (`docs/20`).
// O Postgres não junta tabelas de bancos diferentes, então três coisas são
// feitas em duas consultas: o recorte por área (ids no principal, depois a
// trilha), o nome de quem fez (ids na trilha, depois os nomes no principal) e
// o aviso do que ainda está na fila, a caminho.

export { trilha };

export type FiltroTrilha = {
  acao?: string | null;
  tabela?: string | null;
  atorId?: number | null;
  de?: Date | null;
  ate?: Date | null;
  registro?: string | null;
};

/** Primeiro passo do recorte: o que o usuário alcança hoje, no banco principal. */
export { abrangenciaDaTrilha };

export function condicoesDaConsulta(orgId: number, abrangencia: AbrangenciaDaTrilha, f: FiltroTrilha): SQL {
  const cond: (SQL | undefined)[] = [eq(trilha.organizationId, orgId), condicaoNaTrilha(abrangencia, trilha)];
  if (f.acao) cond.push(eq(trilha.action, f.acao));
  if (f.tabela) cond.push(eq(trilha.tableName, f.tabela));
  if (f.atorId) cond.push(eq(trilha.actorId, f.atorId));
  if (f.de) cond.push(gte(trilha.occurredAt, f.de));
  if (f.ate) cond.push(lte(trilha.occurredAt, f.ate));
  if (f.registro && /^\d+$/.test(f.registro)) cond.push(eq(trilha.recordId, Number(f.registro)));
  else if (f.registro) cond.push(ilike(trilha.tableName, `%${f.registro}%`));
  return and(...cond) as SQL;
}

/**
 * Nomes de quem fez, pelos ids da trilha, no banco principal. Quem não está
 * mais no cadastro aparece pelo número, para o evento não ficar sem autor.
 */
export async function nomesDosAtores(ids: (number | null)[]): Promise<Map<number, string>> {
  const unicos = [...new Set(ids.filter((i): i is number => i != null))];
  if (!unicos.length) return new Map();
  const linhas = await db.select({ id: users.id, nome: users.name }).from(users).where(inArray(users.id, unicos));
  const nomes = new Map(linhas.map((l) => [l.id, l.nome]));
  for (const id of unicos) if (!nomes.has(id)) nomes.set(id, `usuário #${id}`);
  return nomes;
}

/** Acrescenta o nome de quem fez a cada linha (`ator`), ou `null` quando foi o sistema. */
export async function comNomes<T extends { actorId: number | null }>(linhas: T[]): Promise<(T & { ator: string | null })[]> {
  const nomes = await nomesDosAtores(linhas.map((l) => l.actorId));
  return linhas.map((l) => ({ ...l, ator: l.actorId != null ? nomes.get(l.actorId) ?? null : null }));
}

/** Tabelas e atores que de fato aparecem na trilha — alimentam os filtros. */
export async function opcoesDeFiltro(orgId: number, abrangencia: AbrangenciaDaTrilha) {
  const base = condicoesDaConsulta(orgId, abrangencia, {});
  const aud = dbAuditoria();
  const [tabelas, ids] = await Promise.all([
    aud.selectDistinct({ tabela: trilha.tableName }).from(trilha).where(base).orderBy(trilha.tableName),
    aud.selectDistinct({ id: trilha.actorId }).from(trilha).where(base),
  ]);
  const nomes = await nomesDosAtores(ids.map((i) => i.id));
  const atores = [...nomes].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  return { tabelas: tabelas.map((t) => t.tabela), atores };
}

/**
 * Quantas alterações da área do usuário ainda estão na fila, a caminho do
 * banco de auditoria. Com o envio em dia, fica em zero ou some em segundos; se
 * cresce, o envio parou. Consultas à trilha não contam: não são alterações.
 */
export async function aCaminho(orgId: number, escopo: Escopo): Promise<number> {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(auditOutbox).where(and(
    eq(auditOutbox.organizationId, orgId),
    notInArray(auditOutbox.action, ["AUDIT_VIEW", "EXPORT"]),
    condicaoAuditoria(escopo, auditOutbox),
  ));
  return n;
}

/** Histórico de um registro (a ficha do bem, por exemplo), do mais novo ao mais antigo. */
export async function historicoDoRegistro(tabela: string, recordId: number, limite = 50) {
  const linhas = await dbAuditoria()
    .select({
      id: trilha.id, action: trilha.action, changed: trilha.changedFields,
      actorId: trilha.actorId, at: trilha.occurredAt,
    })
    .from(trilha)
    .where(and(eq(trilha.tableName, tabela), eq(trilha.recordId, recordId)))
    .orderBy(desc(trilha.occurredAt), desc(trilha.id)).limit(limite);
  return comNomes(linhas);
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
    // A consulta anterior pode estar ainda na fila ou já no banco de
    // auditoria: olha nos dois, senão a janela falharia nos segundos do envio.
    const [naFila] = await db.select({ id: auditOutbox.id }).from(auditOutbox)
      .where(and(
        eq(auditOutbox.organizationId, s.orgId),
        eq(auditOutbox.action, "AUDIT_VIEW"),
        eq(auditOutbox.actorId, s.userId),
        gt(auditOutbox.occurredAt, desde),
      ))
      .limit(1);
    if (naFila) return false;
    const [naTrilha] = await dbAuditoria().select({ id: trilha.id }).from(trilha)
      .where(and(
        eq(trilha.organizationId, s.orgId),
        eq(trilha.action, "AUDIT_VIEW"),
        eq(trilha.actorId, s.userId),
        gt(trilha.occurredAt, desde),
      ))
      .limit(1);
    if (naTrilha) return false;
  }

  await registrarEvento(db, {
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
  const linhas = await dbAuditoria().select({
    id: trilha.id, quando: trilha.occurredAt, acao: trilha.action,
    actorId: trilha.actorId, ip: trilha.actorIp,
  })
    .from(trilha)
    .where(and(
      eq(trilha.organizationId, orgId),
      inArray(trilha.action, ["AUDIT_VIEW", "EXPORT"]),
    ))
    .orderBy(desc(trilha.occurredAt), desc(trilha.id))
    .limit(limite);
  return comNomes(linhas);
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
