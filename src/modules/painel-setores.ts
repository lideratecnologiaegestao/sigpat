import "server-only";
import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, max, min, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, statusLabels, departments, movements, vehicles, vehicleTrips, vehicleFuelings,
  vehicleFines, vehicleDocs, vehicleInsurances, licenses, licenseSeats, inventorySessions,
  inventoryCounts, bemCompetencias, fechamentos, auditOutbox, notifications, webhookDeliveries,
} from "@/db/schema";
import { formatBRL, formatDate, formatDateTime, formatInteiro, formatValor } from "@/lib/utils";
import { escopoDe_, type Escopo } from "./escopo";
import { getOrgSettings } from "./org-settings";
import { ALARME_FILA_SEGUNDOS, TIPO_ALARME_FILA } from "./alarme-auditoria";

/**
 * Os cartões dos setores (PERF-07, `docs/21` §7.1): Patrimônio, Frota, TI,
 * Contabilidade e o executivo.
 *
 * Cada função devolve um formato genérico — números e/ou uma lista curta — para
 * que um cartão novo não precise de componente novo. E cada uma recebe a
 * abrangência: um número que soma a filial alheia conta o que existe do outro
 * lado, e é justamente isso que o recorte esconde.
 */

export type Numero = { rotulo: string; valor: string; dica?: string; alerta?: boolean };
export type ItemLista = { titulo: string; detalhe?: string; href?: string; alerta?: boolean };
export type Lista = { tipo: "lista"; resumo?: Numero[]; itens: ItemLista[]; total: number; vazio: string };
export type Barras = { tipo: "barras"; dados: { label: string; value: number; color?: string }[] };

const DIA = 24 * 3600 * 1000;
const LIMITE = 6;

const lista = (itens: ItemLista[], total: number, vazio: string, resumo?: Numero[]): Lista =>
  ({ tipo: "lista", itens: itens.slice(0, LIMITE), total, vazio, resumo });

/**
 * Movimentação do bem fora do alcance não aparece; as de outros cadastros (estoque, licença), que
 * não têm local, só para quem enxerga a organização inteira.
 */
export function condicaoMovimentacoes(escopo: Escopo) {
  if (escopo.irrestrito) return undefined;
  return and(eq(movements.itemType, "asset"), escopoDe_.assets(escopo) ?? sql`true`);
}

const ROTULO_MOVIMENTO: Record<string, string> = {
  checkout: "Entrega", checkin: "Devolução", transfer: "Transferência", entry: "Entrada",
  exit: "Saída", adjust: "Ajuste", dispose: "Baixa",
};

// ------------------------------------------------------------- Patrimônio

export async function movimentacoesAgora(org: number, escopo: Escopo): Promise<Lista> {
  const linhas = await db.select({
    id: movements.id, tipo: movements.movementType, itemType: movements.itemType, itemId: movements.itemId,
    em: movements.performedAt, nome: assets.name, etiqueta: assets.assetTag,
  }).from(movements)
    .leftJoin(assets, and(eq(movements.itemType, "asset"), eq(assets.id, movements.itemId), eq(assets.organizationId, movements.organizationId)))
    .where(and(eq(movements.organizationId, org), isNull(movements.deletedAt), condicaoMovimentacoes(escopo)))
    .orderBy(desc(movements.performedAt), desc(movements.id)).limit(LIMITE);
  return lista(linhas.map((l) => ({
    titulo: `${ROTULO_MOVIMENTO[l.tipo] ?? l.tipo} · ${l.nome ?? `${l.itemType} #${l.itemId}`}`,
    detalhe: [l.etiqueta, formatDateTime(l.em)].filter(Boolean).join(" · "),
    href: l.itemType === "asset" ? `/ativos/${l.itemId}` : "/movimentacoes",
  })), linhas.length, "Nenhuma movimentação registrada ainda.");
}

