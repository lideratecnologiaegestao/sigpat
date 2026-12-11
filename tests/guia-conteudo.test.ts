import { describe, it, expect } from "vitest";
import { entradasDoSistema, canonico, guiasDoSistema, roteirosDoSistema } from "@/db/guia-sistema";
import { CATEGORIAS_DO_GUIA, NIVEIS_DO_APRENDER, PLATAFORMAS_DO_GUIA, SECOES_DO_APRENDER } from "@/conteudo/guia/categorias";
import { GUIAS_DE_APRENDIZADO } from "@/conteudo/guia/aprender";
import { RECEITAS_DE_REDE } from "@/conteudo/guia/roteiros-rede";
import { ROTEIROS_LINUX } from "@/conteudo/guia/roteiros-linux";
import { lerMarcacao, linksDoTexto } from "@/lib/rede/marcacao";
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

/** Guias de aprendizado e roteiros (FR-06), sem banco. */
describe("conteúdo dos guias e roteiros (FR-06)", () => {
  const guias = guiasDoSistema();
  const roteiros = roteirosDoSistema();
  const PROIBIDO = /NetAdmin|Zabbix|GLPI|UserGate|OSNOVO|Eltex|\bya\.ru\b|Moscow|Moscou|\bivanov\b|cp1251/i;

  it("os 57 guias: chaves únicas, seção e nível válidos, nada em cirílico nem nome proibido", () => {
    expect(guias).toHaveLength(57);
    expect(new Set(guias.map((g) => g.key)).size).toBe(guias.length);
    const secoes = new Set(SECOES_DO_APRENDER.map((s) => s.id));
    expect(GUIAS_DE_APRENDIZADO.filter((g) => !secoes.has(g.secao) || !NIVEIS_DO_APRENDER[g.nivel]).map((g) => g.id)).toEqual([]);
    const texto = JSON.stringify(GUIAS_DE_APRENDIZADO);
    expect(texto).not.toMatch(/[Ѐ-ӿ]/);
    expect(GUIAS_DE_APRENDIZADO.filter((g) => PROIBIDO.test(`${g.titulo} ${g.resumo} ${g.corpo}`)).map((g) => g.id)).toEqual([]);
  });

  it("todo link [[id]] leva a um guia que existe; todo bloco de código diz uma plataforma conhecida", () => {
    const ids = new Set(GUIAS_DE_APRENDIZADO.map((g) => g.id));
    const quebrados = GUIAS_DE_APRENDIZADO.flatMap((g) => linksDoTexto(g.corpo).filter((l) => !ids.has(l)).map((l) => `${g.id}→${l}`));
    expect(quebrados).toEqual([]);
    const conhecidas = new Set([...Object.keys(PLATAFORMAS_DO_GUIA), "windows", "texto"]);
    const blocos = GUIAS_DE_APRENDIZADO.flatMap((g) => lerMarcacao(g.corpo)
      .filter((b) => b.t === "codigo" && !conhecidas.has(b.plataforma)).map((b) => `${g.id}:${b.t === "codigo" ? b.plataforma : ""}`));
    expect(blocos).toEqual([]);
  });

  it("roteiros de rede: cada passo aponta para uma entrada do guia, e cada tarefa existe em ao menos 5 plataformas", () => {
    const chaves = new Set(entradasDoSistema().map((e) => e.key));
    const rede = roteiros.filter((r) => r.kind === "switch");
    expect(rede.flatMap((r) => r.steps.filter((p) => !p.entrada || !chaves.has(p.entrada)).map(() => r.key))).toEqual([]);
    for (const receita of RECEITAS_DE_REDE) {
      expect(rede.filter((r) => r.task === receita.id).length, receita.id).toBeGreaterThanOrEqual(5);
    }
  });

  it("o roteiro de mudança é marcado como tal; o de consulta não altera nada", () => {
    expect(new Set(roteiros.map((r) => r.key)).size).toBe(roteiros.length);
    for (const r of roteiros) expect(r.change, r.key).toBe(r.steps.some((p) => p.risco !== "info"));
    expect(roteiros.find((r) => r.key === "roteiro:switch:porta-vlan:cisco-ios")?.change).toBe(true);
    expect(roteiros.find((r) => r.key === "roteiro:switch:visao-geral:cisco-ios")?.change).toBe(false);
  });

  it("roteiros de Linux: sem cirílico, sem nome proibido, todo passo com título e comando", () => {
    const texto = JSON.stringify(ROTEIROS_LINUX);
    expect(texto).not.toMatch(/[Ѐ-ӿ]/);
    expect(ROTEIROS_LINUX.filter((r) => PROIBIDO.test(JSON.stringify(r))).map((r) => r.id)).toEqual([]);
    expect(ROTEIROS_LINUX.flatMap((r) => r.passos.filter((p) => !p.titulo || !p.comando).map(() => r.id))).toEqual([]);
    expect(roteiros.filter((r) => r.kind === "linux")).toHaveLength(ROTEIROS_LINUX.length);
  });
});
