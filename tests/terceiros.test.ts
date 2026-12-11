import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

/**
 * Código de terceiros: o aviso da licença acompanha o código (MIT).
 *
 * Cada arquivo adaptado de outro projeto traz o crédito no cabeçalho e aparece
 * no THIRD_PARTY_NOTICES.md, que o sistema mostra em Manual › Licenças de
 * terceiros. E nenhum deles vai para o navegador: o pacote de JavaScript que o
 * navegador recebe sai minificado, sem comentários, e levaria o código sem o
 * aviso.
 */

const RAIZ = join(__dirname, "..");
const DERIVADOS = [
  "src/lib/rede/importar.ts", "src/lib/rede/netcalc.ts", "src/lib/rede/mac.ts",
  "src/lib/rede/risco.ts", "src/lib/rede/busca.ts", "src/lib/rede/busca-dicionario.ts",
  "src/conteudo/guia/linux.ts", "src/conteudo/guia/sql.ts", "src/conteudo/guia/redes.ts",
  "src/conteudo/guia/aprender.ts", "src/conteudo/guia/roteiros-rede.ts", "src/conteudo/guia/roteiros-linux.ts",
  "src/lib/rede/marcacao.ts",
];

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return arquivos(p);
    return /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}

describe("código de terceiros (licença MIT do NetAdminDesk)", () => {
  const avisos = readFileSync(join(RAIZ, "THIRD_PARTY_NOTICES.md"), "utf-8");

  it("o aviso traz o texto da licença e lista cada arquivo adaptado", () => {
    expect(avisos).toContain("Copyright (c) 2026 uproxe");
    expect(avisos).toContain("Permission is hereby granted, free of charge");
    for (const d of DERIVADOS) expect(avisos, d).toContain(d);
  });

  it("cada arquivo adaptado dá o crédito no cabeçalho", () => {
    for (const d of DERIVADOS) {
      const inicio = readFileSync(join(RAIZ, d), "utf-8").slice(0, 600);
      expect(inicio, d).toMatch(/Adaptado de NetAdminDesk \(MIT, © 2026 uproxe\)/);
    }
  });

  it("nenhum componente de cliente importa código adaptado", () => {
    const modulos = DERIVADOS.map((d) => `@/${d.replace(/^src\//, "").replace(/\.ts$/, "")}`);
    const clientes = arquivos(join(RAIZ, "src"))
      .filter((p) => /^\s*["']use client["']/.test(readFileSync(p, "utf-8")));
    expect(clientes.length).toBeGreaterThan(5);
    const errados = clientes.filter((p) => {
      const fonte = readFileSync(p, "utf-8");
      return modulos.some((m) => new RegExp(`from ["']${m}["']`).test(fonte) && !new RegExp(`import type [^;]*from ["']${m}["']`).test(fonte));
    }).map((p) => relative(RAIZ, p).split(sep).join("/"));
    expect(errados).toEqual([]);
  });
});
