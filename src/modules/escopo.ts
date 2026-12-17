import "server-only";
import { and, eq, isNull, or, inArray, sql, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  roleScopes, roles, userRoles, locations, departments, categories, companies,
  assets, vehicles, kits, accessories, consumables, components, realEstate, people, maintenances,
  reservas,
} from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { exigirDaOrganizacao, orgDoContexto } from "@/lib/da-organizacao";
import type { SessionPayload } from "@/lib/session";

/**
 * Abrangência efetiva de um usuário.
 *
 * `irrestrito` quer dizer que ele enxerga a organização inteira — é o caso do
 * super-admin e de quem pertence a algum grupo sem recorte definido. Um grupo
 * sem recorte é deliberadamente amplo: foi assim que o sistema sempre
 * funcionou, e restringir por omissão trancaria todo mundo do lado de fora no
 * dia em que esta divisão entrasse no ar.
 */
export type Escopo = {
  irrestrito: boolean;
  /**
   * Subárvore aberta de CADA raiz, separadamente.
   *
   * Guardar um único conjunto com tudo junto seria errado: quem responde pelo
   * louvor da filial A e pela mídia da filial B passaria a alcançar o louvor da
   * filial B, porque as duas subárvores estariam no mesmo saco.
   */
  locaisPorRaiz: Record<number, number[]>;
  departamentosPorRaiz: Record<number, number[]>;
  /** União de todas as subárvores — serve para listar, não para decidir. */
  locais: number[];
  departamentos: number[];
  empresas: number[];
  categorias: number[];
  /** Recortes crus, para a tela explicar o que o usuário alcança. */
  recortes: {
    locationId: number | null; departmentId: number | null;
    companyId: number | null; categoryId: number | null;
    somenteLeitura: boolean;
  }[];
  /** Verdadeiro quando todo recorte do usuário é de leitura. */
  soLeitura: boolean;
};

export const ESCOPO_TOTAL: Escopo = {
  irrestrito: true, locaisPorRaiz: {}, departamentosPorRaiz: {},
  locais: [], departamentos: [], empresas: [], categorias: [],
  recortes: [], soLeitura: false,
};

/** Alcança nada. Sem recorte e sem ser irrestrito, toda consulta volta vazia. */
export const ESCOPO_NENHUM: Escopo = { ...ESCOPO_TOTAL, irrestrito: false };

/**
 * Abre a subárvore de cada raiz separadamente, numa tabela hierárquica.
 * Devolve raiz → ids da sua subárvore (incluindo ela mesma).
 */
async function descendentes(
  tabela: typeof locations | typeof departments, orgId: number, raizes: number[],
): Promise<Record<number, number[]>> {
  if (!raizes.length) return {};
  const linhas = await db.select({ id: tabela.id, parentId: tabela.parentId })
    .from(tabela)
    .where(and(eq(tabela.organizationId, orgId), isNull(tabela.deletedAt)));

  const filhos = new Map<number, number[]>();
  for (const l of linhas) {
    if (l.parentId == null) continue;
    const lista = filhos.get(l.parentId) ?? [];
    lista.push(l.id);
    filhos.set(l.parentId, lista);
  }

  const porRaiz: Record<number, number[]> = {};
  for (const raiz of raizes) {
    // percurso em largura; `vistos` corta ciclo se o cadastro estiver torto
    const vistos = new Set<number>([raiz]);
    const fila = [raiz];
    while (fila.length) {
      for (const f of filhos.get(fila.shift()!) ?? []) {
        if (!vistos.has(f)) { vistos.add(f); fila.push(f); }
      }
    }
    porRaiz[raiz] = [...vistos];
  }
  return porRaiz;
}

/**
 * Monta a abrangência do usuário somando os recortes de todos os seus grupos.
 * Consultada a cada requisição — as listas são curtas e a resposta precisa
 * refletir na hora qualquer mudança de permissão.
 */
