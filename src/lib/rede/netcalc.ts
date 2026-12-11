/**
 * Calculadora de sub-rede IPv4 (FR-03): máscara ↔ prefixo ↔ wildcard, rede,
 * broadcast, faixa de hosts, divisão em sub-redes e "este IP está nesta rede?".
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Roda só no servidor: a tela calcula por formulário, sem enviar este código
 * ao navegador.
 */

/** IPv4 como inteiro sem sinal, ou `null`. */
export function lerIPv4(s: string): number | null {
  const m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(s);
  if (!m) return null;
  const p = m.slice(1).map(Number);
  if (p.some((x) => x > 255)) return null;
  return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3];
}

export function ipParaTexto(n: number): string {
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

export function mascaraDoPrefixo(prefixo: number): number {
  return prefixo === 0 ? 0 : (0xffffffff << (32 - prefixo)) >>> 0;
}

/** Prefixo da máscara; `null` se a máscara tem "buracos" (não é contínua). */
export function prefixoDaMascara(mascara: number): number | null {
  const inv = ~mascara >>> 0;
  if ((inv & (inv + 1)) !== 0) return null;
  let p = 0;
  for (let m = mascara; m & 0x80000000; m = (m << 1) >>> 0) p++;
  return p;
}

export type RedeLida = {
  ip: number;
  prefixo: number;
  /** Como a máscara veio: prefixo (/24), máscara (255.255.255.0), wildcard (0.0.0.255) ou nada. */
  informado: "prefixo" | "mascara" | "wildcard" | "nada";
};

/**
 * Aceita "192.168.1.10/24", "192.168.1.10 255.255.255.0", "192.168.1.10 0.0.0.255"
 * (wildcard de ACL), "192.168.1.10/255.255.255.0" ou só o endereço (vale /32).
 */
export function lerRede(entrada: string): RedeLida | { erro: string } {
  const s = entrada.trim().replace(/\s+/g, " ");
  if (!s) return { erro: "Informe um endereço, por exemplo 192.168.1.10/24." };
  const m = /^(\d{1,3}(?:\.\d{1,3}){3})(?:\s*\/\s*(\d{1,2})|[\s/]+(\d{1,3}(?:\.\d{1,3}){3}))?$/.exec(s);
  if (!m) return { erro: "Não parece um IPv4. Exemplo: 10.0.5.17/26 ou 10.0.5.17 255.255.255.192." };
  const ip = lerIPv4(m[1]);
  if (ip === null) return { erro: `Endereço inválido ${m[1]}: cada número vai de 0 a 255.` };
  if (m[2] !== undefined) {
    const p = Number(m[2]);
    if (p > 32) return { erro: "O prefixo vai de 0 a 32." };
    return { ip, prefixo: p, informado: "prefixo" };
  }
  if (m[3] !== undefined) {
    const v = lerIPv4(m[3]);
    if (v === null) return { erro: `Máscara inválida ${m[3]}.` };
    const comoMascara = prefixoDaMascara(v);
    // 0.0.0.0 só é /0 quando claramente é máscara; 255.255.255.255 é /32
    if (comoMascara !== null && (v >>> 31 === 1 || v === 0)) return { ip, prefixo: comoMascara, informado: "mascara" };
    const comoWildcard = prefixoDaMascara(~v >>> 0);
    if (comoWildcard !== null) return { ip, prefixo: comoWildcard, informado: "wildcard" };
    return { erro: `${m[3]} não é máscara nem wildcard: os uns e os zeros precisam vir em sequência.` };
  }
  return { ip, prefixo: 32, informado: "nada" };
}

export type InfoDaSubRede = {
  ip: string;
  prefixo: number;
  mascara: string;
  wildcard: string;
  rede: string;
  broadcast: string;
  primeiroHost: string;
  ultimoHost: string;
  /** Endereços utilizáveis por hosts. */
  hosts: number;
  total: number;
  tipo: string;
  /** O IP é o endereço de rede ou de broadcast (não vai numa interface). */
  ipEspecial: "rede" | "broadcast" | null;
};

export function tipoDoEndereco(n: number): string {
  const a = n >>> 24;
  const b = (n >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "privado (RFC 1918), não roteia na internet";
  if (a === 127) return "loopback — o próprio computador";
  if (a === 169 && b === 254) return "link-local (APIPA): o DHCP não respondeu";
  if (a === 100 && b >= 64 && b <= 127) return "CGNAT da operadora (100.64.0.0/10)";
  if (a >= 224 && a <= 239) return "multicast";
  if (a >= 240) return "reservado";
  if (a === 0) return "\"este host\" / não definido";
  return "público";
}

export function infoDaSubRede(ip: number, prefixo: number): InfoDaSubRede {
  const mascara = mascaraDoPrefixo(prefixo);
  const rede = (ip & mascara) >>> 0;
  const broadcast = (rede | (~mascara >>> 0)) >>> 0;
  const total = 2 ** (32 - prefixo);
  let primeiro = rede + 1;
  let ultimo = broadcast - 1;
  let hosts = Math.max(0, total - 2);
  if (prefixo === 32) {
    primeiro = ultimo = rede;
    hosts = 1;
  } else if (prefixo === 31) {
    // RFC 3021: nos enlaces ponto a ponto os dois endereços do /31 são usados
    primeiro = rede;
    ultimo = broadcast;
    hosts = 2;
  }
  return {
    ip: ipParaTexto(ip),
    prefixo,
    mascara: ipParaTexto(mascara),
    wildcard: ipParaTexto(~mascara >>> 0),
    rede: ipParaTexto(rede),
    broadcast: ipParaTexto(broadcast),
    primeiroHost: ipParaTexto(primeiro),
    ultimoHost: ipParaTexto(ultimo),
    hosts,
    total,
    tipo: tipoDoEndereco(ip),
    ipEspecial: prefixo < 31 && ip === rede ? "rede" : prefixo < 31 && ip === broadcast ? "broadcast" : null,
  };
}

export type SubRede = { rede: string; primeiro: string; ultimo: string; broadcast: string };

/** Divide a rede em sub-redes de um prefixo maior (até `limite` delas). */
export function dividirRede(ip: number, prefixo: number, novoPrefixo: number, limite = 256): SubRede[] {
  if (novoPrefixo < prefixo || novoPrefixo > 32) return [];
  const base = (ip & mascaraDoPrefixo(prefixo)) >>> 0;
  const tamanho = 2 ** (32 - novoPrefixo);
  const quantas = Math.min(limite, 2 ** (novoPrefixo - prefixo));
  const saida: SubRede[] = [];
  for (let i = 0; i < quantas; i++) {
    const info = infoDaSubRede(base + i * tamanho, novoPrefixo);
    saida.push({ rede: `${info.rede}/${novoPrefixo}`, primeiro: info.primeiroHost, ultimo: info.ultimoHost, broadcast: info.broadcast });
  }
  return saida;
}

/** Quantas sub-redes a divisão gera, sem o limite. */
export function quantasSubRedes(prefixo: number, novoPrefixo: number): number {
  return novoPrefixo < prefixo || novoPrefixo > 32 ? 0 : 2 ** (novoPrefixo - prefixo);
}

/** Menor rede (maior prefixo) que comporta a quantidade de hosts. */
export function prefixoParaHosts(hosts: number): number {
  for (let p = 30; p >= 0; p--) if (2 ** (32 - p) - 2 >= hosts) return p;
  return 0;
}

export function estaNaRede(ip: number, rede: number, prefixo: number): boolean {
  const m = mascaraDoPrefixo(prefixo);
  return ((ip & m) >>> 0) === ((rede & m) >>> 0);
}
