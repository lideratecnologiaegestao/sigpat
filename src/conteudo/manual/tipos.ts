/**
 * Manual do usuário — estrutura do conteúdo.
 *
 * O manual é escrito **uma vez** aqui e sai em dois lugares: nas telas de
 * `/manual` e nos arquivos de `docs/manual/*.md`, gerados por
 * `npm run docs:manual`. Escrever em Markdown e converter na tela exigiria um
 * interpretador; escrever em dados e gerar o Markdown não exige nada e mantém
 * os dois lados sempre iguais.
 *
 * No texto valem duas marcações, e só elas: `**negrito**` e `` `literal` ``.
 */
export type Bloco =
  | { t: "p"; texto: string }
  | { t: "lista"; itens: string[] }
  /** Numerada — use quando a ordem importa de verdade. */
  | { t: "passos"; itens: string[] }
  | { t: "tabela"; colunas: string[]; linhas: string[][] }
  | { t: "nota"; tom: "info" | "atencao" | "cuidado"; texto: string }
  | { t: "codigo"; texto: string };

export type Secao = {
  titulo: string;
  /** Âncora estável — o índice lateral e o Markdown apontam para ela. */
  id: string;
  blocos: Bloco[];
};

export type Capitulo = {
  slug: string;
  titulo: string;
  /** Uma linha, mostrada no índice e no card do capítulo. */
  resumo: string;
  /** Capítulo de módulo opcional: some do menu quando o módulo está desligado. */
  requer?: "contabil";
  secoes: Secao[];
};

/** Marcação inline dividida em pedaços — a tela vira JSX, o gerador vira Markdown. */
export type Pedaco = { tipo: "texto" | "negrito" | "codigo"; valor: string };

export function partirInline(texto: string): Pedaco[] {
  const saida: Pedaco[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) saida.push({ tipo: "texto", valor: texto.slice(ultimo, m.index) });
    saida.push(m[1] != null ? { tipo: "negrito", valor: m[1] } : { tipo: "codigo", valor: m[2] });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) saida.push({ tipo: "texto", valor: texto.slice(ultimo) });
  return saida;
}