export async function escopoDe(s: SessionPayload): Promise<Escopo> {
  if (s.isSuperAdmin) return ESCOPO_TOTAL;

  const vinculos = await db.select({
    roleId: userRoles.roleId, unidadeId: userRoles.locationId, setorId: userRoles.departmentId,
  })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(and(
      eq(userRoles.userId, s.userId),
      isNull(userRoles.deletedAt),
      isNull(roles.deletedAt),
      eq(roles.organizationId, s.orgId),
    ));
  if (!vinculos.length) return ESCOPO_TOTAL; // sem grupo: nada a restringir

  const papeis = [...new Set(vinculos.map((v) => v.roleId))];
  const doPapel = await db.select({
    roleId: roleScopes.roleId,
    locationId: roleScopes.locationId,
    departmentId: roleScopes.departmentId,
    companyId: roleScopes.companyId,
    categoryId: roleScopes.categoryId,
    somenteLeitura: roleScopes.somenteLeitura,
  })
    .from(roleScopes)
    .where(and(
      eq(roleScopes.organizationId, s.orgId),
      inArray(roleScopes.roleId, papeis),
      isNull(roleScopes.deletedAt),
    ));

  /*
   * O vínculo usuário × grupo pode trazer uma **unidade**. É o que permite um
   * grupo só — "Ministério de Louvor" — servir a uma rede inteira: a função e as
   * permissões são as mesmas em toda parte, e quem diz de qual igreja é aquela
   * pessoa é o vínculo dela. Sem isso, uma rede com cem congregações precisaria
   * de cem cópias de cada grupo, e a tela de grupos viraria um paredão.
   */
  const comUnidade = vinculos.filter((v) => v.unidadeId != null);
  const raizesLocal = [...new Set([
    ...doPapel.map((r) => r.locationId),
    ...comUnidade.map((v) => v.unidadeId),
  ].filter((x): x is number => x != null))];
  const raizesDepto = [...new Set([
    ...doPapel.map((r) => r.departmentId),
    ...vinculos.map((v) => v.setorId),
  ].filter((x): x is number => x != null))];

  const [locaisPorRaiz0, departamentosPorRaiz] = await Promise.all([
    descendentes(locations, s.orgId, raizesLocal),
    descendentes(departments, s.orgId, raizesDepto),
  ]);

  type Recorte = (typeof doPapel)[number];
  const recortes: Recorte[] = [];
  let irrestrito = false;

  for (const v of vinculos) {
    const base = doPapel.filter((r) => r.roleId === v.roleId);

    // Grupo sem recorte: vale a unidade e o setor do vínculo, se houver. Sem
    // nenhum dos dois, o grupo é geral — e basta um geral para enxergar tudo.
    if (!base.length) {
      if (v.unidadeId == null && v.setorId == null) { irrestrito = true; break; }
      recortes.push({
        roleId: v.roleId, locationId: v.unidadeId, departmentId: v.setorId,
        companyId: null, categoryId: null, somenteLeitura: false,
      });
      continue;
    }

    for (const r0 of base) {
      let r = r0;
      // A unidade do vínculo estreita todo recorte (leitura e escrita); nunca
      // o alarga: só vale se estiver dentro do que o grupo já alcançava.
      if (v.unidadeId != null) {
        if (r.locationId == null) r = { ...r, locationId: v.unidadeId };
        else if (locaisPorRaiz0[r.locationId]?.includes(v.unidadeId)) r = { ...r, locationId: v.unidadeId };
        else continue; // fora da subárvore do grupo: o recorte não se aplica a este vínculo
      }
      // O setor do vínculo estreita só a ESCRITA (docs/21, 4.2): "vê tudo,
      // altera só o seu". A leitura continua do tamanho do recorte do grupo —
      // por isso ele fica como recorte de leitura, e a versão estreitada pelo
      // setor entra como a de escrita.
      if (v.setorId != null && !r.somenteLeitura) {
        recortes.push({ ...r, somenteLeitura: true });
        if (r.departmentId == null) recortes.push({ ...r, departmentId: v.setorId });
        else if (departamentosPorRaiz[r.departmentId]?.includes(v.setorId)) recortes.push({ ...r, departmentId: v.setorId });
        // setor fora do recorte do grupo: só a leitura vale (o vínculo nunca alarga)
        continue;
      }
      recortes.push(r);
    }

    // Grupo só de leitura (o "vê tudo") com setor no vínculo: o setor é onde a
    // pessoa altera. É o caso do Agente patrimonial setorial — um grupo só
    // serve a todos os setores, e o vínculo diz de qual setor é cada pessoa.
    if (v.setorId != null && base.every((r) => r.somenteLeitura)) {
      recortes.push({
        roleId: v.roleId, locationId: v.unidadeId, departmentId: v.setorId,
        companyId: null, categoryId: null, somenteLeitura: false,
      });
    }
  }

  if (irrestrito) return ESCOPO_TOTAL;
  // Vínculo apontando para fora do que o grupo alcança é cadastro torto. A
  // saída segura é não enxergar nada, e não enxergar tudo.
  if (!recortes.length) return ESCOPO_NENHUM;

  const usadas = [...new Set(recortes.map((r) => r.locationId).filter((x): x is number => x != null))];
  const locaisPorRaiz = Object.fromEntries(usadas.map((id) => [id, locaisPorRaiz0[id] ?? [id]]));

  return {
    irrestrito: false,
    locaisPorRaiz,
    departamentosPorRaiz,
    locais: [...new Set(Object.values(locaisPorRaiz).flat())],
    departamentos: [...new Set(Object.values(departamentosPorRaiz).flat())],
    empresas: [...new Set(recortes.map((r) => r.companyId).filter((x): x is number => x != null))],
    categorias: [...new Set(recortes.map((r) => r.categoryId).filter((x): x is number => x != null))],
    recortes: recortes.map(({ roleId: _r, ...resto }) => resto),
    soLeitura: recortes.length > 0 && recortes.every((r) => r.somenteLeitura),
  };
}

