import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { SignJWT } from "jose";
import { selar, abrirSelo } from "@/lib/selo";

/**
 * Cada selo (JWT) só abre no uso para o qual foi feito.
 *
 * Até 11/12/2026 o cookie da etapa do 2º fator — emitido depois da senha
 * certa, com userId e orgId — servia como cookie de sessão: quem sabia só a
 * senha entrava sem o código do autenticador.
 */
const chave = () => new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev-secret");
const pessoa = { userId: 7, orgId: 3, isSuperAdmin: false, name: "Ana", email: "ana@teste.local" };

describe("selo com uso marcado", () => {
  it("abre no próprio uso", async () => {
    const t = await selar(pessoa, "sessao", "7d");
    expect(await abrirSelo(t, "sessao")).toMatchObject(pessoa);
  });

  it("o selo da etapa do 2º fator NÃO abre como sessão (e vice-versa)", async () => {
    const segundoFator = await selar({ ...pessoa, tipo: "totp", resposta: 0, pergunta: "" }, "segundo-fator", "5m");
    expect(await abrirSelo(segundoFator, "sessao")).toBeNull();
    const sessao = await selar(pessoa, "sessao", "7d");
    expect(await abrirSelo(sessao, "segundo-fator")).toBeNull();
  });

  it("a escolha de organização e o desafio do app não abrem como sessão", async () => {
    expect(await abrirSelo(await selar({ userIds: [7] }, "escolha-organizacao", "5m"), "sessao")).toBeNull();
    expect(await abrirSelo(await selar({ uid: 7, org: 3 }, "rede-app:codigo", "5m"), "sessao")).toBeNull();
  });

  it("selo antigo, sem uso, é recusado — mesmo com a assinatura certa", async () => {
    const antigo = await new SignJWT(pessoa).setProtectedHeader({ alg: "HS256" }).setIssuedAt()
      .setExpirationTime("7d").sign(chave());
    expect(await abrirSelo(antigo, "sessao")).toBeNull();
  });

  it("vencido, adulterado ou assinado com outra chave é recusado", async () => {
    const vencido = await selar(pessoa, "sessao", "-1s");
    expect(await abrirSelo(vencido, "sessao")).toBeNull();
    const bom = await selar(pessoa, "sessao", "7d");
    const [h, , s] = bom.split(".");
    const outro = Buffer.from(JSON.stringify({ ...pessoa, isSuperAdmin: true, aud: "sigpat:sessao", iss: "sigpat" })).toString("base64url");
    expect(await abrirSelo(`${h}.${outro}.${s}`, "sessao")).toBeNull();
    const alheio = await new SignJWT(pessoa).setProtectedHeader({ alg: "HS256" }).setIssuer("sigpat")
      .setAudience("sigpat:sessao").setExpirationTime("7d").sign(new TextEncoder().encode("outra-chave"));
    expect(await abrirSelo(alheio, "sessao")).toBeNull();
  });

  it("ninguém assina ou confere JWT fora de src/lib/selo.ts", () => {
    const raiz = join(__dirname, "..", "src");
    const arquivos = (d: string): string[] => readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      return statSync(p).isDirectory() ? arquivos(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
    });
    const fora = arquivos(raiz)
      .filter((p) => /\b(SignJWT|jwtVerify)\b/.test(readFileSync(p, "utf8")))
      .map((p) => relative(raiz, p).split(sep).join("/"));
    expect(fora).toEqual(["lib/selo.ts"]);
  });
});