export async function emprestimosAtrasados(org: number, escopo: Escopo): Promise<Lista> {
  const onde = and(
    eq(assets.organizationId, org), isNull(assets.deletedAt), isNotNull(assets.assignedToId),
    lt(assets.expectedCheckin, new Date()), escopoDe_.assets(escopo),
  );
  const [linhas, [n]] = await Promise.all([
    db.select({ id: assets.id, nome: assets.name, etiqueta: assets.assetTag, ate: assets.expectedCheckin })
      .from(assets).where(onde).orderBy(asc(assets.expectedCheckin)).limit(LIMITE),
    db.select({ n: sql<number>`count(*)::int` }).from(assets).where(onde),
  ]);
  return lista(linhas.map((l) => ({
    titulo: l.nome, detalhe: [l.etiqueta, `devolver até ${formatDate(l.ate)}`].filter(Boolean).join(" · "),
    href: `/ativos/${l.id}`, alerta: true,
  })), Number(n?.n ?? 0), "Nenhuma devolução atrasada.");
}

/** Não está com ninguém e não tem setor: ninguém responde por ele. Os baixados não contam. */
export async function semResponsavel(org: number, escopo: Escopo): Promise<Lista> {
  const onde = and(
    eq(assets.organizationId, org), isNull(assets.deletedAt),
    isNull(assets.assignedToId), isNull(assets.departmentId),
    sql`coalesce(${statusLabels.type}::text, '') <> 'archived'`,
    escopoDe_.assets(escopo),
  );
  const [linhas, [n]] = await Promise.all([
    db.select({ id: assets.id, nome: assets.name, etiqueta: assets.assetTag })
      .from(assets).leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
      .where(onde).orderBy(desc(assets.id)).limit(LIMITE),
    db.select({ n: sql<number>`count(*)::int` })
      .from(assets).leftJoin(statusLabels, eq(statusLabels.id, assets.statusId)).where(onde),
  ]);
  return lista(linhas.map((l) => ({ titulo: l.nome, detalhe: l.etiqueta ?? "sem tombamento", href: `/ativos/${l.id}` })),
    Number(n?.n ?? 0), "Todo bem está com alguém ou tem setor.");
}

/** Garantia que termina nos próximos 60 dias (compra + meses de garantia). */
export async function garantiasVencendo(org: number, escopo: Escopo): Promise<Lista> {
  const fim = sql<Date>`(${assets.purchaseDate} + make_interval(months => ${assets.warrantyMonths}))`;
  const onde = and(
    eq(assets.organizationId, org), isNull(assets.deletedAt),
    isNotNull(assets.purchaseDate), isNotNull(assets.warrantyMonths),
    sql`${fim} between now() and now() + interval '60 days'`,
    escopoDe_.assets(escopo),
  );
  const [linhas, [n]] = await Promise.all([
    db.select({ id: assets.id, nome: assets.name, etiqueta: assets.assetTag, fim })
      .from(assets).where(onde).orderBy(asc(fim)).limit(LIMITE),
    db.select({ n: sql<number>`count(*)::int` }).from(assets).where(onde),
  ]);
  return lista(linhas.map((l) => ({
    titulo: l.nome, detalhe: [l.etiqueta, `garantia até ${formatDate(l.fim)}`].filter(Boolean).join(" · "),
    href: `/ativos/${l.id}`,
  })), Number(n?.n ?? 0), "Nenhuma garantia termina nos próximos 60 dias.");
}

/**
 * Andamento das contagens abertas, contado sobre os itens esperados que estão
 * na área de quem olha. "Conferido" é o que foi achado; o que apareceu sem ser
 * esperado não entra na conta.
 */
