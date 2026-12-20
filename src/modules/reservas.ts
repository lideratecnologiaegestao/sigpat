import "server-only";
import { exigirDestinatario } from "@/lib/da-organizacao";
import { and, eq, gt, lt, isNull, inArray, asc, sql, or } from "drizzle-orm";
import { db } from "@/db";
import {
  reservas, assets, kits, locations, accessories,
  people, users, departments, notifications,
} from "@/db/schema";
import { withAudit, type AuditContext, type Tx } from "@/db/context";
import { condicaoReserva, type Escopo } from "./escopo";

export type TipoReservavel = "asset" | "kit" | "location" | "accessory";

export const TIPOS_RESERVAVEIS: { valor: TipoReservavel; rotulo: string }[] = [
  { valor: "location", rotulo: "Sala / espaço" },
  { valor: "kit", rotulo: "Kit" },
  { valor: "asset", rotulo: "Bem" },
  { valor: "accessory", rotulo: "Acessório" },
];

export const STATUS_ROTULO: Record<string, { rotulo: string; cor: string }> = {
  solicitada: { rotulo: "Aguardando aprovação", cor: "#d97706" },
  confirmada: { rotulo: "Confirmada", cor: "#16a34a" },
  fila: { rotulo: "Na fila", cor: "#6b7280" },
  em_uso: { rotulo: "Em uso", cor: "#2563eb" },
  concluida: { rotulo: "Concluída", cor: "#0d9488" },
  cancelada: { rotulo: "Cancelada", cor: "#6b7280" },
  recusada: { rotulo: "Recusada", cor: "#dc2626" },
};

/** Só estes status ocupam de fato o período. */
const BLOQUEIAM = ["confirmada", "em_uso"] as const;

export type ReservaInput = {
  itemType: TipoReservavel;
  itemId: number;
  toType: "person" | "user" | "department";
  toId: number;
  inicio: Date;
  fim: Date;
  finalidade?: string | null;
  observacao?: string | null;
};

/**
 * Reservas confirmadas que colidem com o período pedido.
 * Dois intervalos se sobrepõem quando um começa antes do outro terminar —
 * encostar (fim == início) não é conflito, senão duas reservas seguidas no
 * mesmo dia se recusariam.
 */
export async function conflitos(
  orgId: number, itemType: TipoReservavel, itemId: number,
  inicio: Date, fim: Date, ignorarId?: number,
) {
  const cond = [
    eq(reservas.organizationId, orgId),
    eq(reservas.itemType, itemType),
    eq(reservas.itemId, itemId),
    inArray(reservas.status, [...BLOQUEIAM]),
    isNull(reservas.deletedAt),
    lt(reservas.inicio, fim),
    gt(reservas.fim, inicio),
  ];
  const linhas = await db.select({
    id: reservas.id, inicio: reservas.inicio, fim: reservas.fim,
    status: reservas.status, toType: reservas.toType, toId: reservas.toId,
  }).from(reservas).where(and(...cond)).orderBy(asc(reservas.inicio));

  return ignorarId ? linhas.filter((l) => l.id !== ignorarId) : linhas;
}

/**
 * Cria a reserva.
 * Quando o período já está tomado, ela nasce em `fila` em vez de ser recusada:
 * assim a pessoa não perde a vez se o primeiro desistir.
 */
export async function criarReserva(ctx: AuditContext, data: ReservaInput) {
  if (data.fim <= data.inicio) throw new Error("O término precisa ser depois do início.");
  await exigirDestinatario(db, ctx.orgId!, data.toType, data.toId);

  const colisoes = await conflitos(ctx.orgId!, data.itemType, data.itemId, data.inicio, data.fim);
  const status = colisoes.length ? "fila" : "solicitada";

  const id = await withAudit(ctx, async (tx) => {
    const [r] = await tx.insert(reservas).values({
      organizationId: ctx.orgId!,
      itemType: data.itemType, itemId: data.itemId,
      toType: data.toType, toId: data.toId,
      inicio: data.inicio, fim: data.fim,
      status,
      finalidade: data.finalidade || null,
      observacao: data.observacao || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: reservas.id });
    return r.id;
  });

  return { id, status, colisoes };
}

