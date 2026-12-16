import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, vehicles, kits, accessories, consumables, components, realEstate, people, locations,
  vehicleTrips, kitItems, accessoryCheckouts, componentAssets, maintenances, maintenanceSchedules,
  reservas, requests, checkoutAcceptances, inventorySessions, inventoryCounts,
} from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { assertCan, can } from "@/lib/rbac";
import { escopoDe, alcanca, alcancaParaAlterar, type Escopo } from "@/modules/escopo";
import { ehCondutorDaViagem, viagemAberta } from "@/modules/frota";
import { ehMeuTermo, identidadeDe } from "@/modules/comigo";
import type { SessionPayload } from "@/lib/session";

/**
 * Porteiro das Server Actions.
 *
 * Reúne as três perguntas que toda alteração precisa responder antes de tocar
 * o banco: quem é, se tem a permissão, e se o registro está dentro da sua
 * área. A terceira é a que costuma faltar — a permissão diz que a pessoa pode
 * editar veículos, não que pode editar *aquele* veículo.
 */

/** Cadastros com área própria. */
type Principal = "asset" | "vehicle" | "kit" | "accessory" | "consumable" | "component" | "real_estate" | "person";

/**
 * Registros sem área própria, que herdam a do cadastro a que pertencem
 * (PERF-03). O id do pai nunca vem do formulário: é lido do registro, senão
 * bastaria trocar o `vehicleId` escondido na página para alterar a viagem de
 * um veículo de outra área.
 */
type Derivado =
  | "trip" | "kit_item" | "accessory_checkout" | "component_assignment"
  | "maintenance" | "schedule" | "reserva" | "request" | "acceptance"
  | "inventory_session" | "inventory_count" | "location";

export type Tabela = Principal | Derivado;

type Recorte = { locationId?: number | null; departmentId?: number | null; companyId?: number | null; categoryId?: number | null };

/** `itemType` gravado nas tabelas polimórficas → cadastro do guarda. */
const DO_ITEM: Record<string, Tabela> = {
  asset: "asset", vehicle: "vehicle", kit: "kit", accessory: "accessory",
  consumable: "consumable", component: "component", real_estate: "real_estate",
  location: "location",
};

async function doItem(itemType: string | null, itemId: number | null, orgId: number): Promise<Recorte | null> {
  const tipo = itemType ? DO_ITEM[itemType] : undefined;
  if (!tipo || !itemId) return null;
  return recorteDoRegistro(tipo, itemId, orgId);
}

