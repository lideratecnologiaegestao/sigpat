import { describe, it, expect } from "vitest";
import { entradasDoSistema, canonico } from "@/db/guia-sistema";
import { CATEGORIAS_DO_GUIA, PLATAFORMAS_DO_GUIA } from "@/conteudo/guia/categorias";
import { GUIA_REDES, NAO_SE_APLICA } from "@/conteudo/guia/redes";
import { NUCLEO_DO_GUIA, PLATAFORMAS_DE_REDE } from "@/conteudo/guia/nucleo";

/** O conteúdo do guia de consulta (FR-04 e FR-05), sem banco. */
describe("conteúdo do guia de consulta (FR-04 e FR-05)", () => {
  const linhas = entradasDoSistema();

  it("616 de Linux e SQL mais as de redes, chaves únicas, nada em cirílico", () => {
    expect(linhas.filter((l) => l.kind !== "switch")).toHaveLength(616);
    expect(linhas.filter((l) => l.kind === "switch")).toHaveLength(GUIA_REDES.length);
    expect(new Set(linhas.map((l) => l.key)).size).toBe(linhas.length);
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

  it("toda plataforma de rede cobre o núcleo inteiro: um comando ou o motivo de não ter", () => {
    const faltas: string[] = [];
    for (const p of PLATAFORMAS_DE_REDE) {
      const cobertos = GUIA_REDES.filter((e) => e.plataforma === p && e.nucleo).map((e) => e.nucleo);
      expect(new Set(cobertos).size, `${p}: núcleo repetido`).toBe(cobertos.length);
      for (const n of NUCLEO_DO_GUIA) {
        if (!cobertos.includes(n.id) && !NAO_SE_APLICA[p]?.[n.id]) faltas.push(`${p}:${n.id}`);
      }
    }
    expect(faltas).toEqual([]);
  });

  it("toda entrada de rede diz a base (premissa), a plataforma e um tópico do núcleo que existe", () => {
    const topicos = new Set<string>(NUCLEO_DO_GUIA.map((n) => n.id));
    const plataformas = new Set<string>(PLATAFORMAS_DE_REDE);
    expect(GUIA_REDES.filter((e) => !e.detalhes?.premissa).map((e) => `${e.plataforma}:${e.id}`)).toEqual([]);
    expect(GUIA_REDES.filter((e) => e.nucleo && !topicos.has(e.nucleo)).map((e) => e.nucleo)).toEqual([]);
    expect(GUIA_REDES.filter((e) => !plataformas.has(e.plataforma)).map((e) => e.id)).toEqual([]);
  });

  it("a comparação da sincronização ignora a ordem das chaves (o jsonb reordena)", () => {
    expect(canonico({ b: 1, a: { d: 2, c: [3, { f: 4, e: 5 }] } }))
      .toBe(canonico({ a: { c: [3, { e: 5, f: 4 }], d: 2 }, b: 1 }));
    expect(canonico(["b", "a"])).not.toBe(canonico(["a", "b"]));
  });
});
