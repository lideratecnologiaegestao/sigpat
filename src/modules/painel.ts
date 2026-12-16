import "server-only";
import { and, asc, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, statusLabels, categories, assetModels, movements, vehicles, vehicleTrips,
  reservas, users, consumables, realEstate, maintenances, roles, userRoles,
} from "@/db/schema";
import { PERFIL_POR_SLUG } from "@/db/perfis";
import { PERFIL_TV } from "@/lib/modo-tv";
import { withAudit, type AuditContext } from "@/db/context";
import type { SessionPayload } from "@/lib/session";
import { can } from "@/lib/rbac";
import { escopoDe_, condicaoReserva, condicaoManutencao, type Escopo } from "./escopo";
import * as setores from "./painel-setores";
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
  | "frota" | "agenda" | "inventario" | "contabil" | "atalhos"
  // PERF-07: os cartões dos setores
  | "movimentacoes-agora" | "emprestimos-atrasados" | "sem-responsavel" | "garantias"
  | "viagens-atrasadas" | "documentos-vencendo" | "consumo-frota" | "multas-sem-condutor"
  | "licencas" | "saude-sistema" | "contabil-posicao" | "baixas" | "por-setor";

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
  /** Para onde o título do cartão leva. */
  link?: { href: string; texto: string };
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

  // ---- Patrimônio
  { chave: "movimentacoes-agora", titulo: "Movimentações agora", largura: "metade", permissao: "movement:view",
    link: { href: "/movimentacoes", texto: "Ver todas" },
    descricao: "As últimas entregas, devoluções e transferências, mais recentes primeiro." },
  { chave: "emprestimos-atrasados", titulo: "Empréstimos atrasados", largura: "metade", permissao: "asset:view",
    link: { href: "/emprestimos", texto: "Empréstimos" },
    descricao: "Bens que já deviam ter voltado, do atraso maior para o menor." },
  { chave: "sem-responsavel", titulo: "Bens sem responsável", largura: "metade", permissao: "asset:view",
    link: { href: "/ativos", texto: "Ver bens" },
    descricao: "Bens que não estão com ninguém e não têm setor — ninguém responde por eles." },
  { chave: "garantias", titulo: "Garantias vencendo", largura: "metade", permissao: "asset:view",
    link: { href: "/ativos", texto: "Ver bens" },
    descricao: "Garantias que terminam nos próximos 60 dias." },
  // ---- Frota
  { chave: "viagens-atrasadas", titulo: "Viagens atrasadas", largura: "metade", permissao: "trip:view",
    link: { href: "/frota", texto: "Frota" },
    descricao: "Veículos que passaram da hora prevista de voltar." },
  { chave: "documentos-vencendo", titulo: "Documentos e seguro", largura: "metade", permissao: "vehicle:view",
    link: { href: "/frota", texto: "Frota" },
    descricao: "Licenciamento, seguro e documentos vencidos ou vencendo em 30 dias." },
  { chave: "consumo-frota", titulo: "Consumo da frota no mês", largura: "metade", permissao: "vehicle:view",
    exigeValores: true, link: { href: "/frota", texto: "Frota" },
    descricao: "Km rodados, combustível, custo por km e km por litro do mês." },
  { chave: "multas-sem-condutor", titulo: "Multas sem condutor indicado", largura: "metade", permissao: "fine:view",
    link: { href: "/frota", texto: "Frota" },
    descricao: "Multas cujo condutor ainda não foi indicado, pelo vencimento." },
  // ---- TI
  { chave: "licencas", titulo: "Licenças", largura: "metade", permissao: "license:view",
    link: { href: "/licencas", texto: "Licenças" },
    descricao: "Assentos em uso e licenças vencidas ou vencendo em 60 dias." },
  { chave: "saude-sistema", titulo: "Saúde do sistema", largura: "metade", permissao: "org:manage",
    descricao: "Fila da trilha de auditoria, alarmes e webhooks com falha nas últimas 24 horas." },
  // ---- Contabilidade e executivo
  { chave: "contabil-posicao", titulo: "Posição contábil", largura: "metade", permissao: "contabil:view",
    requer: "contabil", exigeValores: true, link: { href: "/contabil", texto: "Painel contábil" },
    descricao: "Valor contábil e depreciação da última competência fechada." },
  { chave: "baixas", titulo: "Baixas e perdas", largura: "metade", permissao: "asset:view",
    link: { href: "/ativos", texto: "Ver bens" },
    descricao: "Bens baixados e os não encontrados no último inventário encerrado." },
  { chave: "por-setor", titulo: "Bens por setor", largura: "metade", permissao: "asset:view",
    link: { href: "/ativos", texto: "Ver bens" },
    descricao: "Os setores com mais bens — o ranking do patrimônio em uso." },
];

