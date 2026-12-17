import { describe, it, expect } from "vitest";
import { problemaDaSenha, SENHA_MINIMO } from "@/lib/politica-de-senha";

/** V2-AUTH-01: uma política só para toda senha nova. */
describe("política de senha (V2-AUTH-01)", () => {
  it("exige o mínimo e aceita frase longa sem regra de composição", () => {
    expect(problemaDaSenha("curta-123")).toMatch(String(SENHA_MINIMO));
    expect(problemaDaSenha("cavalo bateria grampo correto")).toBeNull();
    expect(problemaDaSenha("a".repeat(11) + "b")).toBeNull();
  });

  it("recusa teto estourado, senha comum e caractere repetido", () => {
    expect(problemaDaSenha("x".repeat(257))).toMatch(/256/);
    expect(problemaDaSenha("Administrador")).toMatch(/mais usadas/);
    expect(problemaDaSenha(" 123456789012 ")).toMatch(/mais usadas/);
    expect(problemaDaSenha("zzzzzzzzzzzzzz")).toMatch(/repetido/);
  });

  it("recusa a senha que contém o e-mail ou o usuário do e-mail", () => {
    expect(problemaDaSenha("joana.silva@x.org-2026", { email: "joana.silva@x.org" })).toMatch(/e-mail/);
    expect(problemaDaSenha("minhajoana.silva!!", { email: "Joana.Silva@x.org" })).toMatch(/e-mail/);
    // usuário curto demais para valer como pista
    expect(problemaDaSenha("ana-e-o-cavalo-azul", { email: "ana@x.org" })).toBeNull();
  });
});
