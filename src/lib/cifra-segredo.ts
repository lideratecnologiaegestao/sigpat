import crypto from "node:crypto";

/**
 * Cifra de segredos guardados no banco (SEC-40) — hoje, a semente do
 * aplicativo autenticador (`users.two_factor_secret`).
 *
 * Até 16/12/2026 a semente ficava em texto puro: quem lesse a tabela `users`
 * (um dump, uma réplica, a trilha de auditoria) gerava os códigos de qualquer
 * pessoa. Agora vai cifrada com AES-256-GCM, com a chave FORA do banco, na
 * variável `SEGREDO_2FA_CHAVE`.
 *
 * - O dado cifrado leva o prefixo `v1:` — assim a leitura distingue o que já
 *   foi cifrado do que ainda está no formato antigo, e a migração
 *   (`npm run db:cifrar-2fa`) pode rodar quantas vezes for preciso.
 * - O "contexto" (ex.: `totp:42`) entra como dado autenticado (AAD): a semente
 *   cifrada de uma pessoa, copiada para a linha de outra, não abre.
 * - Sem `server-only` de propósito: o script de migração e os testes carregam
 *   este arquivo fora do Next.
 */

const PREFIXO = "v1:";
const MINIMO_PRODUCAO = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;

function chave(): Buffer {
  const bruta = process.env.SEGREDO_2FA_CHAVE;
  if (process.env.NODE_ENV === "production") {
    if (!bruta || bruta.length < MINIMO_PRODUCAO) {
      throw new Error(`SEGREDO_2FA_CHAVE ausente ou fraca: em produção ela precisa de ${MINIMO_PRODUCAO}+ caracteres aleatórios.`);
    }
  }
  // Fora de produção, sem chave própria, deriva do AUTH_SECRET de
  // desenvolvimento — o teste e a máquina do desenvolvedor funcionam sem
  // configurar mais nada, e nada disso vale para a produção.
  const material = bruta || `dev:${process.env.AUTH_SECRET || "dev-secret"}`;
  // HKDF: aceita qualquer texto longo e aleatório como chave e entrega
  // exatamente os 32 bytes que o AES-256 pede.
  return Buffer.from(crypto.hkdfSync("sha256", material, "sigpat", "segredo-2fa:v1", 32));
}

export function estaCifrado(valor: string | null | undefined): boolean {
  return typeof valor === "string" && valor.startsWith(PREFIXO);
}

/** Cifra `texto` ligado ao `contexto` (ex.: `totp:<userId>`). */
export function cifrar(texto: string, contexto: string): string {
  const iv = crypto.randomBytes(IV_BYTES);
  const c = crypto.createCipheriv("aes-256-gcm", chave(), iv, { authTagLength: TAG_BYTES });
  c.setAAD(Buffer.from(contexto, "utf8"));
  const corpo = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return PREFIXO + Buffer.concat([iv, c.getAuthTag(), corpo]).toString("base64url");
}

/**
 * Abre o que `cifrar` produziu. Valor sem o prefixo é do formato antigo (texto
 * puro) e volta como está — a migração cuida de cifrá-lo; até lá a pessoa
 * continua entrando.
 *
 * Lança se a chave estiver errada ou o dado tiver sido trocado: falhar fechado
 * é o certo — um código de 2FA nunca deve ser aceito contra uma semente que
 * não se conseguiu ler.
 */
export function decifrar(valor: string, contexto: string): string {
  if (!estaCifrado(valor)) return valor;
  const bruto = Buffer.from(valor.slice(PREFIXO.length), "base64url");
  if (bruto.length <= IV_BYTES + TAG_BYTES) throw new Error("Segredo cifrado inválido.");
  const iv = bruto.subarray(0, IV_BYTES);
  const tag = bruto.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const corpo = bruto.subarray(IV_BYTES + TAG_BYTES);
  const d = crypto.createDecipheriv("aes-256-gcm", chave(), iv, { authTagLength: TAG_BYTES });
  d.setAAD(Buffer.from(contexto, "utf8"));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(corpo), d.final()]).toString("utf8");
}

/** Contexto da semente do autenticador de uma pessoa. */
export const contextoTotp = (userId: number) => `totp:${userId}`;
