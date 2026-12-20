import "server-only";
import { exigirDestinatario, exigirDaOrganizacao } from "@/lib/da-organizacao";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, movements, checkoutAcceptances, organizations, locations, departments,
  categories, manufacturers, statusLabels, assetModels, contasContabeis,
} from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { PREFIXO_PADRAO, normalizarPrefixo, formatarTag, digitosValidos } from "@/lib/tombo";
import {
  blocosReservados, daSerie, faixaDoLocal, numeroDaTag, primeiroForaDosBlocos, proximoDoBloco,
} from "./numeracao";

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

// a forma do tombo mora em `@/lib/tombo`, para a grade de faixas por filial
// poder usá-la sem criar um ciclo com este módulo
export { PREFIXO_PADRAO, normalizarPrefixo, formatarTag };

/**
 * Maior número já usado numa série, lendo o sufixo numérico das etiquetas.
 * Contar linhas não serve: bens desativados continuam ocupando o número, e a
 * contagem repetiria uma etiqueta já existente.
 */
async function ultimoNumero(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
  prefixo: string,
): Promise<number> {
  const [r] = await tx
    .select({ max: sql<number>`coalesce(max(${numeroDaTag}), 0)` })
    .from(assets)
    .where(and(eq(assets.organizationId, orgId), daSerie(prefixo)));
  return Number(r?.max ?? 0);
}

/**
 * Como a organização numera: prefixo (vazio = nenhum) e quantos dígitos.
 *
 * Lido de dentro da transação porque a numeração automática depende dele e não
 * pode enxergar um valor diferente do que a gravação vai usar.
 */
async function numeracaoDaOrg(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
): Promise<{ prefixo: string; digitos: number }> {
  const [o] = await tx.select({ settings: organizations.settings })
    .from(organizations).where(eq(organizations.id, orgId));
  const st = (o?.settings as Record<string, unknown>) ?? {};
  // sem nada configurado, mantém o comportamento antigo — quem já numerou com
  // SIGPAT-0001 não pode ver a série trocar debaixo do pé
  const usa = st.tombamentoUsaPrefixo !== false;
  return {
    prefixo: usa ? (normalizarPrefixo(st.tombamentoPrefixo as string) || PREFIXO_PADRAO) : "",
    digitos: digitosValidos(st.tombamentoDigitos),
  };
}

/**
 * Gera a próxima etiqueta livre.
 *
 * Quando a unidade onde o bem entra tem bloco reservado, o número sai de lá —
 * é o que sustenta a sequência única de uma rede: o próprio número diz de quem
 * é o bem. Sem bloco, segue a sequência geral da entidade.
 */
async function nextTag(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
  locationId?: number | null,
) {
  const { prefixo, digitos } = await numeracaoDaOrg(tx, orgId);
  const doBloco = await proximoDoBloco(tx, orgId, locationId ?? null, prefixo, digitos);
  if (doBloco) return doBloco;
  return formatarTag(prefixo, await proximoDaSequenciaGeral(tx, orgId, prefixo, 1), digitos);
}

/**
 * O próximo número da sequência geral, desviando dos blocos reservados.
 *
 * Bloco reservado é reservado: quem não tem bloco não pode continuar a
 * sequência por cima da faixa de quem tem.
 */
async function proximoDaSequenciaGeral(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
  prefixo: string,
  qtd: number,
): Promise<number> {
  const inicio = (await ultimoNumero(tx, orgId, prefixo)) + 1;
  return primeiroForaDosBlocos(inicio, qtd, await blocosReservados(tx, orgId));
}

type Leitor = Parameters<typeof exigirDaOrganizacao>[4];

/**
 * As chaves de apoio do bem (categoria, modelo, situação, local, setor, conta
 * contábil) vêm do formulário: cada uma tem de ser DESTA organização. Sem a
 * conferência, um id de outra organização era gravado e depois exibido pelos
 * `join` — o nome do local ou da conta de outro cliente aparecia na ficha
 * (SEC-13, CWE-639).
 */
