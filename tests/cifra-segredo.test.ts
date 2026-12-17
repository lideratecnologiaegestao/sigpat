import { describe, it, expect, afterEach, vi } from "vitest";
import { cifrar, decifrar, estaCifrado, contextoTotp, precisaRecifrar, versaoDe } from "@/lib/cifra-segredo";
import { gerarSegredo } from "@/lib/totp";

/** SEC-40: a semente do autenticador vai cifrada para o banco. */
describe("cifra da semente do 2FA (SEC-40)", () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  it("vai e volta, e o cifrado não contém a semente", () => {
    const semente = gerarSegredo();
    const c = cifrar(semente, contextoTotp(7));
    expect(estaCifrado(c)).toBe(true);
    expect(c).not.toContain(semente);
    expect(decifrar(c, contextoTotp(7))).toBe(semente);
  });

  it("cada cifra é diferente (IV aleatório)", () => {
    const semente = gerarSegredo();
    expect(cifrar(semente, contextoTotp(7))).not.toBe(cifrar(semente, contextoTotp(7)));
  });

  it("a semente de uma pessoa, copiada para a linha de outra, não abre", () => {
    const c = cifrar(gerarSegredo(), contextoTotp(7));
    expect(() => decifrar(c, contextoTotp(8))).toThrow();
  });

  it("dado adulterado não abre", () => {
    const c = cifrar(gerarSegredo(), contextoTotp(7));
    const meio = 3 + Math.floor((c.length - 3) / 2);
    const trocado = c.slice(0, meio) + (c[meio] === "A" ? "B" : "A") + c.slice(meio + 1);
    expect(() => decifrar(trocado, contextoTotp(7))).toThrow();
  });

  it("chave trocada não abre", () => {
    vi.stubEnv("SEGREDO_2FA_CHAVE", "a".repeat(40));
    const c = cifrar("SEMENTE", contextoTotp(1));
    vi.stubEnv("SEGREDO_2FA_CHAVE", "b".repeat(40));
    expect(() => decifrar(c, contextoTotp(1))).toThrow();
  });

  it("o formato antigo (texto puro) ainda é lido, até a migração cifrá-lo", () => {
    expect(estaCifrado("JBSWY3DPEHPK3PXP")).toBe(false);
    expect(decifrar("JBSWY3DPEHPK3PXP", contextoTotp(1))).toBe("JBSWY3DPEHPK3PXP");
  });

  it("em produção, sem chave ou com chave curta, recusa", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SEGREDO_2FA_CHAVE", "");
    expect(() => cifrar("X", contextoTotp(1))).toThrow(/SEGREDO_2FA_CHAVE/);
    vi.stubEnv("SEGREDO_2FA_CHAVE", "curta");
    expect(() => cifrar("X", contextoTotp(1))).toThrow(/SEGREDO_2FA_CHAVE/);
    vi.stubEnv("SEGREDO_2FA_CHAVE", "x".repeat(32));
    expect(decifrar(cifrar("X", contextoTotp(1)), contextoTotp(1))).toBe("X");
  });
});

describe("rotação da SEGREDO_2FA_CHAVE (V2-CRED-02)", () => {
  afterEach(() => { vi.unstubAllEnvs(); });
  const K1 = "1".repeat(48);
  const K2 = "2".repeat(48);

  it("cifra na versão atual, e a anterior continua abrindo pela variável _V<N>", () => {
    vi.stubEnv("SEGREDO_2FA_CHAVE", K1);
    const semente = gerarSegredo();
    const v1 = cifrar(semente, contextoTotp(9));
    expect(versaoDe(v1)).toBe(1);

    vi.stubEnv("SEGREDO_2FA_VERSAO", "2");
    vi.stubEnv("SEGREDO_2FA_CHAVE", K2);
    vi.stubEnv("SEGREDO_2FA_CHAVE_V1", K1);
    expect(decifrar(v1, contextoTotp(9))).toBe(semente);
    expect(precisaRecifrar(v1)).toBe(true);
    const v2 = cifrar(semente, contextoTotp(9));
    expect(v2.startsWith("v2:")).toBe(true);
    expect(precisaRecifrar(v2)).toBe(false);
    expect(decifrar(v2, contextoTotp(9))).toBe(semente);
  });

  it("sem a chave anterior, a semente antiga não abre (falha fechada)", () => {
    vi.stubEnv("SEGREDO_2FA_CHAVE", K1);
    const v1 = cifrar(gerarSegredo(), contextoTotp(9));
    vi.stubEnv("SEGREDO_2FA_VERSAO", "2");
    vi.stubEnv("SEGREDO_2FA_CHAVE", K2);
    vi.stubEnv("SEGREDO_2FA_CHAVE_V1", K2); // chave errada no lugar da anterior
    expect(() => decifrar(v1, contextoTotp(9))).toThrow();
  });

  it("em produção, chave anterior ausente é erro de implantação, com o nome da variável", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SEGREDO_2FA_CHAVE", K1);
    const v1 = cifrar(gerarSegredo(), contextoTotp(9));
    vi.stubEnv("SEGREDO_2FA_VERSAO", "2");
    vi.stubEnv("SEGREDO_2FA_CHAVE", K2);
    expect(() => decifrar(v1, contextoTotp(9))).toThrow(/SEGREDO_2FA_CHAVE_V1/);
  });

  it("versão inválida é recusada; texto puro precisa de cifra", () => {
    vi.stubEnv("SEGREDO_2FA_VERSAO", "0");
    expect(() => cifrar("X", contextoTotp(1))).toThrow(/SEGREDO_2FA_VERSAO/);
    vi.stubEnv("SEGREDO_2FA_VERSAO", "1");
    expect(precisaRecifrar("JBSWY3DPEHPK3PXP")).toBe(true);
    expect(versaoDe("JBSWY3DPEHPK3PXP")).toBeNull();
  });
});
