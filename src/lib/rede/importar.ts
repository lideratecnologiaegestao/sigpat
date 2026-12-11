/**
 * Leitura dos arquivos de equipamentos de rede (FR-02): CSV, TXT, JSON,
 * `~/.ssh/config` e o `.nadevices` do NetAdminDesk.
 *
 * O leitor de CSV (`separarCsv`) e o de `ssh_config` (`lerSshConfig`) foram
 * adaptados de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 *
 * Só lê e confere; quem casa cada linha com um bem e grava é src/modules/rede.ts.
 * Coluna de senha, chave ou outro segredo é descartada e listada na prévia:
 * o segredo fica no cofre do computador do técnico, nunca no SIGPAT.
 */
import { reconhecerPlataforma } from "./plataformas";
import { validarPerfil, type Entrada, type PerfilDeRede } from "./validar";

export type FormatoDeArquivo = "csv" | "txt" | "json" | "ssh-config" | "nadevices";

export const ROTULO_DO_FORMATO: Record<FormatoDeArquivo, string> = {
  csv: "Planilha CSV", txt: "Lista em texto", json: "JSON",
  "ssh-config": "Configuração do SSH (~/.ssh/config)", nadevices: "NetAdminDesk (.nadevices)",
};

export type LinhaLida = {
  /** Linha do arquivo (ou posição na lista do JSON), para o técnico achar. */
  linha: number;
  /** Nome do bem ou apelido do equipamento no arquivo. */
  nome: string | null;
  tombamento: string | null;
  /** Nome, apelido ou endereço do host intermediário. */
  intermediario: string | null;
  resultado: { ok: true; perfil: PerfilDeRede } | { ok: false; erros: string[] };
  avisos: string[];
};

export type Leitura = {
  formato: FormatoDeArquivo;
  linhas: LinhaLida[];
  /** Avisos do arquivo inteiro. */
  avisos: string[];
  /** Erros que impedem a leitura do arquivo inteiro. */
  erros: string[];
  /** Colunas ou campos de segredo que foram descartados. */
  segredosIgnorados: string[];
};

export const MAX_LINHAS = 2000;
/** Abaixo do limite de 1 MB das Server Actions, que recebem o texto de volta na confirmação. */
export const MAX_BYTES = 512 * 1024;

/**
 * Texto do arquivo. Planilha salva pelo Excel em português costuma vir em
 * Windows-1252: tenta UTF-8 estrito e, se falhar, lê como 1252.
 */
export function decodificar(bytes: Uint8Array): string {
  let t: string;
  try {
    t = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    t = new TextDecoder("windows-1252").decode(bytes);
  }
  return t.replace(/^﻿/, "");
}

// ------------------------------------------------------------------ CSV

/** Separa CSV com aspas; o separador (`;`, tab ou `,`) é o da 1ª linha. */
export function separarCsv(texto: string): string[][] {
  const primeira = texto.split(/\r?\n/)[0] ?? "";
  const conta = (c: string) => primeira.split(c).length - 1;
  const sep = conta(";") > conta(",") ? ";" : primeira.includes("\t") && !primeira.includes(",") ? "\t" : ",";
  const linhas: string[][] = [];
  let linha: string[] = [];
  let campo = "";
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (aspas) {
      if (ch === "\"" && texto[i + 1] === "\"") { campo += "\""; i++; }
      else if (ch === "\"") aspas = false;
      else campo += ch;
      continue;
    }
    if (ch === "\"") aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo);
      linhas.push(linha);
      linha = []; campo = "";
    } else campo += ch;
  }
  linha.push(campo);
  linhas.push(linha);
  return linhas;
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const chave = (s: string) => semAcento(s.trim().toLowerCase()).replace(/[\s.-]+/g, "_");

