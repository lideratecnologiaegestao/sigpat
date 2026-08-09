import { describe, it, expect } from "vitest";
import {
  paraBase32, deBase32, gerarSegredo, codigoNoContador, codigoAgora, conferirTotp,
  urlOtpauth, gerarCodigosDeRecuperacao, normalizarCodigoDeRecuperacao,
} from "@/lib/totp";

describe("base32", () => {
  it("vai e volta sem perder byte", () => {
    for (const tamanho of [1, 5, 10, 20, 32]) {
      const bytes = Buffer.from(Array.from({ length: tamanho }, (_, i) => (i * 37) % 256));
      expect(deBase32(paraBase32(bytes))).toEqual(bytes);
    }
  });

  it("ignora espaços e minúsculas, como o usuário digita", () => {
    const segredo = gerarSegredo();
    const bagunçado = segredo.toLowerCase().replace(/(.{4})/g, "$1 ");
    expect(deBase32(bagunçado)).toEqual(deBase32(segredo));
  });
});

describe("TOTP — vetores da RFC 6238", () => {
  // A RFC usa a chave ASCII "12345678901234567890"; aqui em base32.
  const chave = paraBase32(Buffer.from("12345678901234567890"));

  // [segundos desde a época, código SHA-1 esperado]
  const vetores: [number, string][] = [
    [59, "287082"],
    [1111111109, "081804"],
    [1111111111, "050471"],
    [1234567890, "005924"],
    [2000000000, "279037"],
  ];

  for (const [segundos, esperado] of vetores) {
    it(`t=${segundos} → ${esperado}`, () => {
      expect(codigoNoContador(chave, Math.floor(segundos / 30))).toBe(esperado);
    });
  }
});

describe("conferência do código", () => {
  const segredo = gerarSegredo();
  const agora = 1_700_000_000_000;

  it("aceita o código do momento", () => {
    expect(conferirTotp(segredo, codigoAgora(segredo, agora), agora)).toBe(true);
  });

  it("aceita um passo de folga para os dois lados — relógios não batem", () => {
    expect(conferirTotp(segredo, codigoAgora(segredo, agora - 30_000), agora)).toBe(true);
    expect(conferirTotp(segredo, codigoAgora(segredo, agora + 30_000), agora)).toBe(true);
  });

  it("recusa fora da janela", () => {
    expect(conferirTotp(segredo, codigoAgora(segredo, agora - 120_000), agora)).toBe(false);
  });

  it("recusa código de outro segredo", () => {
    expect(conferirTotp(segredo, codigoAgora(gerarSegredo(), agora), agora)).toBe(false);
  });

  it("recusa entrada malformada sem quebrar", () => {
    for (const lixo of ["", "12345", "1234567", "abcdef", "  ", "000000000"]) {
      expect(conferirTotp(segredo, lixo, agora)).toBe(false);
    }
  });

  it("aceita o código com espaços, como alguns aplicativos mostram", () => {
    const c = codigoAgora(segredo, agora);
    expect(conferirTotp(segredo, `${c.slice(0, 3)} ${c.slice(3)}`, agora)).toBe(true);
  });
});

describe("URI do QR Code", () => {
  it("carrega segredo, emissor e parâmetros que o aplicativo espera", () => {
    const segredo = gerarSegredo();
    const uri = urlOtpauth(segredo, "pessoa@entidade.org");
    const u = new URL(uri);
    expect(u.protocol).toBe("otpauth:");
    expect(decodeURIComponent(u.pathname)).toContain("SIGPAT:pessoa@entidade.org");
    expect(u.searchParams.get("secret")).toBe(segredo);
    expect(u.searchParams.get("issuer")).toBe("SIGPAT");
    expect(u.searchParams.get("digits")).toBe("6");
    expect(u.searchParams.get("period")).toBe("30");
  });
});

describe("códigos de recuperação", () => {
  it("gera dez códigos distintos no formato lido em papel", () => {
    const codigos = gerarCodigosDeRecuperacao();
    expect(codigos).toHaveLength(10);
    expect(new Set(codigos).size).toBe(10);
    for (const c of codigos) expect(c).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });

  it("não usa caracteres que se confundem à mão", () => {
    const todos = gerarCodigosDeRecuperacao(50).join("");
    for (const confuso of ["0", "O", "1", "I"]) expect(todos).not.toContain(confuso);
  });

  it("normaliza o que a pessoa digita", () => {
    expect(normalizarCodigoDeRecuperacao("abcd-efgh")).toBe("ABCDEFGH");
    expect(normalizarCodigoDeRecuperacao(" ABCD efgh ")).toBe("ABCDEFGH");
  });
});