async function mudarStatus(
  ctx: AuditContext, id: number,
  novo: "confirmada" | "recusada" | "cancelada" | "fila",
  motivo?: string | null,
) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.select().from(reservas)
      .where(and(eq(reservas.id, id), eq(reservas.organizationId, ctx.orgId!), isNull(reservas.deletedAt)));
    if (!r) throw new Error("Reserva não encontrada nesta organização.");
    if (r.status === "em_uso") throw new Error("Esta reserva já foi retirada. Registre a devolução.");
    if (r.status === "concluida") throw new Error("Esta reserva já foi concluída.");

    if (novo === "confirmada") {
      const colisoes = await conflitos(ctx.orgId!, r.itemType, r.itemId, r.inicio, r.fim, id);
      if (colisoes.length) {
        throw new Error(`O período já está ocupado por outra reserva confirmada. Cancele-a antes ou mantenha esta na fila.`);
      }
    }

    await tx.update(reservas).set({
      status: novo,
      decididoPor: ctx.userId ?? null,
      decididoEm: new Date(),
      motivoDecisao: motivo || null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(reservas.organizationId, ctx.orgId!), eq(reservas.id, id)));
    return r;
  });
}

export const confirmarReserva = (ctx: AuditContext, id: number) => mudarStatus(ctx, id, "confirmada");
export const recusarReserva = (ctx: AuditContext, id: number, motivo?: string | null) => mudarStatus(ctx, id, "recusada", motivo);
export const cancelarReserva = (ctx: AuditContext, id: number, motivo?: string | null) => mudarStatus(ctx, id, "cancelada", motivo);

/**
 * Promove quem está na fila quando o período fica livre.
 * Roda depois de cancelar, recusar ou concluir — sem isso a fila nunca anda.
 */
export async function promoverFila(ctx: AuditContext, itemType: TipoReservavel, itemId: number) {
  const candidatos = await db.select({
    id: reservas.id, inicio: reservas.inicio, fim: reservas.fim,
    criadoPor: reservas.createdBy, toType: reservas.toType, toId: reservas.toId,
  })
    .from(reservas)
    .where(and(
      eq(reservas.organizationId, ctx.orgId!),
      eq(reservas.itemType, itemType),
      eq(reservas.itemId, itemId),
      eq(reservas.status, "fila"),
      isNull(reservas.deletedAt),
    ))
    .orderBy(asc(reservas.inicio), asc(reservas.id));

  let promovidos = 0;
  for (const c of candidatos) {
    const colisoes = await conflitos(ctx.orgId!, itemType, itemId, c.inicio, c.fim);
    if (colisoes.length) continue; // ainda ocupado: segue na fila
    await withAudit(ctx, async (tx) => {
      await tx.update(reservas)
        .set({ status: "solicitada", updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(and(eq(reservas.organizationId, ctx.orgId!), eq(reservas.id, c.id)));

      // Avisar é parte de promover. Sem isto a fila andava em silêncio e quem
      // estava esperando só descobria a vaga se abrisse a agenda por acaso.
      const nome = await nomeDoItem(tx, ctx.orgId!, itemType, itemId);
      const quando = c.inicio.toLocaleDateString("pt-BR", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
      // Avisa quem pediu e, se a reserva for para um usuário, também ele.
      // Notificação sem destinatário fica visível a toda a organização — é o
      // que sobra quando a reserva foi cadastrada em nome de uma pessoa que não
      // tem login.
      const destinatarios = new Set<number | null>([c.criadoPor ?? null]);
      if (c.toType === "user") destinatarios.add(c.toId);

      for (const userId of destinatarios) {
        await tx.insert(notifications).values({
          organizationId: ctx.orgId!,
          userId,
          type: "reserva_promovida",
          title: "Sua reserva saiu da fila",
          body: `${nome} — ${quando}. O período ficou livre e a reserva voltou para aprovação.`,
          data: { ref: `reserva:${c.id}`, href: `/agenda/${c.id}` },
          channel: "inapp",
        });
      }
    });
    promovidos++;
  }
  return promovidos;
}

/** Nome legível do item reservado, para a mensagem da notificação. */
async function nomeDoItem(
  tx: Tx, orgId: number, tipo: TipoReservavel, id: number,
): Promise<string> {
  const buscar = async <T extends { name: string }>(p: Promise<T[]>) => (await p)[0]?.name;
  const nome = tipo === "asset"
    ? await buscar(tx.select({ name: assets.name }).from(assets).where(and(eq(assets.id, id), eq(assets.organizationId, orgId))))
    : tipo === "kit"
      ? await buscar(tx.select({ name: kits.name }).from(kits).where(and(eq(kits.id, id), eq(kits.organizationId, orgId))))
      : tipo === "location"
        ? await buscar(tx.select({ name: locations.name }).from(locations).where(and(eq(locations.id, id), eq(locations.organizationId, orgId))))
        : await buscar(tx.select({ name: accessories.name }).from(accessories).where(and(eq(accessories.id, id), eq(accessories.organizationId, orgId))));
  return nome ?? `item #${id}`;
}

/** Marca a retirada — é aqui que a reserva vira empréstimo de fato. */
export async function retirarReserva(ctx: AuditContext, id: number, emprestimoRef?: number | null) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.select().from(reservas)
      .where(and(eq(reservas.id, id), eq(reservas.organizationId, ctx.orgId!), isNull(reservas.deletedAt)));
    if (!r) throw new Error("Reserva não encontrada nesta organização.");
    if (r.status !== "confirmada") throw new Error("Só reservas confirmadas podem ser retiradas.");

    await tx.update(reservas).set({
      status: "em_uso",
      retiradoEm: new Date(), retiradoPor: ctx.userId ?? null,
      emprestimoRef: emprestimoRef ?? null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(reservas.organizationId, ctx.orgId!), eq(reservas.id, id)));
    return r;
  });
}

