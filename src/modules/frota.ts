import "server-only";
import { and, eq, isNull, isNotNull, asc, desc, sql, lte, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  vehicles, vehicleTrips, vehicleTires, vehicleInsurances, vehicleParts, vehicleFines,
  vehicleDocs, vehicleFuelings, people, users, maintenances, locations, suppliers,
} from "@/db/schema";
import { withAudit, type AuditContext, type Tx } from "@/db/context";
import { exigirDaOrganizacao, exigirUmaLinha, orgDoContexto } from "@/lib/da-organizacao";
import { escopoDe_, type Escopo } from "./escopo";

const dec = (v: unknown) => Number(v ?? 0);

/**
 * Posições sugeridas para o autocompletar; a frota digita qualquer outra.
 * Não é lista fechada — por isso fica no código e não no cadastro de tipos.
 */
export const POSICOES_PNEU = [
  "Dianteiro esquerdo", "Dianteiro direito",
  "Traseiro esquerdo", "Traseiro direito",
  "Traseiro esq. interno", "Traseiro dir. interno",
  "Estepe",
];

// ------------------------------------------------- viagens do próprio condutor

/**
 * Condição "viagem em que este usuário é o condutor" (PERF-04, `trip:own`).
 *
 * O condutor da viagem é polimórfico: um usuário do sistema, ou uma pessoa do
 * cadastro — e a pessoa pode estar ligada a uma conta (`people.user_id`). As
 * duas formas contam: o motorista cadastrado como pessoa que ganhou login vê
 * as viagens de antes e as de depois do login.
 */
export function condicaoDoCondutor(orgId: number, userId: number) {
  return sql`(
    (${vehicleTrips.condutorTipo} = 'user' and ${vehicleTrips.condutorId} = ${userId})
    or (${vehicleTrips.condutorTipo} = 'person' and ${vehicleTrips.condutorId} in (
      select ${people.id} from ${people}
       where ${people.userId} = ${userId} and ${people.organizationId} = ${orgId}
         and ${people.deletedAt} is null
    ))
  )`;
}

/**
 * Quem o usuário é ao volante: a pessoa do cadastro ligada à conta dele (com
 * a CNH, que vai para o registro da viagem), ou a própria conta.
 */
export async function condutorDoUsuario(orgId: number, userId: number): Promise<{ tipo: "person" | "user"; id: number }> {
  const [p] = await db.select({ id: people.id }).from(people)
    .where(and(eq(people.organizationId, orgId), eq(people.userId, userId),
      isNull(people.deletedAt), eq(people.active, true)))
    .orderBy(asc(people.id)).limit(1);
  return p ? { tipo: "person", id: p.id } : { tipo: "user", id: userId };
}

/** O usuário é o condutor desta viagem? */
export async function ehCondutorDaViagem(orgId: number, tripId: number, userId: number) {
  const [r] = await db.select({ id: vehicleTrips.id }).from(vehicleTrips)
    .where(and(eq(vehicleTrips.id, tripId), eq(vehicleTrips.organizationId, orgId),
      condicaoDoCondutor(orgId, userId)));
  return Boolean(r);
}

// ---------------------------------------------------------------- condutores

/** Quem pode dirigir: pessoas do cadastro e usuários do sistema. */
export async function condutoresDisponiveis(orgId: number) {
  const [pessoas, contas] = await Promise.all([
    db.select({
      id: people.id, nome: people.name, cnh: people.cnh,
      categoria: people.cnhCategoria, validade: people.cnhValidade,
    }).from(people)
      .where(and(eq(people.organizationId, orgId), isNull(people.deletedAt), eq(people.active, true)))
      .orderBy(asc(people.name)),
    db.select({ id: users.id, nome: users.name }).from(users)
      .where(and(eq(users.organizationId, orgId), isNull(users.deletedAt)))
      .orderBy(asc(users.name)),
  ]);
  return {
    pessoas: pessoas.map((p) => ({ ...p, tipo: "person" as const })),
    usuarios: contas.map((u) => ({ ...u, tipo: "user" as const, cnh: null, categoria: null, validade: null })),
  };
}

/**
 * O condutor da viagem, desta organização e ainda ativo (as mesmas regras de
 * `condutoresDisponiveis`): pessoa ou usuário desativado não sai com veículo.
 */
async function dadosDoCondutor(orgId: number, tipo: string, id: number, leitor: Pick<typeof db, "select"> = db) {
  const vazio = { nome: null as string | null, cnh: null as string | null, categoria: null as string | null, validade: null as Date | null };
  if (!Number.isSafeInteger(id) || id <= 0) return vazio;
  if (tipo === "user") {
    const [u] = await leitor.select({ nome: users.name }).from(users)
      .where(and(eq(users.id, id), eq(users.organizationId, orgId), isNull(users.deletedAt)));
    return { ...vazio, nome: u?.nome ?? null };
  }
  if (tipo !== "person") return vazio;
  const [p] = await leitor.select({
    nome: people.name, cnh: people.cnh, categoria: people.cnhCategoria, validade: people.cnhValidade,
  }).from(people).where(and(eq(people.id, id), eq(people.organizationId, orgId),
    isNull(people.deletedAt), eq(people.active, true)));
  return { nome: p?.nome ?? null, cnh: p?.cnh ?? null, categoria: p?.categoria ?? null, validade: p?.validade ?? null };
}

