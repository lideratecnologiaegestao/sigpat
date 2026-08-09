/**
 * Gera `docs/manual/` a partir do conteúdo de `src/conteudo/manual`.
 *
 * O manual tem uma fonte só. A tela lê os mesmos dados que este script
 * converte em Markdown, então não existe a versão de papel desatualizada.
 *
 *   npm run docs:manual
 */
import { mkdir, writeFile, readdir, unlink } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MANUAL, type Bloco, type Capitulo } from "../src/conteudo/manual";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const DESTINO = join(RAIZ, "docs", "manual");

const ROTULO_NOTA = { info: "Nota", atencao: "Atenção", cuidado: "Importante" } as const;

/** Barra vertical dentro de célula quebraria a tabela do Markdown. */
const celula = (t: string) => t.replace(/\|/g, "\\|");

function bloco(b: Bloco): string {
  switch (b.t) {
    case "p":
      return b.texto;
    case "lista":
      return b.itens.map((i) => `- ${i}`).join("\n");
    case "passos":
      return b.itens.map((i, k) => `${k + 1}. ${i}`).join("\n");
    case "tabela":
      return [
        `| ${b.colunas.join(" | ")} |`,
        `|${b.colunas.map(() => "---").join("|")}|`,
        ...b.linhas.map((l) => `| ${l.map(celula).join(" | ")} |`),
      ].join("\n");
    case "nota":
      return `> **${ROTULO_NOTA[b.tom]} —** ${b.texto}`;
    case "codigo":
      return ["```", b.texto, "```"].join("\n");
  }
}

function capitulo(c: Capitulo, numero: number, total: number): string {
  const partes: string[] = [
    `# ${numero}. ${c.titulo}`,
    `> ${c.resumo}`,
  ];
  if (c.requer === "contabil") {
    partes.push("> **Nota —** Capítulo do módulo contábil, que é opcional. Se ele estiver desligado, estas telas não aparecem no menu.");
  }
  partes.push(
    c.secoes.map((s) => `- [${s.titulo}](#${s.id})`).join("\n"),
    "---",
  );
  for (const s of c.secoes) {
    partes.push(`<a id="${s.id}"></a>\n\n## ${s.titulo}`);
    partes.push(...s.blocos.map(bloco));
  }
  const anterior = MANUAL[numero - 2];
  const proximo = MANUAL[numero];
  const rodape = [
    anterior ? `← [${anterior.titulo}](${arquivo(anterior, numero - 1)})` : "",
    `[Índice](README.md)`,
    proximo ? `[${proximo.titulo}](${arquivo(proximo, numero + 1)}) →` : "",
  ].filter(Boolean).join(" · ");
  partes.push("---", `${rodape}\n\n*Capítulo ${numero} de ${total} — Manual do SIGPAT*`);
  return `${partes.join("\n\n")}\n`;
}

const arquivo = (c: Capitulo, numero: number) => `${String(numero).padStart(2, "0")}-${c.slug}.md`;

function indice(): string {
  const linhas = MANUAL.map((c, i) => `| ${i + 1} | [${c.titulo}](${arquivo(c, i + 1)}) | ${c.resumo} |`);
  return [
    "# Manual do SIGPAT",
    "> Como usar o sistema, do primeiro acesso à prestação de contas. Escrito para quem opera, não para quem programa.",
    "Este manual também está **dentro do sistema**, no menu **Ajuda › Manual do sistema**. Os dois saem do mesmo conteúdo — não há versão desatualizada.",
    "| # | Capítulo | Assunto |",
    "|---|----------|---------|",
    ...linhas,
    "---",
    "Para ler ou imprimir tudo de uma vez, use [MANUAL-COMPLETO.md](MANUAL-COMPLETO.md).",
    "*Gerado por `npm run docs:manual` a partir de `src/conteudo/manual`. Não edite os arquivos desta pasta à mão — a próxima geração os sobrescreve.*",
  ].join("\n\n") + "\n";
}

function completo(): string {
  const partes: string[] = [
    "# Manual do SIGPAT — completo",
    "> Todos os capítulos em um arquivo só, para leitura corrida ou impressão.",
    MANUAL.map((c, i) => `${i + 1}. **${c.titulo}** — ${c.resumo}`).join("\n"),
  ];
  for (const [i, c] of MANUAL.entries()) {
    partes.push("---", `# ${i + 1}. ${c.titulo}`, `> ${c.resumo}`);
    for (const s of c.secoes) {
      partes.push(`## ${s.titulo}`);
      partes.push(...s.blocos.map(bloco));
    }
  }
  partes.push("---", "*Gerado por `npm run docs:manual`. SIGPAT — Lidera Tecnologia e Gestão.*");
  return `${partes.join("\n\n")}\n`;
}

async function main() {
  await mkdir(DESTINO, { recursive: true });

  // Capítulo removido não pode ficar para trás como arquivo órfão.
  for (const f of await readdir(DESTINO).catch(() => [])) {
    if (f.endsWith(".md")) await unlink(join(DESTINO, f));
  }

  const escritos: string[] = [];
  for (const [i, c] of MANUAL.entries()) {
    const nome = arquivo(c, i + 1);
    await writeFile(join(DESTINO, nome), capitulo(c, i + 1, MANUAL.length), "utf8");
    escritos.push(nome);
  }
  await writeFile(join(DESTINO, "README.md"), indice(), "utf8");
  await writeFile(join(DESTINO, "MANUAL-COMPLETO.md"), completo(), "utf8");

  const secoes = MANUAL.reduce((n, c) => n + c.secoes.length, 0);
  console.log(`docs/manual/ — ${escritos.length} capítulos, ${secoes} seções, + README.md e MANUAL-COMPLETO.md`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