/**
 * Condição SQL que restringe uma consulta à abrangência do usuário.
 *
 * Recebe as colunas que a entidade tem — nem toda tabela carrega as quatro.
 * Devolve `undefined` quando não há o que restringir, para o chamador poder
 * repassar ao `and()` sem se preocupar.
 *
 * A regra por dentro de um recorte é conjuntiva (filial B **e** louvor), e
 * entre recortes é disjuntiva. Por isso a montagem percorre recorte a recorte
 * em vez de simplesmente listar ids: juntar tudo num `in` daria a quem só
 * responde pelo louvor da filial B também o louvor da filial A.
 */
export function condicaoDeEscopo(
  escopo: Escopo,
  colunas: {
    locationId?: Parameters<typeof inArray>[0];
    departmentId?: Parameters<typeof inArray>[0];
    companyId?: Parameters<typeof inArray>[0];
    categoryId?: Parameters<typeof inArray>[0];
  },
  opcoes?: {
    /** Deixa passar o item sem local/departamento definido. */
    incluirSemVinculo?: boolean;
  },
): SQL | undefined {
  if (escopo.irrestrito) return undefined;
  if (!escopo.recortes.length) return sql`false`; // recorte nenhum: nada é visível

  const porRecorte: SQL[] = [];

  for (const r of escopo.recortes) {
    const partes: SQL[] = [];

    if (r.locationId != null && colunas.locationId) {
      partes.push(inArray(colunas.locationId, escopo.locaisPorRaiz[r.locationId] ?? [r.locationId]) as SQL);
    }
    if (r.departmentId != null && colunas.departmentId) {
      partes.push(inArray(colunas.departmentId, escopo.departamentosPorRaiz[r.departmentId] ?? [r.departmentId]) as SQL);
    }
    if (r.companyId != null && colunas.companyId) {
      partes.push(eq(colunas.companyId, r.companyId) as SQL);
    }
    if (r.categoryId != null && colunas.categoryId) {
      partes.push(eq(colunas.categoryId, r.categoryId) as SQL);
    }

    // Recorte cujas dimensões não existem nesta entidade não a restringe:
    // um grupo limitado por departamento não deve esconder a frota inteira,
    // já que veículo não tem departamento.
    if (!partes.length) return undefined;
    porRecorte.push(and(...partes) as SQL);
  }

  const base = porRecorte.length === 1 ? porRecorte[0] : (or(...porRecorte) as SQL);

  if (opcoes?.incluirSemVinculo) {
    const semVinculo: SQL[] = [];
    if (colunas.locationId) semVinculo.push(isNull(colunas.locationId) as SQL);
    if (colunas.departmentId) semVinculo.push(isNull(colunas.departmentId) as SQL);
    if (semVinculo.length) return or(base, and(...semVinculo) as SQL) as SQL;
  }
  return base;
}

// ------------------------------------------------------------ por entidade

