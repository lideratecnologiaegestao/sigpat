import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, vehicles, people, roleScopes, maintenances, inventorySessions, requests, kitItems,
} from "@/db/schema";
import { escopoDe } from "@/modules/escopo";
import { registrarSaida } from "@/modules/frota";
import { criarKit, adicionarItem } from "@/modules/kits";
import { criarReserva } from "@/modules/reservas";
import { recusaDeArea, recusaDeDestino } from "@/lib/guarda";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * O porteiro das ações (PERF-03): registro sem área própria herda a do
 * cadastro a que pertence, e o pai é lido do BANCO — o id escondido no
 * formulário não decide nada.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("guarda das ações: área por registro", () => {
  let c: Cenario;
  const id: Record<string, number> = {};
  // altera a Filial A; na B, só consulta
  let sessao: Awaited<ReturnType<typeof criarUsuarioComPapel>>["sessao"];
  let escopo: Awaited<ReturnType<typeof escopoDe>>;

  beforeAll(async () => {
    c = await criarCenario("Entidade do Guarda");

    const bem = async (nome: string, locationId: number) => {
      const [a] = await db.insert(assets).values({
        organizationId: c.org.id, assetTag: `G-${nome}`, name: nome, locationId,
        statusId: c.status.disponivel.id,
      }).returning({ id: assets.id });
      return a.id;
    };
    id.bemA = await bem("bem-A", c.locais.filialA.id);
    id.bemB = await bem("bem-B", c.locais.filialB.id);

    const veiculo = async (placa: string, locationId: number) => {
      const [v] = await db.insert(vehicles).values({
        organizationId: c.org.id, plate: placa, brand: "Fiat", model: "Strada",
        odometer: 1_000, loanable: true, situacao: "disponivel", locationId,
      }).returning({ id: vehicles.id });
      return v.id;
    };
    id.veiculoA = await veiculo("GDA1A11", c.locais.filialA.id);
    id.veiculoB = await veiculo("GDB1B11", c.locais.filialB.id);

    const [p] = await db.insert(people).values({
      organizationId: c.org.id, name: "Condutor do Guarda", type: "colaborador",
      cnh: "99999999999", cnhCategoria: "B",
    }).returning({ id: people.id });
    const viagem = (vehicleId: number) => registrarSaida(c.ctx, {
      vehicleId, condutorTipo: "person", condutorId: p.id,
      odometroSaida: 1_000, origem: "Matriz", destino: "Centro", motivo: "Teste",
    });
    id.viagemA = await viagem(id.veiculoA);
    id.viagemB = await viagem(id.veiculoB);

    const [mB] = await db.insert(maintenances).values({
      organizationId: c.org.id, itemType: "asset", itemId: id.bemB, title: "Conserto na B",
    }).returning({ id: maintenances.id });
    id.manutencaoB = mB.id;

    id.kitB = await criarKit(c.ctx, { name: "Kit da B", codigo: "KIT-GB", locationId: c.locais.filialB.id });
    await adicionarItem(c.ctx, {
      kitId: id.kitB, itemType: "avulso", descricao: "Cabo", qty: 1, unidade: "un", obrigatorio: false,
    });
    const [linha] = await db.select({ id: kitItems.id }).from(kitItems).where(eq(kitItems.kitId, id.kitB));
    id.linhaKitB = linha.id;

    const amanha = new Date(Date.now() + 86_400_000);
    const r = await criarReserva(c.ctx, {
      itemType: "asset", itemId: id.bemB, toType: "department", toId: c.deptos.louvor.id,
      inicio: amanha, fim: new Date(amanha.getTime() + 3_600_000),
    });
    id.reservaB = r.id;

    const [invTudo] = await db.insert(inventorySessions).values({
      organizationId: c.org.id, name: "Inventário geral", scopeLocationId: null,
    }).returning({ id: inventorySessions.id });
    id.inventarioGeral = invTudo.id;
    const [invA] = await db.insert(inventorySessions).values({
      organizationId: c.org.id, name: "Inventário da A", scopeLocationId: c.locais.filialA.id,
    }).returning({ id: inventorySessions.id });
    id.inventarioA = invA.id;

    const [pedido] = await db.insert(requests).values({
      organizationId: c.org.id, itemName: "Três cadeiras", qty: 3,
    }).returning({ id: requests.id });
    id.pedidoSemItem = pedido.id;

    const u = await criarUsuarioComPapel(c.org.id, "Altera A, consulta B");
    await db.insert(roleScopes).values([
      { organizationId: c.org.id, roleId: u.papel.id, locationId: c.locais.filialA.id },
      { organizationId: c.org.id, roleId: u.papel.id, locationId: c.locais.filialB.id, somenteLeitura: true },
    ]);
    sessao = u.sessao;
    escopo = await escopoDe(sessao);
  });

  it("a viagem herda a área do veículo dela", async () => {
    expect(await recusaDeArea(sessao, escopo, { tipo: "trip", id: id.viagemA })).toBeNull();
    expect(await recusaDeArea(sessao, escopo, { tipo: "trip", id: id.viagemB })).toMatch(/consultar, mas não alterar/);
  });

  it("enxergar basta quando a ação não altera o registro", async () => {
    expect(await recusaDeArea(sessao, escopo, { tipo: "trip", id: id.viagemB }, "ver")).toBeNull();
  });

  it("a ordem de manutenção, a reserva e a linha do kit herdam a área do item", async () => {
    expect(await recusaDeArea(sessao, escopo, { tipo: "maintenance", id: id.manutencaoB })).not.toBeNull();
    expect(await recusaDeArea(sessao, escopo, { tipo: "reserva", id: id.reservaB })).not.toBeNull();
    expect(await recusaDeArea(sessao, escopo, { tipo: "kit_item", id: id.linhaKitB })).not.toBeNull();
  });

  it("inventário da organização inteira e pedido sem item: só quem altera tudo", async () => {
    expect(await recusaDeArea(sessao, escopo, { tipo: "inventory_session", id: id.inventarioA })).toBeNull();
    expect(await recusaDeArea(sessao, escopo, { tipo: "inventory_session", id: id.inventarioGeral })).not.toBeNull();
    expect(await recusaDeArea(sessao, escopo, { tipo: "request", id: id.pedidoSemItem })).not.toBeNull();

    const geral = await criarUsuarioComPapel(c.org.id, "Sem recorte");
    const tudo = await escopoDe(geral.sessao);
    expect(await recusaDeArea(geral.sessao, tudo, { tipo: "inventory_session", id: id.inventarioGeral })).toBeNull();
    expect(await recusaDeArea(geral.sessao, tudo, { tipo: "request", id: id.pedidoSemItem })).toBeNull();
  });

  it("registro inexistente ou de outra organização é recusado", async () => {
    const outra = await criarCenario("Outra do Guarda");
    const [bemDeFora] = await db.insert(assets).values({
      organizationId: outra.org.id, assetTag: "G-fora", name: "fora",
      locationId: outra.locais.filialA.id, statusId: outra.status.disponivel.id,
    }).returning({ id: assets.id });
    expect(await recusaDeArea(sessao, escopo, { tipo: "asset", id: bemDeFora.id })).toBe("Registro não encontrado.");
    expect(await recusaDeArea(sessao, escopo, { tipo: "trip", id: 999_999_999 })).toBe("Registro não encontrado.");
  });

  it("mudar o bem de área: o destino também precisa ser de quem altera", async () => {
    expect(recusaDeDestino(escopo, { locationId: c.locais.filialAA.id })).toBeNull();
    expect(recusaDeDestino(escopo, { locationId: c.locais.filialB.id })).toMatch(/não cadastrar/);
    expect(recusaDeDestino(escopo, { locationId: null })).not.toBeNull();
  });
});