export async function inventariosEmAndamento(org: number, escopo: Escopo) {
  const linhas = await db.select({
    id: inventorySessions.id, nome: inventorySessions.name,
    contados: sql<number>`count(*) filter (where ${inventoryCounts.status} = 'found')::int`,
    total: sql<number>`count(*) filter (where ${inventoryCounts.status} <> 'unexpected')::int`,
  }).from(inventorySessions)
    .innerJoin(inventoryCounts, and(
      eq(inventoryCounts.sessionId, inventorySessions.id), isNull(inventoryCounts.deletedAt),
      eq(inventoryCounts.itemType, "asset"),
    ))
    .innerJoin(assets, eq(assets.id, inventoryCounts.itemId))
    .where(and(
      eq(inventorySessions.organizationId, org), isNull(inventorySessions.deletedAt),
      // contagem em campo e conciliação: as duas ainda pedem trabalho de alguém
      inArray(inventorySessions.status, ["counting", "reconciling"]),
      escopoDe_.assets(escopo),
    ))
    .groupBy(inventorySessions.id, inventorySessions.name)
    .orderBy(desc(inventorySessions.id)).limit(5);
  return linhas.map((l) => ({ ...l, contados: Number(l.contados), total: Number(l.total) }));
}

// ------------------------------------------------------------------ Frota

export async function viagensAtrasadas(org: number, escopo: Escopo): Promise<Lista> {
  const onde = and(
    eq(vehicleTrips.organizationId, org), isNull(vehicleTrips.deletedAt),
    eq(vehicleTrips.status, "em_andamento"), isNull(vehicleTrips.retornoEm),
    lt(vehicleTrips.previsaoRetorno, new Date()), escopoDe_.vehicles(escopo),
  );
  const [linhas, [n]] = await Promise.all([
    db.select({
      vid: vehicles.id, placa: vehicles.plate, modelo: vehicles.model,
      condutor: vehicleTrips.condutorNome, previsao: vehicleTrips.previsaoRetorno, destino: vehicleTrips.destino,
    }).from(vehicleTrips).innerJoin(vehicles, eq(vehicles.id, vehicleTrips.vehicleId))
      .where(onde).orderBy(asc(vehicleTrips.previsaoRetorno)).limit(LIMITE),
    db.select({ n: sql<number>`count(*)::int` })
      .from(vehicleTrips).innerJoin(vehicles, eq(vehicles.id, vehicleTrips.vehicleId)).where(onde),
  ]);
  return lista(linhas.map((l) => ({
    titulo: [l.placa, l.modelo].filter(Boolean).join(" · "),
    detalhe: [l.condutor, l.destino, `voltaria ${formatDateTime(l.previsao)}`].filter(Boolean).join(" · "),
    href: `/frota/${l.vid}`, alerta: true,
  })), Number(n?.n ?? 0), "Nenhuma viagem passou da hora de voltar.");
}

/**
 * Documento e seguro vencidos ou vencendo em 30 dias. De cada documento conta
 * só o mais recente do veículo: a apólice renovada não deixa a antiga gritando.
 */
