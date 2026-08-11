import "server-only";
import { cookies } from "next/headers";
import { and, eq, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { locations, departments } from "@/db/schema";
import type { SessionPayload } from "@/lib/session";
import { escopoDe, type Escopo } from "./escopo";

const COOKIE = "sigpat_contexto";

/**
 * Contexto de trabalho: a filial e o departamento em que a pessoa está agora.
 *
 * Serve a dois propósitos que costumam ser confundidos:
 *
 *  - **preencher** — o bem cadastrado herda a filial e o departamento ativos,
 *    poupando a escolha em cada formulário;
 *  - **não** restringir — quem enxerga duas filiais continua enxergando as
 *    duas nas listas; o contexto só diz onde ele está trabalhando.
 *
 * A restrição de fato é a abrangência do grupo (`escopo.ts`), e é ela que
 * decide o que aparece. Misturar as duas coisas levaria a esconder registros
 * por causa de um seletor de conveniência.
 */
export type Contexto = {
  locationId: number | null;
  departmentId: number | null;
  /** Nomes prontos para o cabeçalho. */
  localNome: string | null;
  departamentoNome: string | null;
  /** Caminho completo da unidade: "Matriz › Filial A › Filial AA". */
  localCaminho: string | null;
  /** Opções que a pessoa pode escolher, já em ordem de árvore. */
  locais: { id: number; nome: string; tipo: string; nivel: number; caminho: string }[];
  departamentos: { id: number; nome: string }[];
  /** Verdadeiro quando há mais de uma opção — só então vale mostrar o seletor. */
  podeTrocar: boolean;
  /** Alcança tudo: as opções são a organização inteira. */
  geral: boolean;
};

type NoLocal = { id: number; nome: string; tipo: string; parentId: number | null };

/**
 * Unidades organizacionais, em ordem de árvore e com o caminho montado.
 *
 * Unidade é o local de tipo `branch` em qualquer profundidade — a estrutura é
 * Matriz › Filial A › Filial AA, e não apenas um nível. Os locais sem pai
 * entram mesmo sem esse tipo, senão uma organização que nunca classificou os
 * locais ficaria sem nenhuma opção.
 *
 * Sala, prateleira e afins ficam de fora: são onde o bem está, não onde a
 * pessoa trabalha.
 */
function montarUnidades(todos: NoLocal[], permitido?: Set<number>) {
  const filhos = new Map<number | null, NoLocal[]>();
  for (const l of todos) {
    const lista = filhos.get(l.parentId) ?? [];
    lista.push(l);
    filhos.set(l.parentId, lista);
  }

  const eUnidade = (l: NoLocal) => l.tipo === "branch" || l.parentId == null;
  const saida: { id: number; nome: string; tipo: string; nivel: number; caminho: string }[] = [];

  const descer = (pai: number | null, nivel: number, prefixo: string[]) => {
    for (const l of (filhos.get(pai) ?? []).sort((a, b) => a.nome.localeCompare(b.nome))) {
      const caminho = [...prefixo, l.nome];
      // um local intermediário que não seja unidade (um prédio, por exemplo)
      // não vira opção, mas as unidades abaixo dele continuam sendo alcançadas
      if (eUnidade(l) && (!permitido || permitido.has(l.id))) {
        saida.push({ id: l.id, nome: l.nome, tipo: l.tipo, nivel, caminho: caminho.join(" › ") });
        descer(l.id, nivel + 1, caminho);
      } else {
        descer(l.id, nivel, caminho);
      }
    }
  };
  descer(null, 0, []);
  return saida;
}

/**
 * Filiais e departamentos que a pessoa pode assumir como contexto.
 *
 * Quem é irrestrito escolhe entre todas as unidades e todos os departamentos.
 * Quem tem recorte escolhe dentro dele — incluindo as filiais **abaixo** da
 * que lhe foi dada: quem responde pela Filial A também trabalha na AA e na AB.
 * Recorte de filial sem departamento libera todos os departamentos dela.
 */
async function opcoes(orgId: number, escopo: Escopo) {
  const [todosLocais, todosDeptos] = await Promise.all([
    db.select({ id: locations.id, nome: locations.name, tipo: locations.type, parentId: locations.parentId })
      .from(locations)
      .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt)))
      .orderBy(asc(locations.name)),
    db.select({ id: departments.id, nome: departments.name })
      .from(departments)
      .where(and(eq(departments.organizationId, orgId), isNull(departments.deletedAt)))
      .orderBy(asc(departments.name)),
  ]);

  if (escopo.irrestrito) {
    return { locais: montarUnidades(todosLocais), departamentos: todosDeptos, geral: true };
  }

  // `escopo.locais` já traz a subárvore aberta de cada recorte, então as
  // filiais-filhas entram sozinhas.
  const permitido = new Set(escopo.locais);
  const raizesDepto = escopo.recortes.map((r) => r.departmentId).filter((x): x is number => x != null);

  const deptos = raizesDepto.length
    ? todosDeptos.filter((d) => escopo.departamentos.includes(d.id))
    : todosDeptos;

  return { locais: montarUnidades(todosLocais, permitido), departamentos: deptos, geral: false };
}

