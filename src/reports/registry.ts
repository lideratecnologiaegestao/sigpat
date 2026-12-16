import "server-only";
import { and, eq, isNull, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, statusLabels, locations, departments, users, consumables, licenses, licenseSeats,
  maintenances, people,
} from "@/db/schema";
import { escopoDe_, condicaoManutencao, type Escopo } from "@/modules/escopo";
import { dbAuditoria } from "@/db/auditoria";
import { trilha, abrangenciaDaTrilha, condicoesDaConsulta, comNomes } from "@/modules/auditoria";

export type Column = { key: string; label: string };
export type ReportResult = { columns: Column[]; rows: Record<string, unknown>[] };
export type ReportDef = {
  key: string; label: string; description: string;
  /**
   * Permissão exigida. Quase todo relatório se contenta com `report:view`; o da
   * trilha não, porque expõe quem fez o quê, de qual endereço e a que horas —
   * e exportar isso é levar dado pessoal para fora do sistema.
   */
  permissao?: string;
  /**
   * Colunas que carregam dinheiro. A tela e o CSV as formatam no padrão
   * brasileiro; o XLSX guarda o número e aplica a máscara, para a planilha
   * continuar somando.
   */
  moeda?: string[];
  /** `escopo` recorta o relatório à área do grupo de quem pede. */
  run: (org: number, escopo?: Escopo) => Promise<ReportResult>;
};

const fmt = (d: unknown) => (d ? new Date(d as string).toLocaleString("pt-BR") : "");