/** Colunas de abrangência de cada cadastro (ou do cadastro-pai). */
async function recorteDoRegistro(tipo: Tabela, id: number, orgId: number): Promise<Recorte | null> {
  switch (tipo) {
    case "asset": {
      const [r] = await db.select({
        locationId: assets.locationId, departmentId: assets.departmentId,
        companyId: assets.companyId, categoryId: assets.categoryId,
      }).from(assets).where(and(eq(assets.id, id), eq(assets.organizationId, orgId)));
      return r ?? null;
    }
    case "vehicle": {
      const [r] = await db.select({ locationId: vehicles.locationId, categoryId: vehicles.categoryId })
        .from(vehicles).where(and(eq(vehicles.id, id), eq(vehicles.organizationId, orgId)));
      return r ?? null;
    }
    case "kit": {
      const [r] = await db.select({ locationId: kits.locationId, categoryId: kits.categoryId })
        .from(kits).where(and(eq(kits.id, id), eq(kits.organizationId, orgId)));
      return r ?? null;
    }
    case "accessory": {
      const [r] = await db.select({ locationId: accessories.locationId, categoryId: accessories.categoryId })
        .from(accessories).where(and(eq(accessories.id, id), eq(accessories.organizationId, orgId)));
      return r ?? null;
    }
    case "consumable": {
      const [r] = await db.select({ locationId: consumables.locationId, categoryId: consumables.categoryId })
        .from(consumables).where(and(eq(consumables.id, id), eq(consumables.organizationId, orgId)));
      return r ?? null;
    }
    case "component": {
      const [r] = await db.select({ locationId: components.locationId, categoryId: components.categoryId })
        .from(components).where(and(eq(components.id, id), eq(components.organizationId, orgId)));
      return r ?? null;
    }
    case "real_estate": {
      const [r] = await db.select({ locationId: realEstate.locationId, categoryId: realEstate.categoryId })
        .from(realEstate).where(and(eq(realEstate.id, id), eq(realEstate.organizationId, orgId)));
      return r ?? null;
    }
    case "person": {
      const [r] = await db.select({ departmentId: people.departmentId })
        .from(people).where(and(eq(people.id, id), eq(people.organizationId, orgId)));
      return r ?? null;
    }
    // a sala (ou unidade) reservada é ela mesma um local
    case "location": {
      const [r] = await db.select({ id: locations.id }).from(locations)
        .where(and(eq(locations.id, id), eq(locations.organizationId, orgId)));
      return r ? { locationId: r.id } : null;
    }
    case "trip": {
      const [r] = await db.select({ pai: vehicleTrips.vehicleId }).from(vehicleTrips)
        .where(and(eq(vehicleTrips.id, id), eq(vehicleTrips.organizationId, orgId)));
      return r ? recorteDoRegistro("vehicle", r.pai, orgId) : null;
    }
    case "kit_item": {
      const [r] = await db.select({ pai: kitItems.kitId }).from(kitItems)
        .where(and(eq(kitItems.id, id), eq(kitItems.organizationId, orgId)));
      return r ? recorteDoRegistro("kit", r.pai, orgId) : null;
    }
    case "accessory_checkout": {
      const [r] = await db.select({ pai: accessoryCheckouts.accessoryId }).from(accessoryCheckouts)
        .where(and(eq(accessoryCheckouts.id, id), eq(accessoryCheckouts.organizationId, orgId)));
      return r ? recorteDoRegistro("accessory", r.pai, orgId) : null;
    }
    case "component_assignment": {
      const [r] = await db.select({ pai: componentAssets.componentId }).from(componentAssets)
        .where(and(eq(componentAssets.id, id), eq(componentAssets.organizationId, orgId)));
      return r ? recorteDoRegistro("component", r.pai, orgId) : null;
    }
    case "maintenance": {
      const [r] = await db.select({ t: maintenances.itemType, i: maintenances.itemId }).from(maintenances)
        .where(and(eq(maintenances.id, id), eq(maintenances.organizationId, orgId)));
      return r ? doItem(r.t, r.i, orgId) : null;
    }
    case "schedule": {
      const [r] = await db.select({ t: maintenanceSchedules.itemType, i: maintenanceSchedules.itemId }).from(maintenanceSchedules)
        .where(and(eq(maintenanceSchedules.id, id), eq(maintenanceSchedules.organizationId, orgId)));
      return r ? doItem(r.t, r.i, orgId) : null;
    }
    case "reserva": {
      const [r] = await db.select({ t: reservas.itemType, i: reservas.itemId }).from(reservas)
        .where(and(eq(reservas.id, id), eq(reservas.organizationId, orgId)));
      return r ? doItem(r.t, r.i, orgId) : null;
    }
    case "acceptance": {
      const [r] = await db.select({ t: checkoutAcceptances.itemType, i: checkoutAcceptances.itemId }).from(checkoutAcceptances)
        .where(and(eq(checkoutAcceptances.id, id), eq(checkoutAcceptances.organizationId, orgId)));
      return r ? doItem(r.t, r.i, orgId) : null;
    }
    // Pedido sem item cadastrado ("preciso de 3 cadeiras") não tem área: vale
    // como da organização inteira, e só quem altera tudo decide.
    case "request": {
      const [r] = await db.select({ t: requests.itemType, i: requests.itemId }).from(requests)
        .where(and(eq(requests.id, id), eq(requests.organizationId, orgId)));
      if (!r) return null;
      return r.t && r.i ? doItem(r.t, r.i, orgId) : { locationId: null, departmentId: null };
    }
    // Sessão sem local é o inventário da organização inteira.
    case "inventory_session": {
      const [r] = await db.select({ loc: inventorySessions.scopeLocationId }).from(inventorySessions)
        .where(and(eq(inventorySessions.id, id), eq(inventorySessions.organizationId, orgId)));
      return r ? { locationId: r.loc } : null;
    }
    case "inventory_count": {
      const [r] = await db.select({ pai: inventoryCounts.sessionId }).from(inventoryCounts)
        .where(and(eq(inventoryCounts.id, id), eq(inventoryCounts.organizationId, orgId)));
      return r ? recorteDoRegistro("inventory_session", r.pai, orgId) : null;
    }
  }
}

const NOME: Record<Tabela, string> = {
  asset: "Este bem", vehicle: "Este veículo", kit: "Este kit",
  accessory: "Este acessório", consumable: "Este item", component: "Este componente",
  real_estate: "Este imóvel", person: "Esta pessoa", location: "Este local",
  trip: "Esta viagem", kit_item: "Este kit", accessory_checkout: "Este acessório",
  component_assignment: "Este componente", maintenance: "Esta ordem de manutenção",
  schedule: "Este plano de manutenção", reserva: "Esta reserva", request: "Esta solicitação",
  acceptance: "Este termo", inventory_session: "Este inventário", inventory_count: "Este inventário",
};

/**
 * Confere a área de um registro já com a sessão e o escopo em mãos. Devolve
 * a mensagem de recusa, ou `null` se pode. Serve às ações em lote, que
 * contam a falha e seguem para o próximo item em vez de parar.
 *
 * `basta: "ver"` é para o que não altera o registro — pedir uma reserva,
 * reenviar um termo: enxergar já basta.
 */
