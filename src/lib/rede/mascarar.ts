/**
 * Mascara segredos no que o app SIGPAT Rede devolve e o SIGPAT GUARDA (FR-07):
 * o texto de um comando, a cópia de configuração e o valor de um achado.
 *
 * O app já mascara antes de enviar (FR-11). Aqui é a segunda camada: as tabelas
 * são só de acréscimo e a trilha copia cada linha para o banco de auditoria —
 * o que escapar fica para sempre. Por isso a regra é larga: na dúvida, mascara.
 * O `mascararSegredos` do classificador de risco (só um item depois da palavra)
 * não basta para guardar: `password plaintext X` deixaria o X.
 *
 * Testado com trechos de configuração de cada plataforma em
 * `tests/rede-mascarar.test.ts`.
 */

export const MASCARA = "********";

/** Valor: entre aspas ou até o próximo espaço. */
const VALOR = String.raw`("[^"]*"|'[^']*'|\S+)`;

/**
 * Palavras que vêm entre a palavra-chave e o segredo: o tipo de cifra ou de
 * hash (Cisco `7`, Huawei `irreversible-cipher`, Aruba CX `plaintext`,
 * FortiGate `ENC`) e o modo da comunidade SNMP no Huawei (`read cipher`).
 */
const QUALIFICADOR = String.raw`(?:\d{1,2}|cipher|irreversible-cipher|simple|plain|plaintext|ciphertext|hash|hashed|encrypted|encrypt|ENC|ascii|hex|md5|sha\d*|sha-?256|read|write|ro|rw)`;

/** Palavras cujo valor seguinte é segredo. */
const CHAVE = String.raw`(?:password|passwd|secret|shared-key|psksecret|psk|pre-shared-key|key-string|community|passphrase|authentication-key|message-digest-key|md5-key|auth-pass|priv-pass|auth-password|priv-password|securityname|enable-password)`;

type Regra = [RegExp, string | ((...m: string[]) => string)];