/**
 * Contexto ativo, já conferido contra a abrangência.
 *
 * O cookie vem do navegador e não merece confiança: um valor fora do alcance
 * é descartado em silêncio e substituído pela primeira opção válida. Sem essa
 * conferência, bastaria editar o cookie para cadastrar bens numa filial alheia.
 */
export async function contextoAtivo(s: SessionPayload, escopo?: Escopo): Promise<Contexto> {
  const abrangencia = escopo ?? await escopoDe(s);
  const { locais, departamentos, geral } = await opcoes(s.orgId, abrangencia);

  const bruto = (await cookies()).get(COOKIE)?.value ?? "";
  const [locTxt, depTxt] = bruto.split(":");
  const pedidoLoc = Number(locTxt) || null;
  const pedidoDep = Number(depTxt) || null;

  const locationId = locais.some((l) => l.id === pedidoLoc)
    ? pedidoLoc
    : (locais.length === 1 ? locais[0].id : null);
  const departmentId = departamentos.some((d) => d.id === pedidoDep)
    ? pedidoDep
    : (departamentos.length === 1 ? departamentos[0].id : null);

  const unidade = locais.find((l) => l.id === locationId);
  return {
    locationId,
    departmentId,
    localNome: unidade?.nome ?? null,
    localCaminho: unidade?.caminho ?? null,
    departamentoNome: departamentos.find((d) => d.id === departmentId)?.nome ?? null,
    locais,
    departamentos,
    podeTrocar: locais.length > 1 || departamentos.length > 1,
    geral,
  };
}

/**
 * Grava a escolha, recusando o que estiver fora do alcance.
 * Devolve o que ficou valendo, para a tela confirmar.
 */
