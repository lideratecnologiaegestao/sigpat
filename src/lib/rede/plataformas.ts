/**
 * Plataformas de rede que o SIGPAT reconhece (FR-02, docs/16 §17).
 *
 * O catálogo segue o parque brasileiro (decisão de 10/12/2026): os fabricantes
 * que mais aparecem em prefeituras e câmaras, mais Linux e um genérico. O guia
 * de comandos (FR-05) usa estes mesmos códigos.
 */

export type Protocolo = "ssh" | "telnet" | "serial";
export const PROTOCOLOS: readonly Protocolo[] = ["ssh", "telnet", "serial"];

export type Plataforma = { id: string; nome: string; fabricante: string };

export const PLATAFORMAS: readonly Plataforma[] = [
  { id: "cisco-ios", nome: "Cisco IOS / IOS-XE", fabricante: "Cisco" },
  { id: "cisco-nxos", nome: "Cisco NX-OS", fabricante: "Cisco" },
  { id: "cisco-sb", nome: "Cisco Business (SG / CBS)", fabricante: "Cisco" },
  { id: "aruba-os", nome: "HPE Aruba (ArubaOS-Switch / ProCurve)", fabricante: "HPE Aruba" },
  { id: "aruba-cx", nome: "HPE Aruba CX", fabricante: "HPE Aruba" },
  { id: "huawei-vrp", nome: "Huawei (VRP)", fabricante: "Huawei" },
  { id: "intelbras", nome: "Intelbras", fabricante: "Intelbras" },
  { id: "tplink", nome: "TP-Link (JetStream / Omada)", fabricante: "TP-Link" },
  { id: "mikrotik", nome: "MikroTik (RouterOS)", fabricante: "MikroTik" },
  { id: "fortinet", nome: "Fortinet (FortiGate)", fabricante: "Fortinet" },
  { id: "pfsense", nome: "pfSense / OPNsense", fabricante: "Netgate / Deciso" },
  { id: "linux", nome: "Servidor Linux", fabricante: "—" },
  { id: "generico", nome: "Outro (SSH genérico)", fabricante: "—" },
];

const IDS = new Set(PLATAFORMAS.map((p) => p.id));

export function ehPlataforma(id: string): boolean {
  return IDS.has(id);
}

export function nomeDaPlataforma(id: string): string {
  return PLATAFORMAS.find((p) => p.id === id)?.nome ?? id;
}

/** Porta padrão de cada protocolo; a serial não tem porta de rede. */
export function portaPadrao(protocolo: Protocolo): number | null {
  return protocolo === "ssh" ? 22 : protocolo === "telnet" ? 23 : null;
}

export const VELOCIDADES_SERIAIS = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200] as const;

/**
 * Códigos do NetAdminDesk que não têm par aqui. Os equipamentos vêm como
 * "Outro" e a linha avisa, para o técnico escolher depois.
 */
const DO_NETADMINDESK: Record<string, string> = {
  "cisco-ios": "cisco-ios", "cisco-sg300": "cisco-sb", "hp-procurve": "aruba-os",
  tplink: "tplink", linux: "linux", "generic-ssh": "generico",
};

/**
 * Reconhece a plataforma a partir do que veio no arquivo: o código exato, o
 * código do NetAdminDesk ou o nome do fabricante solto ("switch HP 2530").
 * Devolve `null` quando não reconhece — quem chama decide o aviso.
 */
export function reconhecerPlataforma(texto: string): string | null {
  const t = texto.trim().toLowerCase();
  if (!t) return null;
  if (IDS.has(t)) return t;
  if (DO_NETADMINDESK[t]) return DO_NETADMINDESK[t];
  const porNome = PLATAFORMAS.find((p) => p.nome.toLowerCase() === t);
  if (porNome) return porNome.id;
  // Fabricante pelo nome primeiro: "Intelbras SG 2404" não é um Cisco SG.
  if (/intelbras/.test(t)) return "intelbras";
  if (/huawei|\bvrp\b/.test(t)) return "huawei-vrp";
  if (/tp-?link|omada|jetstream/.test(t)) return "tplink";
  if (/mikrotik|routeros|routerboard|\bccr\b|\bcrs\b/.test(t)) return "mikrotik";
  if (/forti/.test(t)) return "fortinet";
  if (/pfsense|opnsense/.test(t)) return "pfsense";
  if (/linux|debian|ubuntu|centos|rocky|alma|red ?hat|rhel|suse/.test(t)) return "linux";
  if (/nx-?os|nexus/.test(t)) return "cisco-nxos";
  if (/\bsg\s?\d{3}|\bcbs\s?\d{3}|cisco business|small business/.test(t)) return "cisco-sb";
  if (/cisco|ios-?xe|catalyst/.test(t)) return "cisco-ios";
  if (/aruba.*cx|\bcx\s?\d{4}/.test(t)) return "aruba-cx";
  if (/\bhpe?\b|procurve|aruba|arubaos/.test(t)) return "aruba-os";
  if (/gen[eé]ric|outro|other/.test(t)) return "generico";
  return null;
}
