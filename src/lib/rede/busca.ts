/**
 * Busca do guia de comandos (FR-04): índice em memória que entende radical em
 * português, apelidos ("matar processo" → kill), erro de digitação e pesos
 * por campo (título e comando pesam mais que a descrição).
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Roda só no servidor: o server component monta o índice uma vez e o
 * navegador recebe só os resultados.
 */
import { CONCEITOS, PALAVRAS_FRACAS, STOP_WORDS } from "./busca-dicionario";

export interface CampoDeBusca {
  texto: string;
  peso: number;
}

export interface DocDeBusca<T> {
  id: string;
  campos: CampoDeBusca[];
  dado: T;
  /** Bônus fixo, multiplicativo (0.1 = +10%): comandos básicos, favoritos. */
  bonus?: number;
}

export interface AcertoDeBusca<T> {
  id: string;
  doc: T;
  pontos: number;
  /** Nem todas as palavras da consulta casaram; vem depois dos acertos completos. */
  parcial: boolean;
}

export interface OpcoesDeBusca<T> {
  /** Padrão: 50. */
  limite?: number;
  /** Só considera os documentos aceitos (plataforma, categoria…). */
  filtro?: (dado: T) => boolean;
  /** Incluir os acertos parciais depois dos completos. Padrão: sim. */
  parciais?: boolean;
}

// ---------------------------------------------------------------------------
// Texto: normalização, palavras e radical
// ---------------------------------------------------------------------------

const NAO_ASCII = /[\u0080-\uffff]/;
const ACENTOS = /[\u0300-\u036f]/g;

/** Minúscula, sem acento e com espaços únicos: "Serviço" → "servico". */
export function normalizar(s: string): string {
  const sem = NAO_ASCII.test(s) ? s.normalize("NFD").replace(ACENTOS, "") : s;
  return sem.toLowerCase().replace(/\s+/g, " ").trim();
}