/**
 * O veículo desta organização, não desativado, lido DENTRO da transação e
 * travado (`for update`) até ela terminar: duas operações simultâneas no mesmo
 * veículo (saída e retorno, duas saídas) passam uma de cada vez.
 */
async function veiculoTravado(tx: Tx, org: number, vehicleId: number) {
  if (!Number.isSafeInteger(vehicleId) || vehicleId <= 0) throw new Error("Veículo não encontrado.");
  const [v] = await tx.select().from(vehicles)
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.organizationId, org), isNull(vehicles.deletedAt)))
    .for("update");
  if (!v) throw new Error("Veículo não encontrado.");
  return v;
}

/** Atualiza o veículo só se for desta organização, e confere que a linha mudou. */
async function atualizarVeiculo(tx: Tx, org: number, vehicleId: number, valores: Partial<typeof vehicles.$inferInsert>) {
  exigirUmaLinha(
    await tx.update(vehicles).set(valores)
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.organizationId, org), isNull(vehicles.deletedAt)))
      .returning({ id: vehicles.id }),
    "Veículo não encontrado.",
  );
}

// -------------------------------------------------------------------- saída

export type SaidaInput = {
  vehicleId: number;
  condutorTipo: "person" | "user";
  condutorId: number;
  odometroSaida: number;
  origem?: string | null;
  destino?: string | null;
  motivo?: string | null;
  locationId?: number | null;
  nivelTanqueSaida?: string | null;
  observacaoSaida?: string | null;
  fotoSaidaUrl?: string | null;
  previsaoRetorno?: Date | null;
  passageiros?: number | null;
};

/**
 * Registra a saída do veículo.
 *
 * Recusa quando o veículo já está na rua, não está liberado, está em
 * manutenção, ou quando o hodômetro informado é menor que o registrado —
 * hodômetro não anda para trás, e aceitar isso arruína todo cálculo de
 * consumo e de intervalo de troca daí em diante.
 */
export async function registrarSaida(ctx: AuditContext, data: SaidaInput) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    const v = await veiculoTravado(tx, org, data.vehicleId);
    if (!v.loanable) throw new Error("Este veículo não está liberado para saída.");
    if (v.situacao === "manutencao") throw new Error("Veículo em manutenção. Conclua a ordem antes de liberá-lo.");
    if (v.situacao === "baixado" || v.situacao === "indisponivel") throw new Error("Veículo indisponível.");

    const aberta = await viagemAberta(org, data.vehicleId, tx);
    if (aberta) throw new Error(`Veículo já está em viagem desde ${aberta.saidaEm.toLocaleString("pt-BR")}.`);

    if (data.odometroSaida < v.odometer) {
      throw new Error(`Hodômetro informado (${data.odometroSaida.toLocaleString("pt-BR")} km) é menor que o registrado (${v.odometer.toLocaleString("pt-BR")} km).`);
    }

    // chaves de apoio: o local de partida e o condutor são DESTA organização
    await exigirDaOrganizacao(locations, data.locationId ?? null, org, "O local não foi encontrado nesta organização.", tx);
    const cond = await dadosDoCondutor(org, data.condutorTipo, data.condutorId, tx);
    if (!cond.nome) throw new Error("Condutor não encontrado.");
    // A CNH vencida não impede a saída — quem opera decide — mas fica registrada
    // no documento, que é o que interessa se houver sinistro.
    if (v.cnhCategoriaExigida && cond.categoria && !cond.categoria.toUpperCase().includes(v.cnhCategoriaExigida.toUpperCase())) {
      throw new Error(`Este veículo exige CNH categoria ${v.cnhCategoriaExigida}; o condutor tem ${cond.categoria}.`);
    }

    const [t] = await tx.insert(vehicleTrips).values({
      organizationId: org,
      vehicleId: data.vehicleId,
      condutorTipo: data.condutorTipo,
      condutorId: data.condutorId,
      condutorNome: cond.nome,
      condutorCnh: cond.cnh,
      condutorCnhCategoria: cond.categoria,
      saidaPor: ctx.userId ?? null,
      odometroSaida: data.odometroSaida,
      origem: data.origem || null,
      destino: data.destino || null,
      motivo: data.motivo || null,
      locationId: data.locationId ?? null,
      nivelTanqueSaida: (data.nivelTanqueSaida || null) as typeof vehicleTrips.$inferInsert.nivelTanqueSaida,
      observacaoSaida: data.observacaoSaida || null,
      fotoSaidaUrl: data.fotoSaidaUrl || null,
      previsaoRetorno: data.previsaoRetorno ?? null,
      passageiros: data.passageiros ?? null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: vehicleTrips.id });

    await atualizarVeiculo(tx, org, data.vehicleId, {
      situacao: "em_uso", odometer: data.odometroSaida,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    });

    return t.id;
  });
}