/** Condição pronta para cada cadastro principal. */
export const escopoDe_ = {
  assets: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: assets.locationId, departmentId: assets.departmentId,
    companyId: assets.companyId, categoryId: assets.categoryId,
  }),
  vehicles: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: vehicles.locationId, categoryId: vehicles.categoryId,
  }),
  kits: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: kits.locationId, categoryId: kits.categoryId,
  }),
  accessories: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: accessories.locationId, categoryId: accessories.categoryId,
  }),
  consumables: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: consumables.locationId, categoryId: consumables.categoryId,
  }),
  components: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: components.locationId, categoryId: components.categoryId,
  }),
  realEstate: (e: Escopo) => condicaoDeEscopo(e, {
    locationId: realEstate.locationId, categoryId: realEstate.categoryId,
  }),
  people: (e: Escopo) => condicaoDeEscopo(e, {
    departmentId: people.departmentId,
  }),
};

// ------------------------------------------------------- conferência pontual

/**
 * O item está dentro da abrangência?
 *
 * Esconder da lista não basta: quem souber o id abriria a ficha pela URL. Toda
 * tela de detalhe e toda gravação passam por aqui antes de mostrar ou alterar.
 */
export function alcanca(escopo: Escopo, item: {
  locationId?: number | null; departmentId?: number | null;
  companyId?: number | null; categoryId?: number | null;
}): boolean {
  if (escopo.irrestrito) return true;
  if (!escopo.recortes.length) return false;

  /*
   * A **ausência** da chave e o valor nulo são coisas diferentes, e confundi-las
   * já custou caro: pessoa não tem local — a coluna não existe na tabela —, e
   * tratar isso como "local vazio" fazia a ficha recusar quem a listagem tinha
   * acabado de mostrar. Lista e ficha precisam concordar, senão o sistema passa
   * a mentir para quem o usa.
   *
   *  - chave ausente  → a dimensão não se aplica a esta entidade; não recorta;
   *  - chave nula     → a entidade tem a dimensão e o registro está sem valor;
   *                     um recorte por ela não o alcança.
   *
   * É a mesma regra de `condicaoDeEscopo`, que já ignorava a dimensão quando o
   * chamador não passava a coluna.
   */
  const temLocal = "locationId" in item;
  const temDepto = "departmentId" in item;
  const temEmpresa = "companyId" in item;
  const temCategoria = "categoryId" in item;

  return escopo.recortes.some((r) => {
    if (r.locationId != null && temLocal) {
      if (item.locationId == null) return false;
      const arvore = escopo.locaisPorRaiz[r.locationId] ?? [r.locationId];
      if (!arvore.includes(item.locationId)) return false;
    }
    if (r.departmentId != null && temDepto) {
      if (item.departmentId == null) return false;
      const arvore = escopo.departamentosPorRaiz[r.departmentId] ?? [r.departmentId];
      if (!arvore.includes(item.departmentId)) return false;
    }
    if (r.companyId != null && temEmpresa && item.companyId !== r.companyId) return false;
    if (r.categoryId != null && temCategoria && item.categoryId !== r.categoryId) return false;
    return true;
  });
}

/** Igual a `alcanca`, mas lança a mensagem que a tela mostra. */
export function exigirAlcance(escopo: Escopo, item: Parameters<typeof alcanca>[1], oQue = "Este registro") {
  if (!alcanca(escopo, item)) {
    throw new Error(`${oQue} está fora da sua área de atuação. Fale com quem administra o sistema se precisar de acesso.`);
  }
}

/**
 * O mesmo escopo, só com os recortes que permitem ALTERAR (docs/21, 4.1).
 *
 * Cada recorte decide por si: um recorte de leitura amplo ("vê tudo") ao lado de
 * um de escrita estreito (o setor) dá leitura em tudo e alteração só no setor.
 * Até a PERF-02 a regra era "recusa só quando TODOS são de leitura", e quem
 * tinha os dois alterava tudo o que enxergava.
 */
export function escritaDe(escopo: Escopo): Escopo {
  if (escopo.irrestrito) return escopo;
  const recortes = escopo.recortes.filter((r) => !r.somenteLeitura);
  return { ...escopo, recortes, soLeitura: false };
}

/** O item pode ser alterado por quem tem este escopo? */
export function alcancaParaAlterar(escopo: Escopo, item: Parameters<typeof alcanca>[1]): boolean {
  return alcanca(escritaDe(escopo), item);
}

