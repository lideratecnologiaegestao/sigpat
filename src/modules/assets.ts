import "server-only";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { assets, movements, checkoutAcceptances } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";

type AssignType = "user" | "location" | "department" | "asset" | "person";

export type AssetInput = {
  name: string;
  assetTag?: string | null;
  serial?: string | null;
  categoryId?: number | null;
  subcategoryId?: number | null;
  manufacturerId?: number | null;
  modelName?: string | null;
  modelId?: number | null;
  loanable?: boolean;
  statusId?: number | null;
  locationId?: number | null;
  departmentId?: number | null;
  purchaseCost?: number | null;
  notes?: string | null;
  /** Foto do bem, gravada no cadastro em campo. */
  imageUrl?: string | null;
  custom?: Record<string, unknown> | null;
  // Contabilidade — só chegam preenchidos quando o módulo está habilitado.
  contaContabilId?: number | null;
  origem?: string | null;
  valorJusto?: number | null;
  vidaUtilMeses?: number | null;
  valorResidual?: number | null;
  inicioDepreciacao?: Date | null;
};

/**
 * Campos contábeis normalizados para gravação.
 * `undefined` (módulo desligado) não vira `null`: apagaria valores já
 * lançados de quem desligou o módulo temporariamente.
 */
function camposContabeis(data: AssetInput) {
  const v: Record<string, unknown> = {};
  if (data.contaContabilId !== undefined) v.contaContabilId = data.contaContabilId;
  if (data.origem !== undefined && data.origem) v.origem = data.origem;
  if (data.valorJusto !== undefined) v.valorJusto = data.valorJusto != null ? String(data.valorJusto) : null;
  if (data.vidaUtilMeses !== undefined) v.vidaUtilMeses = data.vidaUtilMeses;
  if (data.valorResidual !== undefined) v.valorResidual = data.valorResidual != null ? String(data.valorResidual) : null;
  if (data.inicioDepreciacao !== undefined) v.inicioDepreciacao = data.inicioDepreciacao;
  return v;
}

export const PREFIXO_PADRAO = "SIGPAT";

/**
 * Maior número já usado com um prefixo, lendo o sufixo numérico das etiquetas.
 * Contar linhas não serve: bens desativados continuam ocupando o número, e a
 * contagem repetiria uma etiqueta já existente.
 */
async function ultimoNumero(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
  prefixo: string,
): Promise<number> {
  const [r] = await tx
    .select({
      max: sql<number>`coalesce(max(nullif(regexp_replace(${assets.assetTag}, '^.*?(\\d+)$', '\\1'), ${assets.assetTag})::bigint), 0)`,
    })
    .from(assets)
    .where(and(eq(assets.organizationId, orgId), sql`${assets.assetTag} like ${prefixo + "-%"}`));
  return Number(r?.max ?? 0);
}

export const formatarTag = (prefixo: string, n: number, digitos = 4) =>
  `${prefixo}-${String(n).padStart(digitos, "0")}`;

/** Gera a próxima etiqueta livre para a organização. */
async function nextTag(tx: Parameters<Parameters<typeof withAudit>[1]>[0], orgId: number) {
  return formatarTag(PREFIXO_PADRAO, (await ultimoNumero(tx, orgId, PREFIXO_PADRAO)) + 1);
}

export async function createAsset(ctx: AuditContext, data: AssetInput) {
  return withAudit(ctx, async (tx) => {
    const tag = data.assetTag?.trim() || (await nextTag(tx, ctx.orgId!));
    const [row] = await tx
      .insert(assets)
      .values({
        organizationId: ctx.orgId!,
        assetTag: tag,
        name: data.name,
        serial: data.serial || null,
        categoryId: data.categoryId ?? null,
        subcategoryId: data.subcategoryId ?? null,
        manufacturerId: data.manufacturerId ?? null,
        modelName: data.modelName || null,
        modelId: data.modelId ?? null,
        loanable: data.loanable ?? true,
        statusId: data.statusId ?? null,
        locationId: data.locationId ?? null,
        departmentId: data.departmentId ?? null,
        purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
        notes: data.notes || null,
        imageUrl: data.imageUrl || null,
        custom: data.custom ?? {},
        ...camposContabeis(data),
        createdBy: ctx.userId ?? null,
        updatedBy: ctx.userId ?? null,
      })
      .returning({ id: assets.id });
    return row.id;
  });
}

