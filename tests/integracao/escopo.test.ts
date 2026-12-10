import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, roleScopes, roles, userRoles, users } from "@/db/schema";
import { escopoDe, condicaoDeEscopo, alcanca, alcancaParaAlterar, adicionarRecorte, modoDoItem } from "@/modules/escopo";
import { salvarVinculo } from "@/modules/users";
import { locaisParaEscolha } from "@/modules/contexto";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Abrangência de grupo — a garantia mais delicada do sistema, e a que já falhou
 * uma vez: com um conjunto único de locais e outro de departamentos, dois
 * recortes ("Filial A + Louvor" e "Filial B + Mídia") liberavam a combinação
 * que nenhum deles concedeu.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("abrangência de grupo", () => {
  let c: Cenario;
  const bens: Record<string, number> = {};

  beforeAll(async () => {
    c = await criarCenario("Igreja do Escopo");

    const criar = async (nome: string, locationId: number, departmentId: number | null, categoryId?: number) => {
      const [a] = await db.insert(assets).values({
        organizationId: c.org.id, assetTag: `T-${nome}`, name: nome,
        locationId, departmentId, categoryId: categoryId ?? null,
        statusId: c.status.disponivel.id,
      }).returning({ id: assets.id });
      bens[nome] = a.id;
    };

    await criar("A-louvor", c.locais.filialA.id, c.deptos.louvor.id, c.categorias.instrumentos.id);
    await criar("A-midia", c.locais.filialA.id, c.deptos.midia.id, c.categorias.informatica.id);
    await criar("AA-louvor", c.locais.filialAA.id, c.deptos.louvor.id, c.categorias.instrumentos.id);
    await criar("B-louvor", c.locais.filialB.id, c.deptos.louvor.id, c.categorias.instrumentos.id);
    await criar("B-midia", c.locais.filialB.id, c.deptos.midia.id, c.categorias.informatica.id);
    await criar("sala-A", c.locais.salaA.id, c.deptos.louvor.id, c.categorias.instrumentos.id);
  });

  const visiveis = async (sessao: Parameters<typeof escopoDe>[0]) => {
    const escopo = await escopoDe(sessao);
    const cond = condicaoDeEscopo(escopo, {
      locationId: assets.locationId,
      departmentId: assets.departmentId,
      categoryId: assets.categoryId,
    });
    const linhas = await db.select({ nome: assets.name }).from(assets)
      .where(and(eq(assets.organizationId, c.org.id), isNull(assets.deletedAt), ...(cond ? [cond] : [])));
    return linhas.map((l) => l.nome).sort();
  };

  it("grupo sem recorte enxerga a organização inteira", async () => {
    const { sessao } = await criarUsuarioComPapel(c.org.id, "Sem recorte");
    expect(await visiveis(sessao)).toEqual(
      ["A-louvor", "A-midia", "AA-louvor", "B-louvor", "B-midia", "sala-A"],
    );
  });

  it("recorte de filial desce a árvore inteira", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só Filial A");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });
    // Filial A alcança a AA e a sala dentro dela; não alcança a B.
    expect(await visiveis(sessao)).toEqual(["A-louvor", "A-midia", "AA-louvor", "sala-A"]);
  });

  it("dentro de um recorte as dimensões se somam", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Louvor da B");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id,
      locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id,
    });
    expect(await visiveis(sessao)).toEqual(["B-louvor"]);
  });

  it("dois recortes não geram a combinação cruzada — o bug que motivou o modelo", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "A-Louvor e B-Mídia");
    await db.insert(roleScopes).values([
      { organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id },
      { organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id, departmentId: c.deptos.midia.id },
    ]);

    const vistos = await visiveis(sessao);
    // O que os recortes concedem, incluindo a filial-filha da A:
    expect(vistos).toContain("A-louvor");
    expect(vistos).toContain("AA-louvor");
    expect(vistos).toContain("B-midia");
    // E o que nenhum deles concedeu:
    expect(vistos).not.toContain("B-louvor");
    expect(vistos).not.toContain("A-midia");
  });

  it("recorte por categoria limita o tipo de bem", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só instrumentos");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, categoryId: c.categorias.instrumentos.id,
    });
    const vistos = await visiveis(sessao);
    expect(vistos).not.toContain("A-midia");
    expect(vistos).not.toContain("B-midia");
    expect(vistos).toContain("A-louvor");
  });

  it("`alcanca` concorda com o filtro da listagem", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Conferência");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id,
    });
    const escopo = await escopoDe(sessao);

    expect(alcanca(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.midia.id })).toBe(true);
    expect(alcanca(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.midia.id })).toBe(false);
  });

  it("o vínculo do usuário com a unidade estreita um grupo geral", async () => {
    // O caso da rede: um grupo "Ministério de Louvor" para todas as igrejas, e
    // o vínculo dizendo de qual igreja é cada pessoa.
    const a = await criarUsuarioComPapel(c.org.id, "Louvor da rede");
    await db.update(userRoles).set({ locationId: c.locais.filialA.id })
      .where(eq(userRoles.userId, a.usuario.id));

    const vistos = await visiveis(a.sessao);
    expect(vistos).toContain("A-louvor");
    expect(vistos).toContain("AA-louvor");   // a subárvore da unidade entra
    expect(vistos).not.toContain("B-louvor");
  });

  it("o mesmo grupo, em unidades diferentes, enxerga coisas diferentes", async () => {
    const [papelUnico] = await db.insert(roles).values({
      organizationId: c.org.id, name: "Mídia da rede", slug: `midia-rede-${Date.now()}`,
    }).returning();

    const criar = async (nome: string, unidade: number) => {
      const [u] = await db.insert(users).values({
        organizationId: c.org.id, name: nome, email: `${nome}-${Date.now()}@teste.local`,
        passwordHash: "x", activated: true,
      }).returning();
      await db.insert(userRoles).values({ userId: u.id, roleId: papelUnico.id, locationId: unidade });
      return { userId: u.id, orgId: c.org.id, isSuperAdmin: false, name: nome, email: u.email };
    };

    const deA = await criar("midia-a", c.locais.filialA.id);
    const deB = await criar("midia-b", c.locais.filialB.id);

    expect(await visiveis(deA)).not.toContain("B-midia");
    expect(await visiveis(deB)).not.toContain("A-midia");
    expect(await visiveis(deB)).toContain("B-midia");
  });

  it("o vínculo estreita, nunca alarga o recorte do grupo", async () => {
    const { papel, usuario, sessao } = await criarUsuarioComPapel(c.org.id, "Preso à Filial A");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });
    // vínculo aponta para uma unidade fora do recorte do grupo
    await db.update(userRoles).set({ locationId: c.locais.filialB.id })
      .where(eq(userRoles.userId, usuario.id));

    // não vira acesso à Filial B, e também não vira acesso a tudo
    expect(await visiveis(sessao)).toEqual([]);
  });

  it("lista e ficha concordam: dimensão que a entidade não tem não recorta", async () => {
    // Pessoa não tem local — a coluna não existe na tabela. Um grupo recortado
    // por filial precisa alcançar as pessoas do seu departamento assim mesmo,
    // senão a listagem mostra e a ficha devolve 404.
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Filial A e pessoas");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });
    const escopo = await escopoDe(sessao);

    // objeto sem a chave `locationId`: é assim que a ficha de pessoa pergunta
    expect(alcanca(escopo, { departmentId: c.deptos.louvor.id })).toBe(true);

    // e o bem, que **tem** local, continua sendo recortado por ele
    expect(alcanca(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id })).toBe(false);
    expect(alcanca(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id })).toBe(true);
  });

  it("registro sem valor numa dimensão que a entidade tem continua fora do recorte", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Recorte por filial");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });
    const escopo = await escopoDe(sessao);

    // chave presente e nula: o bem existe, mas não está em filial nenhuma
    expect(alcanca(escopo, { locationId: null, departmentId: c.deptos.louvor.id })).toBe(false);
  });

  it("recorte por departamento continua valendo para pessoa", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só louvor");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, departmentId: c.deptos.louvor.id,
    });
    const escopo = await escopoDe(sessao);

    expect(alcanca(escopo, { departmentId: c.deptos.louvor.id })).toBe(true);
    expect(alcanca(escopo, { departmentId: c.deptos.midia.id })).toBe(false);
    expect(alcanca(escopo, { departmentId: null })).toBe(false);
  });

  it("as listas de escolha respeitam a abrangência e a unidade do cabeçalho", async () => {
    // O `select` de local é tão porta de vazamento quanto a listagem: mostrar
    // o nome de uma unidade de outra filial já entrega o que existe lá.
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Escolha de locais");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });
    const escopo = await escopoDe(sessao);

    const naArea = await locaisParaEscolha(c.org.id, escopo, null);
    expect(naArea.map((l) => l.name).sort()).toEqual(["Filial A", "Filial AA", "Sala 1 (A)"]);

    // com a unidade ativa mais estreita, a lista encolhe junto
    const naUnidade = await locaisParaEscolha(c.org.id, escopo, c.locais.filialAA.id);
    expect(naUnidade.map((l) => l.name)).toEqual(["Filial AA"]);

    // e uma unidade fora da área não amplia nada
    const forcado = await locaisParaEscolha(c.org.id, escopo, c.locais.filialB.id);
    expect(forcado).toEqual([]);
  });

  it("somente leitura alcança para ver, mas não para alterar", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Observador");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id,
      locationId: c.locais.filialB.id, somenteLeitura: true,
    });
    const escopo = await escopoDe(sessao);

    expect(alcanca(escopo, { locationId: c.locais.filialB.id })).toBe(true);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialB.id })).toBe(false);
    expect(escopo.recortes.every((r) => r.somenteLeitura)).toBe(true);
  });

  // ------------------------------------------------ PERF-02: leitura × escrita

  it("cada recorte decide por si: lê a filial B inteira, altera só o louvor dela", async () => {
    // Até a PERF-02 bastava UM recorte de escrita para alterar tudo o que se via.
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Lê B, altera louvor");
    await db.insert(roleScopes).values([
      { organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id, somenteLeitura: true },
      { organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id },
    ]);
    const escopo = await escopoDe(sessao);

    expect(await visiveis(sessao)).toEqual(["B-louvor", "B-midia"]);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id })).toBe(true);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.midia.id })).toBe(false);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id })).toBe(false);
  });

  it("a tela diz antes o que a ação diria depois: some, só consulta ou altera", async () => {
    // A ficha e a edição do bem usam isto (achado do portão PERF): o formulário
    // de um bem de outra área abria e só recusava ao gravar.
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Modo do item");
    await db.insert(roleScopes).values([
      { organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id, somenteLeitura: true },
      { organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id },
    ]);
    const escopo = await escopoDe(sessao);
    expect(modoDoItem(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id })).toBe("alterar");
    expect(modoDoItem(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.midia.id })).toBe("outra-area");
    expect(modoDoItem(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id })).toBe("fora");

    const { sessao: semRecorte } = await criarUsuarioComPapel(c.org.id, "Modo do item, sem recorte");
    expect(modoDoItem(await escopoDe(semRecorte), { locationId: c.locais.filialA.id })).toBe("alterar");
  });

  it("recorte vazio e somente leitura: vê a organização inteira, não altera nada", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Vê tudo");
    await adicionarRecorte({ ...c.ctx }, papel.id, { somenteLeitura: true });
    const escopo = await escopoDe(sessao);

    expect(escopo.irrestrito).toBe(false);
    expect(await visiveis(sessao)).toEqual(["A-louvor", "A-midia", "AA-louvor", "B-louvor", "B-midia", "sala-A"]);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id })).toBe(false);
  });

  it("recorte vazio de escrita continua recusado", async () => {
    const { papel } = await criarUsuarioComPapel(c.org.id, "Vazio de escrita");
    await expect(adicionarRecorte({ ...c.ctx }, papel.id, {})).rejects.toThrow(/ao menos uma dimensão/);
  });

  it("setor no vínculo de um grupo \"vê tudo\": lê tudo, altera só o setor — o agente setorial", async () => {
    const { papel, usuario, sessao } = await criarUsuarioComPapel(c.org.id, "Agente setorial");
    await adicionarRecorte({ ...c.ctx }, papel.id, { somenteLeitura: true });
    await db.update(userRoles).set({ departmentId: c.deptos.midia.id })
      .where(eq(userRoles.userId, usuario.id));
    const escopo = await escopoDe(sessao);

    expect(await visiveis(sessao)).toHaveLength(6);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.midia.id })).toBe(true);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.midia.id })).toBe(true);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id })).toBe(false);
  });

  it("setor no vínculo estreita só a escrita de um grupo de escrita", async () => {
    const { papel, usuario, sessao } = await criarUsuarioComPapel(c.org.id, "Filial A, setor mídia");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });
    await db.update(userRoles).set({ departmentId: c.deptos.midia.id })
      .where(eq(userRoles.userId, usuario.id));
    const escopo = await escopoDe(sessao);

    // a leitura continua do tamanho do grupo
    expect(await visiveis(sessao)).toEqual(["A-louvor", "A-midia", "AA-louvor", "sala-A"]);
    // a escrita fica no setor, e dentro da filial do grupo
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.midia.id })).toBe(true);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialA.id, departmentId: c.deptos.louvor.id })).toBe(false);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.midia.id })).toBe(false);
  });

  it("setor no vínculo fora do setor do grupo não alarga a escrita", async () => {
    const { papel, usuario, sessao } = await criarUsuarioComPapel(c.org.id, "Louvor com vínculo na mídia");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, departmentId: c.deptos.louvor.id,
    });
    await db.update(userRoles).set({ departmentId: c.deptos.midia.id })
      .where(eq(userRoles.userId, usuario.id));
    const escopo = await escopoDe(sessao);

    expect(await visiveis(sessao)).toEqual(["A-louvor", "AA-louvor", "B-louvor", "sala-A"]);
    expect(alcancaParaAlterar(escopo, { departmentId: c.deptos.midia.id })).toBe(false);
    expect(alcancaParaAlterar(escopo, { departmentId: c.deptos.louvor.id })).toBe(false);
  });

  it("grupo sem recorte com setor e unidade no vínculo vira o recorte {unidade, setor}", async () => {
    const { usuario, sessao } = await criarUsuarioComPapel(c.org.id, "Geral com vínculo");
    await db.update(userRoles).set({ locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id })
      .where(eq(userRoles.userId, usuario.id));
    const escopo = await escopoDe(sessao);

    expect(await visiveis(sessao)).toEqual(["B-louvor"]);
    expect(alcancaParaAlterar(escopo, { locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id })).toBe(true);
  });

  it("o vínculo não aceita papel, unidade ou setor de outra organização", async () => {
    const outra = await criarCenario("Outra entidade");
    const { papel, usuario } = await criarUsuarioComPapel(c.org.id, "Vínculo cruzado");
    const ctx = { ...c.ctx };

    await expect(salvarVinculo(ctx, usuario.id, {
      roleId: papel.id, locationId: outra.locais.filialA.id, departmentId: null,
    })).rejects.toThrow();
    await expect(salvarVinculo(ctx, usuario.id, {
      roleId: papel.id, locationId: null, departmentId: outra.deptos.louvor.id,
    })).rejects.toThrow();
    const { papel: papelDeFora } = await criarUsuarioComPapel(outra.org.id, "De fora");
    await expect(salvarVinculo(ctx, usuario.id, {
      roleId: papelDeFora.id, locationId: null, departmentId: null,
    })).rejects.toThrow();

    // e o certo grava
    await salvarVinculo(ctx, usuario.id, {
      roleId: papel.id, locationId: c.locais.filialA.id, departmentId: c.deptos.midia.id,
    });
    const [v] = await db.select().from(userRoles)
      .where(and(eq(userRoles.userId, usuario.id), eq(userRoles.roleId, papel.id), isNull(userRoles.deletedAt)));
    expect(v.locationId).toBe(c.locais.filialA.id);
    expect(v.departmentId).toBe(c.deptos.midia.id);
  });
});