async function conferirChavesDoBem(tx: Leitor, orgId: number, data: Partial<AssetInput>) {
  const msg = (o: string) => `${o} não encontrado(a) nesta organização.`;
  await exigirDaOrganizacao(categories, data.categoryId, orgId, msg("Categoria"), tx);
  await exigirDaOrganizacao(categories, data.subcategoryId, orgId, msg("Subcategoria"), tx);
  await exigirDaOrganizacao(manufacturers, data.manufacturerId, orgId, msg("Fabricante"), tx);
  await exigirDaOrganizacao(assetModels, data.modelId, orgId, msg("Modelo"), tx);
  await exigirDaOrganizacao(statusLabels, data.statusId, orgId, msg("Situação"), tx);
  await exigirDaOrganizacao(locations, data.locationId, orgId, msg("Local"), tx);
  await exigirDaOrganizacao(departments, data.departmentId, orgId, msg("Setor"), tx);
  await exigirDaOrganizacao(contasContabeis, data.contaContabilId, orgId, msg("Conta contábil"), tx);
}

export async function createAsset(ctx: AuditContext, data: AssetInput) {
  return withAudit(ctx, async (tx) => {
    await conferirChavesDoBem(tx, ctx.orgId!, data);
    const tag = data.assetTag?.trim() || (await nextTag(tx, ctx.orgId!, data.locationId));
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
    await conferirChavesDoBem(tx, ctx.orgId!, data);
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

  return withAudit(ctx, async (tx) => {
    await conferirChavesDoBem(tx, ctx.orgId!, data);
    const daOrg = await numeracaoDaOrg(tx, ctx.orgId!);
    const digitos = digitosValidos(data.digitos, daOrg.digitos);
    let proximo = 0;
    let prefixo = daOrg.prefixo;
    // teto do bloco da unidade, quando ela tem um: o lote não pode transbordar
    // para a faixa da filial vizinha
    let tetoDoBloco: { nome: string; ate: number } | null = null;

    if (data.numeracao === "manual") {
      // prefixo em branco no formulário é escolha, não omissão: a entidade que
      // tomba só com número digita nada aqui e é isso que deve valer
      prefixo = normalizarPrefixo(data.prefixo);
      const explicito = data.inicio && data.inicio > 0;
      proximo = explicito ? Math.trunc(data.inicio!) : (await ultimoNumero(tx, ctx.orgId!, prefixo)) + 1;

      // Faixa escolhida na mão pode cair em cima de uma série já usada. O banco
      // barraria com "duplicate key", que não diz nada a quem está cadastrando;
      // aqui a recusa aponta o número e quantos mais estão ocupados.
      if (explicito) {
        const ocupados = await tx.select({ tag: assets.assetTag }).from(assets).where(and(
          eq(assets.organizationId, ctx.orgId!),
          daSerie(prefixo),
          sql`${numeroDaTag} between ${proximo} and ${proximo + qtd - 1}`,
        )).orderBy(asc(assets.assetTag));
        if (ocupados.length) {
          throw new Error(
            `A faixa ${formatarTag(prefixo, proximo, digitos)} a ${formatarTag(prefixo, proximo + qtd - 1, digitos)} já tem ${ocupados.length} número(s) em uso — o primeiro é ${ocupados[0].tag}. Escolha outro início.`,
          );
        }
      }
    } else if (data.numeracao === "auto") {
      // com bloco por unidade, o lote sai de dentro dele — mil cadeiras da
      // Filial B não podem começar a numerar em cima da Filial C
      const bloco = await faixaDoLocal(tx, ctx.orgId!, data.locationId ?? null);
      if (bloco) {
        const [r] = await tx.select({ max: sql<number>`coalesce(max(${numeroDaTag}), 0)` })
          .from(assets)
          .where(and(
            eq(assets.organizationId, ctx.orgId!),
            daSerie(prefixo),
            sql`${numeroDaTag} between ${bloco.de} and ${bloco.ate}`,
          ));
        const maior = Number(r?.max ?? 0);
        proximo = maior >= bloco.de ? maior + 1 : bloco.de;
        tetoDoBloco = { nome: bloco.nome, ate: bloco.ate };
      } else {
        proximo = await proximoDaSequenciaGeral(tx, ctx.orgId!, prefixo, qtd);
      }
    }

    if (tetoDoBloco && proximo + qtd - 1 > tetoDoBloco.ate) {
      const cabem = Math.max(0, tetoDoBloco.ate - proximo + 1);
      throw new Error(
        `Não cabem ${qtd} bens na faixa de ${tetoDoBloco.nome}: restam ${cabem} número(s) até ${tetoDoBloco.ate}. `
        + `Amplie o bloco em Configurações › Numeração dos bens ou cadastre menos de uma vez.`,
      );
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
 * Uma faixa reservada de tombamento — "de CS-000001 a CS-000100".
 *
 * É como se etiqueta um acervo de verdade: imprime-se o bloco da sala, cola-se,
 * e o cadastro em campo vai consumindo os números daquele bloco. Sem a faixa,
 * cada pessoa teria de lembrar em que número parou.
 */
export type Faixa = { prefixo: string; inicio: number; fim: number; digitos: number };

/** Teto de uma faixa. Acima disso não é mais um bloco de sala, é o acervo inteiro. */
export const MAX_FAIXA = 20000;

export type LeituraDeFaixa = { ok: true; faixa: Faixa } | { ok: false; erro: string };

/**
 * Lê e sanea uma faixa vinda de formulário ou de URL.
 *
 * Prefixo em branco é faixa **sem prefixo** — `000001` a `000100` —, não um
 * campo esquecido. Quem quiser sugerir o prefixo da entidade preenche o campo
 * antes de chegar aqui.
 */
export function lerFaixa(bruto: {
  prefixo?: string | null; inicio?: string | number | null;
  fim?: string | number | null; digitos?: string | number | null;
}): LeituraDeFaixa {
  const inteiro = (v: string | number | null | undefined) => {
    const n = Math.trunc(Number(v));
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const prefixo = normalizarPrefixo(bruto.prefixo);
  const inicio = inteiro(bruto.inicio);
  const fim = inteiro(bruto.fim);
  const digitos = Math.max(1, Math.min(8, inteiro(bruto.digitos) ?? 4));

  if (!inicio || !fim) return { ok: false, erro: "Informe o início e o fim da faixa." };
  if (fim < inicio) return { ok: false, erro: "O fim da faixa não pode ser menor que o início." };
  if (fim - inicio + 1 > MAX_FAIXA) {
    return { ok: false, erro: `Faixa grande demais — no máximo ${MAX_FAIXA} números por vez.` };
  }
  return { ok: true, faixa: { prefixo, inicio, fim, digitos } };
}

/**
 * Quanto da faixa já foi usado e qual é o próximo número livre.
 *
 * Bem desativado continua ocupando o número: reaproveitar tombo de baixa
 * embaralha o histórico e é exatamente o que a numeração existe para evitar.
 * Por isso a conta olha o acervo inteiro, não só o ativo.
 */
export async function situacaoDaFaixa(
  orgId: number,
  f: Faixa,
): Promise<{ total: number; usados: number; livres: number; proximo: string | null }> {
  const linhas = await db
    .select({ n: numeroDaTag })
    .from(assets)
    .where(and(
      eq(assets.organizationId, orgId),
      daSerie(f.prefixo),
      sql`${numeroDaTag} between ${f.inicio} and ${f.fim}`,
    ));

  const usados = new Set(linhas.map((l) => Number(l.n)));
  const total = f.fim - f.inicio + 1;

  let proximo: string | null = null;
  for (let n = f.inicio; n <= f.fim; n++) {
    if (!usados.has(n)) { proximo = formatarTag(f.prefixo, n, f.digitos); break; }
  }
  return { total, usados: usados.size, livres: total - usados.size, proximo };
}

/**
 * Os números ainda livres de uma faixa, em ordem.
 *
 * É o que permite imprimir um bloco de etiquetas **antes** dos bens existirem —
 * o caso de quem vai numerar em campo, colando a plaqueta e descrevendo o bem
 * na mesma passada. Números já usados são pulados: a folha não pode trazer uma
 * etiqueta que já está na parede.
 */
export async function tombosLivresDaFaixa(
  orgId: number,
  f: Faixa,
  limite = 500,
): Promise<string[]> {
  const linhas = await db
    .select({ n: numeroDaTag })
    .from(assets)
    .where(and(
      eq(assets.organizationId, orgId),
      daSerie(f.prefixo),
      sql`${numeroDaTag} between ${f.inicio} and ${f.fim}`,
    ));

  const usados = new Set(linhas.map((l) => Number(l.n)));
  const livres: string[] = [];
  for (let n = f.inicio; n <= f.fim && livres.length < limite; n++) {
    if (!usados.has(n)) livres.push(formatarTag(f.prefixo, n, f.digitos));
  }
  return livres;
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
export async function gerarTombamentosPendentes(ctx: AuditContext, prefixoDesejado?: string | null, digitos?: number | null) {
  // o formulário sempre manda o campo; em branco significa "sem prefixo"
  const prefixo = normalizarPrefixo(prefixoDesejado);

  return withAudit(ctx, async (tx) => {
    const pendentes = await tx.select({ id: assets.id }).from(assets)
      .where(and(eq(assets.organizationId, ctx.orgId!), isNull(assets.deletedAt), isNull(assets.assetTag)))
      .orderBy(asc(assets.id));
    if (!pendentes.length) return { numerados: 0, primeira: null as string | null, ultima: null as string | null };

    const dig = Math.max(1, Math.min(8, digitos ?? (await numeracaoDaOrg(tx, ctx.orgId!)).digitos));
    let n = (await ultimoNumero(tx, ctx.orgId!, prefixo)) + 1;
    const primeira = formatarTag(prefixo, n, dig);

    for (const p of pendentes) {
      await tx.update(assets)
        .set({ assetTag: formatarTag(prefixo, n, dig), updatedAt: new Date(), updatedBy: ctx.userId ?? null })
        .where(and(eq(assets.organizationId, ctx.orgId!), eq(assets.id, p.id)));
      n++;
    }
    return { numerados: pendentes.length, primeira, ultima: formatarTag(prefixo, n - 1, dig) };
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
    await conferirChavesDoBem(tx, ctx.orgId!, { [campo]: valor });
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
    // FOR UPDATE: duas entregas simultâneas do mesmo bem viam as duas o bem
    // livre e gravavam dois movimentos e dois termos (SEC-30)
    const [atual] = await tx
      .select({ assignedType: assets.assignedToType, assignedId: assets.assignedToId, loanable: assets.loanable })
      .from(assets)
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!)))
      .for("update");
    if (!atual) throw new Error("Bem não encontrado nesta organização.");
    if (atual.assignedId != null) {
      throw new Error("Este bem já está entregue. Registre a devolução antes de entregá-lo novamente.");
    }
    if (atual.loanable === false) {
      throw new Error("Este bem está marcado como não emprestável. Altere o cadastro se quiser liberá-lo.");
    }
    await exigirDestinatario(tx, ctx.orgId!, input.toType, input.toId);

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
      .where(and(eq(assets.id, input.assetId), eq(assets.organizationId, ctx.orgId!)))
      .for("update"); // duas devoluções simultâneas não fecham o mesmo empréstimo duas vezes
    if (!current) throw new Error("Bem não encontrado nesta organização.");
    if (current.i == null) throw new Error("Este bem não está emprestado.");
    await exigirDaOrganizacao(locations, input.locationId, ctx.orgId!, "Local não encontrado nesta organização.", tx);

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
      }).where(and(eq(checkoutAcceptances.organizationId, ctx.orgId!), eq(checkoutAcceptances.id, aberto.id)));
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
