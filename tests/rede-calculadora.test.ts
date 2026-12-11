import { describe, it, expect } from "vitest";
import {
  lerIPv4, lerRede, infoDaSubRede, dividirRede, quantasSubRedes, prefixoParaHosts, prefixoDaMascara, estaNaRede,
} from "@/lib/rede/netcalc";
import { lerMac, formatarMac, acharMacsNoTexto, linhasComMac, naturezaDoMac, FORMATOS_MAC } from "@/lib/rede/mac";

/** Os casos da calculadora são os do NetAdminDesk (tests/unit/tools.test.ts), traduzidos. */
describe("calculadora de sub-rede (FR-03)", () => {
  const ip = (s: string) => lerIPv4(s)!;

  it("máscara, wildcard, rede e faixa de hosts", () => {
    const r = lerRede("10.10.5.17 255.255.252.0");
    expect("erro" in r).toBe(false);
    if ("erro" in r) return;
    expect(r).toMatchObject({ prefixo: 22, informado: "mascara" });
    expect(infoDaSubRede(r.ip, r.prefixo)).toMatchObject({
      rede: "10.10.4.0", broadcast: "10.10.7.255", primeiroHost: "10.10.4.1", ultimoHost: "10.10.7.254",
      wildcard: "0.0.3.255", mascara: "255.255.252.0", hosts: 1022, total: 1024, ipEspecial: null,
    });
    expect(infoDaSubRede(r.ip, r.prefixo).tipo).toMatch(/privado/);
  });

  it("as formas de informar a máscara", () => {
    expect(lerRede("10.10.41.0 0.0.0.255")).toMatchObject({ prefixo: 24, informado: "wildcard" });
    expect(lerRede("192.168.1.10/24")).toMatchObject({ prefixo: 24, informado: "prefixo" });
    expect(lerRede("192.168.1.10/255.255.255.0")).toMatchObject({ prefixo: 24, informado: "mascara" });
    expect(lerRede("192.168.1.10")).toMatchObject({ prefixo: 32, informado: "nada" });
    expect(lerRede("192.168.1.10 255.255.255.255")).toMatchObject({ prefixo: 32, informado: "mascara" });
  });

  it("/31, /32 e IP que é o próprio endereço de rede", () => {
    expect(infoDaSubRede(ip("10.0.0.0"), 31).hosts).toBe(2);
    expect(infoDaSubRede(ip("10.0.0.5"), 32).primeiroHost).toBe("10.0.0.5");
    expect(infoDaSubRede(ip("192.168.0.0"), 24).ipEspecial).toBe("rede");
    expect(infoDaSubRede(ip("192.168.0.255"), 24).ipEspecial).toBe("broadcast");
  });

  it("erros com o motivo", () => {
    expect(lerRede("10.0.0.300/24")).toMatchObject({ erro: expect.stringMatching(/0 a 255/) });
    expect(lerRede("10.0.0.1 255.0.255.0")).toMatchObject({ erro: expect.stringMatching(/nem wildcard/) });
    expect(lerRede("10.0.0.1/33")).toMatchObject({ erro: expect.stringMatching(/0 a 32/) });
    expect(lerRede("")).toMatchObject({ erro: expect.any(String) });
    expect(lerRede("servidor")).toMatchObject({ erro: expect.any(String) });
  });

  it("máscara contínua, divisão, tamanho por hosts e pertinência", () => {
    expect(prefixoDaMascara(ip("255.255.255.128"))).toBe(25);
    expect(prefixoDaMascara(ip("255.0.255.0"))).toBeNull();
    expect(dividirRede(ip("192.168.0.0"), 24, 26)).toHaveLength(4);
    expect(dividirRede(ip("192.168.0.77"), 24, 26)[3]).toEqual({
      rede: "192.168.0.192/26", primeiro: "192.168.0.193", ultimo: "192.168.0.254", broadcast: "192.168.0.255",
    });
    expect(dividirRede(ip("10.0.0.0"), 8, 30, 256)).toHaveLength(256);
    expect(quantasSubRedes(8, 30)).toBe(2 ** 22);
    expect(dividirRede(ip("10.0.0.0"), 24, 23)).toEqual([]);
    expect(prefixoParaHosts(50)).toBe(26);
    expect(prefixoParaHosts(2)).toBe(30);
    expect(estaNaRede(ip("192.168.1.200"), ip("192.168.1.0"), 24)).toBe(true);
    expect(estaNaRede(ip("192.168.2.1"), ip("192.168.1.0"), 24)).toBe(false);
    expect(infoDaSubRede(ip("100.64.1.1"), 10).tipo).toMatch(/CGNAT/);
  });
});

describe("conversor de MAC (FR-03)", () => {
  const hex = "0011223344aa";

  it("lê todos os formatos e escreve em cada um", () => {
    for (const s of ["00:11:22:33:44:AA", "00-11-22-33-44-aa", "0011.2233.44aa", "0011-2233-44aa", "001122-3344aa", "0011223344AA"]) {
      expect(lerMac(s), s).toBe(hex);
    }
    expect(lerMac("00:11-22:33:44:aa")).toBeNull();
    expect(lerMac("00:11:22:33:44")).toBeNull();
    expect(lerMac("zz:11:22:33:44:aa")).toBeNull();
    expect(FORMATOS_MAC.map((f) => formatarMac(hex, f.id))).toEqual([
      "00:11:22:33:44:aa", "00-11-22-33-44-aa", "0011.2233.44aa", "0011-2233-44aa", "001122-3344aa", "0011223344aa",
    ]);
  });

  it("diz se é de grupo e se é administrado localmente", () => {
    expect(naturezaDoMac("0011223344aa")).toEqual({ grupo: false, local: false });
    expect(naturezaDoMac("01005e000001")).toEqual({ grupo: true, local: false });
    expect(naturezaDoMac("021122334455")).toEqual({ grupo: false, local: true });
  });

  it("acha MACs na saída de equipamentos de fabricantes diferentes", () => {
    const saida = [
      "  10    0011.2233.44aa    DYNAMIC     Gi1/0/5",
      "0011-2233-44aa   10   -   GE0/0/3   dynamic",
      "192.168.0.10   00-11-22-33-44-aa   dinâmico",
      "outro 66:77:88:99:aa:bb ether",
    ].join("\n");
    const achados = acharMacsNoTexto(saida);
    expect(achados.map((m) => m.hex)).toEqual([hex, hex, hex, "66778899aabb"]);
    expect(linhasComMac(saida, hex)).toHaveLength(3);
  });
});