/** Coluna do arquivo → campo. Português primeiro, depois o que o NetAdminDesk exporta. */
const COLUNAS: Record<string, string[]> = {
  nome: ["nome", "name", "equipamento", "device", "dispositivo", "bem", "apelido", "alias"],
  tombamento: ["tombamento", "patrimonio", "n_patrimonio", "numero_patrimonio", "asset_tag", "etiqueta", "tag"],
  host: ["host", "ip", "ip_gerencia", "ip_de_gerencia", "endereco", "address", "hostname", "dns", "gerencia"],
  porta: ["porta", "port", "ssh_port"],
  protocolo: ["protocolo", "protocol", "proto"],
  velocidade: ["velocidade", "baud", "baudrate", "velocidade_serial"],
  usuario: ["usuario", "user", "username", "login"],
  plataforma: ["plataforma", "platform", "tipo", "type", "device_type", "fabricante", "vendor", "marca"],
  intermediario: ["intermediario", "host_intermediario", "proxyjump", "jump", "jump_host", "bastiao"],
  impressao: ["impressao_digital", "fingerprint", "chave_do_host", "host_key"],
  somenteLeitura: ["somente_leitura", "so_leitura", "read_only", "readonly"],
  antigos: ["algoritmos_antigos", "legacy", "legacy_algorithms"],
  credencial: ["credencial", "credencial_no_cofre", "cofre", "credential_ref"],
  notas: ["observacoes", "observacao", "notas", "description", "descricao", "comentario", "comment"],
};

/**
 * Colunas de segredo. A chave privada entra junto: o caminho dela é do
 * computador de quem exportou, e o arquivo, se viesse, seria um segredo.
 */
const SEGREDO = /^(senha|senhas|password|passwd|pass|pwd|secret|segredo|enable(_.*)?|community|comunidade|snmp_community|token|psk|chave|chave_privada|private_key|key|key_path|identityfile|identity_file)$|senha|password|secret|segredo/;

const verdade = (v: string) => /^(1|s|sim|y|yes|true|verdadeiro|x)$/i.test(v.trim());

function lerCsv(texto: string, avisos: string[], erros: string[], segredos: string[]): LinhaLida[] {
  const tabela = separarCsv(texto);
  const cabecalho = (tabela[0] ?? []).map(chave);
  const ind: Record<string, number> = {};
  const usadas = new Set<number>();
  for (const [campo, nomes] of Object.entries(COLUNAS)) {
    const i = cabecalho.findIndex((h) => nomes.includes(h));
    ind[campo] = i;
    if (i >= 0) usadas.add(i);
  }
  if (ind.host < 0) {
    erros.push("Não achei a coluna do endereço: chame-a de host, ip ou endereço.");
    return [];
  }
  const outras: string[] = [];
  cabecalho.forEach((h, i) => {
    if (usadas.has(i) || !h) return;
    if (SEGREDO.test(h)) segredos.push(tabela[0][i].trim());
    else outras.push(tabela[0][i].trim());
  });
  if (outras.length) avisos.push(`Colunas não usadas: ${outras.join(", ")}.`);

  const linhas: LinhaLida[] = [];
  tabela.slice(1).forEach((r, i) => {
    if (!r.some((c) => c.trim())) return;
    const v = (campo: string) => (ind[campo] >= 0 ? (r[ind[campo]] ?? "").trim() : "");
    const avisosDaLinha: string[] = [];
    const plataforma = plataformaDe(v("plataforma"), avisosDaLinha);
    linhas.push({
      linha: i + 2,
      nome: v("nome") || null,
      tombamento: v("tombamento") || null,
      intermediario: v("intermediario") || null,
      resultado: validarPerfil({
        platform: plataforma,
        host: v("host"),
        protocol: protocoloDe(v("protocolo")),
        port: v("porta"),
        serialBaud: v("velocidade"),
        username: v("usuario"),
        hostKeyFingerprint: v("impressao"),
        readOnly: verdade(v("somenteLeitura")),
        legacyAlgorithms: verdade(v("antigos")),
        credentialRef: v("credencial"),
        notes: v("notas"),
      }),
      avisos: avisosDaLinha,
    });
  });
  return linhas;
}

function plataformaDe(texto: string, avisos: string[]): string {
  if (!texto.trim()) return "generico";
  const p = reconhecerPlataforma(texto);
  if (!p) avisos.push(`Plataforma "${texto.trim()}" não reconhecida: entra como "Outro".`);
  return p ?? "generico";
}

