import "server-only";
import { and, eq, isNull, asc, sql, ne, inArray } from "drizzle-orm";
import { db } from "@/db";
import { tipos, organizations } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { semearTipos } from "@/db/seed-tipos";
import { DOMINIOS, DOMINIO_POR_NOME } from "@/db/tipos-padrao";

export { semearTipos, DOMINIOS, DOMINIO_POR_NOME };

export type Tipo = {
  id: number; codigo: string; rotulo: string; cor: string | null;
  ordem: number; ativo: boolean; padrao: boolean; sistema: boolean;
  descricao: string | null;
};

/**
 * Opções de um domínio para montar uma lista de seleção.
 *
 * Traz também os inativos que ainda estão em uso? Não: quem já foi gravado
 * continua sendo exibido pelo rótulo (ver `rotulosDe`), mas não volta a ser
 * oferecido. Desativar serve exatamente para parar de oferecer sem apagar
 * o histórico.
 */
export async function opcoesDe(orgId: number, dominio: string): Promise<Tipo[]> {
  return db.select({
    id: tipos.id, codigo: tipos.codigo, rotulo: tipos.rotulo, cor: tipos.cor,
    ordem: tipos.ordem, ativo: tipos.ativo, padrao: tipos.padrao, sistema: tipos.sistema,
    descricao: tipos.descricao,
  })
    .from(tipos)
    .where(and(
      eq(tipos.organizationId, orgId), eq(tipos.dominio, dominio),
      eq(tipos.ativo, true), isNull(tipos.deletedAt),
    ))
    .orderBy(asc(tipos.ordem), asc(tipos.rotulo));
}

/** Vários domínios de uma vez, para telas que montam muitos campos. */
export async function opcoesDeVarios(orgId: number, dominios: string[]) {
  if (!dominios.length) return {};
  const linhas = await db.select({
    dominio: tipos.dominio, id: tipos.id, codigo: tipos.codigo, rotulo: tipos.rotulo,
    cor: tipos.cor, ordem: tipos.ordem, ativo: tipos.ativo, padrao: tipos.padrao,
    sistema: tipos.sistema, descricao: tipos.descricao,
  })
    .from(tipos)
    .where(and(
      eq(tipos.organizationId, orgId), eq(tipos.ativo, true), isNull(tipos.deletedAt),
      inArray(tipos.dominio, dominios),
    ))
    .orderBy(asc(tipos.ordem), asc(tipos.rotulo));

  const mapa: Record<string, Tipo[]> = {};
  for (const d of dominios) mapa[d] = [];
  for (const l of linhas) (mapa[l.dominio] ??= []).push(l);
  return mapa;
}

/**
 * Código → rótulo, para exibir registros antigos.
 * Inclui os desativados: um bem gravado como "Diácono" continua mostrando
 * "Diácono" mesmo depois de o tipo sair da lista de escolhas.
 */
export async function rotulosDe(orgId: number, dominio: string): Promise<Record<string, string>> {
  const linhas = await db.select({ codigo: tipos.codigo, rotulo: tipos.rotulo })
    .from(tipos)
    .where(and(eq(tipos.organizationId, orgId), eq(tipos.dominio, dominio), isNull(tipos.deletedAt)));
  return Object.fromEntries(linhas.map((l) => [l.codigo, l.rotulo]));
}

export async function rotulosDeVarios(orgId: number, dominios: string[]) {
  if (!dominios.length) return {};
  const linhas = await db.select({ dominio: tipos.dominio, codigo: tipos.codigo, rotulo: tipos.rotulo })
    .from(tipos)
    .where(and(
      eq(tipos.organizationId, orgId), isNull(tipos.deletedAt),
      inArray(tipos.dominio, dominios),
    ));
  const mapa: Record<string, Record<string, string>> = {};
  for (const d of dominios) mapa[d] = {};
  for (const l of linhas) (mapa[l.dominio] ??= {})[l.codigo] = l.rotulo;
  return mapa;
}