export const REPORTS: Record<string, ReportDef> = {
  "inventario-geral": {
    key: "inventario-geral", label: "Inventário geral", description: "Todos os ativos com status e localização.",
    run: async (org, escopo) => {
      const rows = await db.select({
        Etiqueta: assets.assetTag, Nome: assets.name, Serie: assets.serial,
        Status: statusLabels.name, Local: locations.name, Departamento: departments.name,
      }).from(assets)
        .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
        .leftJoin(locations, eq(locations.id, assets.locationId))
        .leftJoin(departments, eq(departments.id, assets.departmentId))
        .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), escopo ? escopoDe_.assets(escopo) : undefined));
      return { columns: [
        { key: "Etiqueta", label: "Etiqueta" }, { key: "Nome", label: "Nome" }, { key: "Serie", label: "Série" },
        { key: "Status", label: "Status" }, { key: "Local", label: "Local" }, { key: "Departamento", label: "Departamento" },
      ], rows };
    },
  },
  "ativos-por-pessoa": {
    key: "ativos-por-pessoa", label: "Ativos por pessoa", description: "O que cada colaborador tem sob guarda.",
    run: async (org, escopo) => {
      const rows = await db.select({
        Responsavel: users.name, Etiqueta: assets.assetTag, Ativo: assets.name, Desde: assets.lastCheckout,
      }).from(assets)
        .innerJoin(users, and(eq(assets.assignedToType, "user"), eq(users.id, assets.assignedToId)))
        .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), escopo ? escopoDe_.assets(escopo) : undefined));
      return { columns: [
        { key: "Responsavel", label: "Responsável" }, { key: "Etiqueta", label: "Etiqueta" },
        { key: "Ativo", label: "Ativo" }, { key: "Desde", label: "Desde" },
      ], rows: rows.map((r) => ({ ...r, Desde: fmt(r.Desde) })) };
    },
  },
  "emprestimos": {
    key: "emprestimos", label: "Empréstimos por pessoa", description: "Bens sob responsabilidade de pessoas (porte/empréstimo).",
    run: async (org, escopo) => {
      const rows = await db.select({
        Pessoa: people.name, Etiqueta: assets.assetTag, Bem: assets.name, Desde: assets.lastCheckout, Devolucao: assets.expectedCheckin,
      }).from(assets)
        .innerJoin(people, and(eq(assets.assignedToType, "person"), eq(people.id, assets.assignedToId), eq(people.organizationId, assets.organizationId)))
        .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), escopo ? escopoDe_.assets(escopo) : undefined));
      return { columns: [
        { key: "Pessoa", label: "Pessoa" }, { key: "Etiqueta", label: "Etiqueta" }, { key: "Bem", label: "Bem" },
        { key: "Desde", label: "Desde" }, { key: "Devolucao", label: "Devolução prevista" },
      ], rows: rows.map((r) => ({ ...r, Desde: fmt(r.Desde), Devolucao: fmt(r.Devolucao) })) };
    },
  },
  "estoque-baixo": {
    key: "estoque-baixo", label: "Almoxarifado — estoque baixo", description: "Consumíveis no mínimo ou abaixo.",
    run: async (org, escopo) => {
      const rows = await db.select({
        Item: consumables.name, Saldo: consumables.qty, Minimo: consumables.minQty, Unidade: consumables.unit,
      }).from(consumables)
        .where(and(eq(consumables.organizationId, org), isNull(consumables.deletedAt), escopo ? escopoDe_.consumables(escopo) : undefined, sql`${consumables.qty} <= ${consumables.minQty}`));
      return { columns: [
        { key: "Item", label: "Item" }, { key: "Saldo", label: "Saldo" }, { key: "Minimo", label: "Mínimo" }, { key: "Unidade", label: "Unidade" },
      ], rows };
    },
  },
  "licencas": {
    key: "licencas", label: "Licenças — conformidade", description: "Assentos usados/total e vencimento.",
    run: async (org) => {
      const rows = await db.select({
        Licenca: licenses.name, Total: licenses.seats,
        Usados: sql<number>`count(${licenseSeats.assignedToId})`, Vencimento: licenses.expirationDate,
      }).from(licenses)
        .leftJoin(licenseSeats, and(eq(licenseSeats.licenseId, licenses.id), isNull(licenseSeats.deletedAt)))
        .where(and(eq(licenses.organizationId, org), isNull(licenses.deletedAt)))
        .groupBy(licenses.id);
      return { columns: [
        { key: "Licenca", label: "Licença" }, { key: "Total", label: "Assentos" },
        { key: "Usados", label: "Usados" }, { key: "Vencimento", label: "Vencimento" },
      ], rows: rows.map((r) => ({ ...r, Usados: Number(r.Usados), Vencimento: fmt(r.Vencimento) })) };
    },
  },
  "manutencoes": {
    key: "manutencoes", label: "Manutenções", description: "Ordens de manutenção e custos.",
    moeda: ["Custo"],
    run: async (org, escopo) => {
      const rows = await db.select({
        Titulo: maintenances.title, Ativo: assets.name, Tipo: maintenances.maintenanceType,
        Situacao: maintenances.status, Custo: maintenances.cost,
      }).from(maintenances)
        .leftJoin(assets, and(eq(maintenances.itemType, "asset"), eq(assets.id, maintenances.itemId), eq(assets.organizationId, maintenances.organizationId)))
        .where(and(eq(maintenances.organizationId, org), isNull(maintenances.deletedAt), escopo ? condicaoManutencao(escopo) : undefined));
      return { columns: [
        { key: "Titulo", label: "Título" }, { key: "Ativo", label: "Ativo" }, { key: "Tipo", label: "Tipo" },
        { key: "Situacao", label: "Situação" }, { key: "Custo", label: "Custo (R$)" },
      ], rows };
    },
  },
  "auditoria": {
    key: "auditoria", label: "Auditoria", description: "Últimos 500 eventos da trilha.",
    permissao: "audit:view",
    run: async (org, escopo) => {
      // A trilha mora no banco de auditoria; o recorte e os nomes vêm do principal.
      const ids = escopo ? await abrangenciaDaTrilha(org, escopo) : null;
      const linhas = await comNomes(await dbAuditoria().select({
        Quando: trilha.occurredAt, Acao: trilha.action, Tabela: trilha.tableName,
        Registro: trilha.recordId, actorId: trilha.actorId, IP: trilha.actorIp,
      }).from(trilha)
        .where(condicoesDaConsulta(org, ids, {}))
        .orderBy(desc(trilha.occurredAt), desc(trilha.id)).limit(500));
      const rows = linhas.map((l) => ({
        Quando: l.Quando, Acao: l.Acao, Tabela: l.Tabela, Registro: l.Registro, Ator: l.ator, IP: l.IP,
      }));
      return { columns: [
        { key: "Quando", label: "Quando" }, { key: "Acao", label: "Ação" }, { key: "Tabela", label: "Tabela" },
        { key: "Registro", label: "Registro" }, { key: "Ator", label: "Ator" }, { key: "IP", label: "IP" },
      ], rows: rows.map((r) => ({ ...r, Quando: fmt(r.Quando), Ator: r.Ator ?? "sistema" })) };
    },
  },
};

export function getReport(key: string): ReportDef | null {
  // só as chaves do próprio registro: `constructor`, `toString`, `__proto__`
  // vinham do protótipo e quebravam a rota com erro 500
  return Object.hasOwn(REPORTS, key) ? REPORTS[key] : null;
}