export async function documentosVencendo(org: number, escopo: Escopo): Promise<Lista> {
  const limite = new Date(Date.now() + 30 * DIA);
  // Dentro de sql`` a data vai como texto: o driver não serializa Date cru ali.
  const ate = sql`${limite.toISOString()}::timestamptz`;
  const recV = escopoDe_.vehicles(escopo);
  const ativo = and(eq(vehicles.organizationId, org), isNull(vehicles.deletedAt), ne(vehicles.situacao, "baixado"), recV);

  const [doCadastro, docs, apolices] = await Promise.all([
    db.select({ vid: vehicles.id, placa: vehicles.plate, crlv: vehicles.crlvExpiry, seguro: vehicles.insuranceExpiry })
      .from(vehicles).where(and(ativo, sql`(${vehicles.crlvExpiry} <= ${ate} or ${vehicles.insuranceExpiry} <= ${ate})`)),
    db.select({ vid: vehicles.id, placa: vehicles.plate, tipo: vehicleDocs.tipo, ate: max(vehicleDocs.validoAte) })
      .from(vehicleDocs).innerJoin(vehicles, eq(vehicles.id, vehicleDocs.vehicleId))
      .where(and(isNull(vehicleDocs.deletedAt), ativo))
      .groupBy(vehicles.id, vehicles.plate, vehicleDocs.tipo)
      .having(sql`max(${vehicleDocs.validoAte}) <= ${ate}`),
    db.select({ vid: vehicles.id, placa: vehicles.plate, ate: max(vehicleInsurances.fimVigencia) })
      .from(vehicleInsurances).innerJoin(vehicles, eq(vehicles.id, vehicleInsurances.vehicleId))
      .where(and(isNull(vehicleInsurances.deletedAt), ativo))
      .groupBy(vehicles.id, vehicles.plate)
      .having(sql`max(${vehicleInsurances.fimVigencia}) <= ${ate}`),
  ]);

  const itens: { vid: number; placa: string; oQue: string; ate: Date }[] = [];
  for (const v of doCadastro) {
    if (v.crlv && v.crlv <= limite) itens.push({ vid: v.vid, placa: v.placa, oQue: "Licenciamento (CRLV)", ate: v.crlv });
    if (v.seguro && v.seguro <= limite) itens.push({ vid: v.vid, placa: v.placa, oQue: "Seguro", ate: v.seguro });
  }
  for (const d of docs) if (d.ate) itens.push({ vid: d.vid, placa: d.placa, oQue: d.tipo, ate: new Date(d.ate) });
  for (const a of apolices) if (a.ate) itens.push({ vid: a.vid, placa: a.placa, oQue: "Apólice de seguro", ate: new Date(a.ate) });
  itens.sort((a, b) => a.ate.getTime() - b.ate.getTime());

  const agora = new Date();
  return lista(itens.map((i) => ({
    titulo: `${i.placa} · ${i.oQue}`,
    detalhe: `${i.ate < agora ? "venceu em" : "vence em"} ${formatDate(i.ate)}`,
    href: `/frota/${i.vid}`, alerta: i.ate < agora,
  })), itens.length, "Nenhum documento vence nos próximos 30 dias.");
}

/**
 * Consumo do mês: quilômetros das viagens que voltaram no mês e o combustível
 * comprado no mês. São aproximações de caixa — o tanque abastecido hoje roda
 * amanhã —, boas para acompanhar a tendência, não para fechar conta.
 */
export async function consumoDaFrota(org: number, escopo: Escopo): Promise<Lista> {
  const recV = escopoDe_.vehicles(escopo);
  const inicioDoMes = sql`date_trunc('month', now())`;
  const [[comb], [km]] = await Promise.all([
    db.select({
      litros: sql<string>`coalesce(sum(${vehicleFuelings.liters}), 0)`,
      gasto: sql<string>`coalesce(sum(${vehicleFuelings.total}), 0)`,
    }).from(vehicleFuelings).innerJoin(vehicles, eq(vehicles.id, vehicleFuelings.vehicleId))
      .where(and(
        eq(vehicleFuelings.organizationId, org), isNull(vehicleFuelings.deletedAt),
        sql`${vehicleFuelings.date} >= ${inicioDoMes}`, recV,
      )),
    db.select({
      km: sql<number>`coalesce(sum(greatest(${vehicleTrips.odometroRetorno} - ${vehicleTrips.odometroSaida}, 0)), 0)::int`,
    }).from(vehicleTrips).innerJoin(vehicles, eq(vehicles.id, vehicleTrips.vehicleId))
      .where(and(
        eq(vehicleTrips.organizationId, org), isNull(vehicleTrips.deletedAt),
        isNotNull(vehicleTrips.odometroRetorno), sql`${vehicleTrips.retornoEm} >= ${inicioDoMes}`, recV,
      )),
  ]);
  const litros = Number(comb?.litros ?? 0);
  const gasto = Number(comb?.gasto ?? 0);
  const quilometros = Number(km?.km ?? 0);
  return lista([], 0, "", [
    { rotulo: "Km rodados", valor: formatInteiro(quilometros), dica: "viagens que voltaram no mês" },
    { rotulo: "Combustível", valor: `${formatValor(litros, 1)} L`, dica: formatBRL(gasto) },
    { rotulo: "Custo por km", valor: quilometros ? formatBRL(gasto / quilometros) : "—" },
    { rotulo: "Km por litro", valor: litros ? formatValor(quilometros / litros, 1) : "—" },
  ]);
}

