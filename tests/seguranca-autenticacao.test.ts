import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { decodeJwt } from "jose";
import { caminhoInterno } from "@/lib/destino-interno";
import { selar, abrirSelo, resumoComChave } from "@/lib/selo";
import { codigoAgora, conferirTotp, passoDoTotp, gerarSegredo } from "@/lib/totp";

/**
 * Validação das correções de autenticação de 16/12/2026
 * (docs/security/SECURITY_AUDIT.md, SEC-03, SEC-05, SEC-08, SEC-09).
 * As que precisam de banco estão em tests/integracao/sessao.test.ts.
 */

// Pote de cookies no lugar do `next/headers`, para exercitar o cookie da 2ª etapa.
const pote = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (pote.has(n) ? { name: n, value: pote.get(n)! } : undefined),
    set: (n: string, v: string) => { pote.set(n, v); },
    delete: (n: string) => { pote.delete(n); },
  }),
}));

describe("SEC-05 — caminho de volta só dentro do sistema (redirecionamento aberto)", () => {
  it("aceita caminho interno, com consulta", () => {
    expect(caminhoInterno("/ativos?x=1")).toBe("/ativos?x=1");
    expect(caminhoInterno("/rede/guia")).toBe("/rede/guia");
  });

  it.each([
    "//evil.example/caminho", "/\\evil.example", "\\\\evil.example", "https://evil.example",
    "javascript:alert(1)", "evil.example", "/%0d%0aLocation:x", "/\tteste", "", null, 42,
  ])("recusa %s", (v) => {
    const r = caminhoInterno(v as unknown);
    expect(r.startsWith("/")).toBe(true);
    expect(r.startsWith("//")).toBe(false);
    expect(r).not.toMatch(/evil/);
  });
});

describe("SEC-03 — segredo de assinatura obrigatório em produção", () => {
  const original = { env: process.env.NODE_ENV, segredo: process.env.AUTH_SECRET };
  afterEach(() => {
    vi.stubEnv("NODE_ENV", original.env ?? "test");
    process.env.AUTH_SECRET = original.segredo;
    vi.unstubAllEnvs();
  });

  it("sem AUTH_SECRET, produção recusa assinar em vez de usar o 'dev-secret'", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.AUTH_SECRET;
    await expect(selar({ a: 1 }, "sessao", "1m")).rejects.toThrow(/AUTH_SECRET/);
  });

  it("segredo curto ou conhecido também é recusado em produção", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.AUTH_SECRET = "dev-secret";
    await expect(selar({ a: 1 }, "sessao", "1m")).rejects.toThrow(/AUTH_SECRET/);
    process.env.AUTH_SECRET = "curto-demais";
    await expect(selar({ a: 1 }, "sessao", "1m")).rejects.toThrow(/AUTH_SECRET/);
  });

  it("segredo forte funciona em produção", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.AUTH_SECRET = "x".repeat(16) + "y".repeat(16) + "z";
    const t = await selar({ a: 1 }, "sessao", "1m");
    expect(await abrirSelo(t, "sessao")).toMatchObject({ a: 1 });
  });

  it("o resumo com chave depende do uso", () => {
    expect(resumoComChave("segundo-fator", "x")).not.toBe(resumoComChave("sessao", "x"));
  });
});

describe("SEC-08 — o resultado da conta não viaja no cookie", () => {
  beforeEach(() => pote.clear());

  it("o selo leva a prova (HMAC) e o nonce, nunca o resultado", async () => {
    const { abrirDesafio, lerDesafio, respostaConfere } = await import("@/lib/two-factor");
    const d = { pergunta: "17 + 25", resposta: 42 };
    await abrirDesafio({ userId: 1, orgId: 1, name: "A", email: "a@teste.local", isSuperAdmin: false }, d);

    const conteudo = decodeJwt(pote.get("sigpat_2fa")!);
    expect(conteudo).not.toHaveProperty("resposta");
    expect(JSON.stringify(conteudo)).not.toMatch(/\b42\b/);
    expect(typeof conteudo.nonce).toBe("string");
    expect(typeof conteudo.prova).toBe("string");

    const p = (await lerDesafio())!;
    expect(respostaConfere(p, "42")).toBe(true);
    expect(respostaConfere(p, " 42 ")).toBe(true);
    expect(respostaConfere(p, "41")).toBe(false);
    expect(respostaConfere(p, "")).toBe(false);
    expect(respostaConfere(p, "4.2e1")).toBe(false);
  });

  it("dois desafios com o mesmo resultado têm provas diferentes (nonce)", async () => {
    const { abrirDesafio, lerDesafio } = await import("@/lib/two-factor");
    const p = { userId: 1, orgId: 1, name: "A", email: "a@teste.local", isSuperAdmin: false };
    await abrirDesafio(p, { pergunta: "2 × 3", resposta: 6 });
    const a = (await lerDesafio())!;
    await abrirDesafio(p, { pergunta: "3 × 2", resposta: 6 });
    const b = (await lerDesafio())!;
    expect(a.prova).not.toBe(b.prova);
    expect(a.nonce).not.toBe(b.nonce);
  });

  it("o selo do formato antigo (resultado em claro, sem nonce) não vale mais", async () => {
    const { lerDesafio } = await import("@/lib/two-factor");
    pote.set("sigpat_2fa", await selar({
      userId: 1, orgId: 1, name: "A", email: "a", isSuperAdmin: false, tipo: "conta", resposta: 6, pergunta: "2 × 3",
    }, "segundo-fator", "5m"));
    expect(await lerDesafio()).toBeNull();
  });
});

describe("SEC-09 — o código do autenticador diz em que passo bateu", () => {
  it("passoDoTotp devolve o passo; conferirTotp continua igual", () => {
    const s = gerarSegredo();
    const agora = Date.now();
    const passo = Math.floor(agora / 30_000);
    expect(passoDoTotp(s, codigoAgora(s, agora), agora)).toBe(passo);
    expect(passoDoTotp(s, codigoAgora(s, agora - 30_000), agora)).toBe(passo - 1);
    expect(passoDoTotp(s, codigoAgora(s, agora - 120_000), agora)).toBeNull();
    expect(conferirTotp(s, codigoAgora(s, agora), agora)).toBe(true);
  });
});
