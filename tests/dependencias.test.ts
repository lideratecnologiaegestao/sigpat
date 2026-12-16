import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
import * as XLSX from "xlsx";
import { z } from "zod";
import { EntradaSchema, CodigoSchema, ComandoSchema, primeiroErro } from "@/lib/rede/api-app";

/**
 * Regressão das dependências atualizadas no SEC-44 (16/12/2026):
 * xlsx 0.18 → 0.20.3 (CDN do SheetJS), zod 3 → 4, drizzle 0.38 → 0.45 (coberto
 * pelos testes de integração) e o postcss interno do Next forçado a 8.5.35.
 */
describe("dependências atualizadas (SEC-44)", () => {
  it("xlsx: a planilha do relatório sai com número e máscara de moeda", () => {
    const ws = XLSX.utils.json_to_sheet([{ Bem: "Notebook", Valor: 1234.5 }]);
    const celula = ws[XLSX.utils.encode_cell({ c: 1, r: 1 })];
    celula.z = '"R$" #,##0.00';
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Relatorio");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
    expect(buf.subarray(0, 2).toString()).toBe("PK"); // é um zip (xlsx)

    const lido = XLSX.read(buf, { type: "buffer" });
    const volta = lido.Sheets.Relatorio[XLSX.utils.encode_cell({ c: 1, r: 1 })];
    expect(volta.v).toBe(1234.5);
    expect(volta.t).toBe("n");
  });

  it("xlsx: é a versão corrigida (≥ 0.20.2)", () => {
    const [maior, menor, rev] = XLSX.version.split(".").map(Number);
    expect(maior * 10_000 + menor * 100 + rev).toBeGreaterThanOrEqual(2002);
  });

  it("zod 4: as validações de que o app SIGPAT Rede depende seguem iguais", () => {
    expect(EntradaSchema.safeParse({ email: " ti@exemplo.org ", senha: "x" }).success).toBe(true);
    expect(EntradaSchema.safeParse({ email: "nao-e-email", senha: "x" }).success).toBe(false);
    expect(EntradaSchema.safeParse({ email: "ti@exemplo.org", senha: "x".repeat(257) }).success).toBe(false);
    expect(CodigoSchema.safeParse({ desafio: "d".repeat(30), codigo: "123456", versao: "1.0; rm" }).success).toBe(false);

    // `default` continua preenchendo a origem que não veio
    const c = ComandoSchema.parse({ bem: 1, comando: "show version", executadoEm: "2026-12-16T10:00:00-04:00" });
    expect(c.origem).toBe("digitado");
    expect(ComandoSchema.safeParse({ bem: 1, comando: "x", executadoEm: "ontem" }).success).toBe(false);

    const r = z.object({ bem: z.number().int().positive() }).safeParse({ bem: -1 });
    expect(r.success).toBe(false);
    if (!r.success) expect(primeiroErro(r.error)).toMatch(/^bem: /);
  });

  it("postcss do Next é o corrigido (override em package.json)", () => {
    const doNext = createRequire(require.resolve("next/package.json"));
    const versao: string = doNext("postcss/package.json").version;
    const [maior, menor, rev] = versao.split(".").map(Number);
    expect(maior * 10_000 + menor * 100 + rev).toBeGreaterThan(80_522);
  });
});