export async function multasSemCondutor(org: number, escopo: Escopo): Promise<Lista> {
  const onde = and(
    eq(vehicleFines.organizationId, org), isNull(vehicleFines.deletedAt),
    isNull(vehicleFines.condutorIndicadoEm), escopoDe_.vehicles(escopo),
  );
  const [linhas, [n]] = await Promise.all([
    db.select({
      vid: vehicles.id, placa: vehicles.plate, descricao: vehicleFines.descricao,
      ocorrida: vehicleFines.ocorridaEm, vencimento: vehicleFines.vencimento,
    }).from(vehicleFines).innerJoin(vehicles, eq(vehicles.id, vehicleFines.vehicleId))
      .where(onde).orderBy(sql`${vehicleFines.vencimento} asc nulls last`).limit(LIMITE),
    db.select({ n: sql<number>`count(*)::int` })
      .from(vehicleFines).innerJoin(vehicles, eq(vehicles.id, vehicleFines.vehicleId)).where(onde),
  ]);
  const agora = new Date();
  return lista(linhas.map((l) => ({
    titulo: `${l.placa} · ${l.descricao}`,
    detalhe: [l.ocorrida && `em ${formatDate(l.ocorrida)}`, l.vencimento && `vence ${formatDate(l.vencimento)}`]
      .filter(Boolean).join(" · "),
    href: `/frota/${l.vid}`, alerta: Boolean(l.vencimento && l.vencimento < agora),
  })), Number(n?.n ?? 0), "Toda multa tem o condutor indicado.");
}

// --------------------------------------------------------------------- TI