export async function recusaDeArea(
  s: SessionPayload, escopo: Escopo, alvo: { tipo: Tabela; id: number },
  basta: "alterar" | "ver" = "alterar",
): Promise<string | null> {
  // A existência NA ORGANIZAÇÃO vem antes de tudo, inclusive para quem não tem
  // recorte: até 16/12/2026 o irrestrito saía antes desta consulta, e o guarda
  // aprovava o id de um registro de OUTRA organização (SEC-10) — a ação seguia
  // e gravava, por exemplo, uma manutenção apontando para o bem alheio.
  const recorte = await recorteDoRegistro(alvo.tipo, alvo.id, s.orgId);
  if (!recorte) return "Registro não encontrado.";
  if (escopo.irrestrito) return null;
  const nome = NOME[alvo.tipo];
  if (basta === "ver") {
    return alcanca(escopo, recorte) ? null
      : `${nome} está fora da sua área de atuação. Fale com quem administra o sistema se precisar de acesso.`;
  }
  // Cada recorte decide por si (docs/21, 4.1): enxergar não é poder alterar.
  if (alcancaParaAlterar(escopo, recorte)) return null;
  return alcanca(escopo, recorte)
    ? `Você pode consultar, mas não alterar: ${nome.toLowerCase()} é de outra área. Quem altera é a área responsável por ele.`
    : `${nome} está fora da sua área de atuação. Fale com quem administra o sistema se precisar de acesso.`;
}

/** Tipos de peça do kit que apontam para um cadastro com área ("avulso" não aponta). */
const PECA_DO_KIT: Record<string, Tabela> = {
  asset: "asset", accessory: "accessory", consumable: "consumable", component: "component", location: "location",
};

/**
 * Cada peça do kit precisa estar na área de quem empresta ou devolve (SEC-42).
 *
 * O empréstimo mexe em cada bem e acessório do kit (entrega, baixa de estoque,
 * volta ao local). Autorizar só o kit deixava o kit servir de porta: quem
 * responde pela área do kit movimentava, por ele, o bem de outra área que
 * alguém tivesse posto dentro. O kit sai inteiro ou não sai — então uma peça
 * fora da área recusa a operação toda.
 */
export async function recusaDosItensDoKit(s: SessionPayload, escopo: Escopo, kitId: number): Promise<string | null> {
  if (escopo.irrestrito) return null;
  const linhas = await db.select({ tipo: kitItems.itemType, itemId: kitItems.itemId }).from(kitItems)
    .where(and(eq(kitItems.kitId, kitId), eq(kitItems.organizationId, s.orgId), isNull(kitItems.deletedAt)));
  for (const l of linhas) {
    const tipo = PECA_DO_KIT[l.tipo];
    if (!tipo || !l.itemId) continue; // item avulso: não tem cadastro nem área
    const recusa = await recusaDeArea(s, escopo, { tipo, id: l.itemId });
    if (recusa) return `Uma peça do kit não é da sua área — ${recusa}`;
  }
  return null;
}

/**
 * Confere sessão, permissão e abrangência de um registro existente.
 * Use em toda ação que altera algo já cadastrado.
 */
export async function autorizar(
  permissao: string,
  alvo: { tipo: Tabela; id: number },
  opcoes?: { basta?: "alterar" | "ver" },
): Promise<{ s: SessionPayload; escopo: Escopo }> {
  const s = await requireUser();
  await assertCan(s, permissao);
  const escopo = await escopoDe(s);
  const recusa = await recusaDeArea(s, escopo, alvo, opcoes?.basta);
  if (recusa) throw new Error(recusa);
  return { s, escopo };
}

/**
 * Operações da PLATAFORMA, acima de qualquer organização: backup do banco
 * inteiro, criar e desativar organizações, a identidade da tela de entrada.
 *
 * Até 16/12/2026 bastava `org:manage`, que todo Administrador e toda Equipe
 * de TI de cada organização têm — o administrador de um cliente baixava o
 * `pg_dump` com os dados de todos os outros (SEC-11).
 */
export async function exigirPlataforma(): Promise<SessionPayload> {
  const s = await requireUser();
  if (!s.isSuperAdmin) {
    throw new Error("Só a administração da plataforma faz esta operação.");
  }
  return s;
}

/**
 * Para as operações que alcançam a organização inteira de uma vez — importar
 * planilha, numerar todos os bens pendentes. Não há como conferir item a item
 * antes, então só faz quem altera tudo (escopo irrestrito).
 */
