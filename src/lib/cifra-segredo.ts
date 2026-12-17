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
 * - O dado cifrado leva o prefixo `v<N>:`, onde N é a VERSÃO da chave — assim
 *   a leitura distingue o que já foi cifrado do que ainda está no formato
 *   antigo, e com qual chave. A migração (`npm run db:cifrar-2fa`) pode rodar
 *   quantas vezes for preciso.
 * - Rotação (V2-CRED-02, 17/12/2026): a chave em uso é `SEGREDO_2FA_CHAVE`, na
 *   versão `SEGREDO_2FA_VERSAO` (padrão 1). Ao girar, a anterior passa para
 *   `SEGREDO_2FA_CHAVE_V<N>` e continua abrindo o que foi cifrado com ela até
 *   o `db:cifrar-2fa` recifrar tudo na versão nova. Procedimento em
 *   docs/security/AUTHENTICATION_HARDENING.md.
 * - O "contexto" (ex.: `totp:42`) entra como dado autenticado (AAD): a semente
 *   cifrada de uma pessoa, copiada para a linha de outra, não abre.
 * - Sem `server-only` de propósito: o script de migração e os testes carregam
 *   este arquivo fora do Next.
 */

const MINIMO_PRODUCAO = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
/** `v<N>:` — a semente em base32 nunca tem dois-pontos, então não se confunde. */
const PREFIXO = /^v([1-9]\d{0,3}):/;

/** Versão da chave em uso (`SEGREDO_2FA_VERSAO`, padrão 1). */
export function versaoAtual(): number {
  const bruta = process.env.SEGREDO_2FA_VERSAO?.trim() || "1";
  const v = Number(bruta);
  if (!/^[1-9]\d{0,3}$/.test(bruta) || !Number.isSafeInteger(v)) {
    throw new Error("SEGREDO_2FA_VERSAO inválida: use um número inteiro a partir de 1.");
  }
  return v;
}

function chave(versao: number): Buffer {
  const atual = versao === versaoAtual();
  const nome = atual ? "SEGREDO_2FA_CHAVE" : `SEGREDO_2FA_CHAVE_V${versao}`;
  const bruta = process.env[nome];
  if (process.env.NODE_ENV === "production") {
    if (!bruta || bruta.length < MINIMO_PRODUCAO) {
      throw new Error(`${nome} ausente ou fraca: em produção ela precisa de ${MINIMO_PRODUCAO}+ caracteres aleatórios.`);
    }
  }
  // Fora de produção, sem chave própria, deriva do AUTH_SECRET de
  // desenvolvimento — o teste e a máquina do desenvolvedor funcionam sem
  // configurar mais nada, e nada disso vale para a produção.
  const material = bruta || `dev:${process.env.AUTH_SECRET || "dev-secret"}`;
  // HKDF: aceita qualquer texto longo e aleatório como chave e entrega
  // exatamente os 32 bytes que o AES-256 pede. A versão entra no `info`.
  return Buffer.from(crypto.hkdfSync("sha256", material, "sigpat", `segredo-2fa:v${versao}`, 32));
}

export function estaCifrado(valor: string | null | undefined): boolean {
  return typeof valor === "string" && PREFIXO.test(valor);
}

/** Versão da chave com que o valor foi cifrado, ou `null` se está em texto puro. */
export function versaoDe(valor: string | null | undefined): number | null {
  const m = typeof valor === "string" ? PREFIXO.exec(valor) : null;
  return m ? Number(m[1]) : null;
}

/** Texto puro ou cifrado com chave que não é a atual: o `db:cifrar-2fa` refaz. */
export function precisaRecifrar(valor: string | null | undefined): boolean {
  return typeof valor === "string" && versaoDe(valor) !== versaoAtual();
}

/** Cifra `texto` ligado ao `contexto` (ex.: `totp:<userId>`). */
export function cifrar(texto: string, contexto: string): string {
  const versao = versaoAtual();
  const iv = crypto.randomBytes(IV_BYTES);
  const c = crypto.createCipheriv("aes-256-gcm", chave(versao), iv, { authTagLength: TAG_BYTES });
  c.setAAD(Buffer.from(contexto, "utf8"));
  const corpo = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return `v${versao}:` + Buffer.concat([iv, c.getAuthTag(), corpo]).toString("base64url");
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
  const versao = versaoDe(valor);
  if (versao === null) return valor;
  const bruto = Buffer.from(valor.slice(valor.indexOf(":") + 1), "base64url");
  if (bruto.length <= IV_BYTES + TAG_BYTES) throw new Error("Segredo cifrado inválido.");
  const iv = bruto.subarray(0, IV_BYTES);
  const tag = bruto.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const corpo = bruto.subarray(IV_BYTES + TAG_BYTES);
  const d = crypto.createDecipheriv("aes-256-gcm", chave(versao), iv, { authTagLength: TAG_BYTES });
  d.setAAD(Buffer.from(contexto, "utf8"));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(corpo), d.final()]).toString("utf8");
}

/** Contexto da semente do autenticador de uma pessoa. */
export const contextoTotp = (userId: number) => `totp:${userId}`;