export async function definirContexto(
  s: SessionPayload, escolha: { locationId: number | null; departmentId: number | null },
) {
  const abrangencia = await escopoDe(s);
  const { locais, departamentos } = await opcoes(s.orgId, abrangencia);

  const loc = escolha.locationId != null && locais.some((l) => l.id === escolha.locationId)
    ? escolha.locationId : null;
  const dep = escolha.departmentId != null && departamentos.some((d) => d.id === escolha.departmentId)
    ? escolha.departmentId : null;

  if (escolha.locationId != null && loc == null) {
    throw new Error("Esta filial está fora da sua área de atuação.");
  }
  if (escolha.departmentId != null && dep == null) {
    throw new Error("Este departamento está fora da sua área de atuação.");
  }

  const c = await cookies();
  c.set(COOKIE, `${loc ?? ""}:${dep ?? ""}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return { locationId: loc, departmentId: dep };
}

/**
 * Preenche filial e departamento em branco com o contexto ativo.
 *
 * É o que dispensa a escolha em cada formulário. O que veio preenchido é
 * respeitado — quem informou outra filial de propósito continua mandando nela,
 * e a conferência de abrangência na gravação decide se pode.
 */
export function comContexto<T extends { locationId?: number | null; departmentId?: number | null }>(
  dados: T, ctx: Contexto,
): T {
  return {
    ...dados,
    locationId: dados.locationId ?? ctx.locationId,
    departmentId: dados.departmentId ?? ctx.departmentId,
  };
}

/** Todos os locais abaixo da filial ativa — usado para popular seletores. */
export async function locaisDaFilial(orgId: number, locationId: number | null) {
  if (locationId == null) {
    return db.select({ id: locations.id, name: locations.name }).from(locations)
      .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt)))
      .orderBy(asc(locations.name));
  }
  const todos = await db.select({ id: locations.id, name: locations.name, parentId: locations.parentId })
    .from(locations)
    .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt)))
    .orderBy(asc(locations.name));

  const filhos = new Map<number, number[]>();
  for (const l of todos) {
    if (l.parentId == null) continue;
    filhos.set(l.parentId, [...(filhos.get(l.parentId) ?? []), l.id]);
  }
  const dentro = new Set([locationId]);
  const fila = [locationId];
  while (fila.length) {
    for (const f of filhos.get(fila.shift()!) ?? []) {
      if (!dentro.has(f)) { dentro.add(f); fila.push(f); }
    }
  }
  return todos.filter((l) => dentro.has(l.id)).map(({ id, name }) => ({ id, name }));
}

/**
 * Local do contexto quando o formulário não informou nenhum.
 *
 * Existe separado de `comContexto` porque veículo, kit, acessório, componente,
 * consumível e imóvel têm local mas não departamento — passar `departmentId`
 * a eles acrescentaria um campo que a tabela não tem.
 */
export function localDoContexto(informado: number | null | undefined, ctx: Contexto) {
  return informado ?? ctx.locationId;
}

/**
 * Locais que a pessoa pode escolher num formulário.
 *
 * Cruza duas restrições que servem a coisas diferentes e são fáceis de
 * confundir:
 *
 *  - a **abrangência**, que diz o que ela pode alcançar — obrigatória, e
 *    esquecê-la faz um `select` entregar o nome de unidades de outra filial;
 *  - a **unidade do cabeçalho**, que diz onde ela está trabalhando agora —
 *    conveniência, para a lista não vir com a rede inteira quando a pessoa
 *    alcança muita coisa.
 *
 * Sem unidade ativa, devolve tudo o que a abrangência alcança.
 */
export async function locaisParaEscolha(
  orgId: number, escopo: Escopo, unidadeId?: number | null,
): Promise<{ id: number; name: string }[]> {
  const todos = await db.select({ id: locations.id, name: locations.name })
    .from(locations)
    .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt)))
    .orderBy(asc(locations.name));

  const permitido = escopo.irrestrito ? null : new Set(escopo.locais);
  const daUnidade = unidadeId != null
    ? new Set((await locaisDaFilial(orgId, unidadeId)).map((l) => l.id))
    : null;

  return todos.filter((l) => (!permitido || permitido.has(l.id)) && (!daUnidade || daUnidade.has(l.id)));
}

/** Departamentos dentro da abrangência — mesma ideia, sem a parte da unidade. */
export async function departamentosParaEscolha(
  orgId: number, escopo: Escopo,
): Promise<{ id: number; name: string }[]> {
  const todos = await db.select({ id: departments.id, name: departments.name })
    .from(departments)
    .where(and(eq(departments.organizationId, orgId), isNull(departments.deletedAt)))
    .orderBy(asc(departments.name));
  if (escopo.irrestrito || !escopo.departamentos.length) return todos;
  const permitido = new Set(escopo.departamentos);
  return todos.filter((d) => permitido.has(d.id));
}

/**
 * O recorte pela unidade do cabeçalho, pronto para a tela usar.
 *
 * Toda lista de coisa que **fica em algum lugar** começa pela unidade ativa: o
 * item está fisicamente lá, e mostrar o que está a duzentos quilômetros não
 * ajuda quem precisa dele agora. `?todas=1` amplia para toda a área da pessoa,
 * e a tela sempre diz em qual dos dois modos está.
 *
 * Devolve `unidade: null` quando não há unidade ativa ou quando a pessoa pediu
 * para ver tudo — nesse caso a abrangência, que é obrigatória, segue sozinha.
 */
export async function recorteDaUnidade(
  s: SessionPayload, escopo: Escopo, todas?: string | null,
): Promise<{ contexto: Contexto; soDaUnidade: boolean; unidade: number[] | null }> {
  const contexto = await contextoAtivo(s, escopo);
  const soDaUnidade = todas !== "1" && contexto.locationId != null;
  const unidade = soDaUnidade
    ? (await locaisDaFilial(s.orgId, contexto.locationId!)).map((l) => l.id)
    : null;
  return { contexto, soDaUnidade, unidade };
}
