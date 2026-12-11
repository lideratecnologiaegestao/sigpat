/**
 * Endereço MAC nos formatos de cada fabricante (FR-03).
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Roda só no servidor, como a calculadora.
 */

export type FormatoMac = "cisco" | "huawei" | "hifen" | "dois-pontos" | "hp" | "simples";

/** Formato → exemplo e quem costuma usar. */
export const FORMATOS_MAC: { id: FormatoMac; modelo: string; quem: string }[] = [
  { id: "dois-pontos", modelo: "xx:xx:xx:xx:xx:xx", quem: "Linux, MikroTik, Fortinet, pfSense" },
  { id: "hifen", modelo: "xx-xx-xx-xx-xx-xx", quem: "Windows, Intelbras, TP-Link" },
  { id: "cisco", modelo: "xxxx.xxxx.xxxx", quem: "Cisco" },
  { id: "huawei", modelo: "xxxx-xxxx-xxxx", quem: "Huawei" },
  { id: "hp", modelo: "xxxxxx-xxxxxx", quem: "HPE Aruba (ProCurve)" },
  { id: "simples", modelo: "xxxxxxxxxxxx", quem: "planilhas e bancos de dados" },
];

const HEX = "[0-9a-fA-F]";
const RE_CISCO = new RegExp(`\\b${HEX}{4}\\.${HEX}{4}\\.${HEX}{4}\\b`, "g");
const RE_SEPARADO = new RegExp(`\\b${HEX}{2}([-:])${HEX}{2}(?:\\1${HEX}{2}){4}\\b`, "g");
const RE_HP = new RegExp(`\\b${HEX}{6}-${HEX}{6}\\b`, "g");
// Huawei: três grupos de quatro com hífen
const RE_HUAWEI = new RegExp(`\\b${HEX}{4}-${HEX}{4}-${HEX}{4}\\b`, "g");

/** Os 12 dígitos hexadecimais em minúsculas, ou `null`. */
export function lerMac(entrada: string): string | null {
  const s = entrada.trim();
  if (/^[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}$/i.test(s)) return s.replace(/\./g, "").toLowerCase();
  if (/^[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}$/i.test(s)) return s.replace(/-/g, "").toLowerCase();
  if (/^[0-9a-f]{2}([-:])[0-9a-f]{2}(\1[0-9a-f]{2}){4}$/i.test(s)) return s.replace(/[-:]/g, "").toLowerCase();
  if (/^[0-9a-f]{6}-[0-9a-f]{6}$/i.test(s)) return s.replace(/-/g, "").toLowerCase();
  if (/^[0-9a-f]{12}$/i.test(s)) return s.toLowerCase();
  return null;
}

export function formatarMac(hex12: string, formato: FormatoMac): string {
  const h = hex12.toLowerCase();
  const pares = h.match(/.{2}/g) ?? [];
  switch (formato) {
    case "cisco": return `${h.slice(0, 4)}.${h.slice(4, 8)}.${h.slice(8, 12)}`;
    case "huawei": return `${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}`;
    case "hifen": return pares.join("-");
    case "dois-pontos": return pares.join(":");
    case "hp": return `${h.slice(0, 6)}-${h.slice(6, 12)}`;
    default: return h;
  }
}

/** O que o MAC diz de si: individual/grupo e global/local (bits do 1º octeto). */
export function naturezaDoMac(hex12: string): { grupo: boolean; local: boolean } {
  const primeiro = parseInt(hex12.slice(0, 2), 16);
  return { grupo: (primeiro & 1) === 1, local: (primeiro & 2) === 2 };
}

export type MacAchado = { original: string; hex: string; posicao: number };

/** Acha MACs de qualquer formato comum num texto (saída de `show mac address-table`, `arp -a`…). */
export function acharMacsNoTexto(texto: string): MacAchado[] {
  const achados: MacAchado[] = [];
  const vistos = new Set<number>();
  for (const re of [RE_CISCO, RE_HUAWEI, RE_SEPARADO, RE_HP]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(texto))) {
      if (vistos.has(m.index)) continue;
      const hex = lerMac(m[0]);
      if (hex) { achados.push({ original: m[0], hex, posicao: m.index }); vistos.add(m.index); }
    }
  }
  return achados.sort((a, b) => a.posicao - b.posicao);
}

/** Linhas do texto que contêm o MAC, em qualquer formato. */
export function linhasComMac(texto: string, hex12: string): string[] {
  return texto.split(/\r?\n/).filter((linha) => acharMacsNoTexto(linha).some((m) => m.hex === hex12));
}