/**
 * O que a TELA faz com um item: esconde (`fora` da área de leitura), mostra só
 * para consulta (`outra-area`: enxerga, mas a área de escrita não o alcança) ou
 * deixa alterar. É a mesma regra das ações (`recusaDeRegistro`), dita antes de
 * a pessoa preencher um formulário que seria recusado ao gravar. A permissão
 * (`asset:update`...) é conferida à parte.
 */
export type ModoDoItem = "alterar" | "outra-area" | "fora";

export function modoDoItem(escopo: Escopo, item: Parameters<typeof alcanca>[1]): ModoDoItem {
  if (!alcanca(escopo, item)) return "fora";
  return alcancaParaAlterar(escopo, item) ? "alterar" : "outra-area";
}

// ------------------------------------------------------------------ leitura

/** Descrição da abrangência para mostrar ao usuário. */
export async function descreverEscopo(orgId: number, escopo: Escopo): Promise<string[]> {
  if (escopo.irrestrito) return [];
  if (!escopo.recortes.length) return ["Nenhuma área atribuída."];

  const [locs, deps, cats] = await Promise.all([
    db.select({ id: locations.id, name: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt))),
    db.select({ id: departments.id, name: departments.name }).from(departments)
      .where(and(eq(departments.organizationId, orgId), isNull(departments.deletedAt))),
    db.select({ id: categories.id, name: categories.name }).from(categories)
      .where(and(eq(categories.organizationId, orgId), isNull(categories.deletedAt))),
  ]);
  const nome = (lista: { id: number; name: string }[], id: number | null) =>
    id == null ? null : lista.find((x) => x.id === id)?.name ?? `#${id}`;

  return escopo.recortes.map((r) => {
    const partes = [
      nome(locs, r.locationId),
      nome(deps, r.departmentId) && `depto. ${nome(deps, r.departmentId)}`,
      nome(cats, r.categoryId) && `categoria ${nome(cats, r.categoryId)}`,
    ].filter(Boolean);
    const texto = partes.length ? partes.join(" · ") : "toda a organização";
    return r.somenteLeitura ? `${texto} (somente leitura)` : texto;
  });
}

/** Recortes de um grupo, para a tela de administração. */
export async function recortesDoGrupo(orgId: number, roleId: number) {
  return db.select({
    id: roleScopes.id,
    locationId: roleScopes.locationId, departmentId: roleScopes.departmentId,
    companyId: roleScopes.companyId, categoryId: roleScopes.categoryId,
    somenteLeitura: roleScopes.somenteLeitura, descricao: roleScopes.descricao,
    local: locations.name, departamento: departments.name, categoria: categories.name,
  })
    .from(roleScopes)
    .leftJoin(locations, and(eq(locations.id, roleScopes.locationId), eq(locations.organizationId, roleScopes.organizationId)))
    .leftJoin(departments, and(eq(departments.id, roleScopes.departmentId), eq(departments.organizationId, roleScopes.organizationId)))
    .leftJoin(categories, and(eq(categories.id, roleScopes.categoryId), eq(categories.organizationId, roleScopes.organizationId)))
    .where(and(
      eq(roleScopes.organizationId, orgId),
      eq(roleScopes.roleId, roleId),
      isNull(roleScopes.deletedAt),
    ))
    .orderBy(roleScopes.id);
}

// -------------------------------------------------------- administração

