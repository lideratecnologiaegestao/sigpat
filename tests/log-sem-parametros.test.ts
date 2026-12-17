import { describe, it, expect } from "vitest";
import { DrizzleQueryError } from "drizzle-orm/errors";
import { erroParaLog, temParametros } from "@/lib/resposta-api";
import { instalarLogSemParametros } from "@/lib/log-sem-parametros";

/**
 * Credencial e dado pessoal fora do log (V2-AUD-03). A mensagem do erro de
 * consulta do Drizzle traz os valores gravados; o log não pode trazê-los.
 */
const CPF = "123.456.789-09";
const HASH = "$argon2id$v=19$m=65536,t=3,p=4$c2FsdA$aGFzaA";

function falhaDeConsulta() {
  const causa = Object.assign(new Error('duplicate key value violates unique constraint "people_cpf_uq"'), {
    name: "PostgresError", code: "23505", severity: "ERROR", detail: `Key (cpf)=(${CPF}) already exists.`,
  });
  return new DrizzleQueryError(
    'insert into "people" ("name", "cpf", "password_hash") values ($1, $2, $3)',
    ["Maria", CPF, HASH],
    causa,
  );
}

describe("erro de consulta no log", () => {
  it("sai sem os parâmetros e sem o detalhe do PostgreSQL", () => {
    const e = falhaDeConsulta();
    expect(e.message).toContain(CPF); // é o que o Drizzle faria chegar ao log
    const t = erroParaLog(e);
    expect(t).not.toContain(CPF);
    expect(t).not.toContain(HASH);
    expect(t).not.toContain("Maria");
    expect(t).toContain("23505");
    expect(t).toContain('insert into "people"');
    expect(t).toContain("people_cpf_uq");
  });

  it("erro comum passa com a mensagem", () => {
    expect(temParametros(new Error("Este bem já está entregue."))).toBe(false);
    expect(erroParaLog(new Error("Este bem já está entregue."))).toContain("Este bem já está entregue.");
  });

  it("o filtro do console troca o erro de consulta e deixa o resto", () => {
    const saida: unknown[][] = [];
    const alvo = { error: (...a: unknown[]) => { saida.push(a); }, warn: (...a: unknown[]) => { saida.push(a); } };
    instalarLogSemParametros(alvo);
    instalarLogSemParametros(alvo); // instalar duas vezes não embrulha duas vezes
    const comum = new Error("comum");
    alvo.error("⨯", falhaDeConsulta());
    alvo.warn(`Failed query: select 1\nparams: ${CPF}`);
    alvo.error("texto", comum);
    expect(JSON.stringify(saida[0])).not.toContain(CPF);
    expect(String(saida[1][0])).not.toContain(CPF);
    expect(saida[2][1]).toBe(comum);
  });
});