// ------------------------------------------------------------------ retorno

export type RetornoInput = {
  tripId: number;
  odometroRetorno: number;
  destinoReal?: string | null;
  nivelTanqueRetorno?: string | null;
  observacaoRetorno?: string | null;
  fotoRetornoUrl?: string | null;
  avarias?: string | null;
  avaliacaoNota?: number | null;
  avaliacaoObservacao?: string | null;
  /** Abre ordem de manutenção quando há avaria. */
  abrirManutencao?: boolean;
};

/** Fecha a viagem, devolve o veículo e avalia o condutor. */
export async function registrarRetorno(ctx: AuditContext, data: RetornoInput) {
  const org = orgDoContexto(ctx);
  if (data.avaliacaoNota != null && (data.avaliacaoNota < 1 || data.avaliacaoNota > 5)) {
    throw new Error("A avaliação do condutor vai de 1 a 5.");
  }

  return withAudit(ctx, async (tx) => {
    const t = await viagemEmAndamento(tx, org, data.tripId);
    if (data.odometroRetorno < t.odometroSaida) {
      throw new Error(`Hodômetro de retorno (${data.odometroRetorno.toLocaleString("pt-BR")} km) é menor que o da saída (${t.odometroSaida.toLocaleString("pt-BR")} km).`);
    }
    const percorrido = data.odometroRetorno - t.odometroSaida;

    exigirUmaLinha(await tx.update(vehicleTrips).set({
      retornoEm: new Date(),
      retornoPor: ctx.userId ?? null,
      odometroRetorno: data.odometroRetorno,
      destinoReal: data.destinoReal || null,
      nivelTanqueRetorno: (data.nivelTanqueRetorno || null) as typeof vehicleTrips.$inferInsert.nivelTanqueRetorno,
      observacaoRetorno: data.observacaoRetorno || null,
      fotoRetornoUrl: data.fotoRetornoUrl || null,
      avarias: data.avarias || null,
      avaliacaoNota: data.avaliacaoNota ?? null,
      avaliacaoObservacao: data.avaliacaoObservacao || null,
      status: "concluida",
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(condicaoEmAndamento(org, data.tripId)).returning({ id: vehicleTrips.id }), "Esta viagem já foi encerrada.");

    // Avaria manda o veículo para manutenção; sem avaria, ele volta a ficar livre.
    const paraManutencao = Boolean(data.abrirManutencao && data.avarias);
    await atualizarVeiculo(tx, org, t.vehicleId, {
      situacao: paraManutencao ? "manutencao" : "disponivel",
      odometer: data.odometroRetorno,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    });

    let manutencaoId: number | null = null;
    if (paraManutencao) {
      const [m] = await tx.insert(maintenances).values({
        organizationId: org, itemType: "vehicle", itemId: t.vehicleId,
        maintenanceType: "repair",
        title: `Avaria registrada no retorno — viagem #${t.id}`,
        notes: data.avarias,
        startDate: new Date(),
        status: "scheduled",
        createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
      }).returning({ id: maintenances.id });
      manutencaoId = m.id;
    }

    return { percorrido, manutencaoId };
  });
}

/** Viagem desta organização ainda em andamento (nem encerrada, nem cancelada). */
const condicaoEmAndamento = (org: number, tripId: number) => and(
  eq(vehicleTrips.id, tripId), eq(vehicleTrips.organizationId, org), isNull(vehicleTrips.deletedAt),
  isNull(vehicleTrips.retornoEm), eq(vehicleTrips.status, "em_andamento"),
);

/**
 * A viagem em andamento, travada até o fim da transação. Até 17/12/2026 o
 * retorno só olhava `retorno_em`, e uma viagem CANCELADA (que não tem retorno)
 * podia ser "devolvida" depois, mexendo no hodômetro e na situação do veículo.
 */
async function viagemEmAndamento(tx: Tx, org: number, tripId: number) {
  if (!Number.isSafeInteger(tripId) || tripId <= 0) throw new Error("Viagem não encontrada.");
  const [t] = await tx.select().from(vehicleTrips)
    .where(and(eq(vehicleTrips.id, tripId), eq(vehicleTrips.organizationId, org), isNull(vehicleTrips.deletedAt)))
    .for("update");
  if (!t) throw new Error("Viagem não encontrada.");
  if (t.retornoEm || t.status === "concluida") throw new Error("Esta viagem já foi encerrada.");
  if (t.status !== "em_andamento") throw new Error("Esta viagem foi cancelada.");
  return t;
}

/** Cancela uma saída lançada por engano; o veículo volta a ficar disponível. */
export async function cancelarViagem(ctx: AuditContext, tripId: number, motivo: string) {
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    const t = await viagemEmAndamento(tx, org, tripId);
    exigirUmaLinha(await tx.update(vehicleTrips).set({
      status: "cancelada",
      observacaoRetorno: motivo,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(condicaoEmAndamento(org, tripId)).returning({ id: vehicleTrips.id }), "Viagem já encerrada não pode ser cancelada.");
    // o hodômetro volta ao da saída: a viagem não aconteceu
    await atualizarVeiculo(tx, org, t.vehicleId, {
      situacao: "disponivel", odometer: t.odometroSaida,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    });
  });
}

// ------------------------------------------------------------------ consultas

export async function viagemAberta(orgId: number, vehicleId: number, leitor: Pick<typeof db, "select"> = db) {
  const [t] = await leitor.select().from(vehicleTrips)
    .where(and(
      eq(vehicleTrips.organizationId, orgId),
      eq(vehicleTrips.vehicleId, vehicleId),
      isNull(vehicleTrips.retornoEm),
      eq(vehicleTrips.status, "em_andamento"),
      isNull(vehicleTrips.deletedAt),
    ));
  return t ?? null;
}

/**
 * Veículos na rua agora, com há quanto tempo e previsão. `soDoCondutor` (o id
 * do usuário) limita às viagens em que ele dirige — o perfil Condutor.
 */
export async function viagensAbertas(orgId: number, soDoCondutor?: number | null) {
  return db.select({
    id: vehicleTrips.id,
    vehicleId: vehicleTrips.vehicleId,
    placa: vehicles.plate,
    marca: vehicles.brand,
    modelo: vehicles.model,
    tag: vehicles.assetTag,
    condutorNome: vehicleTrips.condutorNome,
    saidaEm: vehicleTrips.saidaEm,
    odometroSaida: vehicleTrips.odometroSaida,
    destino: vehicleTrips.destino,
    motivo: vehicleTrips.motivo,
    previsaoRetorno: vehicleTrips.previsaoRetorno,
  })
    .from(vehicleTrips)
    .innerJoin(vehicles, eq(vehicles.id, vehicleTrips.vehicleId))
    .where(and(
      eq(vehicleTrips.organizationId, orgId),
      isNull(vehicleTrips.retornoEm),
      eq(vehicleTrips.status, "em_andamento"),
      isNull(vehicleTrips.deletedAt),
      soDoCondutor != null ? condicaoDoCondutor(orgId, soDoCondutor) : undefined,
    ))
    .orderBy(asc(vehicleTrips.saidaEm));
}

export async function historicoViagens(orgId: number, vehicleId: number, limite = 50, soDoCondutor?: number | null) {
  return db.select().from(vehicleTrips)
    .where(and(
      eq(vehicleTrips.organizationId, orgId),
      eq(vehicleTrips.vehicleId, vehicleId),
      isNull(vehicleTrips.deletedAt),
      soDoCondutor != null ? condicaoDoCondutor(orgId, soDoCondutor) : undefined,
    ))
    .orderBy(desc(vehicleTrips.saidaEm)).limit(limite);
}

/** Veículos liberados para sair agora. */
/**
 * Veículos prontos para sair.
 *
 * `escopo` recorta pela abrangência e `unidade` pela filial do cabeçalho —
 * a chave do carro está na unidade onde a pessoa está, e listar a van de outro
 * estado só atrapalha quem vai pegar a estrada agora.
 */
export async function veiculosDisponiveis(orgId: number, escopo?: Escopo, unidade?: number[] | null) {
  return db.select({
    id: vehicles.id, placa: vehicles.plate, tag: vehicles.assetTag,
    marca: vehicles.brand, modelo: vehicles.model, categoria: vehicles.category,
    odometro: vehicles.odometer, situacao: vehicles.situacao,
    cnhExigida: vehicles.cnhCategoriaExigida,
  })
    .from(vehicles)
    .where(and(
      eq(vehicles.organizationId, orgId), isNull(vehicles.deletedAt),
      eq(vehicles.loanable, true), eq(vehicles.situacao, "disponivel"),
      escopo ? escopoDe_.vehicles(escopo) : undefined,
      unidade?.length ? inArray(vehicles.locationId, unidade) : undefined,
    ))
    .orderBy(asc(vehicles.plate));
}

// ------------------------------------------------------------------- consumo

/**
 * Consumo real medido entre abastecimentos.
 *
 * Só considera de um abastecimento ao seguinte, e ignora o primeiro: sem
 * saber a quilometragem do tanque anterior não há km/l que se sustente.
 */
export async function consumoDoVeiculo(orgId: number, vehicleId: number) {
  const abast = await db.select({
    id: vehicleFuelings.id, data: vehicleFuelings.date, odometro: vehicleFuelings.odometer,
    litros: vehicleFuelings.liters, total: vehicleFuelings.total,
  })
    .from(vehicleFuelings)
    .where(and(
      eq(vehicleFuelings.organizationId, orgId),
      eq(vehicleFuelings.vehicleId, vehicleId),
      isNull(vehicleFuelings.deletedAt),
    ))
    .orderBy(asc(vehicleFuelings.odometer));

  const trechos: { de: number; ate: number; km: number; litros: number; kmPorLitro: number; custo: number }[] = [];
  for (let i = 1; i < abast.length; i++) {
    const ant = abast[i - 1], at = abast[i];
    if (ant.odometro == null || at.odometro == null) continue;
    const km = at.odometro - ant.odometro;
    const litros = dec(at.litros);
    if (km <= 0 || litros <= 0) continue;
    trechos.push({
      de: ant.odometro, ate: at.odometro, km, litros,
      kmPorLitro: km / litros,
      custo: dec(at.total),
    });
  }

  const kmTotal = trechos.reduce((t, x) => t + x.km, 0);
  const litrosTotal = trechos.reduce((t, x) => t + x.litros, 0);
  const custoTotal = trechos.reduce((t, x) => t + x.custo, 0);

  return {
    trechos,
    medio: litrosTotal > 0 ? kmTotal / litrosTotal : null,
    custoPorKm: kmTotal > 0 ? custoTotal / kmTotal : null,
    kmTotal, litrosTotal, custoTotal,
    abastecimentos: abast.length,
  };
}

// --------------------------------------------------------------------- pneus

export async function pneusDoVeiculo(orgId: number, vehicleId: number) {
  return db.select().from(vehicleTires)
    .where(and(
      eq(vehicleTires.organizationId, orgId),
      eq(vehicleTires.vehicleId, vehicleId),
      isNull(vehicleTires.deletedAt),
    ))
    .orderBy(asc(vehicleTires.status), asc(vehicleTires.posicao));
}

export async function registrarPneu(ctx: AuditContext, data: {
  vehicleId: number; posicao: string; marca?: string | null; medida?: string | null;
  serie?: string | null; odometroInstalacao?: number | null; kmVidaUtil?: number | null;
  custo?: number | null; sulcoMm?: number | null; notas?: string | null;
}) {
  if (!data.posicao.trim()) throw new Error("Informe a posição do pneu.");
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    await veiculoTravado(tx, org, data.vehicleId);
    // A posição só aceita um pneu em uso: instalar outro aposenta o anterior.
    await tx.update(vehicleTires).set({
      status: "descartado", removidoEm: new Date(),
      odometroRemocao: data.odometroInstalacao ?? null,
      updatedAt: new Date(), updatedBy: ctx.userId ?? null,
    }).where(and(
      eq(vehicleTires.organizationId, org),
      eq(vehicleTires.vehicleId, data.vehicleId),
      eq(vehicleTires.posicao, data.posicao.trim()),
      inArray(vehicleTires.status, ["novo", "em_uso", "recapado"]),
      isNull(vehicleTires.deletedAt),
    ));

    const [p] = await tx.insert(vehicleTires).values({
      organizationId: org, vehicleId: data.vehicleId,
      posicao: data.posicao.trim(), marca: data.marca || null, medida: data.medida || null,
      serie: data.serie || null, status: "em_uso",
      instaladoEm: new Date(), odometroInstalacao: data.odometroInstalacao ?? null,
      kmVidaUtil: data.kmVidaUtil ?? null,
      custo: data.custo != null ? String(data.custo) : null,
      sulcoMm: data.sulcoMm != null ? String(data.sulcoMm) : null,
      notas: data.notas || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: vehicleTires.id });
    return p.id;
  });
}