function protocoloDe(texto: string): string {
  const t = texto.trim().toLowerCase();
  if (!t) return "ssh";
  if (/telnet/.test(t)) return "telnet";
  if (/serial|com|console|consol|uart|rs-?232/.test(t)) return "serial";
  if (/ssh/.test(t)) return "ssh";
  return t; // a validação recusa com a mensagem certa
}

// ------------------------------------------------------------------ TXT

const IPV4_SOLTO = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * Um equipamento por linha: o endereço e, se quiser, o tombamento ou o nome
 * do bem — "10.0.0.1 SW-CORE" ou "Switch do térreo 10.0.0.2". `#` comenta.
 */
function lerTxt(texto: string): LinhaLida[] {
  const linhas: LinhaLida[] = [];
  texto.split(/\r?\n/).forEach((bruta, i) => {
    const l = bruta.replace(/\s+(#|\/\/).*$/, "").trim();
    if (!l || l.startsWith("#") || l.startsWith("//")) return;
    const partes = l.split(/[\s;,\t]+/).filter(Boolean);
    let pos = partes.findIndex((p) => IPV4_SOLTO.test(p) || (p.includes(":") && /^[0-9a-f:.[\]]+$/i.test(p)));
    if (pos < 0) pos = 0;
    const host = partes[pos];
    const resto = [...partes.slice(0, pos), ...partes.slice(pos + 1)].join(" ").trim() || null;
    linhas.push({
      linha: i + 1, nome: resto, tombamento: resto, intermediario: null,
      resultado: validarPerfil({ host, protocol: "ssh" }), avisos: [],
    });
  });
  return linhas;
}

// ------------------------------------------------------------- ssh_config

/** Blocos `Host` de um ssh_config. Curingas (`*`, `?`, `!`) e `Match` são pulados. */
export function lerSshConfig(texto: string): { apelido: string; opcoes: Record<string, string>; linha: number }[] {
  const hosts: { apelido: string; opcoes: Record<string, string>; linha: number }[] = [];
  let atual: (typeof hosts)[number] | null = null;
  texto.split(/\r?\n/).forEach((bruta, i) => {
    const l = bruta.replace(/#.*$/, "").trim();
    if (!l) return;
    const m = /^(\S+?)\s*(?:=|\s)\s*(.*)$/.exec(l);
    if (!m) return;
    const k = m[1].toLowerCase();
    const v = m[2].trim();
    if (k === "host") {
      atual = null;
      const apelidos = v.split(/\s+/).filter((a) => !/[*?!]/.test(a));
      if (apelidos.length) {
        atual = { apelido: apelidos[0], opcoes: {}, linha: i + 1 };
        hosts.push(atual);
      }
    } else if (k === "match") {
      atual = null;
    } else if (atual && !(k in atual.opcoes)) {
      // como o OpenSSH: vale o primeiro valor de cada opção
      atual.opcoes[k] = v;
    }
  });
  return hosts;
}

const ALGORITMO_ANTIGO = /group1-sha1|group14-sha1|ssh-rsa|ssh-dss|-cbc/;

/** O último salto do ProxyJump, sem usuário e porta: "adm@bastiao:2222" → "bastiao". */
function ultimoSalto(proxyJump: string): string {
  const ultimo = proxyJump.split(",").map((x) => x.trim()).filter(Boolean).pop() ?? "";
  return ultimo.replace(/^[^@]*@/, "").replace(/^\[(.*)\](:\d+)?$/, "$1").replace(/:\d+$/, "");
}

function lerSsh(texto: string, avisos: string[], segredos: string[]): LinhaLida[] {
  let comChave = false;
  const linhas = lerSshConfig(texto).map(({ apelido, opcoes, linha }) => {
    const avisosDaLinha: string[] = [];
    const algoritmos = ["kexalgorithms", "hostkeyalgorithms", "ciphers", "pubkeyacceptedalgorithms"]
      .map((k) => opcoes[k] ?? "").join(" ");
    const antigos = ALGORITMO_ANTIGO.test(algoritmos);
    if (antigos) avisosDaLinha.push("Permite algoritmos antigos: o perfil fica marcado assim.");
    if (opcoes.identityfile) comChave = true;
    if (opcoes.proxycommand) avisosDaLinha.push("ProxyCommand não é lido: configure o intermediário no perfil.");
    const jump = opcoes.proxyjump && opcoes.proxyjump.toLowerCase() !== "none" ? opcoes.proxyjump : "";
    if (jump.includes(",")) avisosDaLinha.push(`ProxyJump em cadeia (${jump}): fica só o último salto; confira os anteriores.`);
    return {
      linha, nome: apelido, tombamento: null,
      intermediario: jump ? ultimoSalto(jump) : null,
      resultado: validarPerfil({
        host: opcoes.hostname || apelido,
        protocol: "ssh",
        port: opcoes.port,
        username: opcoes.user,
        legacyAlgorithms: antigos,
      }),
      avisos: avisosDaLinha,
    } satisfies LinhaLida;
  });
  if (comChave) segredos.push("IdentityFile");
  if (!linhas.length) avisos.push("Nenhum bloco Host sem curinga no arquivo.");
  return linhas;
}

// ------------------------------------------------------------------ JSON

const FORMATO_NAD = "netadmin-desk-json";

type DispositivoNad = {
  id?: number; name?: string; host?: string; port?: number; protocol?: string;
  serialBaud?: number; username?: string; platform?: string; deviceType?: string; vendor?: string;
  jumpDeviceId?: number | null; legacyAlgorithms?: boolean; readOnly?: boolean;
  description?: string; keyPath?: string;
};
type ChaveConhecida = { host?: string; port?: number; fingerprint?: string };

function lerJson(texto: string, avisos: string[], erros: string[], segredos: string[]):
  { formato: FormatoDeArquivo; linhas: LinhaLida[] } {
  let dado: unknown;
  try {
    dado = JSON.parse(texto);
  } catch {
    erros.push("O arquivo não é um JSON válido.");
    return { formato: "json", linhas: [] };
  }

  // Lista de objetos: cada objeto é uma linha de planilha.
  if (Array.isArray(dado)) {
    const objetos = dado.filter((o): o is Record<string, unknown> => !!o && typeof o === "object" && !Array.isArray(o));
    const colunas = [...new Set(objetos.flatMap((o) => Object.keys(o)))];
    const celula = (v: unknown) => (v == null ? "" : String(v).replace(/"/g, "\"\""));
    const csv = [colunas, ...objetos.map((o) => colunas.map((c) => celula(o[c])))]
      .map((l) => l.map((c) => `"${c}"`).join(",")).join("\n");
    const linhas = lerCsv(csv, avisos, erros, segredos);
    // no JSON a "linha" é a posição do item na lista, a partir de 1
    return { formato: "json", linhas: linhas.map((l) => ({ ...l, linha: l.linha - 1 })) };
  }

  const obj = (dado ?? {}) as Record<string, unknown>;
  if (obj.kdf || obj.ciphertext || obj.ct) {
    erros.push("Arquivo cifrado com senha. No NetAdminDesk, exporte os dispositivos SEM as senhas e importe esse arquivo.");
    return { formato: "nadevices", linhas: [] };
  }
  const devices = obj.devices;
  if (!Array.isArray(devices)) {
    erros.push("JSON sem a lista \"devices\" nem uma lista de equipamentos.");
    return { formato: "json", linhas: [] };
  }
  const formato: FormatoDeArquivo = obj.format === FORMATO_NAD ? "nadevices" : "json";
  if (Array.isArray(obj.secrets) && obj.secrets.length) segredos.push(`secrets (${obj.secrets.length})`);

  const lista = devices as DispositivoNad[];
  const nomePorId = new Map(lista.filter((d) => d.id != null).map((d) => [d.id!, d.name || d.host || ""]));
  const chaves = new Map<string, string>();
  for (const k of (Array.isArray(obj.knownHosts) ? obj.knownHosts : []) as ChaveConhecida[]) {
    if (k.host && k.fingerprint) chaves.set(`${k.host.toLowerCase()}:${k.port ?? 22}`, k.fingerprint);
  }
  let comChave = false;

  const linhas = lista.map((d, i) => {
    const avisosDaLinha: string[] = [];
    if (d.keyPath) comChave = true;
    const protocolo = protocoloDe(d.protocol ?? "");
    const texto = d.platform ?? d.deviceType ?? d.vendor ?? "";
    const plataforma = reconhecerPlataforma(d.platform ?? "")
      ?? reconhecerPlataforma(d.deviceType ?? "") ?? reconhecerPlataforma(d.vendor ?? "");
    if (!plataforma && texto && texto !== "generic-ssh") {
      avisosDaLinha.push(`Plataforma "${texto}" não tem par no SIGPAT: entra como "Outro".`);
    }
    const porta = d.port ?? (protocolo === "telnet" ? 23 : 22);
    const impressao = d.host ? chaves.get(`${d.host.toLowerCase()}:${porta}`) : undefined;
    return {
      linha: i + 1,
      nome: d.name?.trim() || null,
      tombamento: null,
      intermediario: d.jumpDeviceId != null ? (nomePorId.get(d.jumpDeviceId) || null) : null,
      resultado: validarPerfil({
        platform: plataforma ?? "generico",
        host: d.host,
        protocol: protocolo,
        port: protocolo === "serial" ? null : porta,
        serialBaud: protocolo === "serial" ? d.serialBaud : null,
        username: d.username,
        hostKeyFingerprint: impressao ?? null,
        legacyAlgorithms: d.legacyAlgorithms,
        readOnly: d.readOnly,
        notes: d.description,
      } satisfies Entrada),
      avisos: avisosDaLinha,
    } satisfies LinhaLida;
  });
  if (comChave) segredos.push("keyPath");
  return { formato, linhas };
}

// --------------------------------------------------------------- entrada

function detectar(nome: string, texto: string): FormatoDeArquivo {
  const n = nome.toLowerCase();
  if (n.endsWith(".nadevices")) return "nadevices";
  if (n.endsWith(".json")) return "json";
  if (n.endsWith(".csv")) return "csv";
  if (/(^|[\\/])(ssh_?)?config$|\.conf$/.test(n)) return "ssh-config";
  const t = texto.trimStart();
  if (t.startsWith("{") || t.startsWith("[")) return "json";
  if (/^\s*host\s+\S/im.test(texto) && /^\s*(hostname|user|port|proxyjump)\s/im.test(texto)) return "ssh-config";
  if (n.endsWith(".txt")) return "txt";
  // planilha sem extensão: só se o cabeçalho tiver a coluna do endereço
  const cabecalho = (separarCsv(texto.split(/\r?\n/)[0] ?? "")[0] ?? []).map(chave);
  return cabecalho.length > 1 && cabecalho.some((h) => COLUNAS.host.includes(h)) ? "csv" : "txt";
}

/** Lê o arquivo inteiro. Não toca o banco. */
export function lerArquivoDeRede(nome: string, texto: string): Leitura {
  const avisos: string[] = [];
  const erros: string[] = [];
  const segredos: string[] = [];
  let formato = detectar(nome, texto);
  let linhas: LinhaLida[] = [];

  if (!texto.trim()) erros.push("O arquivo está vazio.");
  else if (formato === "csv") linhas = lerCsv(texto, avisos, erros, segredos);
  else if (formato === "txt") linhas = lerTxt(texto);
  else if (formato === "ssh-config") linhas = lerSsh(texto, avisos, segredos);
  else ({ formato, linhas } = lerJson(texto, avisos, erros, segredos));

  if (linhas.length > MAX_LINHAS) {
    erros.push(`O arquivo tem ${linhas.length} equipamentos; o limite é ${MAX_LINHAS} por importação. Divida em partes.`);
    linhas = [];
  }
  if (segredos.length) {
    avisos.push(`Descartado, sem ler: ${segredos.join(", ")}. Senha e chave ficam no cofre do computador do técnico, nunca no SIGPAT.`);
  }
  return { formato, linhas, avisos, erros, segredosIgnorados: segredos };
}
