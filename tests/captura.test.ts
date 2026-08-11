import { describe, it, expect } from "vitest";
import { DESTINO_VALIDO, PASTAS_DE_CAPTURA } from "@/modules/capture";

/**
 * O destino da captura é o que autoriza a gravação no disco. A lista fechada
 * existe para o token não virar permissão de escrever em qualquer lugar — e
 * módulo que fica de fora dela quebra em silêncio, como aconteceu com a frota.
 */
describe("destino da sessão de captura", () => {
  it("aceita as pastas conhecidas com um número", () => {
    for (const pasta of PASTAS_DE_CAPTURA) {
      expect(DESTINO_VALIDO.test(`${pasta}/1`), pasta).toBe(true);
      expect(DESTINO_VALIDO.test(`${pasta}/98765`), pasta).toBe(true);
    }
  });

  it("a frota está na lista — foi a que faltava", () => {
    expect(DESTINO_VALIDO.test("frota/29")).toBe(true);
  });

  it("recusa pasta desconhecida", () => {
    expect(DESTINO_VALIDO.test("segredos/1")).toBe(false);
    expect(DESTINO_VALIDO.test("../1")).toBe(false);
  });

  it("recusa travessia de caminho e sufixo pendurado", () => {
    for (const ruim of [
      "loans/../../etc/passwd",
      "loans/1/../..",
      "../../etc/passwd",
      "/etc/passwd",
      "loans/1;rm -rf",
      "loans/1 2",
      "loans/abc",
      "loans/",
      "loans",
      "loans/1/extra",
    ]) {
      expect(DESTINO_VALIDO.test(ruim), ruim).toBe(false);
    }
  });

  it("não casa com quebra de linha no fim — `$` sozinho deixaria passar", () => {
    expect(DESTINO_VALIDO.test("loans/1\n../etc")).toBe(false);
  });
});
