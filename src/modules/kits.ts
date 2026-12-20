import "server-only";
import { exigirDestinatario } from "@/lib/da-organizacao";
import { and, eq, inArray, isNull, sql, asc, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  kits, kitItems, kitLoans, kitLoanPhotos, assets, accessories, accessoryCheckouts,
  consumables, components, categories, locations, people, users, departments,
} from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { escopoDe_, type Escopo } from "./escopo";

export type TipoItem = "asset" | "accessory" | "consumable" | "component" | "location" | "avulso";

export const TIPOS_ITEM: { valor: TipoItem; rotulo: string; ajuda: string }[] = [
  { valor: "asset", rotulo: "Bem patrimoniado", ajuda: "Tem etiqueta própria — guitarra, pedaleira, microfone." },
  { valor: "location", rotulo: "Sala / espaço", ajuda: "O próprio ambiente cedido — auditório, sala de aula." },
  { valor: "accessory", rotulo: "Acessório", ajuda: "Item de estoque que volta — case, bateria recarregável." },
  { valor: "consumable", rotulo: "Almoxarifado", ajuda: "Consumido no uso — pilha, fita." },
  { valor: "component", rotulo: "Componente", ajuda: "Peça acoplável." },
  { valor: "avulso", rotulo: "Avulso (só descrição)", ajuda: "Não é controlado individualmente — cabo XLR/P10, 10 m." },
];

export const UNIDADES = ["un", "m", "cm", "par", "kg", "L", "cx", "rolo"];

/** Gera o próximo código KIT-#### da organização. */
async function proximoCodigo(tx: Parameters<Parameters<typeof withAudit>[1]>[0], orgId: number) {
  const [{ n }] = await tx.select({ n: sql<number>`count(*)` }).from(kits).where(eq(kits.organizationId, orgId));
  return `KIT-${String(Number(n) + 1).padStart(4, "0")}`;
}

export type KitInput = {
  name: string;
  codigo?: string | null;
  categoryId?: number | null;
  locationId?: number | null;
  loanable?: boolean;
  notes?: string | null;
};

export async function criarKit(ctx: AuditContext, data: KitInput) {
  return withAudit(ctx, async (tx) => {
    const codigo = data.codigo?.trim() || (await proximoCodigo(tx, ctx.orgId!));
    const [k] = await tx.insert(kits).values({
      organizationId: ctx.orgId!,
      codigo,
      name: data.name,
      categoryId: data.categoryId ?? null,
      locationId: data.locationId ?? null,
      loanable: data.loanable ?? true,
      notes: data.notes || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: kits.id });
    return k.id;
  });
}

export async function atualizarKit(ctx: AuditContext, id: number, data: KitInput) {
  return withAudit(ctx, async (tx) => {
    await tx.update(kits).set({
      name: data.name,
      codigo: data.codigo?.trim() || null,
      categoryId: data.categoryId ?? null,
      locationId: data.locationId ?? null,
      loanable: data.loanable ?? true,
      notes: data.notes || null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(kits.id, id), eq(kits.organizationId, ctx.orgId!)));
  });
}

export async function adicionarItem(
  ctx: AuditContext,
  input: { kitId: number; itemType: TipoItem; itemId?: number | null; descricao?: string | null; qty: number; unidade: string; obrigatorio: boolean },
) {
  return withAudit(ctx, async (tx) => {
    const [k] = await tx.select({ id: kits.id }).from(kits)
      .where(and(eq(kits.id, input.kitId), eq(kits.organizationId, ctx.orgId!), isNull(kits.deletedAt)));
    if (!k) throw new Error("Kit não encontrado nesta organização.");

    if (input.itemType === "avulso") {
      if (!input.descricao?.trim()) throw new Error("Descreva o item avulso.");
    } else if (!input.itemId) {
      throw new Error("Selecione o item a incluir no kit.");
    }

    await tx.insert(kitItems).values({
      organizationId: ctx.orgId!,
      kitId: input.kitId,
      itemType: input.itemType,
      itemId: input.itemType === "avulso" ? 0 : input.itemId!,
      descricao: input.descricao?.trim() || null,
      qty: Math.max(1, Math.trunc(input.qty || 1)),
      unidade: input.unidade || "un",
      obrigatorio: input.obrigatorio,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
  });
}

export async function removerItem(ctx: AuditContext, rowId: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(kitItems)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(kitItems.id, rowId), eq(kitItems.organizationId, ctx.orgId!)));
  });
}

