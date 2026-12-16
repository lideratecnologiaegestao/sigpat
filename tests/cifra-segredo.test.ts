import { describe, it, expect, afterEach, vi } from "vitest";
import { cifrar, decifrar, estaCifrado, contextoTotp } from "@/lib/cifra-segredo";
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