// ------------------------------------------------------------------- seguros

export async function segurosDoVeiculo(orgId: number, vehicleId: number) {
  return db.select().from(vehicleInsurances)
    .where(and(
      eq(vehicleInsurances.organizationId, orgId),
      eq(vehicleInsurances.vehicleId, vehicleId),
      isNull(vehicleInsurances.deletedAt),
    ))
    .orderBy(desc(vehicleInsurances.fimVigencia));
}

export async function registrarSeguro(ctx: AuditContext, data: {
  vehicleId: number; seguradora: string; apolice?: string | null; corretor?: string | null;
  supplierId?: number | null; inicioVigencia?: Date | null; fimVigencia?: Date | null;
  premio?: number | null; franquia?: number | null; coberturas?: string | null;
  telefoneAssistencia?: string | null; notas?: string | null;
}) {
  if (!data.seguradora.trim()) throw new Error("Informe a seguradora.");
  if (data.inicioVigencia && data.fimVigencia && data.fimVigencia <= data.inicioVigencia) {
    throw new Error("O fim da vigência precisa ser depois do início.");
  }
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    await veiculoTravado(tx, org, data.vehicleId);
    await exigirDaOrganizacao(suppliers, data.supplierId ?? null, org, "Fornecedor não encontrado nesta organização.", tx);
    const [s] = await tx.insert(vehicleInsurances).values({
      organizationId: org, vehicleId: data.vehicleId,
      seguradora: data.seguradora.trim(), apolice: data.apolice || null, corretor: data.corretor || null,
      supplierId: data.supplierId ?? null,
      inicioVigencia: data.inicioVigencia ?? null, fimVigencia: data.fimVigencia ?? null,
      premio: data.premio != null ? String(data.premio) : null,
      franquia: data.franquia != null ? String(data.franquia) : null,
      coberturas: data.coberturas || null,
      telefoneAssistencia: data.telefoneAssistencia || null,
      notas: data.notas || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: vehicleInsurances.id });

    // espelha no cadastro do veículo, que é onde o alerta de vencimento olha
    if (data.fimVigencia) {
      await atualizarVeiculo(tx, org, data.vehicleId, {
        insuranceExpiry: data.fimVigencia, updatedAt: new Date(), updatedBy: ctx.userId ?? null,
      });
    }
    return s.id;
  });
}