export async function desativarKit(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx.update(kits)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(kits.id, id), eq(kits.organizationId, ctx.orgId!)));
  });
}

export type ItemResolvido = {
  rowId: number;
  itemType: TipoItem;
  itemId: number;
  nome: string;
  etiqueta: string | null;
  descricao: string | null;
  qty: number;
  unidade: string;
  obrigatorio: boolean;
  /** Só para 'asset': com quem está agora, se estiver emprestado. */
  emprestadoPara: string | null;
};

/**
 * Composição do kit com o nome de cada peça resolvido no seu cadastro.
 * Uma consulta por tipo presente, em vez de uma por linha.
 */
export async function itensDoKit(orgId: number, kitId: number): Promise<ItemResolvido[]> {
  const linhas = await db.select().from(kitItems)
    .where(and(eq(kitItems.kitId, kitId), eq(kitItems.organizationId, orgId), isNull(kitItems.deletedAt)))
    .orderBy(asc(kitItems.id));
  if (!linhas.length) return [];

  const ids = (t: string) => linhas.filter((l) => l.itemType === t).map((l) => l.itemId).filter(Boolean);

  const [bens, acess, consum, comps, salas] = await Promise.all([
    ids("asset").length
      ? db.select({
          id: assets.id, name: assets.name, tag: assets.assetTag,
          assignedType: assets.assignedToType, assignedId: assets.assignedToId,
        }).from(assets).where(and(eq(assets.organizationId, orgId), inArray(assets.id, ids("asset"))))
      : Promise.resolve([]),
    ids("accessory").length
      ? db.select({ id: accessories.id, name: accessories.name }).from(accessories)
          .where(and(eq(accessories.organizationId, orgId), inArray(accessories.id, ids("accessory"))))
      : Promise.resolve([]),
    ids("consumable").length
      ? db.select({ id: consumables.id, name: consumables.name }).from(consumables)
          .where(and(eq(consumables.organizationId, orgId), inArray(consumables.id, ids("consumable"))))
      : Promise.resolve([]),
    ids("component").length
      ? db.select({ id: components.id, name: components.name }).from(components)
          .where(and(eq(components.organizationId, orgId), inArray(components.id, ids("component"))))
      : Promise.resolve([]),
    ids("location").length
      ? db.select({ id: locations.id, name: locations.name }).from(locations)
          .where(and(eq(locations.organizationId, orgId), inArray(locations.id, ids("location"))))
      : Promise.resolve([]),
  ]);

  // nomes de quem está com os bens emprestados
  const responsaveisId = bens.filter((b) => b.assignedId).map((b) => b.assignedId!);
  const nomes = new Map<string, string>();
  if (responsaveisId.length) {
    const [pp, uu, ll, dd] = await Promise.all([
      db.select({ id: people.id, name: people.name }).from(people).where(inArray(people.id, responsaveisId)),
      db.select({ id: users.id, name: users.name }).from(users).where(inArray(users.id, responsaveisId)),
      db.select({ id: locations.id, name: locations.name }).from(locations).where(inArray(locations.id, responsaveisId)),
      db.select({ id: departments.id, name: departments.name }).from(departments).where(inArray(departments.id, responsaveisId)),
    ]);
    for (const p of pp) nomes.set(`person:${p.id}`, p.name);
    for (const u of uu) nomes.set(`user:${u.id}`, u.name);
    for (const l of ll) nomes.set(`location:${l.id}`, l.name);
    for (const d of dd) nomes.set(`department:${d.id}`, d.name);
  }

  const mapaBens = new Map(bens.map((b) => [b.id, b]));
  const mapaAcess = new Map(acess.map((a) => [a.id, a]));
  const mapaCons = new Map(consum.map((c) => [c.id, c]));
  const mapaComp = new Map(comps.map((c) => [c.id, c]));
  const mapaSalas = new Map(salas.map((l) => [l.id, l]));

  return linhas.map((l) => {
    const tipo = l.itemType as TipoItem;
    let nome = l.descricao ?? "(item removido)";
    let etiqueta: string | null = null;
    let emprestadoPara: string | null = null;

    if (tipo === "asset") {
      const b = mapaBens.get(l.itemId);
      if (b) {
        nome = b.name; etiqueta = b.tag;
        if (b.assignedId) emprestadoPara = nomes.get(`${b.assignedType}:${b.assignedId}`) ?? `#${b.assignedId}`;
      }
    } else if (tipo === "accessory") nome = mapaAcess.get(l.itemId)?.name ?? nome;
    else if (tipo === "consumable") nome = mapaCons.get(l.itemId)?.name ?? nome;
    else if (tipo === "component") nome = mapaComp.get(l.itemId)?.name ?? nome;
    else if (tipo === "location") nome = mapaSalas.get(l.itemId)?.name ?? nome;
    else nome = l.descricao ?? "(sem descrição)";

    return {
      rowId: l.id, itemType: tipo, itemId: l.itemId, nome, etiqueta,
      descricao: l.descricao, qty: l.qty, unidade: l.unidade, obrigatorio: l.obrigatorio,
      emprestadoPara,
    };
  });
}