export const CARTAO_POR_CHAVE = new Map(CARTOES.map((c) => [c.chave, c]));

/**
 * O conjunto pronto de cada perfil (`docs/21` §7.1). Quem tem mais de um perfil
 * recebe a união, na ordem desta tabela; o que a pessoa não pode ver cai fora
 * na leitura, como em qualquer painel.
 */
const EXECUTIVO: ChaveCartao[] = ["valores", "baixas", "frota", "por-setor", "resumo", "pendencias"];
export const PAINEL_DO_PERFIL: Record<string, ChaveCartao[]> = {
  ti: ["por-situacao", "por-categoria", "licencas", "garantias", "saude-sistema", "pendencias"],
  gestor: ["resumo", "pendencias", "movimentacoes-agora", "emprestimos-atrasados", "inventario",
    "sem-responsavel", "garantias", "valores"],
  operador: ["resumo", "pendencias", "movimentacoes-agora", "emprestimos-atrasados", "inventario",
    "sem-responsavel", "agenda"],
  "comissao-inventario": ["inventario", "sem-responsavel", "resumo", "por-situacao"],
  "gestor-frota": ["frota", "viagens-atrasadas", "documentos-vencendo", "consumo-frota",
    "multas-sem-condutor", "agenda"],
  contador: ["valores", "contabil-posicao", "contabil", "baixas"],
  auditor: EXECUTIVO,
  admin: EXECUTIVO,
  "super-admin": EXECUTIVO,
  condutor: ["frota", "agenda", "meus-emprestimos"],
  colaborador: ["meus-emprestimos", "agenda", "atalhos"],
  // Só contagens: quem passa na frente da TV não vê nome, tombamento nem valor.
  "painel-tv": ["resumo", "por-situacao", "por-categoria", "frota"],
};
const ORDEM_DOS_PERFIS = Object.keys(PAINEL_DO_PERFIL);
const NOME_DE_SISTEMA: Record<string, string> = { admin: "Administrador", "super-admin": "Super-Admin" };

/** Os perfis da pessoa nesta organização (pelo slug do papel), na ordem da tabela. */
export async function perfisDe(s: SessionPayload): Promise<string[]> {
  const linhas = await db.selectDistinct({ slug: roles.slug }).from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(and(eq(userRoles.userId, s.userId), isNull(userRoles.deletedAt),
      eq(roles.organizationId, s.orgId), isNull(roles.deletedAt)));
  const slugs = new Set(linhas.map((l) => l.slug));
  if (s.isSuperAdmin) slugs.add("super-admin");
  return ORDEM_DOS_PERFIS.filter((p) => slugs.has(p));
}

/**
 * É a conta de uma TV (PERF-09)? Basta ter o papel `painel-tv`: a conta da TV
 * não é de uma pessoa, e quem a tem fica presa ao modo TV. Super-Admin nunca.
 */
export async function ehContaDeTv(s: SessionPayload): Promise<boolean> {
  if (s.isSuperAdmin) return false;
  const [linha] = await db.select({ id: userRoles.id }).from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(and(eq(userRoles.userId, s.userId), isNull(userRoles.deletedAt), eq(roles.organizationId, s.orgId),
      eq(roles.slug, PERFIL_TV), isNull(roles.deletedAt)))
    .limit(1);
  return !!linha;
}

export const nomeDoPerfil = (slug: string) => PERFIL_POR_SLUG.get(slug)?.nome ?? NOME_DE_SISTEMA[slug] ?? slug;

