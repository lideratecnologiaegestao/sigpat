import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, locations } from "@/db/schema";
import { createAsset, criarEmLote } from "@/modules/assets";
import { updateOrgSettings } from "@/modules/org-settings";
import { conferirFaixas, primeiroForaDosBlocos, salvarFaixas, usoDasFaixas } from "@/modules/numeracao";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * Numa rede sem prefixo a numeração é uma só para a entidade inteira, e é o
 * próprio número que diz de quem é o bem. O que sustenta isso é a grade: cada
 * unidade tomba dentro do seu bloco, e blocos não se cruzam.
 */
describe("conferência da grade", () => {
  const u = (id: number, nome: string, de: number | null, ate: number | null) => ({ id, nome, de, ate });

  it("aceita blocos encostados, mas não sobrepostos", () => {
    expect(conferirFaixas([u(1, "A", 1, 9999), u(2, "B", 10000, 19999)])).toBeNull();
  });

  it("recusa cruzamento nomeando as duas unidades", () => {
    const erro = conferirFaixas([u(1, "Filial A", 1, 10000), u(2, "Filial B", 10000, 19999)]);
    expect(erro).toContain("Filial A");
    expect(erro).toContain("Filial B");
  });

  it("pega o cruzamento mesmo fora de ordem", () => {
    expect(conferirFaixas([u(2, "B", 500, 900), u(1, "A", 1, 600)])).not.toBeNull();
  });

  it("recusa faixa pela metade, invertida ou começando em zero", () => {
    expect(conferirFaixas([u(1, "A", 10, null)])).toContain("início e o fim");
    expect(conferirFaixas([u(1, "A", null, 10)])).toContain("início e o fim");
    expect(conferirFaixas([u(1, "A", 100, 10)])).toContain("menor que o início");
    expect(conferirFaixas([u(1, "A", 0, 10)])).toContain("maior que zero");
  });

  it("unidade sem bloco nenhum não atrapalha", () => {
    expect(conferirFaixas([u(1, "A", 1, 99), u(2, "Sem bloco", null, null)])).toBeNull();
  });
});

/**
 * Bloco reservado é reservado. Quem não tem bloco continua a sequência, mas
 * desviando do que já é de alguém.
 */
