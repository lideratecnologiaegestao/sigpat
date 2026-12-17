import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

/**
 * Selo (JWT assinado) com o USO marcado.
 *
 * A sessão, a etapa do 2º fator, a escolha de organização e o desafio do app
 * SIGPAT Rede são todos assinados com o mesmo `AUTH_SECRET`. Até 11/12/2026
 * nenhum dizia para que servia, e a sessão aceitava qualquer um: o cookie da
 * etapa do 2º fator — que nasce depois da senha certa e traz `userId` e `orgId`
 * — colado no lugar do cookie de sessão abria o sistema SEM o código do
 * autenticador.
 *
 * Agora cada selo leva o uso no `aud`, e quem lê exige o seu. Selo sem uso, ou
 * de outro uso, é recusado. Toda assinatura nova passa por aqui.
 */

export type Uso = "sessao" | "segundo-fator" | "escolha-organizacao" | "rede-app:codigo";

const EMISSOR = "sigpat";
const audiencia = (uso: Uso) => `sigpat:${uso}`;

/** Segredo fraco o bastante para recusar em produção (o antigo valor de desenvolvimento incluído). */
const FRACOS = new Set(["dev-secret", "changeme", "secret", "troque-me"]);
const MINIMO_PRODUCAO = 32;

/**
 * Chave de assinatura. Em produção, sem `AUTH_SECRET` (ou com um segredo
 * curto ou conhecido) o sistema RECUSA assinar e abrir selos, em vez de cair
 * no "dev-secret" — com ele, qualquer pessoa que lesse o código forjaria uma
 * sessão de superadministrador.
 */
function segredo(): string {
  const s = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!s || FRACOS.has(s) || s.length < MINIMO_PRODUCAO) {
      throw new Error(`AUTH_SECRET ausente ou fraco: em produção ele precisa de ${MINIMO_PRODUCAO}+ caracteres aleatórios.`);
    }
    return s;
  }
  return s || "dev-secret";
}

function chave() {
  return new TextEncoder().encode(segredo());
}

/**
 * Chaves aceitas na LEITURA: a atual e, durante uma rotação, a anterior
 * (`AUTH_SECRET_ANTERIOR`, V2-CRED-01). Assina-se sempre com a atual. Assim
 * girar o `AUTH_SECRET` não derruba de uma vez quem está no meio do 2º fator,
 * da escolha de organização ou de uma sessão; depois de 7 dias (a validade da
 * sessão) a anterior sai do ambiente. Para derrubar todos de imediato, gira-se
 * sem a anterior. Procedimento em docs/security/AUTHENTICATION_HARDENING.md.
 */
function chavesDeLeitura(): Uint8Array[] {
  const atual = chave();
  const anterior = process.env.AUTH_SECRET_ANTERIOR;
  if (!anterior) return [atual];
  if (process.env.NODE_ENV === "production" && (FRACOS.has(anterior) || anterior.length < MINIMO_PRODUCAO)) {
    throw new Error(`AUTH_SECRET_ANTERIOR fraco: em produção ele precisa de ${MINIMO_PRODUCAO}+ caracteres aleatórios.`);
  }
  return [atual, new TextEncoder().encode(anterior)];
}

/**
 * Resumo com chave (HMAC-SHA256) de um dado curto, ligado a um uso.
 *
 * Serve para guardar num selo a PROVA de um valor sem o valor: o resultado da
 * conta do desafio ia em claro dentro do cookie (o JWT é assinado, não
 * cifrado — o conteúdo se lê com um decodificador de base64).
 */
export function resumoComChave(uso: Uso, dado: string): string {
  return createHmac("sha256", segredo()).update(`${audiencia(uso)}|${dado}`).digest("base64url");
}

/** Compara dois resumos em tempo constante. */
export function resumosIguais(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** O resumo guardado confere com o dado, pela chave atual ou pela anterior. */
export function resumoConfere(uso: Uso, dado: string, guardado: string): boolean {
  return chavesDeLeitura().some((k) =>
    resumosIguais(createHmac("sha256", Buffer.from(k)).update(`${audiencia(uso)}|${dado}`).digest("base64url"), guardado));
}

export async function selar(conteudo: JWTPayload, uso: Uso, validade: string): Promise<string> {
  return new SignJWT(conteudo)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(EMISSOR)
    .setAudience(audiencia(uso))
    .setIssuedAt()
    .setExpirationTime(validade)
    .sign(chave());
}

/** Devolve o conteúdo do selo, ou null se a assinatura, o prazo ou o USO não batem. */
export async function abrirSelo(token: string, uso: Uso): Promise<JWTPayload | null> {
  // segredo ausente ou fraco em produção é defeito de implantação, não selo inválido: sobe
  const chaves = chavesDeLeitura();
  for (const k of chaves) {
    try {
      const { payload } = await jwtVerify(token, k, {
        issuer: EMISSOR, audience: audiencia(uso), algorithms: ["HS256"],
      });
      return payload;
    } catch {
      // assinatura de outra chave, prazo vencido, uso errado: tenta a próxima
    }
  }
  return null;
}