/** Acrescenta um recorte ao grupo. */
export async function adicionarRecorte(ctx: AuditContext, roleId: number, data: {
  locationId?: number | null; departmentId?: number | null;
  companyId?: number | null; categoryId?: number | null;
  somenteLeitura?: boolean; descricao?: string | null;
}) {
  const org = orgDoContexto(ctx);
  const vazio = data.locationId == null && data.departmentId == null
    && data.companyId == null && data.categoryId == null;
  // Vazio e de escrita seria o mesmo que não ter recorte. Vazio e só leitura é
  // o "vê tudo, não altera" (docs/21, 4.2), base do Agente setorial.
  if (vazio && !data.somenteLeitura) {
    throw new Error("Escolha ao menos uma dimensão: filial, departamento, empresa ou categoria. "
      + "Grupo sem nenhum recorte já enxerga e altera a organização inteira. "
      + "Para enxergar tudo sem alterar, marque \"somente leitura\" sem escolher dimensão.");
  }

  const [papel] = await db.select({ id: roles.id }).from(roles)
    .where(and(eq(roles.id, roleId), eq(roles.organizationId, org), isNull(roles.deletedAt)));
  if (!papel) throw new Error("Grupo não encontrado.");

  return withAudit(ctx, async (tx) => {
    // Cada dimensão do recorte é DESTA organização (V2-10). Até 17/12/2026 um
    // id de local, departamento, empresa ou categoria de outra organização era
    // gravado, e a tela do grupo mostrava o nome daquele registro alheio.
    await exigirDaOrganizacao(locations, data.locationId ?? null, org, "Local não encontrado nesta organização.", tx);
    await exigirDaOrganizacao(departments, data.departmentId ?? null, org, "Departamento não encontrado nesta organização.", tx);
    await exigirDaOrganizacao(companies, data.companyId ?? null, org, "Empresa não encontrada nesta organização.", tx);
    await exigirDaOrganizacao(categories, data.categoryId ?? null, org, "Categoria não encontrada nesta organização.", tx);
    // reviver em vez de duplicar: a chave única cobre ativo e inativo
    const [ja] = await tx.select({ id: roleScopes.id }).from(roleScopes)
      .where(and(
        eq(roleScopes.roleId, roleId),
        data.locationId == null ? isNull(roleScopes.locationId) : eq(roleScopes.locationId, data.locationId),
        data.departmentId == null ? isNull(roleScopes.departmentId) : eq(roleScopes.departmentId, data.departmentId),
        data.companyId == null ? isNull(roleScopes.companyId) : eq(roleScopes.companyId, data.companyId),
        data.categoryId == null ? isNull(roleScopes.categoryId) : eq(roleScopes.categoryId, data.categoryId),
      ));

    if (ja) {
      await tx.update(roleScopes).set({
        somenteLeitura: data.somenteLeitura ?? false,
        descricao: data.descricao ?? null,
        deletedAt: null, deletedBy: null,
        updatedAt: new Date(), updatedBy: ctx.userId ?? null,
      }).where(and(eq(roleScopes.organizationId, org), eq(roleScopes.id, ja.id)));
      return ja.id;
    }

    const [novo] = await tx.insert(roleScopes).values({
      organizationId: org, roleId,
      locationId: data.locationId ?? null,
      departmentId: data.departmentId ?? null,
      companyId: data.companyId ?? null,
      categoryId: data.categoryId ?? null,
      somenteLeitura: data.somenteLeitura ?? false,
      descricao: data.descricao ?? null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: roleScopes.id });
    return novo.id;
  });
}

/** Remove um recorte. Sem nenhum, o grupo volta a alcançar tudo. */
/**
 * Retira um recorte. O `roleId` vem junto e é conferido: sem ele, quem
 * podia mexer num grupo qualquer removia o recorte do PRÓPRIO grupo passando
 * o id dele com o `roleId` de outro.
 */
export async function removerRecorte(ctx: AuditContext, id: number, roleId?: number) {
  return withAudit(ctx, async (tx) => {
    const r = await tx.update(roleScopes)
      .set({ deletedAt: new Date(), deletedBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null })
      .where(and(
        eq(roleScopes.id, id), eq(roleScopes.organizationId, ctx.orgId!),
        ...(roleId != null ? [eq(roleScopes.roleId, roleId)] : []),
      ))
      .returning({ id: roleScopes.id });
    if (!r.length) throw new Error("Recorte não encontrado neste grupo.");
  });
}

/**
 * Recorte da ordem de manutenção.
 *
 * A ordem não tem local nem departamento próprios — ela aponta para o item que
 * está sendo consertado (`itemType` + `itemId`). Por isso a condição se resolve
 * por subconsulta: a ordem é visível quando o bem ou o veículo dela é.
 */
export function condicaoManutencao(escopo: Escopo): SQL | undefined {
  if (escopo.irrestrito) return undefined;
  if (!escopo.recortes.length) return sql`false`;

  const doBem = condicaoDeEscopo(escopo, {
    locationId: assets.locationId, departmentId: assets.departmentId,
    companyId: assets.companyId, categoryId: assets.categoryId,
  });
  const doVeiculo = condicaoDeEscopo(escopo, {
    locationId: vehicles.locationId, categoryId: vehicles.categoryId,
  });

  const alternativas: SQL[] = [
    sql`(${maintenances.itemType} = 'asset' and exists (
      select 1 from ${assets}
       where ${assets.id} = ${maintenances.itemId}
         and ${assets.deletedAt} is null
         ${doBem ? sql`and ${doBem}` : sql``}
    ))`,
    sql`(${maintenances.itemType} = 'vehicle' and exists (
      select 1 from ${vehicles}
       where ${vehicles.id} = ${maintenances.itemId}
         and ${vehicles.deletedAt} is null
         ${doVeiculo ? sql`and ${doVeiculo}` : sql``}
    ))`,
  ];
  return or(...alternativas) as SQL;
}

