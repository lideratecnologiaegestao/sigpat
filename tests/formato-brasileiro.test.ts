import { describe, it, expect } from "vitest";
import { formatBRL, formatValor, formatInteiro } from "@/lib/utils";

/**
 * Padrão brasileiro: ponto separa o milhar, vírgula separa o decimal.
 * Não é preciosismo — "1.234" lido como mil e duzentos ou como um vírgula dois
 * é a diferença entre conferir e errar a conferência.
 */
describe("dinheiro em reais", () => {
  it("usa ponto no milhar e vírgula no decimal", () => {
    // O espaço depois de R$ é o   que o Intl usa; comparo pelo conteúdo.
    expect(formatBRL(1234.56).replace(/ /g, " ")).toBe("R$ 1.234,56");
    expect(formatBRL(1234567.89).replace(/ /g, " ")).toBe("R$ 1.234.567,89");
    expect(formatBRL(0.5).replace(/ /g, " ")).toBe("R$ 0,50");
  });

  it("sempre mostra os centavos", () => {
    expect(formatBRL(1000).replace(/ /g, " ")).toBe("R$ 1.000,00");
    expect(formatBRL(7).replace(/ /g, " ")).toBe("R$ 7,00");
  });

  it("aceita o texto que vem do banco — `numeric` não vira número sem perda", () => {
    expect(formatBRL("14500.00")).toBe(formatBRL(14500));
    expect(formatBRL("0.10")).toBe(formatBRL(0.1));
  });

  it("negativo mantém o sinal", () => {
    expect(formatBRL(-2500.4)).toContain("2.500,40");
    expect(formatBRL(-2500.4)).toContain("-");
  });

  it("nulo, vazio e lixo viram travessão em vez de NaN", () => {
    expect(formatBRL(null)).toBe("—");
    expect(formatBRL(undefined)).toBe("—");
    expect(formatBRL("")).toBe("—");
    expect(formatBRL("não é número")).toBe("—");
  });

  it("o vazio é escolhível — o CSV não quer travessão", () => {
    expect(formatBRL(null, "")).toBe("");
  });

  it("zero é zero, e não vazio", () => {
    expect(formatBRL(0).replace(/ /g, " ")).toBe("R$ 0,00");
  });
});

describe("número sem símbolo", () => {
  it("segue o mesmo padrão", () => {
    expect(formatValor(1234.5)).toBe("1.234,50");
    expect(formatValor(1234.5, 0)).toBe("1.235");
    expect(formatValor(340)).toBe("340,00");
  });

  it("nulo vira travessão", () => {
    expect(formatValor(null)).toBe("—");
  });
});

describe("contagem", () => {
  it("separa o milhar e não inventa decimal", () => {
    expect(formatInteiro(3813)).toBe("3.813");
    expect(formatInteiro(1152)).toBe("1.152");
    expect(formatInteiro(96)).toBe("96");
  });

  it("arredonda em vez de truncar", () => {
    expect(formatInteiro(2.6)).toBe("3");
  });

  it("zero aparece", () => {
    expect(formatInteiro(0)).toBe("0");
  });
});