export async function autorizarGeral(permissao: string): Promise<{ s: SessionPayload; escopo: Escopo }> {
  const s = await requireUser();
  await assertCan(s, permissao);
  const escopo = await escopoDe(s);
  if (!escopo.irrestrito) {
    throw new Error("Esta operação alcança a organização inteira, e sua área é parte dela. "
      + "Peça a quem administra o patrimônio da organização toda.");
  }
  return { s, escopo };
}

/** Recusa do destino de um cadastro ou de uma mudança de área, ou `null`. */
export function recusaDeDestino(escopo: Escopo, destino: Recorte): string | null {
  if (escopo.irrestrito || alcancaParaAlterar(escopo, destino)) return null;
  return alcanca(escopo, destino)
    ? "Você pode consultar essa área, mas não cadastrar nela: escolha um local ou departamento da sua área."
    : "O local, departamento ou categoria escolhido está fora da sua área de atuação.";
}

/**
 * Confere sessão, permissão e abrangência do DESTINO de um cadastro novo.
 *
 * Sem isto, quem responde pela filial A cadastraria um bem já apontando para a
 * filial B — entraria pela porta dos fundos no que não é seu.
 */
export async function autorizarCriacao(
  permissao: string,
  destino: Recorte,
): Promise<{ s: SessionPayload; escopo: Escopo }> {
  const s = await requireUser();
  await assertCan(s, permissao);
  const escopo = await escopoDe(s);
  const recusa = recusaDeDestino(escopo, destino);
  if (recusa) throw new Error(recusa);
  return { s, escopo };
}

// ------------------------------------------------------------------ viagens

/**
 * Até onde a pessoa alcança as viagens (PERF-04):
 *  - `todas`: tem `trip:view` (ou `trip:manage`), recortado pela área como sempre;
 *  - `proprias`: só `trip:own` — o Condutor, que vê só onde ele dirige;
 *  - `nenhuma`.
 */
export async function alcanceDeViagens(s: SessionPayload): Promise<"todas" | "proprias" | "nenhuma"> {
  if (s.isSuperAdmin || await can(s, "trip:view")) return "todas";
  return await can(s, "trip:own") ? "proprias" : "nenhuma";
}

/**
 * Porteiro das ações de viagem: abrir (`checkout`), fechar (`checkin`) e
 * lançar abastecimento (`update`).
 *
 * Quem tem `trip:<ação>` passa pela conferência de área de sempre. Quem só tem
 * `trip:own` passa se for o condutor: da viagem (fechar) ou da viagem aberta
 * no veículo (abastecer). Na abertura, a ação força o condutor a ser ele
 * mesmo — `propria: true` avisa isso. O veículo precisa estar à vista dele.
 */
export async function autorizarViagem(
  acao: "checkout" | "checkin" | "update",
  alvo: { tipo: "trip" | "vehicle"; id: number },
): Promise<{ s: SessionPayload; escopo: Escopo; propria: boolean }> {
  const s = await requireUser();
  const escopo = await escopoDe(s);
  if (s.isSuperAdmin || await can(s, `trip:${acao}`)) {
    const recusa = await recusaDeArea(s, escopo, alvo);
    if (recusa) throw new Error(recusa);
    return { s, escopo, propria: false };
  }
  if (await can(s, "trip:own")) {
    const recusa = await recusaDeArea(s, escopo, alvo, "ver");
    if (recusa) throw new Error(recusa);
    if (alvo.tipo === "trip" && !(await ehCondutorDaViagem(s.orgId, alvo.id, s.userId))) {
      throw new Error("Você só registra as viagens em que é o condutor.");
    }
    if (alvo.tipo === "vehicle" && acao === "update") {
      const aberta = await viagemAberta(s.orgId, alvo.id);
      if (!aberta || !(await ehCondutorDaViagem(s.orgId, aberta.id, s.userId))) {
        throw new Error("Você só lança abastecimento no veículo que está dirigindo agora.");
      }
    }
    return { s, escopo, propria: true };
  }
  await assertCan(s, `trip:${acao}`); // recusa com a mensagem de sempre
  throw new Error("Sem permissão.");
}

// ------------------------------------------------------------------- termos

/**
 * Quem abre um termo de responsabilidade (página, PDF, reenvio por e-mail):
 * o dono dele, ou quem tem `asset:view` e enxerga o item. Até a PERF-06
 * bastava estar logado — e o termo traz documento e telefone do responsável.
 * Devolve a recusa, ou `null`.
 */
export async function recusaDoTermo(s: SessionPayload, termoId: number): Promise<string | null> {
  if (s.isSuperAdmin) return null;
  if (await ehMeuTermo(s.orgId, termoId, await identidadeDe(s.orgId, s.userId))) return null;
  if (!(await can(s, "asset:view"))) return "Este termo não é seu.";
  return recusaDeArea(s, await escopoDe(s), { tipo: "acceptance", id: termoId }, "ver");
}
