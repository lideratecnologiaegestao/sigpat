import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, roleScopes } from "@/db/schema";
import { createAsset, nomesUsados, tomboEmUso } from "@/modules/assets";
import { bensParaEtiquetas, formatoValido, FORMATOS, MAXIMO } from "@/modules/etiquetas";
import { escopoDe, ESCOPO_TOTAL } from "@/modules/escopo";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * A passada de inventário: imprimir a folha de etiquetas, colar, e cadastrar
 * pelo celular o que está na frente. São duas telas, mas uma operação só — e o
 * que quebra nela quebra com três mil bens já etiquetados, tarde demais.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("folha de etiquetas", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Igreja do Inventário");
    const criar = (tag: string, nome: string, local: number) =>
      createAsset(c.ctx, {
        assetTag: tag, name: nome, locationId: local,
        categoryId: c.categorias.instrumentos.id, statusId: c.status.disponivel.id,
      });
    await criar("ET-0003", "Caixa acústica", c.locais.filialA.id);
    await criar("ET-0001", "Mesa de som", c.locais.filialA.id);
    await criar("ET-0002", "Projetor", c.locais.filialB.id);
    // sem tombo mesmo: `createAsset` numera sozinho, então a inserção é direta —
    // é o estado de quem importou uma planilha antes da rotina de tombamento
    await db.insert(assets).values({
      organizationId: c.org.id, name: "Cadeira sem tombo", assetTag: null,
      locationId: c.locais.filialA.id, statusId: c.status.disponivel.id,
    });
  });

  it("sai na ordem do tombo — a folha tem que casar com a ordem das salas", async () => {
    const { etiquetas } = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL);
    expect(etiquetas.map((e) => e.tag)).toEqual(["ET-0001", "ET-0002", "ET-0003"]);
  });

  it("bem sem tombamento não entra: o número é o conteúdo da etiqueta", async () => {
    const { etiquetas } = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL);
    expect(etiquetas.some((e) => e.nome === "Cadeira sem tombo")).toBe(false);
  });

  it("imprime por faixa de tombo — é assim que se fatia um acervo grande", async () => {
    const { etiquetas } = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL, { de: "ET-0002", ate: "ET-0003" });
    expect(etiquetas.map((e) => e.tag)).toEqual(["ET-0002", "ET-0003"]);
  });

  it("a unidade do cabeçalho recorta a folha", async () => {
    const { etiquetas } = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL, {}, [c.locais.filialA.id]);
    expect(etiquetas.map((e) => e.tag)).toEqual(["ET-0001", "ET-0003"]);
  });

  it("filtra por local e por trecho do nome", async () => {
    const porLocal = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL, { localId: c.locais.filialB.id });
    expect(porLocal.etiquetas.map((e) => e.tag)).toEqual(["ET-0002"]);
    const porNome = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL, { nome: "acústic" });
    expect(porNome.etiquetas.map((e) => e.tag)).toEqual(["ET-0003"]);
  });

  it("nunca ultrapassa a abrangência do grupo", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só Filial B");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialB.id,
    });
    const escopo = await escopoDe(sessao);
    const { etiquetas } = await bensParaEtiquetas(c.org.id, escopo);
    expect(etiquetas.map((e) => e.tag)).toEqual(["ET-0002"]);
  });

  it("avisa quando o filtro passa do que cabe numa impressão", async () => {
    // `excedeu` é o que troca o corte silencioso por um recado; com este acervo
    // pequeno ele tem que ficar falso
    const { excedeu } = await bensParaEtiquetas(c.org.id, ESCOPO_TOTAL);
    expect(excedeu).toBe(false);
    expect(MAXIMO).toBeGreaterThan(0);
  });

  it("formato vindo da URL cai no padrão quando é lixo", () => {
    expect(formatoValido("40")).toBe("40");
    expect(formatoValido("999")).toBe("33");
    expect(formatoValido(undefined)).toBe("33");
    // todo formato precisa de colunas e altura, senão a folha sai desalinhada
    for (const [k, f] of Object.entries(FORMATOS)) {
      expect(f.colunas, k).toBeGreaterThan(0);
      expect(f.altura, k).toMatch(/mm$/);
    }
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("cadastro em campo", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Igreja do Campo");
  });

  it("guarda a foto tirada no celular junto com o bem", async () => {
    const id = await createAsset(c.ctx, {
      assetTag: "CP-0001", name: "Ventilador de coluna",
      locationId: c.locais.salaA.id, departmentId: c.deptos.louvor.id,
      statusId: c.status.disponivel.id,
      imageUrl: "/uploads/assets/CP-0001-1.jpg",
    });
    const [bem] = await db.select({ foto: assets.imageUrl, local: assets.locationId })
      .from(assets).where(eq(assets.id, id));
    expect(bem.foto).toBe("/uploads/assets/CP-0001-1.jpg");
    // o local vem da unidade do cabeçalho: em campo ninguém digita onde está
    expect(bem.local).toBe(c.locais.salaA.id);
  });

  it("aponta qual bem já usa a etiqueta, em vez de um erro genérico", async () => {
    const achado = await tomboEmUso(c.org.id, "CP-0001");
    expect(achado?.nome).toBe("Ventilador de coluna");
  });

  it("ignora espaço em volta — o leitor de código traz sujeira", async () => {
    expect((await tomboEmUso(c.org.id, "  CP-0001  "))?.nome).toBe("Ventilador de coluna");
  });

  it("tombo livre e tombo vazio não bloqueiam o cadastro", async () => {
    expect(await tomboEmUso(c.org.id, "CP-9999")).toBeNull();
    expect(await tomboEmUso(c.org.id, "   ")).toBeNull();
  });

  it("não confunde organizações — o tombo é único dentro da entidade", async () => {
    const outra = await criarCenario("Outra Igreja");
    expect(await tomboEmUso(outra.org.id, "CP-0001")).toBeNull();
  });

  it("sugere o que a entidade já usa, do mais repetido para o menos", async () => {
    const c2 = await criarCenario("Igreja das Cadeiras");
    const criar = (nome: string) => createAsset(c2.ctx, {
      assetTag: null, name: nome, locationId: c2.locais.salaA.id, statusId: c2.status.disponivel.id,
    });
    await criar("Cadeira estofada");
    await criar("Cadeira estofada");
    await criar("Cadeira estofada");
    await criar("Mesa de som");
    await criar("Mesa de som");
    await criar("Projetor");

    const nomes = await nomesUsados(c2.org.id);
    expect(nomes).toEqual(["Cadeira estofada", "Mesa de som", "Projetor"]);
    // só da própria entidade — sugestão de outra igreja não aparece aqui
    expect(nomes).not.toContain("Ventilador de coluna");
  });

  it("colapsa série numerada, mas não mutila nome que termina em número", async () => {
    const c4 = await criarCenario("Igreja da Série");
    const criar = (nome: string) => createAsset(c4.ctx, {
      assetTag: null, name: nome, locationId: c4.locais.salaA.id, statusId: c4.status.disponivel.id,
    });
    await criar("Cadeira do templo 1");
    await criar("Cadeira do templo 2");
    await criar("Cadeira do templo 3");
    await criar("Projetor Epson 3000");

    const nomes = await nomesUsados(c4.org.id);
    expect(nomes).toContain("Cadeira do templo");
    expect(nomes.filter((n) => n.startsWith("Cadeira do templo")).length).toBe(1);
    // sem irmãos, o número faz parte do nome do bem
    expect(nomes).toContain("Projetor Epson 3000");
  });

  it("respeita o limite pedido — a lista vai inteira para o celular", async () => {
    const c3 = await criarCenario("Igreja do Limite");
    for (const n of ["A", "B", "C"]) {
      await createAsset(c3.ctx, { assetTag: null, name: n, locationId: c3.locais.salaA.id, statusId: c3.status.disponivel.id });
    }
    expect((await nomesUsados(c3.org.id, 2)).length).toBe(2);
  });
});