// -------------------------------------------------------- peças, óleo, trocas

export async function pecasDoVeiculo(orgId: number, vehicleId: number, limite = 100) {
  return db.select().from(vehicleParts)
    .where(and(
      eq(vehicleParts.organizationId, orgId),
      eq(vehicleParts.vehicleId, vehicleId),
      isNull(vehicleParts.deletedAt),
    ))
    .orderBy(desc(vehicleParts.trocadoEm)).limit(limite);
}

export async function registrarPeca(ctx: AuditContext, data: {
  vehicleId: number; tipo: string; descricao: string; marca?: string | null;
  codigoPeca?: string | null; quantidade?: number | null; unidade?: string | null;
  custoUnitario?: number | null; odometro?: number | null; supplierId?: number | null;
  proximaKm?: number | null; proximaEm?: Date | null; garantiaMeses?: number | null;
  manutencaoId?: number | null; notas?: string | null;
}) {
  if (!data.descricao.trim()) throw new Error("Informe a descrição da peça ou serviço.");
  const qtd = data.quantidade ?? 1;
  const total = data.custoUnitario != null ? data.custoUnitario * qtd : null;
  const org = orgDoContexto(ctx);

  return withAudit(ctx, async (tx) => {
    await veiculoTravado(tx, org, data.vehicleId);
    await exigirDaOrganizacao(suppliers, data.supplierId ?? null, org, "Fornecedor não encontrado nesta organização.", tx);
    if (data.manutencaoId != null) {
      // a ordem de manutenção tem de ser DESTE veículo, desta organização
      const [m] = await tx.select({ id: maintenances.id }).from(maintenances).where(and(
        eq(maintenances.id, data.manutencaoId), eq(maintenances.organizationId, org),
        eq(maintenances.itemType, "vehicle"), eq(maintenances.itemId, data.vehicleId),
        isNull(maintenances.deletedAt),
      ));
      if (!m) throw new Error("Ordem de manutenção não encontrada para este veículo.");
    }
    const [p] = await tx.insert(vehicleParts).values({
      organizationId: org, vehicleId: data.vehicleId,
      manutencaoId: data.manutencaoId ?? null,
      tipo: data.tipo || "peca",
      descricao: data.descricao.trim(), marca: data.marca || null, codigoPeca: data.codigoPeca || null,
      quantidade: String(qtd), unidade: data.unidade || "un",
      custoUnitario: data.custoUnitario != null ? String(data.custoUnitario) : null,
      custoTotal: total != null ? String(total) : null,
      odometro: data.odometro ?? null,
      supplierId: data.supplierId ?? null,
      proximaKm: data.proximaKm ?? null, proximaEm: data.proximaEm ?? null,
      garantiaMeses: data.garantiaMeses ?? null,
      notas: data.notas || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: vehicleParts.id });
    return p.id;
  });
}

