import "server-only";
import { and, asc, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, statusLabels, categories, assetModels, movements, vehicles, vehicleTrips,
  reservas, inventorySessions, users, consumables, realEstate, maintenances,
} from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import type { SessionPayload } from "@/lib/session";
import { can } from "@/lib/rbac";
import { escopoDe_, condicaoReserva, type Escopo } from "./escopo";
import { computeAlerts } from "./alerts";
import { getOrgSettings } from "./org-settings";

/**
 * O painel é montado por cartões.
 *
 * Cada um declara o que exige para aparecer, e a lista padrão de quem entra
 * pela primeira vez é justamente a dos cartões que ele pode ver — assim o
 * almoxarife abre o sistema e encontra estoque, o tesoureiro encontra
 * contabilidade, e ninguém precisa configurar nada para começar a trabalhar.
 *
 * A trilha de auditoria **não** é cartão. Ela mostra quem alterou o quê, é dado
 * pessoal por natureza e não é informação de trabalho diário: mora em tela
 * própria, com permissão própria e com o acesso registrado.
 */

export type ChaveCartao =
  | "resumo" | "pendencias" | "meus-emprestimos" | "valores"
  | "por-categoria" | "por-situacao" | "movimentacoes"
  | "frota" | "agenda" | "inventario" | "contabil" | "atalhos";

export type DefinicaoCartao = {
  chave: ChaveCartao;
  titulo: string;
  descricao: string;
  largura: "cheia" | "metade";
  /** Sem esta permissão o cartão nem aparece na lista de escolha. */
  permissao?: string;
  /** Cartão de módulo opcional. */
  requer?: "contabil";
  /** Depende de a organização exibir valores. */
  exigeValores?: boolean;
};

export const CARTOES: DefinicaoCartao[] = [
  { chave: "resumo", titulo: "Resumo do patrimônio", largura: "cheia", permissao: "asset:view",
    descricao: "Quantos bens existem, quantos estão em uso, disponíveis e em manutenção." },
  { chave: "pendencias", titulo: "Precisa de você", largura: "cheia",
    descricao: "Devoluções atrasadas, estoque no mínimo, licenças a vencer, manutenção fora do prazo e contratos de aluguel vencendo." },
  { chave: "meus-emprestimos", titulo: "Comigo agora", largura: "metade",
    descricao: "Os bens que estão sob a sua guarda, com a data prevista de devolução." },
  { chave: "valores", titulo: "Valores", largura: "cheia", permissao: "asset:view", exigeValores: true,
    descricao: "Patrimônio total, imóveis e custo de manutenção acumulado." },
  { chave: "por-categoria", titulo: "Bens por categoria", largura: "metade", permissao: "asset:view",
    descricao: "Distribuição dos bens entre as categorias cadastradas." },
  { chave: "por-situacao", titulo: "Bens por situação", largura: "metade", permissao: "asset:view",
    descricao: "Quantos bens em cada status — disponível, em uso, manutenção, baixado." },
  { chave: "movimentacoes", titulo: "Movimentações por mês", largura: "cheia", permissao: "movement:view",
    descricao: "Entradas, saídas e transferências dos últimos seis meses." },
  { chave: "frota", titulo: "Frota", largura: "metade", permissao: "vehicle:view",
    descricao: "Veículos por situação, viagens em andamento e documentos vencidos." },
  { chave: "agenda", titulo: "Próximas reservas", largura: "metade",
    descricao: "O que está reservado para os próximos dias." },
  { chave: "inventario", titulo: "Inventários em andamento", largura: "metade", permissao: "asset:audit",
    descricao: "Sessões de contagem abertas e o andamento de cada uma." },
  { chave: "contabil", titulo: "Contabilidade", largura: "metade", permissao: "contabil:view", requer: "contabil",
    descricao: "Última competência fechada e bens pendentes de dados contábeis." },
  { chave: "atalhos", titulo: "Meus atalhos", largura: "metade",
    descricao: "Links que você mesmo cria para as telas que mais usa." },
];

export const CARTAO_POR_CHAVE = new Map(CARTOES.map((c) => [c.chave, c]));

export type Atalho = { rotulo: string; href: string };
export type PreferenciaPainel = { cartoes: ChaveCartao[]; atalhos: Atalho[] };