/** Licença é da organização inteira (não tem filial nem setor), como no alerta de vencimento. */
export async function licencasEmUso(org: number): Promise<Lista> {
  const limite = new Date(Date.now() + 60 * DIA);
  const [[tot], [uso], vencendo] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int`, assentos: sql<number>`coalesce(sum(${licenses.seats}), 0)::int` })
      .from(licenses).where(and(eq(licenses.organizationId, org), isNull(licenses.deletedAt))),
    db.select({ n: sql<number>`count(*)::int` }).from(licenseSeats)
      .innerJoin(licenses, eq(licenses.id, licenseSeats.licenseId))
      .where(and(
        eq(licenseSeats.organizationId, org), isNull(licenseSeats.deletedAt), isNull(licenses.deletedAt),
        isNotNull(licenseSeats.assignedToId),
      )),
    db.select({ id: licenses.id, nome: licenses.name, ate: licenses.expirationDate })
      .from(licenses)
      .where(and(
        eq(licenses.organizationId, org), isNull(licenses.deletedAt),
        isNotNull(licenses.expirationDate), lt(licenses.expirationDate, limite),
      ))
      .orderBy(asc(licenses.expirationDate)),
  ]);
  const agora = new Date();
  return lista(vencendo.map((l) => ({
    titulo: l.nome, detalhe: `${l.ate! < agora ? "venceu em" : "vence em"} ${formatDate(l.ate)}`,
    href: `/licencas/${l.id}`, alerta: l.ate! < agora,
  })), vencendo.length, "Nenhuma licença vence nos próximos 60 dias.", [
    { rotulo: "Licenças", valor: formatInteiro(tot?.n ?? 0) },
    { rotulo: "Assentos em uso", valor: `${formatInteiro(uso?.n ?? 0)} de ${formatInteiro(tot?.assentos ?? 0)}` },
  ]);
}

/**
 * Saúde do sistema, do ponto de vista da organização: as alterações dela que
 * esperam para entrar na trilha de auditoria, os alarmes da fila e as entregas
 * de webhook que falharam. Só da própria organização — o volume das outras não
 * é da conta de ninguém aqui.
 */
export async function saudeDoSistema(org: number): Promise<Lista> {
  const desde = new Date(Date.now() - DIA);
  const [[fila], [alarmes], [falhas]] = await Promise.all([
    db.select({ itens: sql<number>`count(*)::int`, maisAntigo: min(auditOutbox.enfileiradoEm) })
      .from(auditOutbox).where(eq(auditOutbox.organizationId, org)),
    db.select({ n: sql<number>`count(*)::int` }).from(notifications)
      .where(and(
        eq(notifications.organizationId, org), eq(notifications.type, TIPO_ALARME_FILA),
        gte(notifications.createdAt, desde), isNull(notifications.deletedAt),
      )),
    db.select({ n: sql<number>`count(*)::int` }).from(webhookDeliveries)
      .where(and(
        eq(webhookDeliveries.organizationId, org), eq(webhookDeliveries.success, false),
        gte(webhookDeliveries.attemptedAt, desde),
      )),
  ]);
  const atraso = fila?.maisAntigo ? Math.max(0, Math.round((Date.now() - new Date(fila.maisAntigo).getTime()) / 1000)) : 0;
  const atrasada = atraso >= ALARME_FILA_SEGUNDOS;
  return lista([], 0, "", [
    {
      rotulo: "Trilha de auditoria", valor: atrasada ? "Atrasada" : "Em dia", alerta: atrasada,
      dica: fila?.itens ? `${formatInteiro(fila.itens)} alteração(ões) a caminho` : "nada esperando",
    },
    { rotulo: "Alarmes da fila (24 h)", valor: formatInteiro(alarmes?.n ?? 0), alerta: Boolean(alarmes?.n) },
    { rotulo: "Webhooks com falha (24 h)", valor: formatInteiro(falhas?.n ?? 0), alerta: Boolean(falhas?.n) },
  ]);
}

// ----------------------------------------------------------- Contabilidade

/** A última competência fechada, somando só os bens (e veículos) que a pessoa alcança. */
export async function posicaoContabil(org: number, escopo: Escopo): Promise<Lista> {
  const [ultima] = await db.select({ competencia: max(fechamentos.competencia) }).from(fechamentos)
    .where(and(eq(fechamentos.organizationId, org), isNull(fechamentos.deletedAt)));
  const competencia = ultima?.competencia;
  if (!competencia) return lista([], 0, "Nenhuma competência fechada ainda.");

  const colunas = {
    contabil: sql<string>`coalesce(sum(${bemCompetencias.valorContabil}), 0)`,
    depMes: sql<string>`coalesce(sum(${bemCompetencias.depreciacaoMes}), 0)`,
    depAcum: sql<string>`coalesce(sum(${bemCompetencias.depreciacaoAcumulada}), 0)`,
  };
  const onde = and(
    eq(bemCompetencias.organizationId, org), isNull(bemCompetencias.deletedAt),
    eq(bemCompetencias.competencia, competencia),
  );
  const [[m], [v]] = await Promise.all([
    db.select(colunas).from(bemCompetencias).innerJoin(assets, eq(assets.id, bemCompetencias.assetId))
      .where(and(onde, eq(bemCompetencias.bemTipo, "asset"), escopoDe_.assets(escopo))),
    db.select(colunas).from(bemCompetencias).innerJoin(vehicles, eq(vehicles.id, bemCompetencias.assetId))
      .where(and(onde, eq(bemCompetencias.bemTipo, "vehicle"), escopoDe_.vehicles(escopo))),
  ]);
  const soma = (k: keyof typeof colunas) => Number(m?.[k] ?? 0) + Number(v?.[k] ?? 0);
  const [ano, mes] = competencia.split("-");
  return lista([], 0, "", [
    { rotulo: "Competência", valor: `${mes}/${ano}`, dica: "última fechada" },
    { rotulo: "Valor contábil", valor: formatBRL(soma("contabil")) },
    { rotulo: "Depreciação do mês", valor: formatBRL(soma("depMes")) },
    { rotulo: "Depreciação acumulada", valor: formatBRL(soma("depAcum")) },
  ]);
}

/**
 * Baixas e perdas: os bens em situação de baixa e o que não foi encontrado no
 * último inventário encerrado. A baixa não tem data própria no cadastro — a
 * lista mostra as mais recentes pela última alteração do bem.
 */
export async function baixasEPerdas(org: number, escopo: Escopo): Promise<Lista> {
  const rec = escopoDe_.assets(escopo);
  const baixado = and(
    eq(assets.organizationId, org), isNull(assets.deletedAt), eq(statusLabels.type, "archived"), rec,
  );
  const [ultimo] = await db.select({ id: max(inventorySessions.id) }).from(inventorySessions)
    .where(and(
      eq(inventorySessions.organizationId, org), isNull(inventorySessions.deletedAt),
      eq(inventorySessions.status, "closed"),
    ));
  const [[tot], recentes, [perdas], settings] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int`, valor: sql<string>`coalesce(sum(${assets.purchaseCost}), 0)` })
      .from(assets).innerJoin(statusLabels, eq(statusLabels.id, assets.statusId)).where(baixado),
    db.select({ id: assets.id, nome: assets.name, etiqueta: assets.assetTag, em: assets.updatedAt })
      .from(assets).innerJoin(statusLabels, eq(statusLabels.id, assets.statusId))
      .where(baixado).orderBy(desc(assets.updatedAt)).limit(LIMITE),
    ultimo?.id
      ? db.select({ n: sql<number>`count(*)::int` }).from(inventoryCounts)
        .innerJoin(assets, eq(assets.id, inventoryCounts.itemId))
        .where(and(
          eq(inventoryCounts.sessionId, ultimo.id), isNull(inventoryCounts.deletedAt),
          eq(inventoryCounts.itemType, "asset"), eq(inventoryCounts.status, "missing"), rec,
        ))
      : Promise.resolve([{ n: 0 }]),
    getOrgSettings(org),
  ]);
  const resumo: Numero[] = [{ rotulo: "Bens baixados", valor: formatInteiro(tot?.n ?? 0) }];
  if (settings.showValues) resumo.push({ rotulo: "Valor de aquisição", valor: formatBRL(tot?.valor ?? 0) });
  resumo.push({
    rotulo: "Não encontrados", valor: ultimo?.id ? formatInteiro(perdas?.n ?? 0) : "—",
    dica: "no último inventário encerrado", alerta: Boolean(perdas?.n),
  });
  return lista(recentes.map((l) => ({
    titulo: l.nome, detalhe: [l.etiqueta, `alterado em ${formatDate(l.em)}`].filter(Boolean).join(" · "),
    href: `/ativos/${l.id}`,
  })), Number(tot?.n ?? 0), "Nenhum bem baixado.", resumo);
}

// --------------------------------------------------------------- Executivo

export async function bensPorSetor(org: number, escopo: Escopo): Promise<Barras> {
  const linhas = await db.select({ label: departments.name, value: sql<number>`count(*)::int` })
    .from(assets)
    .leftJoin(departments, eq(departments.id, assets.departmentId))
    .leftJoin(statusLabels, eq(statusLabels.id, assets.statusId))
    .where(and(
      eq(assets.organizationId, org), isNull(assets.deletedAt),
      sql`coalesce(${statusLabels.type}::text, '') <> 'archived'`, escopoDe_.assets(escopo),
    ))
    .groupBy(departments.name).orderBy(desc(sql`count(*)`)).limit(8);
  return { tipo: "barras", dados: linhas.map((l) => ({ label: l.label ?? "Sem setor", value: Number(l.value) })) };
}
