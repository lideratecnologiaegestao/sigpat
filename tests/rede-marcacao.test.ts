import { describe, it, expect } from "vitest";
import { dividirLinha, lerMarcacao, lerTrechos, linksDoTexto } from "@/lib/rede/marcacao";

/** Marcação simples dos guias de aprendizado (FR-06). */
describe("marcação dos guias", () => {
  it("lê título, parágrafo, listas, código, aviso e tabela", () => {
    const blocos = lerMarcacao([
      "## Antes de começar",
      "Primeira linha",
      "continua o parágrafo.",
      "",
      "- um",
      "- dois",
      "1. passo",
      "2. outro",
      "```cisco-ios",
      "show vlan brief",
      "```",
      "> Cuidado com a porta",
      "> da conexão.",
      "| Fabricante | Comando |",
      "|---|---|",
      "| Cisco | `show int | include up` |",
    ].join("\n"));
    expect(blocos.map((b) => b.t)).toEqual(["titulo", "p", "lista", "lista", "codigo", "aviso", "tabela"]);
    expect(blocos[1]).toEqual({ t: "p", texto: "Primeira linha continua o parágrafo." });
    expect(blocos[2]).toMatchObject({ ordenada: false, itens: ["um", "dois"] });
    expect(blocos[3]).toMatchObject({ ordenada: true, itens: ["passo", "outro"] });
    expect(blocos[4]).toEqual({ t: "codigo", plataforma: "cisco-ios", texto: "show vlan brief" });
    expect(blocos[5]).toEqual({ t: "aviso", texto: "Cuidado com a porta da conexão." });
    expect(blocos[6]).toMatchObject({ cabecalho: ["Fabricante", "Comando"], linhas: [["Cisco", "`show int | include up`"]] });
  });

  it("| dentro de `código` não separa a célula", () => {
    expect(dividirLinha("| a | `x | y` | b |")).toEqual(["a", "`x | y`", "b"]);
  });

  it("bloco de código guarda o texto como está (sem ler marcação dentro)", () => {
    const [b] = lerMarcacao("```linux\n## não é título\n- nem lista\n```");
    expect(b).toEqual({ t: "codigo", plataforma: "linux", texto: "## não é título\n- nem lista" });
  });

  it("trechos: código, negrito e link para outro guia", () => {
    expect(lerTrechos("Use `df -h` **antes** — veja [[lx-disk]].")).toEqual([
      { t: "texto", texto: "Use " }, { t: "codigo", texto: "df -h" }, { t: "texto", texto: " " },
      { t: "negrito", texto: "antes" }, { t: "texto", texto: " — veja " }, { t: "link", id: "lx-disk" },
      { t: "texto", texto: "." },
    ]);
    expect(lerTrechos("`**não é negrito**`")).toEqual([{ t: "codigo", texto: "**não é negrito**" }]);
    expect(linksDoTexto("[[a]] e [[b-c]]")).toEqual(["a", "b-c"]);
  });

  it("texto com <tags> continua texto (a tela não monta HTML)", () => {
    expect(lerTrechos("<script>alert(1)</script>")).toEqual([{ t: "texto", texto: "<script>alert(1)</script>" }]);
  });
});