export async function updateAsset(ctx: AuditContext, id: number, data: AssetInput) {
  return withAudit(ctx, async (tx) => {
    await tx
      .update(assets)
      .set({
        name: data.name,
        serial: data.serial || null,
        categoryId: data.categoryId ?? null,
        subcategoryId: data.subcategoryId ?? null,
        manufacturerId: data.manufacturerId ?? null,
        modelName: data.modelName || null,
        modelId: data.modelId ?? null,
        loanable: data.loanable ?? true,
        statusId: data.statusId ?? null,
        locationId: data.locationId ?? null,
        departmentId: data.departmentId ?? null,
        purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
        notes: data.notes || null,
        ...(data.custom ? { custom: data.custom } : {}),
        ...camposContabeis(data),
        updatedAt: new Date(),
        updatedBy: ctx.userId ?? null,
      })
      .where(and(eq(assets.id, id), eq(assets.organizationId, ctx.orgId!)));
  });
}

export type LoteInput = AssetInput & {
  quantidade: number;
  /** auto = numera na hora · depois = deixa em branco para a rotina · manual = usa o prefixo informado */
  numeracao: "auto" | "depois" | "manual";
  prefixo?: string | null;
  inicio?: number | null;
  digitos?: number | null;
  /** Acrescenta " 001", " 002"… ao nome, para distinguir as unidades. */
  numerarNome?: boolean;
};

/**
 * Cria N bens idênticos numa única transação.
 *
 * Mil cadeiras não podem virar mil transações: aqui é um insert em blocos
 * dentro de uma transação só. A auditoria continua registrando linha a linha,
 * que é o comportamento esperado — cada bem tem sua própria história.
 */
export async function criarEmLote(ctx: AuditContext, data: LoteInput) {
  const qtd = Math.max(1, Math.min(2000, Math.trunc(data.quantidade || 1)));
  const digitos = Math.max(1, Math.min(8, data.digitos ?? 4));

  return withAudit(ctx, async (tx) => {
    let proximo = 0;
    let prefixo = PREFIXO_PADRAO;

    if (data.numeracao === "manual") {
      prefixo = (data.prefixo || PREFIXO_PADRAO).trim().replace(/[^A-Za-z0-9_]/g, "").toUpperCase() || PREFIXO_PADRAO;
      proximo = data.inicio && data.inicio > 0 ? Math.trunc(data.inicio) : (await ultimoNumero(tx, ctx.orgId!, prefixo)) + 1;
    } else if (data.numeracao === "auto") {
      proximo = (await ultimoNumero(tx, ctx.orgId!, prefixo)) + 1;
    }

    const linhas = Array.from({ length: qtd }, (_, i) => ({
      organizationId: ctx.orgId!,
      assetTag: data.numeracao === "depois" ? null : formatarTag(prefixo, proximo + i, digitos),
      name: data.numerarNome ? `${data.name} ${String(i + 1).padStart(3, "0")}` : data.name,
      serial: null,
      categoryId: data.categoryId ?? null,
      subcategoryId: data.subcategoryId ?? null,
      manufacturerId: data.manufacturerId ?? null,
      modelName: data.modelName || null,
      modelId: data.modelId ?? null,
      statusId: data.statusId ?? null,
      locationId: data.locationId ?? null,
      departmentId: data.departmentId ?? null,
      purchaseCost: data.purchaseCost != null ? String(data.purchaseCost) : null,
      notes: data.notes || null,
      loanable: data.loanable ?? true,
      custom: data.custom ?? {},
      ...camposContabeis(data),
      createdBy: ctx.userId ?? null,
      updatedBy: ctx.userId ?? null,
    }));

    // blocos de 200: o driver tem limite de parâmetros por instrução
    const BLOCO = 200;
    let criados = 0;
    for (let i = 0; i < linhas.length; i += BLOCO) {
      const r = await tx.insert(assets).values(linhas.slice(i, i + BLOCO)).returning({ id: assets.id });
      criados += r.length;
    }
    return {
      criados,
      primeira: linhas[0]?.assetTag ?? null,
      ultima: linhas[linhas.length - 1]?.assetTag ?? null,
    };
  });
}

/**
 * O bem que já usa esse tombo, se houver.
 *
 * Etiqueta repetida é o erro mais provável do cadastro em campo — duas pessoas
 * na mesma sala, blocos de numeração trocados. Devolver **qual** é o bem
 * permite recusar dizendo o que aconteceu, em vez de um "erro ao salvar".
 * Bem excluído não conta: o tombo volta a ficar livre.
 */
export async function tomboEmUso(orgId: number, tombo: string): Promise<{ id: number; nome: string } | null> {
  const t = tombo.trim();
  if (!t) return null;
  const [existente] = await db.select({ id: assets.id, nome: assets.name })
    .from(assets)
    .where(and(eq(assets.organizationId, orgId), isNull(assets.deletedAt), eq(assets.assetTag, t)));
  return existente ?? null;
}