/** O que o kit tira do estoque quando sai. */
export type ConsumoDeEstoque = {
  acessorios: { itemId: number; nome: string; qty: number; livre: number }[];
  consumiveis: { itemId: number; nome: string; qty: number; saldo: number }[];
  /** Itens sem saldo para o conjunto sair inteiro. */
  faltando: string[];
};

/**
 * Acessórios e consumíveis do kit, com o saldo disponível de cada um.
 *
 * Existe separado de `itensDoKit` porque a pergunta é outra: aquela monta a
 * lista para exibir, esta responde se o conjunto **pode** sair. Um kit com dois
 * microfones sem fio não sai se só houver uma bateria recarregável no estoque.
 */
export async function consumoDeEstoqueDoKit(orgId: number, kitId: number): Promise<ConsumoDeEstoque> {
  const linhas = await db.select({ tipo: kitItems.itemType, itemId: kitItems.itemId, qty: kitItems.qty })
    .from(kitItems)
    .where(and(eq(kitItems.kitId, kitId), eq(kitItems.organizationId, orgId), isNull(kitItems.deletedAt)));

  // o mesmo item pode aparecer em duas linhas do kit; o que importa é o total
  const somar = (tipo: string) => {
    const m = new Map<number, number>();
    for (const l of linhas) {
      if (l.tipo !== tipo || !l.itemId) continue;
      m.set(l.itemId, (m.get(l.itemId) ?? 0) + Math.max(1, l.qty));
    }
    return m;
  };
  const pedidoAcess = somar("accessory");
  const pedidoCons = somar("consumable");

  const [acess, emUso, cons] = await Promise.all([
    pedidoAcess.size
      ? db.select({ id: accessories.id, nome: accessories.name, qty: accessories.qty }).from(accessories)
          .where(and(eq(accessories.organizationId, orgId), inArray(accessories.id, [...pedidoAcess.keys()]), isNull(accessories.deletedAt)))
      : Promise.resolve([]),
    pedidoAcess.size
      ? db.select({ id: accessoryCheckouts.accessoryId, n: sql<number>`count(*)::int` }).from(accessoryCheckouts)
          .where(and(
            eq(accessoryCheckouts.organizationId, orgId),
            inArray(accessoryCheckouts.accessoryId, [...pedidoAcess.keys()]),
            isNull(accessoryCheckouts.checkedInAt),
            isNull(accessoryCheckouts.deletedAt),
          ))
          .groupBy(accessoryCheckouts.accessoryId)
      : Promise.resolve([]),
    pedidoCons.size
      ? db.select({ id: consumables.id, nome: consumables.name, qty: consumables.qty }).from(consumables)
          .where(and(eq(consumables.organizationId, orgId), inArray(consumables.id, [...pedidoCons.keys()]), isNull(consumables.deletedAt)))
      : Promise.resolve([]),
  ]);

  const usados = new Map(emUso.map((r) => [r.id, Number(r.n)]));
  const faltando: string[] = [];

  const acessorios = [...pedidoAcess].map(([itemId, qty]) => {
    const a = acess.find((x) => x.id === itemId);
    const livre = (a?.qty ?? 0) - (usados.get(itemId) ?? 0);
    const nome = a?.nome ?? `acessório #${itemId}`;
    if (livre < qty) faltando.push(`${nome}: precisa de ${qty}, livre ${Math.max(0, livre)}`);
    return { itemId, nome, qty, livre };
  });

  const consumiveis = [...pedidoCons].map(([itemId, qty]) => {
    const c = cons.find((x) => x.id === itemId);
    const saldo = c?.qty ?? 0;
    const nome = c?.nome ?? `consumível #${itemId}`;
    if (saldo < qty) faltando.push(`${nome}: precisa de ${qty}, saldo ${saldo}`);
    return { itemId, nome, qty, saldo };
  });

  return { acessorios, consumiveis, faltando };
}

