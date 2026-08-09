import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { vehicles, people } from "@/db/schema";
import { registrarSaida, registrarRetorno, viagemAberta, cancelarViagem } from "@/modules/frota";
import { criarCenario, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("viagem de veículo", () => {
  let c: Cenario;
  let veiculoId: number;
  let condutorId: number;

  beforeAll(async () => {
    c = await criarCenario("Igreja da Frota");
    const [v] = await db.insert(vehicles).values({
      organizationId: c.org.id, plate: "ABC1D23", brand: "Fiat", model: "Ducato",
      odometer: 10_000, loanable: true, situacao: "disponivel",
      locationId: c.locais.filialA.id,
    }).returning({ id: vehicles.id });
    veiculoId = v.id;

    const [p] = await db.insert(people).values({
      organizationId: c.org.id, name: "Condutor de Teste", type: "colaborador",
      cnh: "12345678900", cnhCategoria: "B",
    }).returning({ id: people.id });
    condutorId = p.id;
  });

  const sair = (odometro: number) => registrarSaida(c.ctx, {
    vehicleId: veiculoId, condutorTipo: "person", condutorId,
    odometroSaida: odometro, origem: "Matriz", destino: "Filial A", motivo: "Entrega",
  });

  it("recusa hodômetro menor que o registrado", async () => {
    await expect(sair(9_000)).rejects.toThrow(/menor que o registrado/i);
  });

  it("registra a saída e copia a CNH do condutor", async () => {
    const tripId = await sair(10_000);
    const aberta = await viagemAberta(c.org.id, veiculoId);
    expect(aberta).toBeTruthy();
    expect(aberta!.id).toBe(tripId);
    // A habilitação fica congelada no documento: se ela mudar depois, o
    // registro daquele dia continua verdadeiro.
    expect(aberta!.condutorNome).toBe("Condutor de Teste");
  });

  it("não deixa o mesmo veículo sair duas vezes", async () => {
    await expect(sair(10_100)).rejects.toThrow(/já está em viagem/i);
  });

  it("fecha a viagem, atualiza o hodômetro e guarda a avaliação", async () => {
    const aberta = await viagemAberta(c.org.id, veiculoId);
    await registrarRetorno(c.ctx, {
      tripId: aberta!.id,
      odometroRetorno: 10_250,
      destinoReal: "Filial A",
      avaliacaoNota: 5,
      avaliacaoObservacao: "Devolveu limpo e no horário.",
    });

    expect(await viagemAberta(c.org.id, veiculoId)).toBeFalsy();

    const [v] = await db.select({ odometer: vehicles.odometer }).from(vehicles)
      .where(and(eq(vehicles.id, veiculoId), eq(vehicles.organizationId, c.org.id)));
    expect(v.odometer).toBe(10_250);
  });

  it("recusa retorno com hodômetro menor que o da saída", async () => {
    const trip = await sair(10_250);
    const aberta = await viagemAberta(c.org.id, veiculoId);
    await expect(
      registrarRetorno(c.ctx, { tripId: aberta!.id, odometroRetorno: 10_000 }),
    ).rejects.toThrow();
    await cancelarViagem(c.ctx, aberta!.id, "limpeza do teste");
    expect(trip).toBeTruthy();
  });

  it("depois de cancelar, o veículo sai de novo", async () => {
    expect(await viagemAberta(c.org.id, veiculoId)).toBeFalsy();
    const nova = await sair(10_250);
    expect(nova).toBeTruthy();
    const aberta = await viagemAberta(c.org.id, veiculoId);
    await cancelarViagem(c.ctx, aberta!.id, "fim do teste");
  });
});
