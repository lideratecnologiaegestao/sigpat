import "server-only";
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

function chave() {
  return new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev-secret");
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
  try {
    const { payload } = await jwtVerify(token, chave(), {
      issuer: EMISSOR, audience: audiencia(uso), algorithms: ["HS256"],
    });
    return payload;
  } catch {
    return null;
  }
}
