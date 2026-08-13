import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, roleScopes } from "@/db/schema";
import {
  createAsset, criarEmLote, formatarTag, lerFaixa, nomesUsados, normalizarPrefixo,
  situacaoDaFaixa, tombosLivresDaFaixa, tomboEmUso, MAX_FAIXA,
} from "@/modules/assets";
import { updateOrgSettings } from "@/modules/org-settings";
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

/**
 * A faixa é o que permite cadastrar cem bens sem digitar tombo nenhum: imprime-se
 * o bloco da sala, cola-se, e o cadastro vai consumindo os números dali.
 */
describe("leitura da faixa de tombamento", () => {
  it("aceita uma faixa bem formada e sanea o prefixo", () => {
    const r = lerFaixa({ prefixo: " cs-igreja! ", inicio: "1", fim: "100", digitos: "6" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.faixa).toEqual({ prefixo: "CSIGREJA", inicio: 1, fim: 100, digitos: 6 });
  });

  it("prefixo em branco é faixa sem prefixo, não campo esquecido", () => {
    const r = lerFaixa({ prefixo: "", inicio: 5, fim: 5 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.faixa).toEqual({ prefixo: "", inicio: 5, fim: 5, digitos: 4 });
  });

  it("monta a etiqueta com e sem prefixo", () => {
    expect(formatarTag("CS", 42, 6)).toBe("CS-000042");
    // sem prefixo não sobra traço solto na frente do número
    expect(formatarTag("", 42, 6)).toBe("000042");
  });

  it("recusa faixa invertida, incompleta ou grande demais, dizendo por quê", () => {
    expect(lerFaixa({ inicio: 100, fim: 1 })).toMatchObject({ ok: false });
    expect(lerFaixa({ inicio: 1 })).toMatchObject({ ok: false });
    expect(lerFaixa({ inicio: "abc", fim: "xyz" })).toMatchObject({ ok: false });
    const grande = lerFaixa({ inicio: 1, fim: MAX_FAIXA + 1 });
    expect(grande.ok).toBe(false);
    if (!grande.ok) expect(grande.erro).toContain(String(MAX_FAIXA));
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("faixa de tombamento no acervo", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Igreja da Faixa");
    for (const tag of ["FX-0001", "FX-0002", "FX-0005"]) {
      await createAsset(c.ctx, {
        assetTag: tag, name: `Bem ${tag}`, locationId: c.locais.salaA.id, statusId: c.status.disponivel.id,
      });
    }
  });

  const faixa = (inicio: number, fim: number) => ({ prefixo: "FX", inicio, fim, digitos: 4 });

  it("aponta o primeiro número livre do bloco", async () => {
    const s = await situacaoDaFaixa(c.org.id, faixa(1, 10));
    expect(s.proximo).toBe("FX-0003");
    expect(s.total).toBe(10);
    expect(s.usados).toBe(3);
    expect(s.livres).toBe(7);
  });

  it("pula os buracos: FX-0005 usado não bloqueia FX-0004", async () => {
    expect((await situacaoDaFaixa(c.org.id, faixa(4, 6))).proximo).toBe("FX-0004");
    expect((await situacaoDaFaixa(c.org.id, faixa(5, 6))).proximo).toBe("FX-0006");
  });

  it("avisa quando o bloco acabou, em vez de devolver um número já usado", async () => {
    const s = await situacaoDaFaixa(c.org.id, faixa(1, 2));
    expect(s.proximo).toBeNull();
    expect(s.livres).toBe(0);
  });

  it("bem desativado continua ocupando o número", async () => {
    const id = await createAsset(c.ctx, {
      assetTag: "FX-0003", name: "Vai sair de linha", locationId: c.locais.salaA.id, statusId: c.status.disponivel.id,
    });
    await db.update(assets).set({ deletedAt: new Date() }).where(eq(assets.id, id));
    // reaproveitar tombo de baixa embaralha o histórico — é o que a numeração evita
    expect((await situacaoDaFaixa(c.org.id, faixa(1, 10))).proximo).toBe("FX-0004");
  });

  it("não enxerga o acervo de outra entidade", async () => {
    const outra = await criarCenario("Igreja Vizinha");
    expect((await situacaoDaFaixa(outra.org.id, faixa(1, 10))).proximo).toBe("FX-0001");
  });

  it("a folha em branco traz só os números livres, na ordem", async () => {
    // cenário próprio: a folha não pode depender de qual teste rodou antes
    const c5 = await criarCenario("Igreja da Folha em Branco");
    for (const tag of ["FB-0001", "FB-0002", "FB-0005"]) {
      await createAsset(c5.ctx, {
        assetTag: tag, name: `Bem ${tag}`, locationId: c5.locais.salaA.id, statusId: c5.status.disponivel.id,
      });
    }
    const branca = { prefixo: "FB", inicio: 1, fim: 6, digitos: 4 };
    expect(await tombosLivresDaFaixa(c5.org.id, branca)).toEqual(["FB-0003", "FB-0004", "FB-0006"]);

    // teto de impressão: bloco maior sai cortado no limite pedido
    expect((await tombosLivresDaFaixa(c5.org.id, { ...branca, fim: 999 }, 5)).length).toBe(5);

    // faixa toda usada não gera folha nenhuma
    expect(await tombosLivresDaFaixa(c5.org.id, { ...branca, fim: 2 })).toEqual([]);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("lote com faixa escolhida na mão", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Igreja do Lote");
  });

  it("cria a faixa pedida, do início ao fim", async () => {
    const r = await criarEmLote(c.ctx, {
      name: "Cadeira plástica", quantidade: 5, numeracao: "manual",
      prefixo: "LT", inicio: 10, digitos: 4,
      locationId: c.locais.salaA.id, departmentId: c.deptos.louvor.id,
      statusId: c.status.disponivel.id,
    });
    expect(r).toMatchObject({ criados: 5, primeira: "LT-0010", ultima: "LT-0014" });
  });

  it("o lote inteiro entra no local e no departamento escolhidos", async () => {
    const linhas = await db.select({ local: assets.locationId, depto: assets.departmentId })
      .from(assets).where(and(eq(assets.organizationId, c.org.id), eq(assets.name, "Cadeira plástica")));
    expect(linhas.length).toBe(5);
    expect(linhas.every((l) => l.local === c.locais.salaA.id)).toBe(true);
    expect(linhas.every((l) => l.depto === c.deptos.louvor.id)).toBe(true);
  });

  it("recusa faixa que invade série já usada, apontando o número ocupado", async () => {
    await expect(criarEmLote(c.ctx, {
      name: "Cadeira nova", quantidade: 3, numeracao: "manual",
      prefixo: "LT", inicio: 12, digitos: 4, locationId: c.locais.salaA.id,
    })).rejects.toThrow(/LT-0012/);
  });

  it("sem início explícito, continua a série em vez de recusar", async () => {
    const r = await criarEmLote(c.ctx, {
      name: "Cadeira seguinte", quantidade: 2, numeracao: "manual",
      prefixo: "LT", digitos: 4, locationId: c.locais.salaA.id,
    });
    expect(r).toMatchObject({ primeira: "LT-0015", ultima: "LT-0016" });
  });
});

/**
 * Nem toda entidade usa sigla. Muita tomba só com número — a plaqueta diz
 * `000123` e ponto —, e o sistema não pode impor o prefixo dele.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("tombamento sem prefixo", () => {
  it("o prefixo em branco vale como escolha no lote", async () => {
    const c = await criarCenario("Igreja Sem Sigla");
    const r = await criarEmLote(c.ctx, {
      name: "Cadeira", quantidade: 3, numeracao: "manual",
      prefixo: "", inicio: 1, digitos: 6, locationId: c.locais.salaA.id,
    });
    expect(r).toMatchObject({ criados: 3, primeira: "000001", ultima: "000003" });
  });

  it("a série sem prefixo não se mistura com a que tem", async () => {
    const c = await criarCenario("Igreja de Duas Séries");
    await criarEmLote(c.ctx, {
      name: "Só número", quantidade: 2, numeracao: "manual",
      prefixo: "", inicio: 1, digitos: 6, locationId: c.locais.salaA.id,
    });
    await criarEmLote(c.ctx, {
      name: "Com sigla", quantidade: 2, numeracao: "manual",
      prefixo: "CAD", inicio: 1, digitos: 6, locationId: c.locais.salaA.id,
    });

    // 000001 e CAD-000001 convivem; cada faixa enxerga só a sua
    const semPrefixo = await situacaoDaFaixa(c.org.id, { prefixo: "", inicio: 1, fim: 5, digitos: 6 });
    expect(semPrefixo.usados).toBe(2);
    expect(semPrefixo.proximo).toBe("000003");

    const comPrefixo = await situacaoDaFaixa(c.org.id, { prefixo: "CAD", inicio: 1, fim: 5, digitos: 6 });
    expect(comPrefixo.usados).toBe(2);
    expect(comPrefixo.proximo).toBe("CAD-000003");
  });

  it("a folha em branco sai só com números quando não há prefixo", async () => {
    const c = await criarCenario("Igreja da Folha Sem Sigla");
    await criarEmLote(c.ctx, {
      name: "Já tombado", quantidade: 1, numeracao: "manual",
      prefixo: "", inicio: 1, digitos: 4, locationId: c.locais.salaA.id,
    });
    expect(await tombosLivresDaFaixa(c.org.id, { prefixo: "", inicio: 1, fim: 4, digitos: 4 }))
      .toEqual(["0002", "0003", "0004"]);
  });

  it("a numeração automática segue a configuração da entidade", async () => {
    const c = await criarCenario("Igreja Configurada");
    await updateOrgSettings(c.ctx, {
      tombamentoUsaPrefixo: false, tombamentoPrefixo: "IGN", tombamentoDigitos: 5,
    });
    // sem etiqueta informada, o bem é numerado pelo padrão da casa
    const id = await createAsset(c.ctx, {
      assetTag: null, name: "Ventilador", locationId: c.locais.salaA.id, statusId: c.status.disponivel.id,
    });
    const [bem] = await db.select({ tag: assets.assetTag }).from(assets).where(eq(assets.id, id));
    expect(bem.tag).toBe("00001");

    // e continua a série, sem voltar para o prefixo guardado
    const outro = await createAsset(c.ctx, {
      assetTag: null, name: "Outro", locationId: c.locais.salaA.id, statusId: c.status.disponivel.id,
    });
    const [b2] = await db.select({ tag: assets.assetTag }).from(assets).where(eq(assets.id, outro));
    expect(b2.tag).toBe("00002");
  });

  it("ligando o prefixo, a entidade volta a numerar com ele", async () => {
    const c = await criarCenario("Igreja que Voltou");
    await updateOrgSettings(c.ctx, {
      tombamentoUsaPrefixo: true, tombamentoPrefixo: "IEC", tombamentoDigitos: 5,
    });
    const id = await createAsset(c.ctx, {
      assetTag: null, name: "Mesa", locationId: c.locais.salaA.id, statusId: c.status.disponivel.id,
    });
    const [bem] = await db.select({ tag: assets.assetTag }).from(assets).where(eq(assets.id, id));
    expect(bem.tag).toBe("IEC-00001");
  });

  it("sanea o que foi digitado sem inventar um padrão", () => {
    expect(normalizarPrefixo(" cad-01! ")).toBe("CAD01");
    expect(normalizarPrefixo("")).toBe("");
    expect(normalizarPrefixo(null)).toBe("");
    // só pontuação não vira prefixo nenhum
    expect(normalizarPrefixo("---")).toBe("");
  });
});
