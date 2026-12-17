/**
 * Frota: defesa em profundidade na CAMADA DE SERVIÇO (V2-FROTA, 17/12/2026).
 *
 * As actions já passam pelo guarda, mas o serviço não podia confiar nisso:
 * `registrarSeguro`, `registrarDocumento`, `registrarPeca` e os demais
 * aceitavam veículo, fornecedor, ordem de manutenção, local e condutor de
 * OUTRA organização quando chamados direto, e atualizavam `vehicles` só pelo
 * id. Aqui o serviço é chamado sem action nenhuma, com duas organizações
 * fictícias, e cada referência cruzada tem de ser recusada sem deixar rastro.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import {
  vehicles, people, suppliers, maintenances, vehicleInsurances, vehicleDocs, vehicleParts,
  vehicleTires, vehicleFines, vehicleFuelings, vehicleTrips, categories,
} from "@/db/schema";
import {
  registrarSeguro, registrarDocumento, registrarPeca, registrarPneu, registrarMulta,
  registrarSaida, registrarRetorno, cancelarViagem, viagemAberta,
} from "@/modules/frota";
import { createVehicle, updateVehicle, addFueling, setDriver, softDeleteVehicle } from "@/modules/vehicles";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("frota: isolamento entre organizações na camada de serviço", () => {
  let a: Cenario;
  let b: Cenario;
  let va: number; let va2: number; let vb: number;
  let pessoaA: number; let pessoaB: number; let pessoaAInativa: number;
  let fornA: number; let fornB: number;
  let manutB: number; let manutOutroVeiculoA: number;
  let usuarioB: number;
  let catB: number;

  const veiculo = async (orgId: number, placa: string, odometer = 1_000) => {
    const [v] = await db.insert(vehicles).values({
      organizationId: orgId, plate: placa, odometer, loanable: true, situacao: "disponivel",
    }).returning({ id: vehicles.id });
    return v.id;
  };
  const pessoa = async (orgId: number, nome: string, extra: Partial<typeof people.$inferInsert> = {}) => {
    const [p] = await db.insert(people).values({ organizationId: orgId, name: nome, type: "colaborador", ...extra })
      .returning({ id: people.id });
    return p.id;
  };
  const doVeiculo = async (id: number) =>
    (await db.select().from(vehicles).where(eq(vehicles.id, id)))[0];
  const contar = async (tabela: typeof vehicleInsurances | typeof vehicleDocs | typeof vehicleParts
    | typeof vehicleTires | typeof vehicleFines | typeof vehicleFuelings, vehicleId: number) =>
    (await db.select({ id: tabela.id }).from(tabela).where(eq(tabela.vehicleId, vehicleId))).length;

  beforeAll(async () => {
    a = await criarCenario("Frota A");
    b = await criarCenario("Frota B");
    va = await veiculo(a.org.id, "AAA1A11");
    va2 = await veiculo(a.org.id, "AAA2A22");
    vb = await veiculo(b.org.id, "BBB1B11", 5_000);
    pessoaA = await pessoa(a.org.id, "Condutora A", { cnh: "1", cnhCategoria: "B" });
    pessoaB = await pessoa(b.org.id, "Condutor B", { cnh: "2", cnhCategoria: "B" });
    pessoaAInativa = await pessoa(a.org.id, "Condutor A inativo", { active: false });
    [{ id: fornA }] = await db.insert(suppliers).values({ organizationId: a.org.id, name: "Oficina A" }).returning({ id: suppliers.id });
    [{ id: fornB }] = await db.insert(suppliers).values({ organizationId: b.org.id, name: "Oficina B" }).returning({ id: suppliers.id });
    [{ id: manutB }] = await db.insert(maintenances).values({
      organizationId: b.org.id, itemType: "vehicle", itemId: vb, title: "Revisão B",
    }).returning({ id: maintenances.id });
    [{ id: manutOutroVeiculoA }] = await db.insert(maintenances).values({
      organizationId: a.org.id, itemType: "vehicle", itemId: va2, title: "Revisão do outro veículo",
    }).returning({ id: maintenances.id });
    usuarioB = (await criarUsuarioComPapel(b.org.id, "Condutor")).usuario.id;
    [{ id: catB }] = await db.insert(categories).values({ organizationId: b.org.id, name: "Veículos B", kind: "asset" })
      .returning({ id: categories.id });
  });

  describe("veículo de outra organização", () => {
    it("seguro: recusa e não grava nem espelha o vencimento", async () => {
      const antes = await doVeiculo(vb);
      await expect(registrarSeguro(a.ctx, { vehicleId: vb, seguradora: "X", fimVigencia: new Date("2030-01-01") }))
        .rejects.toThrow(/Veículo não encontrado/);
      expect(await contar(vehicleInsurances, vb)).toBe(0);
      expect((await doVeiculo(vb)).insuranceExpiry).toEqual(antes.insuranceExpiry);
    });

    it("documento: recusa e não mexe no CRLV", async () => {
      const antes = await doVeiculo(vb);
      await expect(registrarDocumento(a.ctx, { vehicleId: vb, tipo: "CRLV", validoAte: new Date("2030-01-01") }))
        .rejects.toThrow(/Veículo não encontrado/);
      expect(await contar(vehicleDocs, vb)).toBe(0);
      expect((await doVeiculo(vb)).crlvExpiry).toEqual(antes.crlvExpiry);
    });

    it("peça, pneu e multa: recusam", async () => {
      await expect(registrarPeca(a.ctx, { vehicleId: vb, tipo: "peca", descricao: "Filtro" })).rejects.toThrow(/Veículo não encontrado/);
      await expect(registrarPneu(a.ctx, { vehicleId: vb, posicao: "Estepe" })).rejects.toThrow(/Veículo não encontrado/);
      await expect(registrarMulta(a.ctx, { vehicleId: vb, descricao: "Excesso" })).rejects.toThrow(/Veículo não encontrado/);
      expect(await contar(vehicleParts, vb)).toBe(0);
      expect(await contar(vehicleTires, vb)).toBe(0);
      expect(await contar(vehicleFines, vb)).toBe(0);
    });

    it("pneu: não aposenta o pneu em uso de outra organização", async () => {
      const [pb] = await db.insert(vehicleTires).values({
        organizationId: b.org.id, vehicleId: vb, posicao: "Dianteiro esquerdo", status: "em_uso",
      }).returning({ id: vehicleTires.id });
      await expect(registrarPneu(a.ctx, { vehicleId: vb, posicao: "Dianteiro esquerdo" })).rejects.toThrow();
      const [depois] = await db.select({ status: vehicleTires.status }).from(vehicleTires).where(eq(vehicleTires.id, pb.id));
      expect(depois.status).toBe("em_uso");
    });

    it("cadastro: editar, abastecer, trocar condutor e desativar recusam", async () => {
      const antes = await doVeiculo(vb);
      await expect(updateVehicle(a.ctx, vb, { plate: "HACK000" })).rejects.toThrow(/Veículo não encontrado/);
      await expect(addFueling(a.ctx, { vehicleId: vb, odometer: 99_999, liters: 10, pricePerLiter: 6 })).rejects.toThrow(/Veículo não encontrado/);
      await expect(setDriver(a.ctx, vb, null)).rejects.toThrow(/Veículo não encontrado/);
      await expect(softDeleteVehicle(a.ctx, vb)).rejects.toThrow(/Veículo não encontrado/);
      const depois = await doVeiculo(vb);
      expect(depois.plate).toBe(antes.plate);
      expect(depois.odometer).toBe(antes.odometer);
      expect(depois.deletedAt).toBeNull();
      expect(await contar(vehicleFuelings, vb)).toBe(0);
    });

    it("saída: recusa veículo de outra organização", async () => {
      await expect(registrarSaida(a.ctx, {
        vehicleId: vb, condutorTipo: "person", condutorId: pessoaA, odometroSaida: 5_000,
      })).rejects.toThrow(/Veículo não encontrado/);
      expect(await viagemAberta(b.org.id, vb)).toBeNull();
    });
  });

  describe("chave de apoio de outra organização (desfaz tudo)", () => {
    it("seguro com fornecedor de outra organização", async () => {
      await expect(registrarSeguro(a.ctx, { vehicleId: va, seguradora: "X", supplierId: fornB, fimVigencia: new Date("2031-01-01") }))
        .rejects.toThrow(/Fornecedor/);
      expect(await contar(vehicleInsurances, va)).toBe(0);
      expect((await doVeiculo(va)).insuranceExpiry).toBeNull();
    });

    it("peça com fornecedor ou ordem de manutenção alheios", async () => {
      await expect(registrarPeca(a.ctx, { vehicleId: va, tipo: "peca", descricao: "Óleo", supplierId: fornB }))
        .rejects.toThrow(/Fornecedor/);
      await expect(registrarPeca(a.ctx, { vehicleId: va, tipo: "peca", descricao: "Óleo", manutencaoId: manutB }))
        .rejects.toThrow(/Ordem de manutenção/);
      // da mesma organização, mas de OUTRO veículo
      await expect(registrarPeca(a.ctx, { vehicleId: va, tipo: "peca", descricao: "Óleo", manutencaoId: manutOutroVeiculoA }))
        .rejects.toThrow(/Ordem de manutenção/);
      expect(await contar(vehicleParts, va)).toBe(0);
    });

    it("saída com local ou condutor de outra organização, ou condutor inativo", async () => {
      const base = { vehicleId: va, odometroSaida: 1_000 } as const;
      await expect(registrarSaida(a.ctx, { ...base, condutorTipo: "person", condutorId: pessoaA, locationId: b.locais.matriz.id }))
        .rejects.toThrow(/local/i);
      await expect(registrarSaida(a.ctx, { ...base, condutorTipo: "person", condutorId: pessoaB }))
        .rejects.toThrow(/Condutor não encontrado/);
      await expect(registrarSaida(a.ctx, { ...base, condutorTipo: "user", condutorId: usuarioB }))
        .rejects.toThrow(/Condutor não encontrado/);
      await expect(registrarSaida(a.ctx, { ...base, condutorTipo: "person", condutorId: pessoaAInativa }))
        .rejects.toThrow(/Condutor não encontrado/);
      expect(await viagemAberta(a.org.id, va)).toBeNull();
      expect((await doVeiculo(va)).situacao).toBe("disponivel");
    });

    it("cadastro com categoria de outra organização e condutor de outra organização", async () => {
      await expect(createVehicle(a.ctx, { plate: "CRZ1A11", categoryId: catB })).rejects.toThrow(/Categoria/);
      const criados = await db.select({ id: vehicles.id }).from(vehicles)
        .where(and(eq(vehicles.plate, "CRZ1A11"), eq(vehicles.organizationId, a.org.id)));
      expect(criados).toHaveLength(0);
      await expect(updateVehicle(a.ctx, va, { plate: "AAA1A11", locationId: b.locais.matriz.id })).rejects.toThrow(/Local/);
      await expect(setDriver(a.ctx, va, usuarioB)).rejects.toThrow(/Condutor/);
      expect((await doVeiculo(va)).driverId).toBeNull();
    });

    it("com as chaves desta organização, grava normalmente", async () => {
      await registrarSeguro(a.ctx, { vehicleId: va, seguradora: "Seguradora A", supplierId: fornA, fimVigencia: new Date("2031-01-01") });
      expect(await contar(vehicleInsurances, va)).toBe(1);
      expect((await doVeiculo(va)).insuranceExpiry).toEqual(new Date("2031-01-01"));
      await registrarPeca(a.ctx, { vehicleId: va, tipo: "peca", descricao: "Óleo", supplierId: fornA });
      expect(await contar(vehicleParts, va)).toBe(1);
    });
  });

  describe("viagem de outra organização e estado da viagem", () => {
    let viagemB: number;
    beforeAll(async () => {
      viagemB = await registrarSaida(b.ctx, { vehicleId: vb, condutorTipo: "person", condutorId: pessoaB, odometroSaida: 5_000 });
    });

    it("retorno e cancelamento de viagem alheia recusam e a viagem segue aberta", async () => {
      await expect(registrarRetorno(a.ctx, { tripId: viagemB, odometroRetorno: 5_100 })).rejects.toThrow(/Viagem não encontrada/);
      await expect(cancelarViagem(a.ctx, viagemB, "x")).rejects.toThrow(/Viagem não encontrada/);
      const aberta = await viagemAberta(b.org.id, vb);
      expect(aberta?.id).toBe(viagemB);
      expect((await doVeiculo(vb)).situacao).toBe("em_uso");
    });

    it("viagem cancelada não pode ser devolvida depois (hodômetro intacto)", async () => {
      const t = await registrarSaida(a.ctx, { vehicleId: va2, condutorTipo: "person", condutorId: pessoaA, odometroSaida: 1_000 });
      await cancelarViagem(a.ctx, t, "lançada por engano");
      await expect(registrarRetorno(a.ctx, { tripId: t, odometroRetorno: 90_000 })).rejects.toThrow(/cancelada/);
      const v = await doVeiculo(va2);
      expect(v.odometer).toBe(1_000);
      expect(v.situacao).toBe("disponivel");
      const [trip] = await db.select().from(vehicleTrips).where(eq(vehicleTrips.id, t));
      expect(trip.status).toBe("cancelada");
      expect(trip.retornoEm).toBeNull();
    });

    it("duas saídas simultâneas do mesmo veículo: só uma passa", async () => {
      const sair = () => registrarSaida(a.ctx, { vehicleId: va2, condutorTipo: "person", condutorId: pessoaA, odometroSaida: 1_000 });
      const r = await Promise.allSettled([sair(), sair(), sair()]);
      expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      const abertas = await db.select({ id: vehicleTrips.id }).from(vehicleTrips).where(and(
        eq(vehicleTrips.vehicleId, va2), isNull(vehicleTrips.retornoEm), eq(vehicleTrips.status, "em_andamento"),
      ));
      expect(abertas).toHaveLength(1);
    });
  });

  it("sem organização no contexto, nenhum serviço roda", async () => {
    const semOrg = { ...a.ctx, orgId: null };
    await expect(registrarSeguro(semOrg, { vehicleId: va, seguradora: "X" })).rejects.toThrow(/Contexto da organização ausente/);
    await expect(registrarDocumento(semOrg, { vehicleId: va, tipo: "CRLV" })).rejects.toThrow(/Contexto da organização ausente/);
    await expect(registrarSaida(semOrg, { vehicleId: va, condutorTipo: "person", condutorId: pessoaA, odometroSaida: 1 }))
      .rejects.toThrow(/Contexto da organização ausente/);
    await expect(createVehicle(semOrg, { plate: "SEM0RG0" })).rejects.toThrow(/Contexto da organização ausente/);
  });
});