/**
 * Recorte da reserva.
 *
 * Como a manutenção, a reserva aponta para o item (`itemType` + `itemId`) e não
 * tem local próprio. A sala reservada é ela mesma um local, então nesse caso o
 * recorte incide direto sobre `locations`.
 */
export function condicaoReserva(escopo: Escopo): SQL | undefined {
  if (escopo.irrestrito) return undefined;
  if (!escopo.recortes.length) return sql`false`;

  const existe = (
    tipo: string,
    tabela: typeof assets | typeof kits | typeof accessories,
    cond: SQL | undefined,
  ) => sql`(${reservas.itemType} = ${tipo} and exists (
    select 1 from ${tabela}
     where ${tabela.id} = ${reservas.itemId}
       and ${tabela.deletedAt} is null
       ${cond ? sql`and ${cond}` : sql``}
  ))`;

  const alternativas: SQL[] = [
    existe("asset", assets, condicaoDeEscopo(escopo, {
      locationId: assets.locationId, departmentId: assets.departmentId,
      companyId: assets.companyId, categoryId: assets.categoryId,
    })),
    existe("kit", kits, condicaoDeEscopo(escopo, {
      locationId: kits.locationId, categoryId: kits.categoryId,
    })),
    existe("accessory", accessories, condicaoDeEscopo(escopo, {
      locationId: accessories.locationId, categoryId: accessories.categoryId,
    })),
    // reservar uma sala: o próprio item é o local
    sql`(${reservas.itemType} = 'location' and exists (
      select 1 from ${locations}
       where ${locations.id} = ${reservas.itemId}
         and ${locations.deletedAt} is null
         ${(() => {
           const c = condicaoDeEscopo(escopo, { locationId: locations.id });
           return c ? sql`and ${c}` : sql``;
         })()}
    ))`,
  ];
  return or(...alternativas) as SQL;
}

/**
 * A ordem de manutenção está ao alcance? Resolve pelo item que ela conserta.
 * Consulta pontual, para a ficha — a listagem usa `condicaoManutencao`.
 */
export async function alcancaManutencao(orgId: number, escopo: Escopo, manutencaoId: number) {
  if (escopo.irrestrito) return true;
  const [r] = await db.select({ n: sql<number>`1` })
    .from(maintenances)
    .where(and(
      eq(maintenances.id, manutencaoId),
      eq(maintenances.organizationId, orgId),
      condicaoManutencao(escopo),
    ));
  return Boolean(r);
}

/** Idem para a reserva. */
export async function alcancaReserva(orgId: number, escopo: Escopo, reservaId: number) {
  if (escopo.irrestrito) return true;
  const [r] = await db.select({ n: sql<number>`1` })
    .from(reservas)
    .where(and(
      eq(reservas.id, reservaId),
      eq(reservas.organizationId, orgId),
      condicaoReserva(escopo),
    ));
  return Boolean(r);
}

/**
 * Recorte da trilha de auditoria.
 *
 * A trilha aponta qualquer tabela por `tableName` + `recordId`. O que não tem
 * área — papéis, permissões, tipos, plano de contas, a própria organização —
 * só aparece para quem enxerga tudo. Ocultar é a escolha certa aqui: são
 * registros de administração, e mostrar a alteração de um papel a quem
 * responde por uma filial revelaria a estrutura inteira da casa.
 *
 * Vale a abrangência **atual** do registro: um bem que passou da secretaria A
 * para a B mostra à B o histórico inteiro, inclusive o de antes da mudança.
 */