/**
 * Trocas vencidas ou próximas do vencimento.
 * Vence pelo que chegar primeiro — quilometragem ou data.
 */
export async function trocasPendentes(orgId: number, margemKm = 1000, margemDias = 15) {
  const limite = new Date();
  limite.setDate(limite.getDate() + margemDias);

  const linhas = await db.select({
    id: vehicleParts.id, vehicleId: vehicleParts.vehicleId,
    placa: vehicles.plate, marca: vehicles.brand, modelo: vehicles.model,
    odometroAtual: vehicles.odometer,
    tipo: vehicleParts.tipo, descricao: vehicleParts.descricao,
    proximaKm: vehicleParts.proximaKm, proximaEm: vehicleParts.proximaEm,
    trocadoEm: vehicleParts.trocadoEm,
  })
    .from(vehicleParts)
    .innerJoin(vehicles, and(eq(vehicles.id, vehicleParts.vehicleId), eq(vehicles.organizationId, vehicleParts.organizationId)))
    .where(and(
      eq(vehicleParts.organizationId, orgId),
      isNull(vehicleParts.deletedAt),
      isNull(vehicles.deletedAt),
      sql`(${vehicleParts.proximaKm} is not null or ${vehicleParts.proximaEm} is not null)`,
    ));

  const agora = new Date();
  return linhas
    .map((l) => {
      const faltamKm = l.proximaKm != null ? l.proximaKm - l.odometroAtual : null;
      const faltamDias = l.proximaEm ? Math.ceil((l.proximaEm.getTime() - agora.getTime()) / 86400000) : null;
      const vencidoKm = faltamKm != null && faltamKm <= 0;
      const vencidoData = faltamDias != null && faltamDias <= 0;
      const perto = (faltamKm != null && faltamKm <= margemKm) || (faltamDias != null && faltamDias <= margemDias);
      return { ...l, faltamKm, faltamDias, vencido: vencidoKm || vencidoData, perto };
    })
    .filter((l) => l.vencido || l.perto)
    .sort((a, b) => Number(b.vencido) - Number(a.vencido) || (a.faltamKm ?? 9e9) - (b.faltamKm ?? 9e9));
}

