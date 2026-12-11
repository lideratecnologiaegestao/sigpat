import { describe, it, expect } from "vitest";
import { entradasDoSistema, canonico } from "@/db/guia-sistema";
import { CATEGORIAS_DO_GUIA, PLATAFORMAS_DO_GUIA } from "@/conteudo/guia/categorias";

/** O conteúdo do guia de consulta (FR-04), sem banco. */
describe("conteúdo do guia de consulta (FR-04)", () => {
  const linhas = entradasDoSistema();

  it("616 entradas, chaves únicas, nada em cirílico", () => {
    expect(linhas).toHaveLength(616);
    expect(new Set(linhas.map((l) => l.key)).size).toBe(616);
    const cirilico = linhas.filter((l) => /[Ѐ-ӿ]/.test(JSON.stringify(l))).map((l) => l.key);
    expect(cirilico).toEqual([]);
  });

  it("toda categoria e plataforma tem nome em português, e todo risco é válido", () => {
    expect(linhas.filter((l) => !CATEGORIAS_DO_GUIA[l.category]).map((l) => l.category)).toEqual([]);
    expect(linhas.filter((l) => !PLATAFORMAS_DO_GUIA[l.platform]).map((l) => l.platform)).toEqual([]);
    expect(linhas.every((l) => ["info", "change", "danger", "critical"].includes(l.risk))).toBe(true);
  });

  it("os exemplos não usam o nome nem os domínios russos da origem", () => {
    const texto = JSON.stringify(linhas);
    expect(texto).not.toMatch(/\bivanov\b|\bya\.ru\b|Europe\/Moscow|ru_RU/);
  });

  it("a comparação da sincronização ignora a ordem das chaves (o jsonb reordena)", () => {
    expect(canonico({ b: 1, a: { d: 2, c: [3, { f: 4, e: 5 }] } }))
      .toBe(canonico({ a: { c: [3, { e: 5, f: 4 }], d: 2 }, b: 1 }));
    expect(canonico(["b", "a"])).not.toBe(canonico(["a", "b"]));
  });
});
