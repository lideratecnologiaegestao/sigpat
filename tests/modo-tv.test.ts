import { describe, it, expect } from "vitest";
import {
  opcoesDaTv, telasDoRodizio, proximaTela, estaDesatualizado, rotaLiberadaParaTv,
  LIMITE_DESATUALIZADO_MS, SEGUNDOS_PADRAO, POR_TELA_PADRAO, PERFIL_TV,
} from "@/lib/modo-tv";
import { PERFIL_POR_SLUG } from "@/db/perfis";

describe("modo TV (PERF-09)", () => {
  it("lê o rodízio do endereço e ajusta o que vier fora da faixa", () => {
    expect(opcoesDaTv({})).toEqual({ segundos: SEGUNDOS_PADRAO, porTela: POR_TELA_PADRAO });
    expect(opcoesDaTv({ segundos: "30", por: "2" })).toEqual({ segundos: 30, porTela: 2 });
    expect(opcoesDaTv({ segundos: "1", por: "50" })).toEqual({ segundos: 8, porTela: 6 });
    expect(opcoesDaTv({ segundos: "abc", por: "-3" })).toEqual({ segundos: SEGUNDOS_PADRAO, porTela: POR_TELA_PADRAO });
    expect(opcoesDaTv({ segundos: ["45", "10"] }).segundos).toBe(45);
  });

  it("reparte os cartões em telas e dá a volta", () => {
    expect(telasDoRodizio([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(telasDoRodizio([], 4)).toEqual([]);
    expect(telasDoRodizio([1, 2], 0)).toEqual([[1], [2]]);
    expect(proximaTela(2, 3)).toBe(0);
    expect(proximaTela(0, 3, -1)).toBe(2);
    expect(proximaTela(5, 3)).toBe(0); // as telas diminuíram: não fica fora
    expect(proximaTela(0, 0)).toBe(0);
  });

  it("número velho é avisado; ao vivo, nunca", () => {
    const aberta = 1_000_000;
    const depois = aberta + LIMITE_DESATUALIZADO_MS + 1;
    expect(estaDesatualizado(true, null, aberta, depois)).toBe(false);
    expect(estaDesatualizado(false, null, aberta, aberta + 60_000)).toBe(false);
    expect(estaDesatualizado(false, null, aberta, depois)).toBe(true);
    // uma recarga que voltou zera a contagem
    expect(estaDesatualizado(false, depois - 1000, aberta, depois)).toBe(false);
  });

  it("a conta de TV só alcança a escolha de cartões", () => {
    expect(rotaLiberadaParaTv("/dashboard/personalizar")).toBe(true);
    expect(rotaLiberadaParaTv("/dashboard/personalizar/algo")).toBe(true);
    for (const r of ["/dashboard", "/dashboard/personalizarx", "/ativos", "/config/usuarios", "/comigo"]) {
      expect(rotaLiberadaParaTv(r), r).toBe(false);
    }
  });

  it("o modelo da TV só consulta, e só patrimônio e frota", () => {
    const perfil = PERFIL_POR_SLUG.get(PERFIL_TV);
    expect(perfil?.permissoes).toEqual(["asset:view", "vehicle:view"]);
  });
});