/** Cartões que esta pessoa pode ver, na ordem do catálogo. */
export async function cartoesPermitidos(s: SessionPayload): Promise<DefinicaoCartao[]> {
  const settings = await getOrgSettings(s.orgId);
  const saida: DefinicaoCartao[] = [];
  for (const c of CARTOES) {
    if (c.requer === "contabil" && !settings.contabilAtivo) continue;
    if (c.exigeValores && !settings.showValues) continue;
    if (c.permissao && !(await can(s, c.permissao))) continue;
    saida.push(c);
  }
  return saida;
}

/**
 * O painel da pessoa: a escolha dela, ou o padrão do que ela pode ver.
 *
 * A escolha é filtrada de novo contra as permissões a cada leitura — quem
 * perdeu um acesso depois de montar o painel não continua vendo o cartão só
 * porque ele está na preferência salva.
 */
export async function painelDe(s: SessionPayload): Promise<PreferenciaPainel & { padrao: boolean }> {
  const [permitidos, [linha]] = await Promise.all([
    cartoesPermitidos(s),
    db.select({ painel: users.painel }).from(users).where(eq(users.id, s.userId)),
  ]);
  const disponiveis = new Set(permitidos.map((c) => c.chave));
  const escolha = linha?.painel?.cartoes?.filter((c) => disponiveis.has(c as ChaveCartao)) as ChaveCartao[] | undefined;

  return {
    cartoes: escolha?.length ? escolha : permitidos.map((c) => c.chave),
    atalhos: linha?.painel?.atalhos ?? [],
    padrao: !escolha?.length,
  };
}

