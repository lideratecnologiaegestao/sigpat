import { describe, it, expect } from "vitest";
import { mascarar, diferencas, rotuloTabela, ROTULO_ACAO } from "@/modules/auditoria";

describe("mascaramento na trilha (LGPD)", () => {
  it("nunca mostra senha, segredo de duas etapas nem assinatura", () => {
    for (const campo of ["password_hash", "two_factor_secret", "two_factor_backup_codes", "signature_url", "token_hash",
      // SEC-29: chave de licença, token da captura, configuração de rede e comando digitado
      "product_key", "token", "content", "command"]) {
      const saida = mascarar(campo, "valor-super-secreto-de-verdade");
      expect(saida, campo).not.toContain("secreto");
      expect(saida, campo).toContain("não exibido");
    }
  });

  it("mostra documento pelas pontas, escondendo o miolo", () => {
    const cpf = mascarar("document", "12345678900");
    expect(cpf.startsWith("12")).toBe(true);
    expect(cpf.endsWith("00")).toBe(true);
    expect(cpf).not.toContain("345678");
  });

  it("preserva o domínio do e-mail e esconde o nome", () => {
    expect(mascarar("email", "maria.silva@entidade.org")).toBe("m•••@entidade.org");
    // sem arroba não é e-mail: mascara tudo em vez de vazar
    expect(mascarar("email", "sem-arroba")).toBe("s•••");
  });

  it("mascara documento curto por inteiro — duas pontas revelariam quase tudo", () => {
    expect(mascarar("rg", "1234")).toBe("••••");
  });

  it("deixa passar o que não é pessoal nem sigiloso", () => {
    expect(mascarar("name", "Notebook Dell")).toBe("Notebook Dell");
    expect(mascarar("asset_tag", "SIGPAT-0001")).toBe("SIGPAT-0001");
  });

  it("nulo vira travessão, não a palavra null", () => {
    expect(mascarar("name", null)).toBe("—");
    expect(mascarar("name", undefined)).toBe("—");
  });

  it("objeto vira JSON legível", () => {
    expect(mascarar("settings", { a: 1 })).toBe('{"a":1}');
  });
});

describe("comparação antes e depois", () => {
  it("lista só os campos alterados, já mascarados", () => {
    const linhas = diferencas(
      { name: "Antigo", document: "12345678900", updated_at: "x" },
      { name: "Novo", document: "98765432100", updated_at: "y" },
      ["name", "document"],
    );
    expect(linhas.map((l) => l.campo)).toEqual(["name", "document"]);
    expect(linhas[0]).toEqual({ campo: "name", antes: "Antigo", depois: "Novo" });
    expect(linhas[1].antes).not.toContain("345678");
  });

  it("sem a lista de campos, compara tudo — menos o carimbo de atualização", () => {
    const linhas = diferencas({ a: 1, updated_at: "x", updated_by: 1 }, { a: 2, updated_at: "y", updated_by: 2 }, null);
    expect(linhas.map((l) => l.campo)).toEqual(["a"]);
  });

  it("criação não tem 'antes', e isso aparece como travessão", () => {
    const linhas = diferencas(null, { name: "Novo bem" }, null);
    expect(linhas[0]).toEqual({ campo: "name", antes: "—", depois: "Novo bem" });
  });
});

describe("vocabulário da trilha", () => {
  it("traduz o nome técnico da tabela", () => {
    expect(rotuloTabela("assets")).toBe("Bens móveis");
    expect(rotuloTabela("vehicle_trips")).toBe("Viagens");
  });

  it("tabela desconhecida cai no nome técnico em vez de sumir", () => {
    expect(rotuloTabela("tabela_nova")).toBe("tabela_nova");
  });

  it("as ações novas de consulta e exportação têm rótulo", () => {
    expect(ROTULO_ACAO.AUDIT_VIEW).toBe("Consulta à trilha");
    expect(ROTULO_ACAO.EXPORT).toBe("Exportação");
  });
});