/**
 * Situação do kit para empréstimo.
 * O kit sai inteiro: basta um bem obrigatório estar fora — ou faltar saldo de
 * um item de estoque — para bloquear.
 * Um kit só de sala (auditório) é emprestável mesmo sem nenhum bem dentro.
 */
export async function disponibilidadeDoKit(orgId: number, kitId: number) {
  const [k] = await db.select({ assignedId: kits.assignedToId, loanable: kits.loanable })
    .from(kits).where(and(eq(kits.id, kitId), eq(kits.organizationId, orgId)));

  const [itens, estoque] = await Promise.all([
    itensDoKit(orgId, kitId),
    consumoDeEstoqueDoKit(orgId, kitId),
  ]);
  const bens = itens.filter((i) => i.itemType === "asset");
  const ocupados = bens.filter((i) => i.emprestadoPara);
  const emprestado = k?.assignedId != null;

  return {
    itens,
    estoque,
    totalBens: bens.length,
    ocupados,
    emprestado,
    disponivel: Boolean(k?.loanable) && !emprestado && ocupados.length === 0
      && estoque.faltando.length === 0 && itens.length > 0,
  };
}

/** Ids dos bens patrimoniados do kit — usados no empréstimo e no inventário. */
export async function bensDoKit(orgId: number, kitId: number): Promise<number[]> {
  const linhas = await db.select({ itemId: kitItems.itemId }).from(kitItems)
    .where(and(
      eq(kitItems.kitId, kitId),
      eq(kitItems.organizationId, orgId),
      eq(kitItems.itemType, "asset"),
      isNull(kitItems.deletedAt),
    ));
  return [...new Set(linhas.map((l) => l.itemId).filter(Boolean))];
}

export type ResultadoKit = { kitId: number; bens: number; termos: number[]; avisos: string[] };

/**
 * Empresta o kit inteiro para o mesmo responsável.
 *
 * Ou sai tudo, ou não sai nada: um kit incompleto vira problema na devolução,
 * então a checagem de disponibilidade é feita antes de mexer em qualquer bem.
 * Itens avulsos e de estoque não têm baixa individual — eles constam do termo
 * como parte do conjunto entregue.
 */