/** Todos os domínios com seus valores, para a tela de administração. */
export async function listarTudo(orgId: number) {
  const linhas = await db.select().from(tipos)
    .where(and(eq(tipos.organizationId, orgId), isNull(tipos.deletedAt)))
    .orderBy(asc(tipos.dominio), asc(tipos.ordem), asc(tipos.rotulo));

  return DOMINIOS.map((d) => ({
    ...d,
    itens: linhas.filter((l) => l.dominio === d.dominio),
  }));
}

/** Gera um código a partir do rótulo: "Líder de célula" → "lider_de_celula". */
export function codigoDe(rotulo: string) {
  return rotulo
    .normalize("NFD").replace(/\p{M}/gu, "")   // tira os acentos
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64) || "tipo";
}

export async function criarTipo(ctx: AuditContext, data: {
  dominio: string; rotulo: string; cor?: string | null; descricao?: string | null;
}) {
  const def = DOMINIO_POR_NOME.get(data.dominio);
  if (!def) throw new Error("Lista desconhecida.");
  if (!def.editavel) throw new Error(`“${def.titulo}” não aceita itens novos: o sistema decide o que fazer com base nesses valores. Você pode renomeá-los.`);
  const rotulo = data.rotulo.trim();
  if (!rotulo) throw new Error("Informe o nome do tipo.");

  const org = ctx.orgId!;
  const base = codigoDe(rotulo);

  return withAudit(ctx, async (tx) => {
    // código único dentro do domínio; repetido ganha sufixo
    const usados = await tx.select({ codigo: tipos.codigo }).from(tipos)
      .where(and(eq(tipos.organizationId, org), eq(tipos.dominio, data.dominio)));
    const set = new Set(usados.map((u) => u.codigo));
    let codigo = base, i = 2;
    while (set.has(codigo)) codigo = `${base}_${i++}`;

    const [{ max }] = await tx.select({ max: sql<number>`coalesce(max(${tipos.ordem}),0)::int` })
      .from(tipos).where(and(eq(tipos.organizationId, org), eq(tipos.dominio, data.dominio)));

    const [t] = await tx.insert(tipos).values({
      organizationId: org, dominio: data.dominio, codigo, rotulo,
      cor: data.cor || null, descricao: data.descricao || null,
      ordem: max + 10, ativo: true, padrao: false, sistema: false,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: tipos.id });
    return { id: t.id, codigo };
  });
}