// -------------------------------------------------------------------- multas

export async function multasDoVeiculo(orgId: number, vehicleId: number) {
  return db.select().from(vehicleFines)
    .where(and(
      eq(vehicleFines.organizationId, orgId),
      eq(vehicleFines.vehicleId, vehicleId),
      isNull(vehicleFines.deletedAt),
    ))
    .orderBy(desc(vehicleFines.ocorridaEm));
}

/**
 * Registra a multa e, quando há data da infração, aponta quem estava com o
 * veículo naquele momento — é o que sustenta a indicação do condutor.
 */
export async function registrarMulta(ctx: AuditContext, data: {
  vehicleId: number; descricao: string; autoInfracao?: string | null; ocorridaEm?: Date | null;
  local?: string | null; valor?: number | null; pontos?: number | null; vencimento?: Date | null;
  notas?: string | null;
}) {
  if (!data.descricao.trim()) throw new Error("Informe a descrição da infração.");
  const org = orgDoContexto(ctx);

  return withAudit(ctx, async (tx) => {
    await veiculoTravado(tx, org, data.vehicleId);
    let condutorTipo: string | null = null;
    let condutorId: number | null = null;
    let tripId: number | null = null;
    if (data.ocorridaEm) {
      const [t] = await tx.select({
        id: vehicleTrips.id, tipo: vehicleTrips.condutorTipo, cid: vehicleTrips.condutorId,
      })
        .from(vehicleTrips)
        .where(and(
          eq(vehicleTrips.organizationId, org),
          eq(vehicleTrips.vehicleId, data.vehicleId),
          isNull(vehicleTrips.deletedAt),
          eq(vehicleTrips.status, "concluida"),
          lte(vehicleTrips.saidaEm, data.ocorridaEm),
          gte(vehicleTrips.retornoEm, data.ocorridaEm),
        ))
        .limit(1);
      if (t) { condutorTipo = t.tipo; condutorId = t.cid; tripId = t.id; }
    }

    const [m] = await tx.insert(vehicleFines).values({
      organizationId: org, vehicleId: data.vehicleId, tripId,
      autoInfracao: data.autoInfracao || null,
      descricao: data.descricao.trim(),
      ocorridaEm: data.ocorridaEm ?? null,
      local: data.local || null,
      valor: data.valor != null ? String(data.valor) : null,
      pontos: data.pontos ?? null,
      vencimento: data.vencimento ?? null,
      condutorTipo, condutorId,
      notas: data.notas || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    }).returning({ id: vehicleFines.id });
    return { id: m.id, condutorIdentificado: condutorId != null };
  });
}

// ----------------------------------------------------------------- documentos

export async function documentosDoVeiculo(orgId: number, vehicleId: number) {
  return db.select().from(vehicleDocs)
    .where(and(
      eq(vehicleDocs.organizationId, orgId),
      eq(vehicleDocs.vehicleId, vehicleId),
      isNull(vehicleDocs.deletedAt),
    ))
    .orderBy(desc(vehicleDocs.validoAte));
}

export async function registrarDocumento(ctx: AuditContext, data: {
  vehicleId: number; tipo: string; numero?: string | null;
  emitidoEm?: Date | null; validoAte?: Date | null; valor?: number | null; notas?: string | null;
}) {
  if (!data.tipo.trim()) throw new Error("Informe o tipo do documento.");
  const org = orgDoContexto(ctx);
  return withAudit(ctx, async (tx) => {
    await veiculoTravado(tx, org, data.vehicleId);
    await tx.insert(vehicleDocs).values({
      organizationId: org, vehicleId: data.vehicleId,
      tipo: data.tipo.trim(), numero: data.numero || null,
      emitidoEm: data.emitidoEm ?? null, validoAte: data.validoAte ?? null,
      valor: data.valor != null ? String(data.valor) : null,
      notas: data.notas || null,
      createdBy: ctx.userId ?? null, updatedBy: ctx.userId ?? null,
    });
    // CRLV é o documento que o cadastro do veículo acompanha
    if (data.validoAte && /crlv|licenciamento/i.test(data.tipo)) {
      await atualizarVeiculo(tx, org, data.vehicleId, {
        crlvExpiry: data.validoAte, updatedAt: new Date(), updatedBy: ctx.userId ?? null,
      });
    }
  });
}

// -------------------------------------------------------------------- painel