export async function emprestarKit(
  ctx: AuditContext,
  input: {
    kitId: number; toType: "person" | "user" | "location" | "department"; toId: number;
    expectedReturn?: Date | null; note?: string | null; signature?: string | null;
    termText?: string | null;
    /** Uma foto por item, na ordem da composição. */
    fotos?: { ordem: number; rotulo: string; path: string }[];
  },
): Promise<ResultadoKit & { loanId: number }> {
  const orgId = ctx.orgId!;
  const [kit] = await db.select({ id: kits.id, nome: kits.name, codigo: kits.codigo, loanable: kits.loanable })
    .from(kits)
    .where(and(eq(kits.id, input.kitId), eq(kits.organizationId, orgId), isNull(kits.deletedAt)));
  if (!kit) throw new Error("Kit não encontrado nesta organização.");
  if (!kit.loanable) throw new Error("Este kit está marcado como não emprestável.");
  await exigirDestinatario(db, orgId, input.toType, input.toId);

  const sit = await disponibilidadeDoKit(orgId, input.kitId);
  if (sit.emprestado) throw new Error("Este kit já está emprestado. Registre a devolução antes.");
  if (sit.itens.length === 0) throw new Error("Kit vazio: inclua ao menos um item antes de emprestar.");
  if (sit.ocupados.length) {
    const quais = sit.ocupados.map((o) => `${o.nome} (com ${o.emprestadoPara})`).join("; ");
    throw new Error(`O kit não está completo: ${quais}. Registre a devolução antes de emprestá-lo.`);
  }
  if (sit.estoque.faltando.length) {
    throw new Error(`Sem saldo de estoque para o conjunto: ${sit.estoque.faltando.join("; ")}.`);
  }

  // o termo descreve o conjunto: quem assina sabe exatamente o que levou
  const composicao = sit.itens
    .map((i) => `• ${i.nome}${i.etiqueta ? ` (${i.etiqueta})` : ""} — ${i.qty} ${i.unidade}${i.obrigatorio ? "" : " (opcional)"}`)
    .join("\n");
  const textoKit = `${input.termText ?? ""}\n\nCONJUNTO ENTREGUE — ${kit.codigo ?? ""} ${kit.nome}\n${composicao}`.trim();

  const agora = new Date();
  const loanId = await withAudit(ctx, async (tx) => {
    const [l] = await tx.insert(kitLoans).values({
      organizationId: orgId, kitId: input.kitId,
      toType: input.toType, toId: input.toId,
      expectedReturn: input.expectedReturn ?? null,
      note: input.note || null,
      signatureUrl: input.signature || null,
      termSnapshot: textoKit,
      checkedOutAt: agora, checkedOutBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: kitLoans.id });

    if (input.fotos?.length) {
      await tx.insert(kitLoanPhotos).values(input.fotos.map((f) => ({
        organizationId: orgId, kitLoanId: l.id,
        kitItemId: sit.itens[f.ordem]?.rowId ?? null,
        rotulo: f.rotulo.slice(0, 200), ordem: f.ordem, momento: "saida",
        photoUrl: f.path,
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      })));
    }

    // o kit em si passa a constar como emprestado — é o que cobre o auditório,
    // que não tem bem patrimoniado nenhum para marcar
    await tx.update(kits).set({
      assignedToType: input.toType, assignedToId: input.toId,
      lastCheckout: agora, expectedCheckin: input.expectedReturn ?? null,
      updatedAt: agora, updatedBy: ctx.userId ?? null,
    }).where(and(eq(kits.id, input.kitId), eq(kits.organizationId, orgId)));

    return l.id;
  });

  const termos: number[] = [];
  const avisos: string[] = [];

  // O estoque sai junto com o conjunto. Antes isto não acontecia: o kit levava
  // as baterias e os cabos embora e o saldo continuava dizendo que estavam lá.
  const { checkoutAccessory } = await import("./accessories");
  const { stockMove } = await import("./inventory");
  const referencia = `Kit ${kit.codigo ?? ""} ${kit.nome}`.trim();

  for (const a of sit.estoque.acessorios) {
    // uma linha de entrega por unidade — é assim que o acessório é controlado
    for (let i = 0; i < a.qty; i++) {
      try {
        await checkoutAccessory(ctx, {
          accessoryId: a.itemId, toType: input.toType, toId: input.toId,
          kitLoanId: loanId, note: referencia,
        });
      } catch (e) {
        avisos.push(`${a.nome}: ${(e as Error).message}`);
      }
    }
  }
  for (const c of sit.estoque.consumiveis) {
    try {
      await stockMove(ctx, { consumableId: c.itemId, type: "out", qty: c.qty, reason: referencia });
    } catch (e) {
      avisos.push(`${c.nome}: ${(e as Error).message}`);
    }
  }

  // os bens patrimoniados também saem individualmente, para aparecerem em /ativos
  const { checkoutAsset } = await import("./assets");
  const ids = await bensDoKit(orgId, input.kitId);
  for (const assetId of ids) {
    try {
      const acc = await checkoutAsset(ctx, {
        assetId, toType: input.toType, toId: input.toId,
        expectedReturn: input.expectedReturn ?? null,
        note: `Kit ${kit.codigo ?? ""} ${kit.nome}${input.note ? ` — ${input.note}` : ""}`.trim(),
        signature: input.signature ?? null,
        termText: input.signature ? textoKit : null,
        photoPath: input.fotos?.find((f) => sit.itens[f.ordem]?.itemId === assetId)?.path ?? null,
      });
      if (acc) termos.push(acc);
    } catch (e) {
      avisos.push(`${assetId}: ${(e as Error).message}`);
    }
  }
  return { kitId: input.kitId, loanId, bens: ids.length - avisos.length, termos, avisos };
}

