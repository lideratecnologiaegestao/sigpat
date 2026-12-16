import { describe, it, expect } from "vitest";
import { csvCell } from "@/lib/csv";
import { h } from "@/lib/html-seguro";
import { segredoConfere } from "@/lib/segredo-confere";
import { origemConfere } from "@/lib/resposta-api";
import { alvoDoDestino, PASTAS_DE_CAPTURA, TABELA_DA_PASTA } from "@/modules/capture";
import { RECURSO_DA_IMPORTACAO, TIPOS } from "@/modules/importer";
import { getReport } from "@/reports/registry";
import { getResource } from "@/config/registry";

/**
 * Validação das correções do grupo 3 (docs/security/SECURITY_AUDIT.md):
 * exportação, e-mail, segredos, CSRF, captura e importação.
 */

describe("SEC-21 — CSV não leva fórmula para a planilha", () => {
  it("texto que começa com = + - @ tab ou CR ganha apóstrofo", () => {
    expect(csvCell('=HYPERLINK("http://x","clique")')).toBe(`"'=HYPERLINK(""http://x"",""clique"")"`);
    expect(csvCell("+5511999")).toBe("'+5511999");
    expect(csvCell("-2+3")).toBe("'-2+3");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvCell("\t=1")).toBe("'\t=1");
  });
  it("número de verdade e texto comum ficam como estão", () => {
    expect(csvCell(-12.5)).toBe("-12.5");
    expect(csvCell(0)).toBe("0");
    expect(csvCell("Notebook Dell")).toBe("Notebook Dell");
    expect(csvCell(null)).toBe("");
    expect(csvCell("a;b")).toBe('"a;b"');
  });
});

describe("SEC-28 — HTML dos e-mails escapado", () => {
  it("nome com marcação vira texto", () => {
    expect(h('<a href="https://golpe">Clique</a>')).toBe("&lt;a href=&quot;https://golpe&quot;&gt;Clique&lt;/a&gt;");
    expect(h("O'Neil & Cia")).toBe("O&#39;Neil &amp; Cia");
    expect(h(null)).toBe("");
  });
});

describe("SEC-36 — segredo comparado em tempo constante", () => {
  it("confere só o segredo exato e nunca o vazio", () => {
    expect(segredoConfere("abc123", "abc123")).toBe(true);
    expect(segredoConfere("abc124", "abc123")).toBe(false);
    expect(segredoConfere("abc", "abc123")).toBe(false);
    expect(segredoConfere("", "")).toBe(false);
    expect(segredoConfere("qualquer", undefined)).toBe(false);
    expect(segredoConfere(null, "abc")).toBe(false);
  });
});

describe("SEC-24 — POST com cookie só da própria origem", () => {
  const req = (cab: Record<string, string>) => new Request("http://interno/api/scan", { method: "POST", headers: cab });
  it("aceita a mesma origem, inclusive atrás do proxy", () => {
    expect(origemConfere(req({ origin: "https://sigpat.exemplo", host: "sigpat.exemplo" }))).toBe(true);
    expect(origemConfere(req({ origin: "https://sigpat.exemplo", host: "127.0.0.1:3000", "x-forwarded-host": "sigpat.exemplo" }))).toBe(true);
  });
  it("recusa outra origem, origem nula e origem malformada", () => {
    expect(origemConfere(req({ origin: "https://atacante.exemplo", host: "sigpat.exemplo" }))).toBe(false);
    expect(origemConfere(req({ origin: "https://sigpat.exemplo.atacante.exemplo", host: "sigpat.exemplo" }))).toBe(false);
    expect(origemConfere(req({ origin: "null", host: "sigpat.exemplo" }))).toBe(false);
    expect(origemConfere(req({ origin: "não é url", host: "sigpat.exemplo" }))).toBe(false);
  });
  it("sem Origin (cliente que não é navegador) segue", () => {
    expect(origemConfere(req({ host: "sigpat.exemplo" }))).toBe(true);
  });
});

describe("SEC-25 — destino da captura amarrado a um cadastro", () => {
  it("toda pasta de captura tem a tabela que a confere", () => {
    for (const p of PASTAS_DE_CAPTURA) expect(TABELA_DA_PASTA[p]).toBeTruthy();
  });
  it("traduz a pasta no cadastro e recusa o resto", () => {
    expect(alvoDoDestino("loans/12")).toEqual({ tipo: "asset", id: 12 });
    expect(alvoDoDestino("frota/3")).toEqual({ tipo: "vehicle", id: 3 });
    expect(alvoDoDestino("loans/../../etc")).toBeNull();
    expect(alvoDoDestino("outra/1")).toBeNull();
    expect(alvoDoDestino("loans/")).toBeNull();
  });
});

describe("SEC-27 — cada planilha pede a permissão do seu cadastro", () => {
  it("todo tipo de importação tem recurso, e pessoas não é mais `asset`", () => {
    for (const t of Object.keys(TIPOS)) expect(RECURSO_DA_IMPORTACAO[t as keyof typeof TIPOS]).toBeTruthy();
    expect(RECURSO_DA_IMPORTACAO.pessoas).toBe("person");
    expect(RECURSO_DA_IMPORTACAO.licencas).toBe("license");
  });
});

describe("R-18 — chaves do protótipo não são relatório nem cadastro", () => {
  it("`constructor`, `__proto__` e `toString` dão nulo, não 500", () => {
    for (const k of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
      expect(getReport(k)).toBeNull();
      expect(getResource(k)).toBeNull();
    }
  });
});