function tabelasComArea(escopo: Escopo): { tabela: string; t: PgTable; id: PgColumn; org: PgColumn; cond: SQL | undefined }[] {
  return [
    { tabela: "assets", t: assets, id: assets.id, org: assets.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: assets.locationId, departmentId: assets.departmentId,
      companyId: assets.companyId, categoryId: assets.categoryId }) },
    { tabela: "vehicles", t: vehicles, id: vehicles.id, org: vehicles.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: vehicles.locationId, categoryId: vehicles.categoryId }) },
    { tabela: "kits", t: kits, id: kits.id, org: kits.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: kits.locationId, categoryId: kits.categoryId }) },
    { tabela: "accessories", t: accessories, id: accessories.id, org: accessories.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: accessories.locationId, categoryId: accessories.categoryId }) },
    { tabela: "consumables", t: consumables, id: consumables.id, org: consumables.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: consumables.locationId, categoryId: consumables.categoryId }) },
    { tabela: "components", t: components, id: components.id, org: components.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: components.locationId, categoryId: components.categoryId }) },
    { tabela: "real_estate", t: realEstate, id: realEstate.id, org: realEstate.organizationId, cond: condicaoDeEscopo(escopo, {
      locationId: realEstate.locationId, categoryId: realEstate.categoryId }) },
    { tabela: "people", t: people, id: people.id, org: people.organizationId, cond: condicaoDeEscopo(escopo, { departmentId: people.departmentId }) },
  ];
}

/** As duas colunas da trilha que o recorte usa — da fila ou do banco de auditoria. */
export type ColunasDaTrilha = { tableName: PgColumn; recordId: PgColumn };

/**
 * Recorte da trilha numa consulta só, para tabela do **banco principal** (a
 * fila, `audit_outbox`): junta a trilha com a tabela do sistema por subconsulta.
 *
 * O banco de auditoria é outro banco e não junta com as tabelas do sistema.
 * Para ele, use `abrangenciaDaTrilha` + `condicaoNaTrilha`, em dois passos.
 */
export function condicaoAuditoria(escopo: Escopo, trilha: ColunasDaTrilha): SQL | undefined {
  if (escopo.irrestrito) return undefined;
  if (!escopo.recortes.length) return sql`false`;

  // Sem alias na subconsulta, de propósito: a condição de escopo já cita as
  // colunas pelo nome real da tabela ("assets"."location_id"), e um alias as
  // deixaria sem referência.
  const alternativas = tabelasComArea(escopo).map(({ tabela, id, cond }) => sql`(
    ${trilha.tableName} = ${tabela} and exists (
      select 1 from ${sql.raw(`"${tabela}"`)}
       where ${id} = ${trilha.recordId}
         ${cond ? sql`and ${cond}` : sql``}
    ))`);

  return or(...alternativas) as SQL;
}

/**
 * Primeiro passo do recorte da trilha do banco de auditoria: os ids, tabela a
 * tabela, que o usuário alcança **hoje** no banco principal.
 *
 * `null` quer dizer sem recorte (enxerga a organização inteira). Um objeto
 * vazio quer dizer que não alcança nada.
 */
export type AbrangenciaDaTrilha = Record<string, number[]> | null;

export async function abrangenciaDaTrilha(orgId: number, escopo: Escopo): Promise<AbrangenciaDaTrilha> {
  if (escopo.irrestrito) return null;
  const ids: Record<string, number[]> = {};
  if (!escopo.recortes.length) return ids;

  await Promise.all(tabelasComArea(escopo).map(async ({ tabela, t, id, org, cond }) => {
    const linhas = await db.select({ id }).from(t).where(and(eq(org, orgId), cond));
    if (linhas.length) ids[tabela] = linhas.map((l) => Number(l.id));
  }));
  return ids;
}

/**
 * Segundo passo: a condição sobre a trilha do banco de auditoria, com os ids do
 * primeiro passo. Os ids vão como um único parâmetro (`= any(array)`), e não
 * como uma lista de parâmetros, que teria limite.
 */
export function condicaoNaTrilha(abrangencia: AbrangenciaDaTrilha, trilha: ColunasDaTrilha): SQL | undefined {
  if (abrangencia === null) return undefined;
  const alternativas = Object.entries(abrangencia)
    .filter(([, ids]) => ids.length)
    .map(([tabela, ids]) => sql`(${trilha.tableName} = ${tabela}
      and ${trilha.recordId} = any(${`{${ids.join(",")}}`}::bigint[]))`);
  return alternativas.length ? (or(...alternativas) as SQL) : sql`false`;
}