/**
 * Os nomes que a entidade já usa, dos mais repetidos para os menos.
 *
 * Serve de sugestão ao cadastro em campo. Catálogo de modelos quase nunca
 * existe numa entidade que está inventariando pela primeira vez — o que existe
 * é o acervo já digitado, e nele "Cadeira estofada" aparece trezentas vezes.
 * Puxar dali evita que o mesmo bem entre com cinco grafias diferentes.
 */
export async function nomesUsados(orgId: number, limite = 200): Promise<string[]> {
  const linhas = await db
    .select({ nome: assets.name, n: sql<number>`count(*)::int` })
    .from(assets)
    .where(and(eq(assets.organizationId, orgId), isNull(assets.deletedAt)))
    .groupBy(assets.name)
    .orderBy(sql`count(*) desc`, asc(assets.name))
    .limit(limite * 4);

  // Acervo numerado — "Cadeira estofada 1", "Cadeira estofada 2" — encheria a
  // sugestão de variações da mesma coisa. Só colapsa o número quando existe
  // mesmo uma série: "Projetor Epson 3000", sozinho, continua inteiro.
  const raiz = (nome: string) => nome.replace(/\s+\d{1,3}$/, "");
  const serie = new Map<string, number>();
  for (const l of linhas) {
    const r = raiz(l.nome);
    if (r !== l.nome) serie.set(r, (serie.get(r) ?? 0) + 1);
  }

  const vistos = new Set<string>();
  const nomes: string[] = [];
  for (const l of linhas) {
    const r = raiz(l.nome);
    const sugestao = (serie.get(r) ?? 0) > 1 ? r : l.nome;
    if (vistos.has(sugestao)) continue;
    vistos.add(sugestao);
    nomes.push(sugestao);
    if (nomes.length >= limite) break;
  }
  return nomes;
}

/** Quantos bens ainda estão sem número de tombamento. */
export async function contarSemTombamento(orgId: number) {
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(assets)
    .where(and(eq(assets.organizationId, orgId), isNull(assets.deletedAt), isNull(assets.assetTag)));
  return Number(r?.n ?? 0);
}

/**
 * Rotina de tombamento: numera de uma vez todos os bens que entraram sem etiqueta.
 * Segue a ordem de cadastro, para o lote sair com números contíguos.
 */
export async function gerarTombamentosPendentes(ctx: AuditContext, prefixoDesejado?: string | null, digitos = 4) {
  const prefixo = (prefixoDesejado || PREFIXO_PADRAO).trim().replace(/[^A-Za-z0-9_]/g, "").toUpperCase() || PREFIXO_PADRAO;

  return withAudit(ctx, async (tx) => {
    const pendentes = await tx.select({ id: assets.id }).from(assets)
      .where(and(eq(assets.organizationId, ctx.orgId!), isNull(assets.deletedAt), isNull(assets.assetTag)))
      .orderBy(asc(assets.id));
    if (!pendentes.length) return { numerados: 0, primeira: null as string | null, ultima: null as string | null };

    let n = (await ultimoNumero(tx, ctx.orgId!, prefixo)) + 1;
    const primeira = formatarTag(prefixo, n, digitos);

    for (const p of pendentes) {
      await tx.update(assets)
        .set({ assetTag: formatarTag(prefixo, n, digitos), updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(eq(assets.id, p.id));
      n++;
    }
    return { numerados: pendentes.length, primeira, ultima: formatarTag(prefixo, n - 1, digitos) };
  });
}

/** Altera um único campo de um bem — usado pelas ações em lote. */
export async function bulkSetField(
  ctx: AuditContext,
  id: number,
  campo: "statusId" | "locationId",
  valor: number,
) {
  return withAudit(ctx, async (tx) => {
    const r = await tx.update(assets)
      .set({ [campo]: valor, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(assets.id, id), eq(assets.organizationId, ctx.orgId!), isNull(assets.deletedAt)))
      .returning({ id: assets.id });
    if (!r.length) throw new Error("Bem não encontrado nesta organização.");
  });
}

export async function checkoutAsset(
  ctx: AuditContext,
  input: {
    assetId: number; toType: AssignType; toId: number; expectedReturn?: Date | null; note?: string | null;
    signature?: string | null; termText?: string | null; photoPath?: string | null;
  },
) {
  return withAudit(ctx, async (tx) => {
    // Um bem já entregue precisa ser devolvido antes de sair de novo: sem isso a
    // entrega sobrescreveria o portador anterior sem devolução nem termo de encerramento.
    const [atual] = await tx
      .select({ assignedType: assets.assignedToType, assignedId: assets.assignedToId, loanable: assets.loanable })
      .from(assets)
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!)));
    if (!atual) throw new Error("Bem não encontrado nesta organização.");
    if (atual.assignedId != null) {
      throw new Error("Este bem já está entregue. Registre a devolução antes de entregá-lo novamente.");
    }
    if (atual.loanable === false) {
      throw new Error("Este bem está marcado como não emprestável. Altere o cadastro se quiser liberá-lo.");
    }

    await tx
      .update(assets)
      .set({
        assignedToType: input.toType,
        assignedToId: input.toId,
        lastCheckout: new Date(),
        expectedCheckin: input.expectedReturn ?? null,
        updatedAt: new Date(),
        updatedBy: ctx.userId ?? null,
      })
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!)));

    const [mov] = await tx.insert(movements).values({
      organizationId: ctx.orgId!,
      movementType: "checkout",
      itemType: "asset",
      itemId: input.assetId,
      toType: input.toType,
      toId: input.toId,
      expectedReturn: input.expectedReturn ?? null,
      note: input.note || null,
      photoUrl: input.photoPath || null,
      performedBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null,
    }).returning({ id: movements.id });

    // O termo nasce sempre que há assinatura OU foto: é ele que a devolução
    // vai fechar depois, para os dois atos caberem no mesmo documento.
    if (input.signature || input.photoPath) {
      const [acc] = await tx.insert(checkoutAcceptances).values({
        organizationId: ctx.orgId!,
        movementId: mov.id,
        itemType: "asset",
        itemId: input.assetId,
        assignedToId: input.toType === "person" ? input.toId : null,
        acceptedAt: new Date(),
        signatureUrl: input.signature || null,
        eulaSnapshot: input.termText || null,
        photoUrl: input.photoPath || null,
        createdBy: ctx.userId ?? null,
        updatedBy: ctx.userId ?? null,
      }).returning({ id: checkoutAcceptances.id });
      return acc.id as number;
    }
    return null;
  });
}

