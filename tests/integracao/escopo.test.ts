import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, roleScopes } from "@/db/schema";
import { escopoDe, condicaoDeEscopo, alcanca } from "@/modules/escopo";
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

  it("somente leitura alcança para ver, mas não para alterar", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Observador");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id,
      locationId: c.locais.filialB.id, somenteLeitura: true,
    });
    const escopo = await escopoDe(sessao);

    expect(alcanca(escopo, { locationId: c.locais.filialB.id })).toBe(true);
    expect(escopo.recortes.every((r) => r.somenteLeitura)).toBe(true);
  });
});
