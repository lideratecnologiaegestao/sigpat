import crypto from "node:crypto";

/**
 * TOTP (RFC 6238) — o código de seis dígitos do Google Authenticator, do Authy
 * e afins.
 *
 * Escrito à mão em vez de trazer uma biblioteca: são trinta linhas de HMAC e
 * base32, e uma dependência a menos numa rotina de autenticação é uma
 * superfície a menos para auditar. Não há `server-only` aqui de propósito —
 * é matemática pura, e o teste precisa carregá-la fora do Next.
 */

const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; // RFC 4648
const PASSO_SEG = 30;
const DIGITOS = 6;

export function paraBase32(buf: Buffer): string {
  let bits = 0, valor = 0, saida = "";
  for (const byte of buf) {
    valor = (valor << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      saida += ALFABETO[(valor >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) saida += ALFABETO[(valor << (5 - bits)) & 31];
  return saida;
}

export function deBase32(texto: string): Buffer {
  const limpo = texto.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0, valor = 0;
  const bytes: number[] = [];
  for (const ch of limpo) {
    const i = ALFABETO.indexOf(ch);
    if (i < 0) continue;
    valor = (valor << 5) | i;
    bits += 5;
    if (bits >= 8) {
      bytes.push((valor >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** Segredo novo, em base32 — 20 bytes é o tamanho que os aplicativos esperam. */
export function gerarSegredo(): string {
  return paraBase32(crypto.randomBytes(20));
}

/** Código de um passo de tempo. `contador` = segundos desde a época / 30. */
export function codigoNoContador(segredoBase32: string, contador: number): string {
  const chave = deBase32(segredoBase32);
  const bloco = Buffer.alloc(8);
  bloco.writeUInt32BE(Math.floor(contador / 2 ** 32), 0);
  bloco.writeUInt32BE(contador >>> 0, 4);

  const mac = crypto.createHmac("sha1", chave).update(bloco).digest();
  const desloc = mac[mac.length - 1] & 0x0f;
  const truncado = ((mac[desloc] & 0x7f) << 24)
    | ((mac[desloc + 1] & 0xff) << 16)
    | ((mac[desloc + 2] & 0xff) << 8)
    | (mac[desloc + 3] & 0xff);

  return String(truncado % 10 ** DIGITOS).padStart(DIGITOS, "0");
}

export function codigoAgora(segredoBase32: string, agoraMs = Date.now()): string {
  return codigoNoContador(segredoBase32, Math.floor(agoraMs / 1000 / PASSO_SEG));
}

/**
 * Confere o código aceitando um passo para trás e um para frente.
 *
 * A tolerância não é indulgência: o relógio do celular quase nunca está
 * exatamente igual ao do servidor, e sem ela o código digitado no fim do
 * intervalo seria recusado. A comparação é em tempo constante — comparar com
 * `===` vazaria, pelo tempo, quantos dígitos iniciais estavam certos.
 */
export function conferirTotp(
  segredoBase32: string, codigo: string, agoraMs = Date.now(), janela = 1,
): boolean {
  return passoDoTotp(segredoBase32, codigo, agoraMs, janela) !== null;
}

/**
 * Como `conferirTotp`, mas devolve o PASSO (contador de 30 s) em que o código
 * bateu, ou null. Quem confere a entrada usa o passo para recusar o mesmo
 * código uma segunda vez (RFC 6238, seção 5.2): sem isso, um código visto por
 * cima do ombro valia por até 90 segundos.
 */
export function passoDoTotp(
  segredoBase32: string, codigo: string, agoraMs = Date.now(), janela = 1,
): number | null {
  const limpo = codigo.replace(/\D/g, "");
  if (limpo.length !== DIGITOS) return null;
  const atual = Math.floor(agoraMs / 1000 / PASSO_SEG);
  for (let d = -janela; d <= janela; d++) {
    const esperado = codigoNoContador(segredoBase32, atual + d);
    if (crypto.timingSafeEqual(Buffer.from(esperado), Buffer.from(limpo))) return atual + d;
  }
  return null;
}

/** URI que o aplicativo autenticador lê do QR Code. */
export function urlOtpauth(segredoBase32: string, conta: string, emissor = "SIGPAT"): string {
  const rotulo = encodeURIComponent(`${emissor}:${conta}`);
  const p = new URLSearchParams({
    secret: segredoBase32,
    issuer: emissor,
    algorithm: "SHA1",
    digits: String(DIGITOS),
    period: String(PASSO_SEG),
  });
  return `otpauth://totp/${rotulo}?${p.toString()}`;
}

/**
 * Códigos de recuperação — a saída de quem perdeu o celular.
 * Formato `ABCD-EFGH`, sem 0/O e 1/I, que se confundem no papel.
 */
export function gerarCodigosDeRecuperacao(quantos = 10): string[] {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bloco = () => Array.from({ length: 4 }, () => letras[crypto.randomInt(0, letras.length)]).join("");
  return Array.from({ length: quantos }, () => `${bloco()}-${bloco()}`);
}

/** Normaliza o que a pessoa digitou antes de comparar com o hash guardado. */
export function normalizarCodigoDeRecuperacao(codigo: string): string {
  return codigo.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