const SEPARADORES = /[\s,;()"'«»!?<>{}[\]`*]+/;
const BORDAS = /^[.:\-—–]+|[.:\-—–]+$/g;
const PARTES = /[\/\-_.:|=@#+~$%^&\\]+/;
const TEM_PARTE = /[\/\-_.:|=@#+~$%^&\\]/;
const BORDA = new Set([".", ":", "-", "\u2014", "\u2013"]);

/**
 * Palavras do texto, sem repetir. Palavra composta entra inteira e em partes:
 * "nginx.service" → "nginx.service", "nginx", "service".
 */
export function tokenizar(s: string): string[] {
  return tokensDoNormalizado(normalizar(s));
}

function tokensDoNormalizado(n: string): string[] {
  const out = new Set<string>();
  for (const t of n.split(SEPARADORES)) {
    if (!t) continue;
    const limpo = BORDA.has(t[0]) || BORDA.has(t[t.length - 1]) ? t.replace(BORDAS, "") : t;
    if (limpo) out.add(limpo);
    if (TEM_PARTE.test(t)) for (const p of t.split(PARTES)) if (p && p !== limpo) out.add(p);
  }
  return [...out];
}

/** Palavras da consulta, na ordem em que foram digitadas. */
function palavrasDaConsulta(consulta: string): string[] {
  const out: string[] = [];
  for (const t of normalizar(consulta).split(SEPARADORES)) {
    const limpo = t.replace(BORDAS, "");
    if (limpo && !out.includes(limpo)) out.push(limpo);
  }
  return out;
}

const MINIMO = 3;
const corta = (p: string, sufixo: string): boolean => p.endsWith(sufixo) && p.length - sufixo.length >= MINIMO;

const GRAU = ["zinho", "zinha", "issimo", "issima", "inho", "inha", "zao", "zona"];
const DERIVACAO = ["amento", "imento", "idade", "idao", "acao", "icao", "agem"];
const VERBAIS = [
  "aram", "eram", "iram", "ando", "endo", "indo", "ado", "ada", "ido", "ida",
  "ar", "er", "ir", "ou", "am", "em", "ei", "eu", "iu",
];
const VOGAL = /[aeiou]/;

function singular(p: string): string {
  if (/(oes|aes|aos)$/.test(p) && p.length > 4) return p.slice(0, -3) + "ao";
  if (/[aeou]is$/.test(p)) return p.slice(0, -2) + "l";
  if (/[eiou]ns$/.test(p)) return p.slice(0, -2) + "m";
  if (/[rzsl]es$/.test(p) && p.length - 2 >= MINIMO) return p.slice(0, -2);
  if (p.endsWith("s") && !/[siu]s$/.test(p)) return p.slice(0, -1);
  return p;
}

/**
 * Radical leve para português (palavras só de letras, com 4 ou mais): tira
 * plural, -mente, diminutivo/aumentativo, derivações comuns (-ção, -mento,
 * -agem, -dade), terminações verbais e a vogal final de gênero. Não busca a
 * raiz exata, só que formas próximas caiam no mesmo radical:
 * "reiniciando", "reiniciar", "reinicia" → "reinici".
 */
export function radical(palavra: string): string {
  return radicalDoNormalizado(normalizar(palavra));
}

function radicalDoNormalizado(palavra: string): string {
  let p = palavra;
  if (p.length < 4 || !/^[a-z]+$/.test(p)) return p;
  p = singular(p);
  if (corta(p, "mente")) p = p.slice(0, -5);
  for (const s of GRAU) if (corta(p, s)) return p.slice(0, -s.length);
  for (const s of DERIVACAO) if (corta(p, s)) return p.slice(0, -s.length);
  for (const s of VERBAIS) if (corta(p, s) && VOGAL.test(p.slice(0, -s.length))) return p.slice(0, -s.length);
  if (/[aeo]$/.test(p) && p.length > MINIMO) return p.slice(0, -1);
  return p;
}

/** Quantos erros de digitação se aceitam numa palavra deste tamanho. */
export function tolerancia(tamanho: number): number {
  return tamanho < 4 ? 0 : tamanho <= 7 ? 1 : 2;
}

/**
 * Distância de Damerau-Levenshtein (troca de vizinhas conta 1). Para assim
 * que passa do limite e devolve `limite + 1`.
 */
export function distancia(a: string, b: string, limite: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  const m = b.length;
  let antes2: number[] = new Array<number>(m + 1).fill(0);
  let antes: number[] = Array.from({ length: m + 1 }, (_, j) => j);
  let agora: number[] = new Array<number>(m + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    agora[0] = i;
    let menor = i;
    for (let j = 1; j <= m; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(antes[j] + 1, agora[j - 1] + 1, antes[j - 1] + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, antes2[j - 2] + 1);
      agora[j] = v;
      if (v < menor) menor = v;
    }
    if (menor > limite) return limite + 1;
    [antes2, antes, agora] = [antes, agora, antes2];
  }
  return Math.min(antes[m], limite + 1);
}

/**
 * Filtro barato antes da distância: tamanho dentro da tolerância e o começo
 * parecido (erro de digitação raramente troca as duas primeiras letras de uma vez).
 */
function podeSerErro(a: string, b: string, tol: number): boolean {
  if (Math.abs(a.length - b.length) > tol) return false;
  return a[0] === b[0] || a[1] === b[1] || a[0] === b[1] || a[1] === b[0];
}

function prefixoComum(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a[i] === b[i]) i++;
  return i;
}

// ---------------------------------------------------------------------------
// Dicionário preparado
// ---------------------------------------------------------------------------

interface ParteDaChave {
  texto: string;
  rad: string;
}

interface Conceito {
  chave: string;
  partes: ParteDaChave[];
  termos: string[];
}

const STOP = new Set([...STOP_WORDS].map(normalizar));

const TODOS: Conceito[] = CONCEITOS.map(([chave, termos]) => {
  const partes = normalizar(chave).split(" ").filter((p) => p && !STOP.has(p)).map((texto) => ({ texto, rad: radical(texto) }));
  return { chave: normalizar(chave), partes, termos: termos.map(normalizar) };
}).filter((c) => c.partes.length > 0);

const SIMPLES = TODOS.filter((c) => c.partes.length === 1);
/** Os de mais palavras primeiro: "travamento de tabela" ganha de "tabela". */
const COMPOSTOS = TODOS.filter((c) => c.partes.length > 1).sort((a, b) => b.partes.length - a.partes.length);

/** Termo técnico → palavras das chaves que o citam ("restart" → "reiniciar"). */
const REVERSO = new Map<string, string[]>();
for (const c of SIMPLES) {
  for (const t of c.termos) {
    const lista = REVERSO.get(t);
    if (lista) lista.push(c.partes[0].texto);
    else REVERSO.set(t, [c.partes[0].texto]);
  }
}

const FRACAS = new Set(PALAVRAS_FRACAS.map((p) => radical(p)));
const ehFraca = (palavra: string): boolean => FRACAS.has(radical(palavra));

function casaParte(palavra: string, rad: string, parte: ParteDaChave): boolean {
  if (palavra === parte.texto) return true;
  if (rad.length >= MINIMO && rad === parte.rad) return true;
  return parte.rad.length >= 5 && palavra.startsWith(parte.rad) && palavra.length <= parte.rad.length + 6;
}

const PESO_CONCEITO = 0.85;
const PESO_CONCEITO_DIGITADO_ERRADO = 0.75;
const PESO_COMPOSTO = 0.95;
const PESO_PALAVRA_DO_COMPOSTO = 0.8;
const PESO_FRACA = 0.4;
const PESO_PARCIAL = 1 / 3;
const BONUS_FRASE = 15;

/** Termos para uma palavra da consulta: ela mesma, os conceitos e o caminho de volta. */
function expandir(palavra: string): Map<string, number> {
  const termos = new Map<string, number>([[palavra, 1]]);
  const rad = radicalDoNormalizado(palavra);
  const achados = SIMPLES.filter((c) => casaParte(palavra, rad, c.partes[0]));
  if (!achados.length && palavra.length >= 5) {
    const tol = tolerancia(palavra.length);
    for (const c of SIMPLES) {
      const chave = c.partes[0].texto;
      if (chave.length >= 4 && distancia(palavra, chave, tol) <= tol) achados.push(c);
    }
    for (const c of achados) for (const t of c.termos) if (!termos.has(t)) termos.set(t, PESO_CONCEITO_DIGITADO_ERRADO);
  } else {
    for (const c of achados) for (const t of c.termos) if (!termos.has(t)) termos.set(t, PESO_CONCEITO);
  }
  for (const chave of REVERSO.get(palavra) ?? []) if (!termos.has(chave)) termos.set(chave, PESO_CONCEITO);
  return termos;
}

interface ParteDaConsulta {
  texto: string;
  termos: Map<string, number>;
  /** As palavras que o usuário digitou: só elas passam pela tolerância a erro e pelo trecho. */
  digitadas: Set<string>;
  fraca: boolean;
}

/** Junta palavras em conceitos compostos ("matar processo") e expande cada parte. */
function interpretar(palavras: string[]): ParteDaConsulta[] {
  const rads = palavras.map(radicalDoNormalizado);
  const out: ParteDaConsulta[] = [];
  for (let i = 0; i < palavras.length; i++) {
    const composto = COMPOSTOS.find((c) => i + c.partes.length <= palavras.length
      && c.partes.every((p, k) => casaParte(palavras[i + k], rads[i + k], p)));
    if (composto) {
      const n = composto.partes.length;
      const termos = new Map<string, number>();
      for (const t of composto.termos) termos.set(t, PESO_COMPOSTO);
      for (let k = 0; k < n; k++) {
        for (const [t, w] of expandir(palavras[i + k])) if (!termos.has(t)) termos.set(t, w * PESO_PALAVRA_DO_COMPOSTO);
      }
      out.push({ texto: palavras.slice(i, i + n).join(" "), termos, digitadas: new Set(palavras.slice(i, i + n)), fraca: false });
      i += n - 1;
      continue;
    }
    out.push({ texto: palavras[i], termos: expandir(palavras[i]), digitadas: new Set([palavras[i]]), fraca: ehFraca(palavras[i]) });
  }
  if (out.length && out.every((p) => p.fraca)) for (const p of out) p.fraca = false;
  return out;
}

/** Como a consulta foi entendida, para mostrar debaixo da caixa de busca. */
export function explicarConsulta(consulta: string): string[] {
  const palavras = palavrasDaConsulta(consulta).filter((p) => !STOP.has(p));
  return interpretar(palavras)
    .map((p) => ({ texto: p.texto, extras: [...p.termos.keys()].filter((t) => !p.texto.split(" ").includes(t)) }))
    .filter((p) => p.extras.length > 0)
    .map((p) => `${p.texto} → ${p.extras.slice(0, 5).join(", ")}`);
}

// ---------------------------------------------------------------------------
// Índice
// ---------------------------------------------------------------------------

interface Vocabulo {
  palavra: string;
  rad: string;
  /** Documentos onde aparece e o maior peso de campo em cada um. */
  docs: number[];
  pesos: number[];
}

interface DocPreparado<T> {
  doc: DocDeBusca<T>;
  campos: { texto: string; peso: number }[];
}

const PONTOS = { exato: 10, radical: 9, prefixo: 7, radicalParecido: 6, digitacao: 5, trecho: 3 } as const;
const MAX_CACHE = 2000;

export class IndiceDeBusca<T> {
  private readonly docs: DocPreparado<T>[];
  private readonly vocab = new Map<string, Vocabulo>();
  /** Vocabulário em ordem alfabética, para achar prefixo por busca binária. */
  private readonly lista: Vocabulo[];
  private readonly porRadical = new Map<string, Vocabulo[]>();
  private readonly cache = new Map<string, Map<Vocabulo, number>>();

  constructor(docs: DocDeBusca<T>[]) {
    this.docs = docs.map((doc) => ({
      doc,
      campos: doc.campos.filter((c) => c.texto).map((c) => ({ texto: normalizar(c.texto), peso: c.peso })),
    }));
    this.docs.forEach((d, i) => {
      for (const c of d.campos) {
        for (const t of tokensDoNormalizado(c.texto)) {
          if (t.length > 40) continue;
          let v = this.vocab.get(t);
          if (!v) {
            v = { palavra: t, rad: radicalDoNormalizado(t), docs: [], pesos: [] };
            this.vocab.set(t, v);
            const mesmo = this.porRadical.get(v.rad);
            if (mesmo) mesmo.push(v);
            else this.porRadical.set(v.rad, [v]);
          }
          const ultimo = v.docs.length - 1;
          if (ultimo >= 0 && v.docs[ultimo] === i) v.pesos[ultimo] = Math.max(v.pesos[ultimo], c.peso);
          else {
            v.docs.push(i);
            v.pesos.push(c.peso);
          }
        }
      }
    });
    this.lista = [...this.vocab.values()].sort((a, b) => (a.palavra < b.palavra ? -1 : a.palavra > b.palavra ? 1 : 0));
  }

  /** Palavras do índice que começam com `prefixo` (busca binária na lista ordenada). */
  private comPrefixo(prefixo: string): Vocabulo[] {
    let lo = 0;
    let hi = this.lista.length;
    while (lo < hi) {
      const meio = (lo + hi) >>> 1;
      if (this.lista[meio].palavra < prefixo) lo = meio + 1;
      else hi = meio;
    }
    const out: Vocabulo[] = [];
    for (let i = lo; i < this.lista.length && this.lista[i].palavra.startsWith(prefixo); i++) out.push(this.lista[i]);
    return out;
  }

  get tamanho(): number {
    return this.docs.length;
  }

  /**
   * Pontos (0–10) de cada palavra do índice para um termo, guardados em cache.
   * Exato, mesmo radical e prefixo saem dos mapas. Radical parecido, erro de
   * digitação e trecho pedem varrer o vocabulário: só para o que o usuário
   * digitou (`amplo`), não para os termos que vieram do dicionário.
   */
  private pontosDoTermo(termo: string, amplo: boolean): Map<Vocabulo, number> {
    const chave = (amplo ? "+" : "-") + termo;
    const guardado = this.cache.get(chave);
    if (guardado) return guardado;
    const res = new Map<Vocabulo, number>();
    const exato = this.vocab.get(termo);
    if (exato) res.set(exato, PONTOS.exato);
    // Comando curto (ls, cd, rm, ip, df) só casa exato.
    if (termo.length > 2) {
      const rad = radicalDoNormalizado(termo);
      if (rad.length >= MINIMO) for (const v of this.porRadical.get(rad) ?? []) if (!res.has(v)) res.set(v, PONTOS.radical);
      for (const v of this.comPrefixo(termo)) if (!res.has(v)) res.set(v, PONTOS.prefixo);
      if (amplo) {
        const tol = tolerancia(termo.length);
        for (const v of this.lista) {
          if (res.has(v)) continue;
          let s = 0;
          if (rad.length >= 4 && v.rad.length >= 4) {
            const cp = prefixoComum(v.rad, rad);
            if (cp >= 4 && cp >= Math.min(v.rad.length, rad.length) - 1) s = PONTOS.radicalParecido;
          }
          if (!s && tol && podeSerErro(v.palavra, termo, tol) && distancia(v.palavra, termo, tol) <= tol) s = PONTOS.digitacao;
          if (!s && v.palavra.length > termo.length && v.palavra.includes(termo)) s = PONTOS.trecho;
          if (s) res.set(v, s);
        }
      }
    }
    if (this.cache.size > MAX_CACHE) this.cache.clear();
    this.cache.set(chave, res);
    return res;
  }

  /** Melhor pontuação de cada documento para uma parte da consulta (já com o peso do campo). */
  private pontuarParte(parte: ParteDaConsulta, aceito: boolean[] | null): Float64Array {
    const porVocabulo = new Map<Vocabulo, number>();
    for (const [termo, peso] of parte.termos) {
      for (const [v, s] of this.pontosDoTermo(termo, parte.digitadas.has(termo))) {
        const p = s * peso;
        if (p > (porVocabulo.get(v) ?? 0)) porVocabulo.set(v, p);
      }
    }
    const pontos = new Float64Array(this.docs.length);
    for (const [v, s] of porVocabulo) {
      for (let k = 0; k < v.docs.length; k++) {
        const d = v.docs[k];
        if (aceito && !aceito[d]) continue;
        const p = s * v.pesos[k];
        if (p > pontos[d]) pontos[d] = p;
      }
    }
    return pontos;
  }

  buscar(consulta: string, opcoes: OpcoesDeBusca<T> = {}): AcertoDeBusca<T>[] {
    const limite = opcoes.limite ?? 50;
    const digitadas = palavrasDaConsulta(consulta);
    const palavras = digitadas.filter((p) => !STOP.has(p));
    if (!palavras.length || limite <= 0) return [];

    const partes = interpretar(palavras);
    const filtro = opcoes.filtro;
    const aceito = filtro ? this.docs.map((d) => filtro(d.doc.dado)) : null;
    const candidatos = aceito ? aceito.filter(Boolean).length : this.docs.length;
    const pontos = partes.map((p) => this.pontuarParte(p, aceito));

    // Palavra rara pesa mais que palavra comum: em "reiniciar servidor", o que decide é "reiniciar".
    const idf = pontos.map((arr) => {
      let df = 0;
      for (const v of arr) if (v > 0) df++;
      return 1 + Math.log((candidatos + 1) / (df + 1));
    });
    const media = idf.reduce((a, b) => a + b, 0) / idf.length;
    const fortes = partes.filter((p) => !p.fraca).length;
    const frases = palavras.length > 1
      ? [...new Set([digitadas.join(" "), palavras.join(" ")])]
      : [];

    const completos: AcertoDeBusca<T>[] = [];
    const parciais: AcertoDeBusca<T>[] = [];
    for (let d = 0; d < this.docs.length; d++) {
      let total = 0;
      let casadas = 0;
      for (let i = 0; i < partes.length; i++) {
        const s = pontos[i][d];
        if (s <= 0) continue;
        if (!partes[i].fraca) casadas++;
        total += (partes[i].fraca ? s * PESO_FRACA : s) * (idf[i] / media);
      }
      if (total <= 0 || casadas === 0) continue;
      const { doc, campos } = this.docs[d];
      for (const c of campos) if (frases.some((f) => c.texto.includes(f))) total += BONUS_FRASE * c.peso;
      if (doc.bonus) total *= 1 + doc.bonus;
      if (casadas === fortes) completos.push({ id: doc.id, doc: doc.dado, pontos: total, parcial: false });
      else parciais.push({ id: doc.id, doc: doc.dado, pontos: total * PESO_PARCIAL, parcial: true });
    }
    completos.sort((a, b) => b.pontos - a.pontos);
    if (opcoes.parciais === false) return completos.slice(0, limite);
    parciais.sort((a, b) => b.pontos - a.pontos);
    return [...completos, ...parciais].slice(0, limite);
  }
}