export async function concluirReserva(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    const [r] = await tx.select().from(reservas)
      .where(and(eq(reservas.id, id), eq(reservas.organizationId, ctx.orgId!), isNull(reservas.deletedAt)));
    if (!r) throw new Error("Reserva não encontrada nesta organização.");

    await tx.update(reservas).set({
      status: "concluida",
      devolvidoEm: new Date(), devolvidoPor: ctx.userId ?? null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(reservas.organizationId, ctx.orgId!), eq(reservas.id, id)));
    return r;
  });
}

export type ReservaResolvida = Awaited<ReturnType<typeof listarAgenda>>[number];

/**
 * Agenda de um período, com o nome do item e de quem reservou resolvidos.
 * Uma consulta por tipo, em vez de uma por linha.
 */
export async function listarAgenda(
  orgId: number,
  filtro: { de: Date; ate: Date; itemType?: TipoReservavel | null; status?: string | null; escopo?: Escopo },
) {
  const cond = [
    eq(reservas.organizationId, orgId),
    isNull(reservas.deletedAt),
    lt(reservas.inicio, filtro.ate),
    gt(reservas.fim, filtro.de),
  ];
  // a reserva segue o item reservado: quem não vê o bem não vê a reserva dele
  if (filtro.escopo) {
    const rec = condicaoReserva(filtro.escopo);
    if (rec) cond.push(rec);
  }
  if (filtro.itemType) cond.push(eq(reservas.itemType, filtro.itemType));
  if (filtro.status) cond.push(eq(reservas.status, filtro.status as never));

  const linhas = await db.select().from(reservas).where(and(...cond))
    .orderBy(asc(reservas.inicio), asc(reservas.id)).limit(500);
  if (!linhas.length) return [];

  const ids = (t: string) => linhas.filter((l) => l.itemType === t).map((l) => l.itemId);
  const alvoIds = linhas.map((l) => l.toId);

  const [bens, kts, locs, acs, pp, uu, dd] = await Promise.all([
    ids("asset").length ? db.select({ id: assets.id, nome: assets.name, tag: assets.assetTag }).from(assets).where(inArray(assets.id, ids("asset"))) : Promise.resolve([]),
    ids("kit").length ? db.select({ id: kits.id, nome: kits.name, tag: kits.codigo }).from(kits).where(inArray(kits.id, ids("kit"))) : Promise.resolve([]),
    ids("location").length ? db.select({ id: locations.id, nome: locations.name }).from(locations).where(inArray(locations.id, ids("location"))) : Promise.resolve([]),
    ids("accessory").length ? db.select({ id: accessories.id, nome: accessories.name }).from(accessories).where(inArray(accessories.id, ids("accessory"))) : Promise.resolve([]),
    db.select({ id: people.id, nome: people.name }).from(people).where(inArray(people.id, alvoIds)),
    db.select({ id: users.id, nome: users.name }).from(users).where(inArray(users.id, alvoIds)),
    db.select({ id: departments.id, nome: departments.name }).from(departments).where(inArray(departments.id, alvoIds)),
  ]);

  const mapa = {
    asset: new Map(bens.map((x) => [x.id, x])),
    kit: new Map(kts.map((x) => [x.id, x])),
    location: new Map(locs.map((x) => [x.id, { ...x, tag: null as string | null }])),
    accessory: new Map(acs.map((x) => [x.id, { ...x, tag: null as string | null }])),
  };
  const alvos = {
    person: new Map(pp.map((x) => [x.id, x.nome])),
    user: new Map(uu.map((x) => [x.id, x.nome])),
    department: new Map(dd.map((x) => [x.id, x.nome])),
  };

  return linhas.map((l) => {
    const item = mapa[l.itemType as keyof typeof mapa]?.get(l.itemId);
    return {
      ...l,
      itemNome: item?.nome ?? `#${l.itemId}`,
      itemTag: (item as { tag?: string | null })?.tag ?? null,
      responsavel: alvos[l.toType as keyof typeof alvos]?.get(l.toId) ?? `#${l.toId}`,
    };
  });
}