/** Devolve o kit inteiro, com foto de cada item conferido na volta. */
export async function devolverKit(
  ctx: AuditContext,
  input: {
    kitId: number; condition?: string | null; note?: string | null; locationId?: number | null;
    fotos?: { ordem: number; rotulo: string; path: string }[];
  },
): Promise<ResultadoKit> {
  const orgId = ctx.orgId!;
  const agora = new Date();

  const [aberto] = await db.select({ id: kitLoans.id }).from(kitLoans)
    .where(and(
      eq(kitLoans.organizationId, orgId),
      eq(kitLoans.kitId, input.kitId),
      isNull(kitLoans.returnedAt),
      isNull(kitLoans.deletedAt),
    ))
    .orderBy(desc(kitLoans.id)).limit(1);

  const itens = await itensDoKit(orgId, input.kitId);

  await withAudit(ctx, async (tx) => {
    if (aberto) {
      await tx.update(kitLoans).set({
        returnedAt: agora, returnedBy: ctx.userId ?? null,
        returnCondition: input.condition || null,
        returnNote: input.note || null,
        updatedAt: agora, updatedBy: ctx.userId ?? null,
      }).where(and(eq(kitLoans.organizationId, orgId), eq(kitLoans.id, aberto.id)));

      if (input.fotos?.length) {
        await tx.insert(kitLoanPhotos).values(input.fotos.map((f) => ({
          organizationId: orgId, kitLoanId: aberto.id,
          kitItemId: itens[f.ordem]?.rowId ?? null,
          rotulo: f.rotulo.slice(0, 200), ordem: f.ordem, momento: "devolucao",
          photoUrl: f.path,
          createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
        })));
      }
    }

    await tx.update(kits).set({
      assignedToType: null, assignedToId: null, expectedCheckin: null,
      ...(input.locationId ? { locationId: input.locationId } : {}),
      updatedAt: agora, updatedBy: ctx.userId ?? null,
    }).where(and(eq(kits.id, input.kitId), eq(kits.organizationId, orgId)));
  });

  const termos: number[] = [];
  const avisos: string[] = [];

  // Os acessórios que saíram com este empréstimo voltam ao estoque. Os
  // consumíveis não voltam: a saída deles foi definitiva, por definição.
  if (aberto) {
    const entregues = await db.select({ id: accessoryCheckouts.id })
      .from(accessoryCheckouts)
      .where(and(
        eq(accessoryCheckouts.organizationId, orgId),
        eq(accessoryCheckouts.kitLoanId, aberto.id),
        isNull(accessoryCheckouts.checkedInAt),
        isNull(accessoryCheckouts.deletedAt),
      ));
    const { checkinAccessory } = await import("./accessories");
    for (const e of entregues) {
      try {
        await checkinAccessory(ctx, e.id);
      } catch (err) {
        avisos.push(`acessório #${e.id}: ${(err as Error).message}`);
      }
    }
  }

  const { checkinAsset } = await import("./assets");
  const ids = await bensDoKit(orgId, input.kitId);
  let devolvidos = 0;
  for (const assetId of ids) {
    try {
      const t = await checkinAsset(ctx, {
        assetId,
        locationId: input.locationId ?? null,
        note: input.note ?? null,
        condition: input.condition ?? null,
        photoPath: input.fotos?.find((f) => itens[f.ordem]?.itemId === assetId)?.path ?? null,
      });
      devolvidos++;
      if (t) termos.push(t);
    } catch (e) {
      // bem que já estava devolvido não é erro do usuário: apenas não conta
      const msg = (e as Error).message;
      if (!msg.includes("não está emprestado")) avisos.push(`${assetId}: ${msg}`);
    }
  }
  return { kitId: input.kitId, bens: devolvidos, termos, avisos };
}

