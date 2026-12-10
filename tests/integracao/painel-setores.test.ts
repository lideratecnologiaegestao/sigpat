import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  assets, statusLabels, movements, inventorySessions, inventoryCounts, vehicles, vehicleTrips,
  vehicleFuelings, vehicleFines, vehicleInsurances, permissions, rolePermissions, roleScopes, roles, userRoles,
} from "@/db/schema";
import {
  carregarCartao, painelDe, salvarPainel, restaurarPainel, conjuntoDosPerfis, type DadosCartao, type ChaveCartao,
} from "@/modules/painel";
import { escopoDe, ESCOPO_TOTAL, type Escopo } from "@/modules/escopo";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Os cartões dos setores (PERF-07): cada número conta só o que está na área de
 * quem olha, e cada perfil abre o sistema com o seu conjunto pronto.
 */

async function conceder(roleId: number, chaves: string[]) {
  for (const chave of chaves) {
    const [resource, action] = chave.split(":");
    let [p] = await db.select({ id: permissions.id }).from(permissions)
      .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
    if (!p) [p] = await db.insert(permissions).values({ resource, action, label: chave }).returning({ id: permissions.id });
    await db.insert(rolePermissions).values({ roleId, permissionId: p.id });
  }
}

const DIA = 24 * 3600 * 1000;
const lista = (d: DadosCartao) => {
  if (d.tipo !== "lista") throw new Error(`esperava lista, veio ${d.tipo}`);
  return d;
};

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("cartões dos setores", () => {
  let c: Cenario;
  let sessao: Awaited<ReturnType<typeof criarUsuarioComPapel>>["sessao"];
  let soA: Escopo;
  const id: Record<string, number> = {};
  const carregar = (chave: ChaveCartao, escopo: Escopo) => carregarCartao(chave, sessao, escopo, []);

  beforeAll(async () => {
    c = await criarCenario("Entidade dos Setores");
    const [baixado] = await db.insert(statusLabels).values({
      organizationId: c.org.id, name: "Baixado", type: "archived",
    }).returning();

    const bem = async (nome: string, local: number, extra: Partial<typeof assets.$inferInsert> = {}) => {
      const [a] = await db.insert(assets).values({
        organizationId: c.org.id, assetTag: `S-${nome}`, name: nome, locationId: local,
        departmentId: c.deptos.louvor.id, statusId: c.status.disponivel.id, ...extra,
      }).returning({ id: assets.id });
      return a.id;
    };
    const ontem = new Date(Date.now() - DIA);
    id.atrasadoA = await bem("atrasado-A", c.locais.filialA.id, { assignedToType: "user", assignedToId: 1, expectedCheckin: ontem });
    id.atrasadoB = await bem("atrasado-B", c.locais.filialB.id, { assignedToType: "user", assignedToId: 1, expectedCheckin: ontem });
    id.orfaoA = await bem("orfao-A", c.locais.filialA.id, { departmentId: null });
    id.orfaoB = await bem("orfao-B", c.locais.filialB.id, { departmentId: null });
    id.garantiaA = await bem("garantia-A", c.locais.filialA.id, {
      purchaseDate: new Date(Date.now() - 340 * DIA), warrantyMonths: 12,
    });
    id.baixadoA = await bem("baixado-A", c.locais.filialA.id, { statusId: baixado.id, departmentId: null, purchaseCost: "100" });
    id.baixadoB = await bem("baixado-B", c.locais.filialB.id, { statusId: baixado.id });

    await db.insert(movements).values([
      { organizationId: c.org.id, movementType: "checkout", itemType: "asset", itemId: id.atrasadoA },
      { organizationId: c.org.id, movementType: "checkout", itemType: "asset", itemId: id.atrasadoB },
      { organizationId: c.org.id, movementType: "entry", itemType: "consumable", itemId: 999 },
    ]);

    const [sessaoInv] = await db.insert(inventorySessions).values({
      organizationId: c.org.id, name: "Inventário anual",
    }).returning({ id: inventorySessions.id });
    await db.insert(inventoryCounts).values([
      { organizationId: c.org.id, sessionId: sessaoInv.id, itemId: id.atrasadoA, status: "found" },
      { organizationId: c.org.id, sessionId: sessaoInv.id, itemId: id.orfaoA, status: "missing" },
      { organizationId: c.org.id, sessionId: sessaoInv.id, itemId: id.atrasadoB, status: "found" },
      { organizationId: c.org.id, sessionId: sessaoInv.id, itemId: id.orfaoB, status: "unexpected" },
    ]);

    const veiculo = async (placa: string, local: number, crlv: Date) => {
      const [v] = await db.insert(vehicles).values({
        organizationId: c.org.id, plate: placa, model: "Strada", odometer: 1_000,
        situacao: "disponivel", locationId: local, crlvExpiry: crlv,
      }).returning({ id: vehicles.id });
      return v.id;
    };
    const daqui1Ano = new Date(Date.now() + 365 * DIA);
    id.veicA = await veiculo("SET1A11", c.locais.filialA.id, ontem);
    id.veicB = await veiculo("SET1B11", c.locais.filialB.id, ontem);
    id.veicA2 = await veiculo("SET2A22", c.locais.filialA.id, daqui1Ano);

    // a apólice renovada não deixa a antiga aparecer como vencida
    await db.insert(vehicleInsurances).values([
      { organizationId: c.org.id, vehicleId: id.veicA2, seguradora: "Antiga", fimVigencia: new Date(Date.now() - 300 * DIA) },
      { organizationId: c.org.id, vehicleId: id.veicA2, seguradora: "Nova", fimVigencia: daqui1Ano },
    ]);

    const viagem = (vehicleId: number, extra: Partial<typeof vehicleTrips.$inferInsert>) => db.insert(vehicleTrips).values({
      organizationId: c.org.id, vehicleId, condutorId: 1, condutorNome: "Motorista", odometroSaida: 1_000, ...extra,
    });
    await viagem(id.veicA, { previsaoRetorno: ontem });
    await viagem(id.veicB, { previsaoRetorno: ontem });
    await viagem(id.veicA2, { retornoEm: new Date(), odometroRetorno: 1_400, status: "concluida" });
    await db.insert(vehicleFuelings).values({
      organizationId: c.org.id, vehicleId: id.veicA2, liters: "40", total: "240",
    });
    await db.insert(vehicleFines).values([
      { organizationId: c.org.id, vehicleId: id.veicA, descricao: "Excesso de velocidade" },
      { organizationId: c.org.id, vehicleId: id.veicB, descricao: "Estacionamento proibido" },
      { organizationId: c.org.id, vehicleId: id.veicA2, descricao: "Já indicada", condutorIndicadoEm: new Date() },
    ]);

    const u = await criarUsuarioComPapel(c.org.id, "Só Filial A");
    sessao = u.sessao;
    await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: u.papel.id, locationId: c.locais.filialA.id });
    soA = await escopoDe(sessao);
  });

  it("movimentações: só as dos bens da área; as sem local, só para quem vê tudo", async () => {
    expect(lista(await carregar("movimentacoes-agora", soA)).itens.map((i) => i.href)).toEqual([`/ativos/${id.atrasadoA}`]);
    expect(lista(await carregar("movimentacoes-agora", ESCOPO_TOTAL)).itens).toHaveLength(3);
  });

  it("empréstimos atrasados e bens sem responsável respeitam a filial", async () => {
    const atrasados = lista(await carregar("emprestimos-atrasados", soA));
    expect(atrasados.total).toBe(1);
    expect(atrasados.itens[0].titulo).toBe("atrasado-A");

    const orfaos = lista(await carregar("sem-responsavel", soA)).itens.map((i) => i.titulo);
    expect(orfaos).toContain("orfao-A");
    expect(orfaos).not.toContain("orfao-B");
    expect(orfaos).not.toContain("baixado-A"); // baixado não precisa de responsável
  });

  it("garantia que termina em 60 dias aparece", async () => {
    expect(lista(await carregar("garantias", soA)).itens.map((i) => i.titulo)).toEqual(["garantia-A"]);
  });

  it("inventário: % conferido sobre os esperados da área, sem contar o inesperado", async () => {
    const a = await carregar("inventario", soA);
    const todos = await carregar("inventario", ESCOPO_TOTAL);
    if (a.tipo !== "inventario" || todos.tipo !== "inventario") throw new Error("tipo");
    expect(a.itens[0]).toMatchObject({ contados: 1, total: 2 });
    expect(todos.itens[0]).toMatchObject({ contados: 2, total: 3 });
  });

  it("baixas contam só as da área", async () => {
    const b = lista(await carregar("baixas", soA));
    expect(b.total).toBe(1);
    expect(b.resumo?.[0]).toMatchObject({ rotulo: "Bens baixados", valor: "1" });
  });

  it("frota: viagens atrasadas, documentos e multas da filial", async () => {
    expect(lista(await carregar("viagens-atrasadas", soA)).total).toBe(1);

    const docs = lista(await carregar("documentos-vencendo", soA)).itens.map((i) => i.titulo);
    expect(docs).toEqual(["SET1A11 · Licenciamento (CRLV)"]); // a apólice antiga do SET2A22 não grita

    const multas = lista(await carregar("multas-sem-condutor", soA));
    expect(multas.total).toBe(1);
    expect(multas.itens[0].titulo).toContain("Excesso de velocidade");
  });

  it("consumo do mês: km das viagens que voltaram e o combustível comprado", async () => {
    const r = lista(await carregar("consumo-frota", soA)).resumo!;
    expect(r.find((n) => n.rotulo === "Km rodados")?.valor).toBe("400");
    expect(r.find((n) => n.rotulo === "Km por litro")?.valor).toBe("10,0");
    expect(r.find((n) => n.rotulo === "Custo por km")?.valor).toContain("0,60");
  });

  it("ranking por setor ignora os baixados", async () => {
    const d = await carregar("por-setor", ESCOPO_TOTAL);
    if (d.tipo !== "barras") throw new Error("tipo");
    expect(d.dados.reduce((t, b) => t + b.value, 0)).toBe(5); // 7 bens, 2 baixados
  });

  it("saúde do sistema carrega com os três indicadores", async () => {
    expect(lista(await carregar("saude-sistema", soA)).resumo).toHaveLength(3);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("painel pronto por perfil", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Entidade dos Perfis do Painel");
  });

  /** Usuário num papel com o slug do perfil — como o `db:perfis` cria. */
  async function comPerfil(slug: string, perms: string[]) {
    const u = await criarUsuarioComPapel(c.org.id, `Sem perfil ${slug}`);
    const [papel] = await db.insert(roles).values({
      organizationId: c.org.id, name: `Perfil ${slug}`, slug, isSystem: true,
    }).returning();
    await conceder(papel.id, perms);
    await db.insert(userRoles).values({ userId: u.usuario.id, roleId: papel.id });
    return u.sessao;
  }

  it("o Gestor de Frota abre o sistema com os cartões da frota", async () => {
    const s = await comPerfil("gestor-frota", ["vehicle:view", "trip:view", "fine:view", "asset:view"]);
    const painel = await painelDe(s);
    expect(painel.padrao).toBe(true);
    expect(painel.perfis).toEqual(["gestor-frota"]);
    expect(painel.cartoes).toEqual([
      "frota", "viagens-atrasadas", "documentos-vencendo", "consumo-frota", "multas-sem-condutor", "agenda",
    ]);
    // tem asset:view, mas o resumo não é do conjunto dele
    expect(painel.cartoes).not.toContain("resumo");
  });

  it("'Usar o painel do meu perfil' desfaz a escolha e devolve o conjunto", async () => {
    const s = await comPerfil("contador", ["asset:view"]);
    const ctx = { ...c.ctx, userId: s.userId };
    await salvarPainel(ctx, s.userId, { cartoes: ["atalhos"] });
    expect((await painelDe(s)).cartoes).toEqual(["atalhos"]);

    await restaurarPainel(ctx, s.userId);
    const painel = await painelDe(s);
    // contabilidade desligada e sem contabil:view: ficam valores e baixas
    expect(painel.cartoes).toEqual(["valores", "baixas"]);
  });

  it("dois perfis somam os conjuntos, sem repetir, e o que não pode ver cai fora", () => {
    const permitidos: ChaveCartao[] = ["frota", "agenda", "meus-emprestimos", "atalhos", "viagens-atrasadas"];
    expect(conjuntoDosPerfis(["gestor-frota", "colaborador"], permitidos))
      .toEqual(["frota", "viagens-atrasadas", "agenda", "meus-emprestimos", "atalhos"]);
  });

  it("sem perfil conhecido, o padrão continua sendo tudo o que a pessoa pode ver", async () => {
    const u = await criarUsuarioComPapel(c.org.id, "Grupo da entidade");
    await conceder(u.papel.id, ["asset:view"]);
    const painel = await painelDe(u.sessao);
    expect(painel.perfis).toEqual([]);
    expect(painel.cartoes).toContain("resumo");
    expect(painel.cartoes).toContain("por-setor");
  });
});