export async function checkinAsset(
  ctx: AuditContext,
  input: {
    assetId: number; locationId?: number | null; note?: string | null;
    condition?: string | null; photoPath?: string | null;
  },
) {
  return withAudit(ctx, async (tx) => {
    const [current] = await tx
      .select({ t: assets.assignedToType, i: assets.assignedToId })
      .from(assets)
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!)));
    if (!current) throw new Error("Bem não encontrado nesta organização.");
    if (current.i == null) throw new Error("Este bem não está emprestado.");

    const agora = new Date();
    await tx
      .update(assets)
      .set({
        assignedToType: null,
        assignedToId: null,
        lastCheckin: agora,
        expectedCheckin: null,
        ...(input.locationId ? { locationId: input.locationId } : {}),
        updatedAt: agora,
        updatedBy: ctx.userId ?? null,
      })
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!)));

    const [mov] = await tx.insert(movements).values({
      organizationId: ctx.orgId!,
      movementType: "checkin",
      itemType: "asset",
      itemId: input.assetId,
      fromType: current.t ?? null,
      fromId: current.i ?? null,
      toType: input.locationId ? "location" : null,
      toId: input.locationId ?? null,
      note: input.note || null,
      condition: input.condition || null,
      photoUrl: input.photoPath || null,
      actualReturn: agora,
      performedBy: ctx.userId ?? null,
      createdBy: ctx.userId ?? null,
    }).returning({ id: movements.id });

    // Fecha o termo da entrega em aberto: a baixa é escrita no MESMO documento,
    // então imprimir de novo mostra entrega e devolução na mesma folha.
    const [aberto] = await tx.select({ id: checkoutAcceptances.id })
      .from(checkoutAcceptances)
      .where(and(
        eq(checkoutAcceptances.organizationId, ctx.orgId!),
        eq(checkoutAcceptances.itemType, "asset"),
        eq(checkoutAcceptances.itemId, input.assetId),
        isNull(checkoutAcceptances.returnedAt),
        isNull(checkoutAcceptances.deletedAt),
      ))
      .orderBy(desc(checkoutAcceptances.id)).limit(1);

    if (aberto) {
      await tx.update(checkoutAcceptances).set({
        returnedAt: agora,
        returnedBy: ctx.userId ?? null,
        returnMovementId: mov.id,
        returnCondition: input.condition || null,
        returnNote: input.note || null,
        returnPhotoUrl: input.photoPath || null,
        updatedAt: agora, updatedBy: ctx.userId ?? null,
      }).where(eq(checkoutAcceptances.id, aberto.id));
    }
    return aberto?.id ?? null;
  });
}

export async function softDeleteAsset(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx
      .update(assets)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(assets.id, id), eq(assets.organizationId, ctx.orgId!)));
  });
}

export async function restoreAsset(ctx: AuditContext, id: number) {
  return withAudit(ctx, async (tx) => {
    await tx
      .update(assets)
      .set({ deletedAt: null, deletedBy: null, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(assets.id, id), eq(assets.organizationId, ctx.orgId!)));
  });
}
