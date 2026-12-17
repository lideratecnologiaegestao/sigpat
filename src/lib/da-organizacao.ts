import "server-only";
import { and, eq, isNull, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "@/db";

/**
 * Confere que um id vindo do formulário é de um registro DESTA organização
 * (e não desativado) antes de usá-lo — como chave estrangeira de um cadastro,
 * destino de uma entrega, pai de um local.
 *
 * O registro principal de cada ação já passa pelo guarda; as chaves de apoio
 * (categoria, local, índice, pessoa que recebe) não passavam, e um id de outra
 * organização era gravado e depois exibido pelos `join` só por id (SEC-13).
 */
type TabelaDaOrganizacao = PgTable & {
  id: PgColumn;
  organizationId: PgColumn;
  deletedAt?: PgColumn;
};

type Leitor = Pick<typeof db, "select">;

export async function existeNaOrganizacao(
  tabela: TabelaDaOrganizacao, id: number | null | undefined, orgId: number, leitor: Leitor = db,
): Promise<boolean> {
  if (id == null) return true;
  if (!Number.isSafeInteger(id) || id <= 0) return false;
  const condicoes: SQL[] = [eq(tabela.id, id), eq(tabela.organizationId, orgId)];
  if (tabela.deletedAt) condicoes.push(isNull(tabela.deletedAt));
  const linhas = await leitor.select({ id: tabela.id }).from(tabela as PgTable).where(and(...condicoes)).limit(1);
  return linhas.length === 1;
}

/**
 * A organização da operação, tirada do contexto da SESSÃO (ou do token) — nunca
 * do formulário. Sem ela a operação de domínio não roda: um `ctx.orgId` nulo
 * gravaria a linha sem dono, ou deixaria o filtro `organization_id = null`
 * casar com nada e a verificação de "linha alterada" passar em branco.
 */
export function orgDoContexto(ctx: { orgId?: number | null }): number {
  const org = ctx.orgId;
  if (org == null || !Number.isSafeInteger(org) || org <= 0) {
    throw new Error("Contexto da organização ausente.");
  }
  return org;
}

/**
 * Operação da PLATAFORMA (criar ou desativar organização, identidade visual
 * global): só o superadministrador. A action já passa por `exigirPlataforma`;
 * a função de domínio confere de novo pelo contexto, para que outra porta de
 * entrada (rota, script, ação nova) não a alcance sem a mesma regra
 * (V2-RBAC-02, 17/12/2026).
 */
export function exigirContextoDaPlataforma(ctx: { isSuperAdmin?: boolean | null }): void {
  if (ctx.isSuperAdmin !== true) {
    throw new Error("Só a administração da plataforma faz esta operação.");
  }
}

/**
 * Confere que um UPDATE/DELETE com `.returning()` mexeu em exatamente uma
 * linha. Zero linhas = o registro não é desta organização, foi desativado ou
 * mudou de estado no meio do caminho (concorrência); dentro de `withAudit` o
 * erro desfaz a transação inteira.
 */
export function exigirUmaLinha<T>(linhas: T[], mensagem = "Registro não encontrado nesta organização."): T {
  if (linhas.length !== 1) throw new Error(mensagem);
  return linhas[0];
}

/** Como `existeNaOrganizacao`, mas recusa com a mensagem dada. */
export async function exigirDaOrganizacao(
  tabela: TabelaDaOrganizacao, id: number | null | undefined, orgId: number,
  mensagem = "Registro não encontrado nesta organização.", leitor: Leitor = db,
): Promise<void> {
  if (!(await existeNaOrganizacao(tabela, id, orgId, leitor))) throw new Error(mensagem);
}

/** Para quem (ou para onde) um item é entregue, emprestado ou reservado. */
export type Destinatario = "person" | "user" | "location" | "department" | "asset";

const NOME_DO_DESTINO: Record<Destinatario, string> = {
  person: "A pessoa", user: "O usuário", location: "O local", department: "O departamento", asset: "O bem",
};

/**
 * Confere o destinatário de uma entrega, empréstimo, reserva ou assento.
 *
 * Até 16/12/2026 a entrega aceitava `person:<id>` de outra organização: o
 * termo de responsabilidade mostrava nome, CPF, telefone e e-mail daquela
 * pessoa, e o sistema ainda lhe mandava o termo por e-mail (SEC-14).
 */
export async function exigirDestinatario(
  leitor: Leitor, orgId: number, tipo: string, id: number | null | undefined,
): Promise<void> {
  const { people, users, locations, departments, assets } = await import("@/db/schema");
  const TABELAS: Record<Destinatario, TabelaDaOrganizacao> = {
    person: people, user: users, location: locations, department: departments, asset: assets,
  };
  const tabela = TABELAS[tipo as Destinatario];
  if (!tabela || !Object.hasOwn(TABELAS, tipo)) throw new Error("Destinatário inválido.");
  if (id == null || !(await existeNaOrganizacao(tabela, id, orgId, leitor))) {
    throw new Error(`${NOME_DO_DESTINO[tipo as Destinatario]} não foi encontrado nesta organização.`);
  }
}