/** Renomear vale para todos, inclusive os do sistema — o código não muda. */
export async function renomearTipo(ctx: AuditContext, id: number, data: {
  rotulo: string; cor?: string | null; descricao?: string | null;
}) {
  const rotulo = data.rotulo.trim();
  if (!rotulo) throw new Error("Informe o nome do tipo.");
  return withAudit(ctx, async (tx) => {
    await tx.update(tipos).set({
      rotulo, cor: data.cor || null, descricao: data.descricao || null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(eq(tipos.id, id), eq(tipos.organizationId, ctx.orgId!)));
  });
}

export async function moverTipo(ctx: AuditContext, id: number, direcao: "cima" | "baixo") {
  const org = ctx.orgId!;
  const [alvo] = await db.select().from(tipos)
    .where(and(eq(tipos.id, id), eq(tipos.organizationId, org)));
  if (!alvo) throw new Error("Tipo não encontrado.");

  const irmaos = await db.select({ id: tipos.id, ordem: tipos.ordem }).from(tipos)
    .where(and(eq(tipos.organizationId, org), eq(tipos.dominio, alvo.dominio), isNull(tipos.deletedAt)))
    .orderBy(asc(tipos.ordem), asc(tipos.rotulo));

  const pos = irmaos.findIndex((x) => x.id === id);
  const vizinho = direcao === "cima" ? irmaos[pos - 1] : irmaos[pos + 1];
  if (!vizinho) return; // já está na ponta

  return withAudit(ctx, async (tx) => {
    await tx.update(tipos).set({ ordem: vizinho.ordem, updatedBy: ctx.userId ?? null }).where(and(eq(tipos.organizationId, org), eq(tipos.id, alvo.id)));
    await tx.update(tipos).set({ ordem: alvo.ordem, updatedBy: ctx.userId ?? null }).where(and(eq(tipos.organizationId, org), eq(tipos.id, vizinho.id)));
  });
}

/**
 * Ativa ou desativa. Desativar não apaga: o registro que já usa o tipo
 * continua exibindo o rótulo, ele só deixa de ser oferecido nos formulários.
 */
export async function alternarTipo(ctx: AuditContext, id: number, ativo: boolean) {
  const org = ctx.orgId!;
  const [alvo] = await db.select().from(tipos)
    .where(and(eq(tipos.id, id), eq(tipos.organizationId, org)));
  if (!alvo) throw new Error("Tipo não encontrado.");
  if (!ativo && alvo.padrao) throw new Error("Este é o tipo padrão da lista. Escolha outro padrão antes de desativá-lo.");
  if (!ativo && alvo.sistema) throw new Error("Os valores desta lista são usados pelo sistema e não podem ser desativados.");

  return withAudit(ctx, async (tx) => {
    await tx.update(tipos).set({ ativo, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(tipos.organizationId, org), eq(tipos.id, id)));
  });
}

/** Define o pré-selecionado do domínio; o anterior perde a marca. */
export async function definirPadrao(ctx: AuditContext, id: number) {
  const org = ctx.orgId!;
  const [alvo] = await db.select().from(tipos)
    .where(and(eq(tipos.id, id), eq(tipos.organizationId, org)));
  if (!alvo) throw new Error("Tipo não encontrado.");
  if (!alvo.ativo) throw new Error("Um tipo desativado não pode ser o padrão.");

  return withAudit(ctx, async (tx) => {
    await tx.update(tipos).set({ padrao: false, updatedBy: ctx.userId ?? null })
      .where(and(eq(tipos.organizationId, org), eq(tipos.dominio, alvo.dominio), ne(tipos.id, id)));
    await tx.update(tipos).set({ padrao: true, updatedAt: new Date(), updatedBy: ctx.userId ?? null })
      .where(and(eq(tipos.organizationId, org), eq(tipos.id, id)));
  });
}

/** Instala o que falta, respeitando o tipo da organização. */
export async function instalarTipos(ctx: AuditContext) {
  const org = ctx.orgId!;
  const [o] = await db.select({ type: organizations.type }).from(organizations).where(eq(organizations.id, org));
  return withAudit(ctx, (tx) => semearTipos(tx, org, ctx.userId ?? null, o?.type ?? "company"));
}

/** Quantos registros usam cada código — mostra o peso de desativar um tipo. */
export async function usoDoDominio(orgId: number, dominio: string): Promise<Record<string, number>> {
  const fontes: Record<string, { tabela: string; coluna: string }> = {
    person_type: { tabela: "people", coluna: "type" },
    location_type: { tabela: "locations", coluna: "type" },
    vehicle_category: { tabela: "vehicles", coluna: "category" },
    fuel_type: { tabela: "vehicles", coluna: "fuel" },
    real_estate_kind: { tabela: "real_estate", coluna: "kind" },
    occupancy_type: { tabela: "real_estate", coluna: "occupancy" },
    maintenance_type: { tabela: "maintenances", coluna: "maintenance_type" },
    vehicle_part_type: { tabela: "vehicle_parts", coluna: "tipo" },
    vehicle_doc_type: { tabela: "vehicle_docs", coluna: "tipo" },
    tag_type: { tabela: "asset_tags", coluna: "tag_type" },
    veiculo_situacao: { tabela: "vehicles", coluna: "situacao" },
  };
  const f = fontes[dominio];
  if (!f) return {};
  // nomes vêm do mapa acima, nunca do usuário — não há injeção possível aqui
  const r = await db.execute(sql.raw(
    `select ${f.coluna}::text as codigo, count(*)::int as n
       from ${f.tabela}
      where organization_id = ${Number(orgId)} and deleted_at is null
      group by 1`,
  ));
  return Object.fromEntries((r as unknown as { codigo: string; n: number }[]).map((x) => [x.codigo, Number(x.n)]));
}