/** Custo do veículo por origem, para saber onde o dinheiro está indo. */
export async function custoTotalDoVeiculo(orgId: number, vehicleId: number) {
  const [comb, pecas, mult, seg, manut] = await Promise.all([
    db.select({ v: sql<number>`coalesce(sum(${vehicleFuelings.total}),0)::float` }).from(vehicleFuelings)
      .where(and(eq(vehicleFuelings.vehicleId, vehicleId), eq(vehicleFuelings.organizationId, orgId), isNull(vehicleFuelings.deletedAt))),
    db.select({ v: sql<number>`coalesce(sum(${vehicleParts.custoTotal}),0)::float` }).from(vehicleParts)
      .where(and(eq(vehicleParts.vehicleId, vehicleId), eq(vehicleParts.organizationId, orgId), isNull(vehicleParts.deletedAt))),
    db.select({ v: sql<number>`coalesce(sum(${vehicleFines.valor}),0)::float` }).from(vehicleFines)
      .where(and(eq(vehicleFines.vehicleId, vehicleId), eq(vehicleFines.organizationId, orgId), isNull(vehicleFines.deletedAt))),
    db.select({ v: sql<number>`coalesce(sum(${vehicleInsurances.premio}),0)::float` }).from(vehicleInsurances)
      .where(and(eq(vehicleInsurances.vehicleId, vehicleId), eq(vehicleInsurances.organizationId, orgId), isNull(vehicleInsurances.deletedAt))),
    db.select({ v: sql<number>`coalesce(sum(${maintenances.cost}),0)::float` }).from(maintenances)
      .where(and(
        eq(maintenances.itemType, "vehicle"), eq(maintenances.itemId, vehicleId),
        eq(maintenances.organizationId, orgId), isNull(maintenances.deletedAt),
      )),
  ]);
  const combustivel = comb[0]?.v ?? 0, pecasV = pecas[0]?.v ?? 0;
  const multas = mult[0]?.v ?? 0, seguro = seg[0]?.v ?? 0, manutencao = manut[0]?.v ?? 0;
  return {
    combustivel, pecas: pecasV, multas, seguro, manutencao,
    total: combustivel + pecasV + multas + seguro + manutencao,
  };
}

/** Resumo da frota para o painel. */
export async function resumoFrota(orgId: number) {
  const [r] = await db.select({
    total: sql<number>`count(*)::int`,
    disponiveis: sql<number>`count(*) filter (where ${vehicles.situacao} = 'disponivel')::int`,
    emUso: sql<number>`count(*) filter (where ${vehicles.situacao} = 'em_uso')::int`,
    manutencao: sql<number>`count(*) filter (where ${vehicles.situacao} = 'manutencao')::int`,
    semTag: sql<number>`count(*) filter (where ${vehicles.assetTag} is null)::int`,
    crlvVencido: sql<number>`count(*) filter (where ${vehicles.crlvExpiry} < now())::int`,
    seguroVencido: sql<number>`count(*) filter (where ${vehicles.insuranceExpiry} < now())::int`,
  }).from(vehicles)
    .where(and(eq(vehicles.organizationId, orgId), isNull(vehicles.deletedAt)));
  return r ?? { total: 0, disponiveis: 0, emUso: 0, manutencao: 0, semTag: 0, crlvVencido: 0, seguroVencido: 0 };
}

/** Desempenho por condutor: quantas viagens, quantos km e que nota tirou. */
export async function desempenhoCondutores(orgId: number, limite = 20) {
  return db.select({
    condutorTipo: vehicleTrips.condutorTipo,
    condutorId: vehicleTrips.condutorId,
    nome: sql<string>`max(${vehicleTrips.condutorNome})`,
    viagens: sql<number>`count(*)::int`,
    km: sql<number>`coalesce(sum(${vehicleTrips.odometroRetorno} - ${vehicleTrips.odometroSaida}),0)::int`,
    notaMedia: sql<number | null>`round(avg(${vehicleTrips.avaliacaoNota}), 2)::float`,
    avaliadas: sql<number>`count(${vehicleTrips.avaliacaoNota})::int`,
    comAvaria: sql<number>`count(*) filter (where ${vehicleTrips.avarias} is not null and ${vehicleTrips.avarias} <> '')::int`,
  })
    .from(vehicleTrips)
    .where(and(
      eq(vehicleTrips.organizationId, orgId),
      eq(vehicleTrips.status, "concluida"),
      isNotNull(vehicleTrips.retornoEm),
      isNull(vehicleTrips.deletedAt),
    ))
    .groupBy(vehicleTrips.condutorTipo, vehicleTrips.condutorId)
    .orderBy(desc(sql`count(*)`))
    .limit(limite);
}

/** O veículo de uma viagem, lido do banco (o formulário não é fonte confiável). */
export async function veiculoDaViagem(orgId: number, tripId: number): Promise<number> {
  const [r] = await db.select({ v: vehicleTrips.vehicleId }).from(vehicleTrips)
    .where(and(eq(vehicleTrips.id, tripId), eq(vehicleTrips.organizationId, orgId)));
  if (!r) throw new Error("Viagem não encontrada.");
  return r.v;
}
