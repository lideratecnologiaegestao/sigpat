/**
 * Marcação simples dos guias de aprendizado (FR-06), lida em blocos para a
 * tela montar com elementos React — nunca HTML cru:
 *
 *   ## título · parágrafo · "- item" e "1. item" · ```plataforma … ``` ·
 *   `código` · **negrito** · "> aviso" · [[id-do-guia]] · | tabela | simples |
 *
 * A divisão das células da tabela segue a do original: "|" dentro de `código`
 * não separa célula.
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 */

export type Trecho =
  | { t: "texto"; texto: string }
  | { t: "codigo"; texto: string }
  | { t: "negrito"; texto: string }
  | { t: "link"; id: string };

export type Bloco =
  | { t: "titulo"; texto: string }
  | { t: "p"; texto: string }
  | { t: "lista"; ordenada: boolean; itens: string[] }
  | { t: "codigo"; plataforma: string; texto: string }
  | { t: "aviso"; texto: string }
  | { t: "tabela"; cabecalho: string[]; linhas: string[][] };

/** Linha de tabela "| a | b |" em células; "|" dentro de `código` não separa. */
export function dividirLinha(linha: string): string[] {
  const celulas: string[] = [];
  let atual = "";
  let codigo = false;
  for (const ch of linha.trim().replace(/^\|/, "").replace(/\|$/, "")) {
    if (ch === "`") codigo = !codigo;
    if (ch === "|" && !codigo) {
      celulas.push(atual.trim());
      atual = "";
    } else atual += ch;
  }
  celulas.push(atual.trim());
  return celulas;
}

const ehSeparadorDeTabela = (l: string) => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(l.trim());
const ehLinhaDeTabela = (l: string) => l.trim().startsWith("|");
const ITEM = /^\s*(?:[-*]|(\d+)[.)])\s+(.*)$/;

/** O texto do guia em blocos. */
export function lerMarcacao(corpo: string): Bloco[] {
  const linhas = corpo.replace(/\r\n?/g, "\n").split("\n");
  const blocos: Bloco[] = [];
  let paragrafo: string[] = [];
  const fecharParagrafo = () => {
    if (paragrafo.length) blocos.push({ t: "p", texto: paragrafo.join(" ") });
    paragrafo = [];
  };

  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    const cerca = linha.trim().match(/^```\s*([\w.-]*)\s*$/);
    if (cerca) {
      fecharParagrafo();
      const dentro: string[] = [];
      i++;
      while (i < linhas.length && !/^\s*```\s*$/.test(linhas[i])) dentro.push(linhas[i++]);
      blocos.push({ t: "codigo", plataforma: cerca[1] || "texto", texto: dentro.join("\n") });
      continue;
    }
    if (!linha.trim()) { fecharParagrafo(); continue; }
    const titulo = linha.match(/^#{2,3}\s+(.*)$/);
    if (titulo) { fecharParagrafo(); blocos.push({ t: "titulo", texto: titulo[1].trim() }); continue; }
    if (/^\s*>\s?/.test(linha)) {
      fecharParagrafo();
      const aviso: string[] = [];
      while (i < linhas.length && /^\s*>\s?/.test(linhas[i])) aviso.push(linhas[i++].replace(/^\s*>\s?/, ""));
      i--;
      blocos.push({ t: "aviso", texto: aviso.join(" ") });
      continue;
    }
    if (ehLinhaDeTabela(linha) && i + 1 < linhas.length && ehSeparadorDeTabela(linhas[i + 1])) {
      fecharParagrafo();
      const cabecalho = dividirLinha(linha);
      const corpoDaTabela: string[][] = [];
      i += 2;
      while (i < linhas.length && ehLinhaDeTabela(linhas[i])) corpoDaTabela.push(dividirLinha(linhas[i++]));
      i--;
      blocos.push({ t: "tabela", cabecalho, linhas: corpoDaTabela });
      continue;
    }
    const item = linha.match(ITEM);
    if (item) {
      fecharParagrafo();
      const ordenada = Boolean(item[1]);
      const itens: string[] = [];
      while (i < linhas.length) {
        const m = linhas[i].match(ITEM);
        if (m && Boolean(m[1]) === ordenada) { itens.push(m[2]); i++; continue; }
        // continuação de um item longo (linha recuada)
        if (itens.length && /^\s{2,}\S/.test(linhas[i]) && !ITEM.test(linhas[i])) {
          itens[itens.length - 1] += ` ${linhas[i].trim()}`; i++; continue;
        }
        break;
      }
      i--;
      blocos.push({ t: "lista", ordenada, itens });
      continue;
    }
    paragrafo.push(linha.trim());
  }
  fecharParagrafo();
  return blocos;
}

/** Os trechos de uma linha: `código`, **negrito** e [[link]]. Código não é interpretado por dentro. */
export function lerTrechos(texto: string): Trecho[] {
  const trechos: Trecho[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[\[([\w.-]+)\]\]/g;
  let ultimo = 0;
  for (const m of texto.matchAll(re)) {
    if (m.index > ultimo) trechos.push({ t: "texto", texto: texto.slice(ultimo, m.index) });
    if (m[1] !== undefined) trechos.push({ t: "codigo", texto: m[1] });
    else if (m[2] !== undefined) trechos.push({ t: "negrito", texto: m[2] });
    else trechos.push({ t: "link", id: m[3] });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) trechos.push({ t: "texto", texto: texto.slice(ultimo) });
  return trechos;
}

/** Os guias citados com [[id]] no texto (para conferir que todos existem). */
export function linksDoTexto(corpo: string): string[] {
  return [...corpo.matchAll(/\[\[([\w.-]+)\]\]/g)].map((m) => m[1]);
}