export async function salvarPainel(ctx: AuditContext, userId: number, pref: Partial<PreferenciaPainel>) {
  return withAudit(ctx, async (tx) => {
    const [atual] = await tx.select({ painel: users.painel }).from(users).where(eq(users.id, userId));
    const painel = { ...(atual?.painel ?? {}), ...pref };
    await tx.update(users)
      .set({ painel, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  });
}

/** Volta ao painel padrão do grupo — apaga a escolha, preserva os atalhos. */
export async function restaurarPainel(ctx: AuditContext, userId: number) {
  return withAudit(ctx, async (tx) => {
    const [atual] = await tx.select({ painel: users.painel }).from(users).where(eq(users.id, userId));
    await tx.update(users)
      .set({ painel: { atalhos: atual?.painel?.atalhos ?? [] }, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(users.id, userId), eq(users.organizationId, ctx.orgId!)));
  });
}

// ------------------------------------------------------------------ conteúdo

export type Barra = { label: string; value: number; color?: string };

export type DadosCartao =
  | { tipo: "resumo"; total: number; emUso: number; disponiveis: number; manutencao: number }
  | { tipo: "pendencias"; grupos: { titulo: string; href: string; itens: { titulo: string; detalhe: string; href: string }[] }[]; total: number }
  | { tipo: "meus-emprestimos"; itens: { id: number; nome: string; etiqueta: string | null; ate: Date | null }[] }
  | { tipo: "valores"; patrimonio: number; imoveis: number; manutencao: number }
  | { tipo: "barras"; dados: Barra[] }
  | { tipo: "frota"; total: number; emViagem: number; manutencao: number; documentosVencidos: number }
  | { tipo: "agenda"; itens: { id: number; item: string; inicio: Date; situacao: string }[] }
  | { tipo: "inventario"; itens: { id: number; nome: string; contados: number; total: number }[] }
  | { tipo: "contabil"; competencia: string | null; pendentes: number }
  | { tipo: "atalhos"; itens: Atalho[] }
  | { tipo: "vazio" };

/**
 * Carrega um cartão. Tudo aqui respeita a abrangência: um número que soma
 * filial alheia não ajuda quem olha e ainda conta o que existe do outro lado.
 */
export async function carregarCartao(
  chave: ChaveCartao, s: SessionPayload, escopo: Escopo, atalhos: Atalho[],
): Promise<DadosCartao> {
  const org = s.orgId;
  const rec = escopoDe_.assets(escopo);

  switch (chave) {
    case "resumo": {
      const [r] = await db.select({
        total: sql<number>`count(*)::int`,
        emUso: sql<number>`count(*) filter (where ${assets.assignedToId} is not null)::int`,
        manutencao: sql<number>`count(*) filter (where ${statusLabels.type} = 'pending')::int`,
      }).from(assets)
        .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
        .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), rec));
      const total = Number(r?.total ?? 0);
      const emUso = Number(r?.emUso ?? 0);
      return { tipo: "resumo", total, emUso, disponiveis: total - emUso, manutencao: Number(r?.manutencao ?? 0) };
    }

    case "pendencias": {
      const a = await computeAlerts(org, escopo);
      const grupos = [
        { titulo: "Devoluções atrasadas", href: "/emprestimos", itens: a.overdueCheckins },
        { titulo: "Estoque no mínimo", href: "/almoxarifado", itens: a.lowStock },
        { titulo: "Licenças a vencer", href: "/licencas", itens: a.expiringLicenses },
        { titulo: "Manutenção atrasada", href: "/manutencao", itens: a.overdueMaintenance },
        { titulo: "Contratos de aluguel", href: "/imoveis", itens: a.contratosDeAluguel },
      ]
        .filter((g) => g.itens.length)
        .map((g) => ({
          titulo: g.titulo, href: g.href,
          itens: g.itens.slice(0, 4).map((i) => ({ titulo: i.title, detalhe: i.detail, href: i.href })),
        }));
      return { tipo: "pendencias", grupos, total: a.total };
    }

    case "meus-emprestimos": {
      const itens = await db.select({
        id: assets.id, nome: assets.name, etiqueta: assets.assetTag, ate: assets.expectedCheckin,
      }).from(assets)
        .where(and(
          eq(assets.organizationId, org), isNull(assets.deletedAt),
          eq(assets.assignedToType, "user"), eq(assets.assignedToId, s.userId),
        ))
        .orderBy(asc(assets.expectedCheckin)).limit(8);
      return { tipo: "meus-emprestimos", itens };
    }

    case "valores": {
      const [r] = await db.select({
        patrimonio: sql<string>`coalesce(sum(${assets.purchaseCost}), 0)`,
      }).from(assets).where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), rec));
      const [i] = await db.select({
        imoveis: sql<string>`coalesce(sum(coalesce(${realEstate.venalValue}, ${realEstate.acquisitionValue})), 0)`,
      }).from(realEstate)
        .where(and(eq(realEstate.organizationId, org), isNull(realEstate.deletedAt), escopoDe_.realEstate(escopo)));
      const [m] = await db.select({
        custo: sql<string>`coalesce(sum(${maintenances.cost}), 0)`,
      }).from(maintenances).where(and(eq(maintenances.organizationId, org), isNull(maintenances.deletedAt)));
      return {
        tipo: "valores",
        patrimonio: Number(r?.patrimonio ?? 0),
        imoveis: Number(i?.imoveis ?? 0),
        manutencao: Number(m?.custo ?? 0),
      };
    }

    case "por-categoria": {
      const linhas = await db.select({ label: categories.name, value: sql<number>`count(*)::int` })
        .from(assets)
        .leftJoin(assetModels, eq(assetModels.id, assets.modelId))
        .leftJoin(categories, eq(categories.id, assetModels.categoryId))
        .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), rec))
        .groupBy(categories.name).orderBy(desc(sql`count(*)`)).limit(8);
      return { tipo: "barras", dados: linhas.map((l) => ({ label: l.label ?? "Sem categoria", value: Number(l.value) })) };
    }

    case "por-situacao": {
      const linhas = await db.select({
        label: statusLabels.name, color: statusLabels.color, value: sql<number>`count(*)::int`,
      }).from(assets)
        .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
        .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), rec))
        .groupBy(statusLabels.name, statusLabels.color).orderBy(desc(sql`count(*)`));
      return {
        tipo: "barras",
        dados: linhas.map((l) => ({ label: l.label ?? "—", color: l.color ?? "#6b7280", value: Number(l.value) })),
      };
    }

    case "movimentacoes": {
      const linhas = await db.select({
        label: sql<string>`to_char(date_trunc('month', ${movements.performedAt}), 'MM/YYYY')`,
        value: sql<number>`count(*)::int`,
      }).from(movements)
        .where(and(
          eq(movements.organizationId, org), isNull(movements.deletedAt),
          sql`${movements.performedAt} > now() - interval '6 months'`,
        ))
        .groupBy(sql`date_trunc('month', ${movements.performedAt})`)
        .orderBy(sql`date_trunc('month', ${movements.performedAt})`);
      return { tipo: "barras", dados: linhas.map((l) => ({ label: l.label, value: Number(l.value) })) };
    }

    case "frota": {
      const recV = escopoDe_.vehicles(escopo);
      const [r] = await db.select({
        total: sql<number>`count(*)::int`,
        manutencao: sql<number>`count(*) filter (where ${vehicles.situacao} = 'manutencao')::int`,
        docs: sql<number>`count(*) filter (where ${vehicles.crlvExpiry} < now() or ${vehicles.insuranceExpiry} < now())::int`,
      }).from(vehicles).where(and(eq(vehicles.organizationId, org), isNull(vehicles.deletedAt), recV));
      const [v] = await db.select({ n: sql<number>`count(*)::int` })
        .from(vehicleTrips)
        .innerJoin(vehicles, eq(vehicles.id, vehicleTrips.vehicleId))
        .where(and(
          eq(vehicleTrips.organizationId, org), isNull(vehicleTrips.deletedAt),
          isNull(vehicleTrips.retornoEm), eq(vehicleTrips.status, "em_andamento"), recV,
        ));
      return {
        tipo: "frota",
        total: Number(r?.total ?? 0),
        emViagem: Number(v?.n ?? 0),
        manutencao: Number(r?.manutencao ?? 0),
        documentosVencidos: Number(r?.docs ?? 0),
      };
    }

    case "agenda": {
      const linhas = await db.select({
        id: reservas.id, itemType: reservas.itemType, itemId: reservas.itemId,
        inicio: reservas.inicio, situacao: reservas.status,
      }).from(reservas)
        .where(and(
          eq(reservas.organizationId, org), isNull(reservas.deletedAt),
          gte(reservas.inicio, new Date()),
          inArray(reservas.status, ["solicitada", "confirmada"]),
          condicaoReserva(escopo),
        ))
        .orderBy(asc(reservas.inicio)).limit(6);

      // Um nome por tipo, numa consulta só por tipo — não uma por linha.
      const idsDeBens = linhas.filter((l) => l.itemType === "asset").map((l) => l.itemId);
      const nomes = new Map<string, string>();
      if (idsDeBens.length) {
        for (const b of await db.select({ id: assets.id, nome: assets.name }).from(assets)
          .where(and(eq(assets.organizationId, org), inArray(assets.id, idsDeBens)))) {
          nomes.set(`asset:${b.id}`, b.nome);
        }
      }
      return {
        tipo: "agenda",
        itens: linhas.map((l) => ({
          id: l.id,
          item: nomes.get(`${l.itemType}:${l.itemId}`) ?? `${l.itemType} #${l.itemId}`,
          inicio: l.inicio,
          situacao: l.situacao,
        })),
      };
    }

    case "inventario": {
      const linhas = await db.select({
        id: inventorySessions.id, nome: inventorySessions.name,
        contados: sql<number>`(select count(*)::int from inventory_counts c where c.session_id = ${inventorySessions.id} and c.deleted_at is null)`,
        total: sql<number>`(select count(*)::int from assets a where a.organization_id = ${org} and a.deleted_at is null)`,
      }).from(inventorySessions)
        .where(and(
          eq(inventorySessions.organizationId, org), isNull(inventorySessions.deletedAt),
          // "aberta" abrange contagem em campo e conciliação: as duas ainda
          // pedem trabalho de alguém.
          inArray(inventorySessions.status, ["counting", "reconciling"]),
        ))
        .orderBy(desc(inventorySessions.id)).limit(5);
      return { tipo: "inventario", itens: linhas.map((l) => ({ ...l, contados: Number(l.contados), total: Number(l.total) })) };
    }

    case "contabil": {
      const [ultima] = await db.select({ competencia: sql<string>`max(competencia)` })
        .from(sql`fechamentos`).where(sql`organization_id = ${org} and deleted_at is null`);
      const [p] = await db.select({ n: sql<number>`count(*)::int` }).from(assets)
        .where(and(
          eq(assets.organizationId, org), isNull(assets.deletedAt), rec,
          sql`(${assets.contaContabilId} is null or ${assets.purchaseCost} is null)`,
        ));
      return { tipo: "contabil", competencia: ultima?.competencia ?? null, pendentes: Number(p?.n ?? 0) };
    }

    case "atalhos":
      return { tipo: "atalhos", itens: atalhos };

    default:
      return { tipo: "vazio" };
  }
}

/** Contagem de consumíveis abaixo do mínimo — usada no cartão de resumo do estoque. */
export async function estoqueCritico(org: number, escopo: Escopo) {
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(consumables)
    .where(and(
      eq(consumables.organizationId, org), isNull(consumables.deletedAt),
      sql`${consumables.qty} <= ${consumables.minQty}`,
      escopoDe_.consumables(escopo),
    ));
  return Number(r?.n ?? 0);
}

