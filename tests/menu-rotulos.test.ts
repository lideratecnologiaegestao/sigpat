import { describe, it, expect } from "vitest";
import { NAV_GROUPS, gruposVisiveis } from "@/components/nav-items";

const achar = (grupos: ReturnType<typeof gruposVisiveis>, href: string) =>
  grupos.flatMap((g) => g.itens).find((i) => i.href === href);

describe("nomes personalizados do menu", () => {
  it("sem personalização, entrega os nomes de fábrica", () => {
    const g = gruposVisiveis({ contabil: true });
    expect(achar(g, "/ativos")?.label).toBe("Bens móveis");
    expect(g.find((x) => x.chave === "pessoas")?.titulo).toBe("Pessoas");
  });

  it("troca o nome do item e o da seção", () => {
    const g = gruposVisiveis({}, {
      itens: { "/ativos": "Bens da igreja" },
      grupos: { pessoas: "Membros" },
    });
    expect(achar(g, "/ativos")?.label).toBe("Bens da igreja");
    expect(g.find((x) => x.chave === "pessoas")?.titulo).toBe("Membros");
  });

  it("nome em branco ou só espaços volta ao padrão", () => {
    const g = gruposVisiveis({}, { itens: { "/ativos": "   ", "/frota": "" } });
    expect(achar(g, "/ativos")?.label).toBe("Bens móveis");
    expect(achar(g, "/frota")?.label).toBe("Frota");
  });

  it("chave desconhecida é ignorada sem quebrar o menu", () => {
    const g = gruposVisiveis({}, { itens: { "/rota-que-nao-existe": "X" }, grupos: { inexistente: "Y" } });
    expect(g.length).toBeGreaterThan(0);
    expect(achar(g, "/ativos")?.label).toBe("Bens móveis");
  });

  it("renomear não mexe no endereço — favorito antigo continua valendo", () => {
    const g = gruposVisiveis({}, { itens: { "/ativos": "Acervo" } });
    expect(achar(g, "/ativos")?.href).toBe("/ativos");
  });

  it("a personalização não burla o módulo desligado", () => {
    const g = gruposVisiveis({ contabil: false }, { grupos: { contabilidade: "Finanças" } });
    expect(g.some((x) => x.chave === "contabilidade")).toBe(false);
  });

  it("não altera a definição original — a próxima leitura parte do padrão", () => {
    gruposVisiveis({}, { itens: { "/ativos": "Acervo" } });
    const original = NAV_GROUPS.flatMap((g) => g.itens).find((i) => i.href === "/ativos");
    expect(original?.label).toBe("Bens móveis");
  });
});

describe("chaves do menu", () => {
  it("toda seção tem chave, e as chaves não se repetem", () => {
    const chaves = NAV_GROUPS.map((g) => g.chave);
    expect(chaves.every(Boolean)).toBe(true);
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  it("nenhum endereço se repete entre as seções", () => {
    const hrefs = NAV_GROUPS.flatMap((g) => g.itens.map((i) => i.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});