/** Marca todos os bens do kit como encontrados numa sessão de inventário. */
export async function contarKitNoInventario(ctx: AuditContext, sessionId: number, kitId: number, geo?: { lat?: string | null; lng?: string | null }) {
  const ids = await bensDoKit(ctx.orgId!, kitId);
  if (!ids.length) throw new Error("Este kit não tem bens patrimoniados para contar.");

  const { contarLote } = await import("./inventory-sessions");
  const r = await contarLote(ctx, sessionId, ids, geo);

  await withAudit(ctx, async (tx) => {
    await tx.update(kits).set({
      lastInventoryAt: new Date(),
      lastInventoryBy: ctx.userId ?? null,
      lastInventorySessionId: sessionId,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(kits.id, kitId), eq(kits.organizationId, ctx.orgId!)));
  });
  return r;
}

/** Encontra o kit pelo código — permite ler a etiqueta do kit como se fosse um bem. */
export async function kitPorCodigo(orgId: number, codigo: string) {
  const [k] = await db.select({ id: kits.id, nome: kits.name, codigo: kits.codigo })
    .from(kits)
    .where(and(eq(kits.organizationId, orgId), eq(kits.codigo, codigo.trim()), isNull(kits.deletedAt)));
  return k ?? null;
}

/** Lista de kits com a contagem de itens e a situação de empréstimo. */
export async function listarKits(orgId: number, escopo?: Escopo) {
  return db.select({
    id: kits.id, codigo: kits.codigo, name: kits.name, loanable: kits.loanable,
    categoria: categories.name, local: locations.name,
    lastInventoryAt: kits.lastInventoryAt,
    itens: sql<number>`(
      select count(*) from kit_items ki
      where ki.kit_id = ${kits.id} and ki.deleted_at is null
    )::int`,
    fora: sql<number>`(
      select count(*) from kit_items ki
      join assets a on a.id = ki.item_id and a.deleted_at is null
      where ki.kit_id = ${kits.id} and ki.deleted_at is null
        and ki.item_type = 'asset' and a.assigned_to_id is not null
    )::int`,
  })
    .from(kits)
    .leftJoin(categories, eq(categories.id, kits.categoryId))
    .leftJoin(locations, eq(locations.id, kits.locationId))
    .where(and(eq(kits.organizationId, orgId), isNull(kits.deletedAt),
      escopo ? escopoDe_.kits(escopo) : undefined))
    .orderBy(asc(kits.name));
}
