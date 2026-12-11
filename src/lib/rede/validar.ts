import { ehPlataforma, portaPadrao, PROTOCOLOS, VELOCIDADES_SERIAIS, type Protocolo } from "./plataformas";

/**
 * Conferência do perfil de rede, igual no formulário e na importação.
 *
 * Não há campo de senha, e isso é de propósito (decisão de 10/12/2026): o
 * segredo fica no cofre do computador do técnico. O tipo abaixo é fechado —
 * o que vier além dele é descartado, não gravado.
 */
export type PerfilDeRede = {
  platform: string;
  host: string;
  protocol: Protocolo;
  port: number | null;
  serialBaud: number | null;
  username: string | null;
  hostKeyFingerprint: string | null;
  legacyAlgorithms: boolean;
  readOnly: boolean;
  credentialRef: string | null;
  notes: string | null;
};

export type Entrada = {
  platform?: string | null;
  host?: string | null;
  protocol?: string | null;
  port?: number | string | null;
  serialBaud?: number | string | null;
  username?: string | null;
  hostKeyFingerprint?: string | null;
  legacyAlgorithms?: boolean;
  readOnly?: boolean;
  credentialRef?: string | null;
  notes?: string | null;
};

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
// RFC 1123: rótulos de 1 a 63 caracteres, letras, dígitos e hífen no meio
const NOME = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/;
const SERIAL = /^(COM[1-9]\d{0,2}|\/dev\/tty[A-Za-z0-9._-]+)$/i;

function ehIpv6(v: string): boolean {
  if (!/^[0-9a-f:.]+$/i.test(v) || !v.includes(":")) return false;
  const duplos = v.split("::").length - 1;
  if (duplos > 1) return false;
  const partes = v.split(":").filter((p) => p !== "");
  // o último grupo pode ser um IPv4 (::ffff:10.0.0.1)
  const ultima = partes[partes.length - 1] ?? "";
  const comV4 = ultima.includes(".");
  if (comV4 && !IPV4.test(ultima)) return false;
  const grupos = comV4 ? partes.slice(0, -1) : partes;
  if (!grupos.every((g) => /^[0-9a-f]{1,4}$/i.test(g))) return false;
  const total = grupos.length + (comV4 ? 2 : 0);
  return duplos ? total < 8 : total === 8;
}

/** Endereço de gerência normalizado, ou `null` se não serve. */
export function normalizarHost(valor: string, protocolo: Protocolo): string | null {
  const v = valor.trim();
  if (!v) return null;
  if (protocolo === "serial") {
    if (!SERIAL.test(v)) return null;
    return /^com/i.test(v) ? v.toUpperCase() : v;
  }
  const semColchete = v.replace(/^\[(.*)\]$/, "$1");
  if (IPV4.test(semColchete)) return semColchete;
  if (ehIpv6(semColchete)) return semColchete.toLowerCase();
  const nome = semColchete.toLowerCase().replace(/\.$/, "");
  // só dígitos e pontos e não é IPv4 válido: é um IP digitado errado
  if (/^[\d.]+$/.test(nome)) return null;
  return NOME.test(nome) ? nome : null;
}

/** `SHA256:` + base64 (como o OpenSSH mostra) ou `MD5:aa:bb:…`. */
export function normalizarImpressao(valor: string): string | null {
  const v = valor.trim();
  const sha = /^SHA256:([A-Za-z0-9+/]{43})=?$/i.exec(v);
  if (sha) return `SHA256:${sha[1]}`;
  const md5 = /^(?:MD5:)?((?:[0-9a-f]{2}:){15}[0-9a-f]{2})$/i.exec(v);
  if (md5) return `MD5:${md5[1].toLowerCase()}`;
  return null;
}

const texto = (v: string | null | undefined) => {
  const t = (v ?? "").trim();
  return t ? t : null;
};

const inteiro = (v: number | string | null | undefined): number | null | "invalido" => {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  return Number.isInteger(n) ? n : "invalido";
};

const CONTROLE = /[\u0000-\u001f\u007f]/;

export function validarPerfil(e: Entrada):
  { ok: true; perfil: PerfilDeRede } | { ok: false; erros: string[] } {
  const erros: string[] = [];

  const platform = texto(e.platform) ?? "generico";
  if (!ehPlataforma(platform)) erros.push(`Plataforma desconhecida: ${platform}.`);

  const protocolo = (texto(e.protocol) ?? "ssh").toLowerCase();
  if (!PROTOCOLOS.includes(protocolo as Protocolo)) erros.push("Protocolo deve ser SSH, Telnet ou serial.");
  const protocol = (PROTOCOLOS.includes(protocolo as Protocolo) ? protocolo : "ssh") as Protocolo;

  const bruto = texto(e.host);
  const host = bruto ? normalizarHost(bruto, protocol) : null;
  if (!bruto) erros.push(protocol === "serial" ? "Informe a porta serial (COM3, /dev/ttyUSB0)." : "Informe o IP ou o nome de gerência.");
  else if (!host) {
    erros.push(protocol === "serial"
      ? `Porta serial inválida: ${bruto}. Use COM3 ou /dev/ttyUSB0.`
      : `Endereço inválido: ${bruto}. Use um IPv4, IPv6 ou nome de host.`);
  }

  let port: number | null = null;
  let serialBaud: number | null = null;
  if (protocol === "serial") {
    const b = inteiro(e.serialBaud);
    if (b === "invalido" || (b != null && !(VELOCIDADES_SERIAIS as readonly number[]).includes(b))) {
      erros.push(`Velocidade serial inválida. Use uma de: ${VELOCIDADES_SERIAIS.join(", ")}.`);
    } else serialBaud = b ?? 9600;
  } else {
    const p = inteiro(e.port);
    if (p === "invalido" || (p != null && (p < 1 || p > 65535))) erros.push("Porta deve ser um número de 1 a 65535.");
    else port = p ?? portaPadrao(protocol);
  }

  const username = texto(e.username);
  if (username && (username.length > 128 || CONTROLE.test(username) || /\s/.test(username))) {
    erros.push("Usuário de login inválido (sem espaços, até 128 caracteres).");
  }

  const fp = texto(e.hostKeyFingerprint);
  const hostKeyFingerprint = fp ? normalizarImpressao(fp) : null;
  if (fp && !hostKeyFingerprint) erros.push("Impressão digital inválida. Use o formato SHA256:… que o SSH mostra.");

  const credentialRef = texto(e.credentialRef);
  if (credentialRef && (credentialRef.length > 255 || CONTROLE.test(credentialRef))) {
    erros.push("Nome da credencial no cofre inválido (até 255 caracteres).");
  }

  const notes = texto(e.notes);

  if (erros.length) return { ok: false, erros };
  return {
    ok: true,
    perfil: {
      platform, host: host!, protocol, port, serialBaud, username,
      // Telnet e serial não têm chave de host nem algoritmos para afrouxar
      hostKeyFingerprint: protocol === "ssh" ? hostKeyFingerprint : null,
      legacyAlgorithms: protocol === "ssh" ? Boolean(e.legacyAlgorithms) : false,
      readOnly: Boolean(e.readOnly),
      credentialRef, notes,
    },
  };
}