const REGRAS: Regra[] = [
  // chave=valor e chave = valor (MikroTik, Linux, WireGuard): password=, secret=, wpa2-pre-shared-key=, PrivateKey =
  [
    new RegExp(String.raw`\b([\w-]*(?:password|passwd|secret|psk|pre-shared-key|passphrase|community|privatekey|presharedkey|private-key|key|token))(\s*=\s*)${VALOR}`, "gi"),
    "$1$2" + MASCARA,
  ],
  // palavra-chave, qualificadores e o valor: "password 7 X", "password irreversible-cipher X", "set password ENC X"
  [
    new RegExp(String.raw`\b(${CHAVE})((?:\s+${QUALIFICADOR})*)\s+${VALOR}`, "gi"),
    (_m, chave, quali, valor) => (valor === MASCARA ? `${chave}${quali} ${valor}` : `${chave}${quali} ${MASCARA}`),
  ],
  // o valor que vem depois do tipo, onde quer que esteja: ArubaOS-Switch "password manager user-name x plaintext Y"
  [new RegExp(String.raw`\b(plaintext|ciphertext)\s+${VALOR}`, "gi"), `$1 ${MASCARA}`],
  // "key" de servidor de autenticação e de VPN: tacacs-server key, radius-server host X key Y, crypto isakmp key X
  [
    new RegExp(String.raw`(\b(?:tacacs-server|radius-server|tacacs\s+server|radius\s+server|isakmp|tacacs|radius)\b[^\n]*?\bkey)((?:\s+${QUALIFICADOR})*)\s+${VALOR}`, "gi"),
    `$1$2 ${MASCARA}`,
  ],
  // "key 7 X" sozinho na linha, dentro do bloco de um servidor TACACS+/RADIUS
  [new RegExp(String.raw`^(\s*key)((?:\s+${QUALIFICADOR})*)\s+${VALOR}`, "gim"), `$1$2 ${MASCARA}`],
  // SNMPv3: "auth sha SENHA priv aes 128 SENHA" (Cisco, ArubaOS-Switch)
  [/\b(auth\s+(?:md5|sha\S*))\s+("[^"]*"|'[^']*'|\S+)/gi, `$1 ${MASCARA}`],
  [/\b(priv\s+(?:des|3des|aes(?:\s+(?:128|192|256))?))\s+("[^"]*"|'[^']*'|\S+)/gi, `$1 ${MASCARA}`],
  // SNMPv3 Huawei: "authentication-mode sha cipher X privacy-mode aes128 cipher Y"
  [/\b((?:authentication|privacy)-mode\s+\S+(?:\s+(?:cipher|simple|plain))?)\s+(\S+)/gi, `$1 ${MASCARA}`],
  // comunidade no destino de trap: "snmp-server host 10.0.0.9 version 2c COMUNIDADE"
  [/\b(snmp-server\s+host\s+\S+(?:\s+(?:traps|informs))?(?:\s+version\s+(?:1|2c|3\s+\w+))?)\s+(\S+)/gi, `$1 ${MASCARA}`],
  // XML (pfSense/OPNsense): <password>…</password>, <bcrypt-hash>, <prv>, <psk>…
  [
    /<(password|passwd|bcrypt-hash|sha512-hash|md5-hash|secret|pre-shared-key|presharedkey|psk|prv|key|privatekey|community|rocommunity|rwcommunity|authorizedkeys|ldap_bindpw|radius_secret)>[^<]*<\/\1>/gi,
    `<$1>${MASCARA}</$1>`,
  ],
  // linha de comando: mysql -pSENHA, --password SENHA, sshpass -p SENHA, curl -u usuario:SENHA
  [/\b((?:mysql|mariadb|mysqldump|mariadb-dump|mysqladmin)\b[^|\n]*?\s-p)(?!\s)(\S+)/g, `$1${MASCARA}`],
  [/(--password[= ])(\S+)/g, `$1${MASCARA}`],
  [/\b(sshpass\s+-p\s*)(\S+)/g, `$1${MASCARA}`],
  [/(\bcurl\b[^\n]*?\s(?:-u|--user)\s+["']?[^:\s"']+:)([^\s"']+)/g, `$1${MASCARA}`],
  // SQL: IDENTIFIED BY 'x'; variável de ambiente; usuário:senha@ em URL
  [/\b(identified\s+(?:with\s+\w+\s+)?by\s+)('[^']*'|"[^"]*"|\S+)/gi, `$1'${MASCARA}'`],
  [/\b(PGPASSWORD=|MYSQL_PWD=)(\S+)/g, `$1${MASCARA}`],
  [/(:\/\/[^:\s/@]+:)[^@\s]+@/g, `$1${MASCARA}@`],
];

/** Mascara os segredos de uma linha. Aplicar duas vezes dá o mesmo resultado. */
export function mascararLinha(linha: string): string {
  let r = linha;
  for (const [re, troca] of REGRAS) {
    r = typeof troca === "string" ? r.replace(re, troca) : r.replace(re, troca as (...m: string[]) => string);
  }
  return r;
}

/** Texto de várias linhas (comando em lote, valor de achado). */
export function mascararTexto(texto: string): string {
  return texto.split("\n").map(mascararLinha).join("\n");
}

/**
 * Cópia de configuração inteira. Além de linha a linha, trata o que depende
 * do bloco:
 *  - chave privada em PEM (`-----BEGIN … PRIVATE KEY-----`): as linhas de dentro somem;
 *  - FortiGate, `config system snmp community`: lá o nome da comunidade é `set name "…"`.
 */
export function mascararConfiguracao(texto: string): { texto: string; linhasMascaradas: number } {
  let dentroDoPem = false;
  let profundidade = 0;
  let snmpForti: number | null = null;
  let linhasMascaradas = 0;

  const saida = texto.split("\n").map((linha) => {
    let nova: string;
    if (dentroDoPem) {
      if (/-----END [A-Z0-9 ]*PRIVATE KEY-----/.test(linha)) {
        dentroDoPem = false;
        // algo antes do marcador de fim (chave colada no fim) também some
        nova = linha.replace(/^(\s*)\S.*?(-----END [A-Z0-9 ]*PRIVATE KEY-----)/, `$1${MASCARA}$2`);
      } else {
        nova = linha.trim() ? MASCARA : linha;
      }
    } else {
      nova = mascararLinha(linha);
      const inicio = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.exec(nova);
      if (inicio) {
        // o que vem depois do marcador na mesma linha também é chave
        const fim = /-----END [A-Z0-9 ]*PRIVATE KEY-----/.test(nova.slice(inicio.index + inicio[0].length));
        nova = nova.slice(0, inicio.index + inicio[0].length) + (fim ? `${MASCARA}-----END PRIVATE KEY-----` : "");
        dentroDoPem = !fim;
      }

      const t = linha.trim();
      if (/^config\s/i.test(t)) {
        profundidade++;
        if (/^config\s+system\s+snmp\s+community\b/i.test(t)) snmpForti = profundidade;
      } else if (/^end$/i.test(t)) {
        if (snmpForti === profundidade) snmpForti = null;
        profundidade = Math.max(0, profundidade - 1);
      } else if (snmpForti !== null && /^set\s+name\s+/i.test(t)) {
        nova = linha.replace(/(set\s+name\s+)("[^"]*"|\S+)/i, `$1${MASCARA}`);
      }
    }
    if (nova !== linha) linhasMascaradas++;
    return nova;
  });
  return { texto: saida.join("\n"), linhasMascaradas };
}