describe("sequência geral desviando dos blocos", () => {
  const grade = [{ de: 1, ate: 9999 }, { de: 10000, ate: 19999 }];

  it("pula para depois do último bloco quando o início cai dentro de um", () => {
    expect(primeiroForaDosBlocos(4, 1, grade)).toBe(20000);
  });

  it("deixa em paz o número que já está fora", () => {
    expect(primeiroForaDosBlocos(30000, 1, grade)).toBe(30000);
    expect(primeiroForaDosBlocos(50, 1, [])).toBe(50);
  });

  it("um lote inteiro precisa caber fora — não só o primeiro número", () => {
    // 9998, 9999, 10000: começa fora do segundo bloco mas encosta nele
    expect(primeiroForaDosBlocos(9998, 3, [{ de: 10000, ate: 19999 }])).toBe(20000);
  });

  it("atravessa blocos encadeados numa passada", () => {
    expect(primeiroForaDosBlocos(1, 1, [{ de: 1, ate: 10 }, { de: 11, ate: 20 }, { de: 21, ate: 30 }])).toBe(31);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("faixa por filial na numeração automática", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Rede com Grade");
    // sequência única, sem prefixo — é o caso que a grade existe para servir
    await updateOrgSettings(c.ctx, { tombamentoUsaPrefixo: false, tombamentoDigitos: 6 });
    await salvarFaixas(c.ctx, [
      { id: c.locais.filialA.id, de: 1, ate: 9999 },
      { id: c.locais.filialB.id, de: 10000, ate: 19999 },
    ]);
  });

  const criar = (nome: string, local: number) =>
    createAsset(c.ctx, { assetTag: null, name: nome, locationId: local, statusId: c.status.disponivel.id });

  const tagDe = async (id: number) => {
    const [b] = await db.select({ tag: assets.assetTag }).from(assets).where(eq(assets.id, id));
    return b.tag;
  };

  it("cada filial começa no início do seu bloco", async () => {
    expect(await tagDe(await criar("Mesa A", c.locais.filialA.id))).toBe("000001");
    expect(await tagDe(await criar("Mesa B", c.locais.filialB.id))).toBe("010000");
  });

  it("a sequência de uma filial não avança a da outra", async () => {
    expect(await tagDe(await criar("Cadeira A", c.locais.filialA.id))).toBe("000002");
    expect(await tagDe(await criar("Cadeira B", c.locais.filialB.id))).toBe("010001");
    expect(await tagDe(await criar("Banco A", c.locais.filialA.id))).toBe("000003");
  });

  it("a sala herda o bloco da filial acima — não se configura sala a sala", async () => {
    // salaA fica sob filialA e não tem bloco próprio
    expect(await tagDe(await criar("Quadro da sala", c.locais.salaA.id))).toBe("000004");
  });

  it("unidade sem bloco não invade o bloco de quem tem", async () => {
    // a matriz não tem bloco. Seguir o último número usado a colocaria dentro
    // da faixa da Filial B — o roubo só apareceria quando a filial esbarrasse
    // num tombo que nunca emitiu. Por isso a sequência geral pula os reservados.
    expect(await tagDe(await criar("Bem da matriz", c.locais.matriz.id))).toBe("020000");
  });

  it("o lote sai de dentro do bloco da unidade", async () => {
    const r = await criarEmLote(c.ctx, {
      name: "Cadeira empilhável", quantidade: 3, numeracao: "auto",
      locationId: c.locais.filialA.id, statusId: c.status.disponivel.id,
    });
    expect(r).toMatchObject({ criados: 3, primeira: "000005", ultima: "000007" });
  });

  it("o lote recusa transbordar para a faixa da vizinha", async () => {
    const c2 = await criarCenario("Rede Apertada");
    await updateOrgSettings(c2.ctx, { tombamentoUsaPrefixo: false, tombamentoDigitos: 6 });
    await salvarFaixas(c2.ctx, [
      { id: c2.locais.filialA.id, de: 1, ate: 5 },
      { id: c2.locais.filialB.id, de: 6, ate: 100 },
    ]);
    await expect(criarEmLote(c2.ctx, {
      name: "Cadeira", quantidade: 10, numeracao: "auto",
      locationId: c2.locais.filialA.id, statusId: c2.status.disponivel.id,
    })).rejects.toThrow(/restam 5/);
  });

  it("bloco esgotado estoura dizendo qual unidade e onde ampliar", async () => {
    const c3 = await criarCenario("Rede Esgotada");
    await updateOrgSettings(c3.ctx, { tombamentoUsaPrefixo: false, tombamentoDigitos: 6 });
    await salvarFaixas(c3.ctx, [{ id: c3.locais.filialA.id, de: 1, ate: 2 }]);
    await createAsset(c3.ctx, { assetTag: null, name: "Um", locationId: c3.locais.filialA.id });
    await createAsset(c3.ctx, { assetTag: null, name: "Dois", locationId: c3.locais.filialA.id });
    // seguir numerando fora do bloco invadiria a faixa da vizinha em silêncio
    await expect(createAsset(c3.ctx, { assetTag: null, name: "Três", locationId: c3.locais.filialA.id }))
      .rejects.toThrow(/Filial A/);
  });

  it("com prefixo ligado, o bloco continua valendo", async () => {
    const c4 = await criarCenario("Rede com Sigla");
    await updateOrgSettings(c4.ctx, {
      tombamentoUsaPrefixo: true, tombamentoPrefixo: "IEC", tombamentoDigitos: 5,
    });
    await salvarFaixas(c4.ctx, [{ id: c4.locais.filialB.id, de: 700, ate: 799 }]);
    const id = await createAsset(c4.ctx, { assetTag: null, name: "Púlpito", locationId: c4.locais.filialB.id });
    const [b] = await db.select({ tag: assets.assetTag }).from(assets).where(eq(assets.id, id));
    expect(b.tag).toBe("IEC-00700");
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("uso dos blocos", () => {
  it("conta pelo número da etiqueta, não pelo local de hoje", async () => {
    const c = await criarCenario("Rede que Transfere");
    await updateOrgSettings(c.ctx, { tombamentoUsaPrefixo: false, tombamentoDigitos: 6 });
    await salvarFaixas(c.ctx, [
      { id: c.locais.filialA.id, de: 1, ate: 100 },
      { id: c.locais.filialB.id, de: 101, ate: 200 },
    ]);
    const id = await createAsset(c.ctx, { assetTag: null, name: "Viajante", locationId: c.locais.filialA.id });

    // o bem muda de filial; o tombo dele não muda — e o bloco de origem
    // continua gasto, porque o número não voltou para ninguém
    await db.update(assets).set({ locationId: c.locais.filialB.id }).where(eq(assets.id, id));

    const uso = await usoDasFaixas(c.org.id);
    const a = uso.find((u) => u.id === c.locais.filialA.id)!;
    const b = uso.find((u) => u.id === c.locais.filialB.id)!;
    expect(a.usados).toBe(1);
    expect(a.proximo).toBe(2);
    expect(b.usados).toBe(0);
    expect(b.proximo).toBe(101);
  });

  it("etiqueta de outra série não gasta número do bloco", async () => {
    const c = await criarCenario("Rede de Duas Séries");
    await updateOrgSettings(c.ctx, { tombamentoUsaPrefixo: false, tombamentoDigitos: 6 });
    await salvarFaixas(c.ctx, [{ id: c.locais.filialA.id, de: 1, ate: 100 }]);
    // lote com sigla própria, fora da série da entidade
    await criarEmLote(c.ctx, {
      name: "Cadeira de outra série", quantidade: 3, numeracao: "manual",
      prefixo: "CAD", inicio: 1, digitos: 6, locationId: c.locais.filialA.id,
    });

    // CAD-000001 não é 000001: o bloco continua inteiro
    const uso = await usoDasFaixas(c.org.id, "");
    const a = uso.find((u) => u.id === c.locais.filialA.id)!;
    expect(a.usados).toBe(0);
    expect(a.proximo).toBe(1);

    const id = await createAsset(c.ctx, { assetTag: null, name: "Da casa", locationId: c.locais.filialA.id });
    const [b] = await db.select({ tag: assets.assetTag }).from(assets).where(eq(assets.id, id));
    expect(b.tag).toBe("000001");
  });

  it("unidade sem bloco aparece sem total e sem próximo", async () => {
    const c = await criarCenario("Rede Parcial");
    await salvarFaixas(c.ctx, [{ id: c.locais.filialA.id, de: 1, ate: 10 }]);
    const uso = await usoDasFaixas(c.org.id);
    const semBloco = uso.find((u) => u.id === c.locais.matriz.id)!;
    expect(semBloco.total).toBeNull();
    expect(semBloco.proximo).toBeNull();
  });

  it("limpar a faixa devolve a unidade à sequência geral", async () => {
    const c = await criarCenario("Rede que Desfez");
    await salvarFaixas(c.ctx, [{ id: c.locais.filialA.id, de: 1, ate: 10 }]);
    await salvarFaixas(c.ctx, [{ id: c.locais.filialA.id, de: null, ate: null }]);
    const [l] = await db.select({ de: locations.tombamentoDe, ate: locations.tombamentoAte })
      .from(locations).where(and(eq(locations.id, c.locais.filialA.id), eq(locations.organizationId, c.org.id)));
    expect(l.de).toBeNull();
    expect(l.ate).toBeNull();
  });
});