/** Contadores do painel da agenda. */
export async function resumoAgenda(orgId: number, escopo?: Escopo) {
  const rec = escopo ? condicaoReserva(escopo) : undefined;
  const [[pend], [hoje], [emUso]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(reservas).where(and(
      eq(reservas.organizationId, orgId), isNull(reservas.deletedAt), rec,
      or(eq(reservas.status, "solicitada"), eq(reservas.status, "fila"))!)),
    db.select({ n: sql<number>`count(*)::int` }).from(reservas).where(and(
      eq(reservas.organizationId, orgId), isNull(reservas.deletedAt), rec,
      eq(reservas.status, "confirmada"),
      // comparação feita no banco: passar um Date para o SQL cru quebra a serialização
      sql`${reservas.inicio}::date = current_date`)),
    db.select({ n: sql<number>`count(*)::int` }).from(reservas).where(and(
      eq(reservas.organizationId, orgId), isNull(reservas.deletedAt), rec,
      eq(reservas.status, "em_uso"))),
  ]);
  return { pendentes: Number(pend.n), hoje: Number(hoje.n), emUso: Number(emUso.n) };
}

/** Opções reserváveis, para os seletores da tela. */
export async function itensReservaveis(orgId: number) {
  const [bens, kts, locs, acs] = await Promise.all([
    db.select({ id: assets.id, nome: assets.name, tag: assets.assetTag }).from(assets)
      .where(and(eq(assets.organizationId, orgId), isNull(assets.deletedAt), eq(assets.loanable, true))).orderBy(asc(assets.name)),
    db.select({ id: kits.id, nome: kits.name, tag: kits.codigo }).from(kits)
      .where(and(eq(kits.organizationId, orgId), isNull(kits.deletedAt), eq(kits.loanable, true))).orderBy(asc(kits.name)),
    db.select({ id: locations.id, nome: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt))).orderBy(asc(locations.name)),
    db.select({ id: accessories.id, nome: accessories.name }).from(accessories)
      .where(and(eq(accessories.organizationId, orgId), isNull(accessories.deletedAt))).orderBy(asc(accessories.name)),
  ]);
  return { asset: bens, kit: kts, location: locs, accessory: acs };
}
