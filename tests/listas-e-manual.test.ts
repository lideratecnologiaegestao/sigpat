import { describe, it, expect } from "vitest";
import { codigoDe } from "@/modules/tipos";
import { MANUAL, partirInline } from "@/conteudo/manual";
import { NAV_GROUPS } from "@/components/nav-items";
import { ABAS_CONTABEIS } from "@/app/(app)/contabil/layout";

describe("código a partir do rótulo", () => {
  it("tira os acentos em vez de trocá-los por separador", () => {
    // O bug que motivou o teste: um intervalo de marcas combinantes escrito à
    // mão gerava `l_der_de_c_lula` — os caracteres são invisíveis no editor e
    // não sobrevivem a uma cópia entre ferramentas.
    expect(codigoDe("Líder de célula")).toBe("lider_de_celula");
    expect(codigoDe("Diácono")).toBe("diacono");
    expect(codigoDe("Manutenção Preventiva")).toBe("manutencao_preventiva");
    expect(codigoDe("Ação")).toBe("acao");
  });

  it("junta separadores e não deixa sobra nas pontas", () => {
    expect(codigoDe("  Líder   da   Mídia  ")).toBe("lider_da_midia");
    expect(codigoDe("A/B — C")).toBe("a_b_c");
    expect(codigoDe("!!!")).toBe("tipo");
    expect(codigoDe("")).toBe("tipo");
  });

  it("limita o tamanho da coluna", () => {
    expect(codigoDe("x".repeat(200))).toHaveLength(64);
  });

  it("é estável: o mesmo rótulo dá sempre o mesmo código", () => {
    expect(codigoDe("Pastor")).toBe(codigoDe("pastor"));
    expect(codigoDe("Pastor")).toBe(codigoDe("  PASTOR "));
  });
});

describe("marcação do manual", () => {
  it("separa negrito e literal do texto corrido", () => {
    expect(partirInline("um **dois** três")).toEqual([
      { tipo: "texto", valor: "um " },
      { tipo: "negrito", valor: "dois" },
      { tipo: "texto", valor: " três" },
    ]);
    expect(partirInline("veja `npm run dev`")).toEqual([
      { tipo: "texto", valor: "veja " },
      { tipo: "codigo", valor: "npm run dev" },
    ]);
  });

  it("devolve o texto inteiro quando não há marcação", () => {
    expect(partirInline("sem marcação")).toEqual([{ tipo: "texto", valor: "sem marcação" }]);
  });

  it("não perde caracteres", () => {
    const texto = "**a** b `c` d **e**";
    expect(partirInline(texto).map((p) => p.valor).join("")).toBe("a b c d e");
  });
});

describe("integridade do manual", () => {
  it("não repete slug de capítulo", () => {
    const slugs = MANUAL.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("não repete âncora dentro do capítulo", () => {
    for (const c of MANUAL) {
      const ids = c.secoes.map((s) => s.id);
      expect(new Set(ids).size, `capítulo ${c.slug}`).toBe(ids.length);
    }
  });

  it("todo capítulo tem resumo e ao menos uma seção com conteúdo", () => {
    for (const c of MANUAL) {
      expect(c.resumo.length, c.slug).toBeGreaterThan(10);
      expect(c.secoes.length, c.slug).toBeGreaterThan(0);
      for (const s of c.secoes) expect(s.blocos.length, `${c.slug}/${s.id}`).toBeGreaterThan(0);
    }
  });

  it("nenhuma tabela tem linha com número de colunas diferente do cabeçalho", () => {
    for (const c of MANUAL) {
      for (const s of c.secoes) {
        for (const b of s.blocos) {
          if (b.t !== "tabela") continue;
          for (const linha of b.linhas) {
            expect(linha.length, `${c.slug}/${s.id}`).toBe(b.colunas.length);
          }
        }
      }
    }
  });

  /**
   * O manual guia por caminho de menu — "Configurações › Backups". Renomear um
   * item da barra lateral e esquecer o manual transforma a instrução em caça ao
   * tesouro, e é o tipo de erro que ninguém percebe até alguém tentar seguir.
   */
  it("todo caminho de menu citado existe com esse nome", () => {
    const textoDe = MANUAL.flatMap((c) => c.secoes.flatMap((s) => s.blocos.flatMap((b) =>
      b.t === "p" || b.t === "nota" ? [b.texto]
        : b.t === "lista" || b.t === "passos" ? b.itens
          : b.t === "tabela" ? b.linhas.flat()
            : [])));

    const rotulos = new Set(NAV_GROUPS.flatMap((g) => g.itens.map((i) => i.label)));
    const grupos = new Map(
      NAV_GROUPS
        // Nome que é grupo e também item — "Relatórios" — deixa o caminho
        // ambíguo entre "grupo › item" e "tela › botão". Aí o teste se cala,
        // em vez de reprovar uma frase correta.
        .filter((g) => g.titulo && !rotulos.has(g.titulo))
        .map((g) => [g.titulo, new Set(g.itens.map((i) => i.label))]),
    );
    // o módulo contábil tem a própria barra de abas, e o manual guia por ela
    for (const aba of ABAS_CONTABEIS) grupos.get("Contabilidade")?.add(aba.label);

    for (const texto of textoDe) {
      for (const [, caminho] of texto.matchAll(/\*\*([^*]*›[^*]*)\*\*/g)) {
        const [grupo, item] = caminho.split("›").map((p) => p.trim());
        const itens = grupos.get(grupo);
        // caminho que não começa num grupo do menu descreve tela dentro de
        // tela ("Bens móveis › Etiquetas") — esses o teste não julga
        if (!itens) continue;
        expect(itens.has(item), `"${caminho}" — ${grupo} não tem item "${item}"`).toBe(true);
      }
    }
  });

  it("não deixa marcação de negrito aberta", () => {
    for (const c of MANUAL) {
      for (const s of c.secoes) {
        for (const b of s.blocos) {
          const textos = b.t === "p" || b.t === "nota" ? [b.texto]
            : b.t === "lista" || b.t === "passos" ? b.itens
              : b.t === "tabela" ? b.linhas.flat()
                : [];
          for (const t of textos) {
            const asteriscos = (t.match(/\*\*/g) ?? []).length;
            expect(asteriscos % 2, `${c.slug}/${s.id}: ${t.slice(0, 40)}`).toBe(0);
          }
        }
      }
    }
  });
});