/** O conjunto dos perfis, sem repetir, limitado ao que a pessoa pode ver. */
export function conjuntoDosPerfis(perfis: string[], permitidos: ChaveCartao[]): ChaveCartao[] {
  const pode = new Set(permitidos);
  return [...new Set(perfis.flatMap((p) => PAINEL_DO_PERFIL[p] ?? []))].filter((c) => pode.has(c));
}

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
export async function painelDe(s: SessionPayload): Promise<PreferenciaPainel & { padrao: boolean; perfis: string[] }> {
  const [permitidos, perfis, [linha]] = await Promise.all([
    cartoesPermitidos(s),
    perfisDe(s),
    db.select({ painel: users.painel }).from(users).where(eq(users.id, s.userId)),
  ]);
  const chaves = permitidos.map((c) => c.chave);
  const disponiveis = new Set(chaves);
  const escolha = linha?.painel?.cartoes?.filter((c) => disponiveis.has(c as ChaveCartao)) as ChaveCartao[] | undefined;
  // Sem escolha própria: o conjunto do perfil; sem perfil conhecido, tudo o que pode ver.
  const doPerfil = conjuntoDosPerfis(perfis, chaves);

  return {
    cartoes: escolha?.length ? escolha : doPerfil.length ? doPerfil : chaves,
    atalhos: linha?.painel?.atalhos ?? [],
    padrao: !escolha?.length,
    perfis: doPerfil.length ? perfis : [],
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

/** "Usar o painel do meu perfil": apaga a escolha (o padrão volta a ser o do perfil), preserva os atalhos. */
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
  | { tipo: "frota"; total: number; disponiveis: number; emViagem: number; manutencao: number; documentosVencidos: number }
  | { tipo: "agenda"; itens: { id: number; item: string; inicio: Date; situacao: string }[] }
  | { tipo: "inventario"; itens: { id: number; nome: string; contados: number; total: number }[] }
  | { tipo: "contabil"; competencia: string | null; pendentes: number }
  | { tipo: "atalhos"; itens: Atalho[] }
  | setores.Lista
  | { tipo: "vazio" };

/**
 * Carrega um cartão. Tudo aqui respeita a abrangência: um número que soma
 * filial alheia não ajuda quem olha e ainda conta o que existe do outro lado.
 */
/**
 * Todos os cartões do painel, carregados juntos: um cartão lento não segura os
 * outros. Usado pelo painel e pelo modo TV.
 */
export async function carregarPainel(s: SessionPayload, escopo: Escopo, painel: PreferenciaPainel) {
  const cartoes = await Promise.all(
    painel.cartoes.map(async (chave) => {
      const def = CARTAO_POR_CHAVE.get(chave);
      if (!def) return null;
      return { def, dados: await carregarCartao(chave, s, escopo, painel.atalhos) };
    }),
  );
  return cartoes.filter((c) => c !== null);
}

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
      }).from(maintenances)
        .where(and(eq(maintenances.organizationId, org), isNull(maintenances.deletedAt), condicaoManutencao(escopo)));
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
        .leftJoin(assets, and(eq(movements.itemType, "asset"), eq(assets.id, movements.itemId), eq(assets.organizationId, movements.organizationId)))
        .where(and(
          eq(movements.organizationId, org), isNull(movements.deletedAt),
          sql`${movements.performedAt} > now() - interval '6 months'`,
          setores.condicaoMovimentacoes(escopo),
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
        disponiveis: sql<number>`count(*) filter (where ${vehicles.situacao} = 'disponivel')::int`,
        docs: sql<number>`count(*) filter (where ${vehicles.crlvExpiry} < now() or ${vehicles.insuranceExpiry} < now())::int`,
      }).from(vehicles)
        .where(and(eq(vehicles.organizationId, org), isNull(vehicles.deletedAt), sql`${vehicles.situacao} <> 'baixado'`, recV));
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
        disponiveis: Number(r?.disponiveis ?? 0),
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

    case "inventario":
      return { tipo: "inventario", itens: await setores.inventariosEmAndamento(org, escopo) };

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

    case "movimentacoes-agora": return setores.movimentacoesAgora(org, escopo);
    case "emprestimos-atrasados": return setores.emprestimosAtrasados(org, escopo);
    case "sem-responsavel": return setores.semResponsavel(org, escopo);
    case "garantias": return setores.garantiasVencendo(org, escopo);
    case "viagens-atrasadas": return setores.viagensAtrasadas(org, escopo);
    case "documentos-vencendo": return setores.documentosVencendo(org, escopo);
    case "consumo-frota": return setores.consumoDaFrota(org, escopo);
    case "multas-sem-condutor": return setores.multasSemCondutor(org, escopo);
    case "licencas": return setores.licencasEmUso(org);
    case "saude-sistema": return setores.saudeDoSistema(org);
    case "contabil-posicao": return setores.posicaoContabil(org, escopo);
    case "baixas": return setores.baixasEPerdas(org, escopo);
    case "por-setor": return setores.bensPorSetor(org, escopo);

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

