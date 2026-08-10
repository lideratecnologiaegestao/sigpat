import { describe, it, expect, beforeAll } from "vitest";
import { getOrgSettings, updateOrgSettings } from "@/modules/org-settings";
import { gruposVisiveis } from "@/components/nav-items";
import { criarCenario, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("nomes de menu guardados na organização", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Igreja do Menu");
  });

  it("organização nova não tem nada personalizado", async () => {
    const s = await getOrgSettings(c.org.id);
    expect(s.menuRotulos).toEqual({});
  });

  it("grava e devolve os nomes, e eles chegam ao menu", async () => {
    await updateOrgSettings(c.ctx, {
      menuRotulos: {
        itens: { "/ativos": "Acervo", "/pessoas": "Membros" },
        grupos: { patrimonio: "Bens da Igreja" },
      },
    });

    const s = await getOrgSettings(c.org.id);
    expect(s.menuRotulos.itens?.["/ativos"]).toBe("Acervo");

    const menu = gruposVisiveis({ contabil: s.contabilAtivo }, s.menuRotulos);
    expect(menu.find((g) => g.chave === "patrimonio")?.titulo).toBe("Bens da Igreja");
    expect(menu.flatMap((g) => g.itens).find((i) => i.href === "/ativos")?.label).toBe("Acervo");
  });

  it("a personalização é de uma organização só", async () => {
    const outra = await criarCenario("Escola Vizinha");
    const s = await getOrgSettings(outra.org.id);
    expect(s.menuRotulos).toEqual({});

    const menu = gruposVisiveis({}, s.menuRotulos);
    expect(menu.flatMap((g) => g.itens).find((i) => i.href === "/ativos")?.label).toBe("Bens móveis");
  });

  it("restaurar apaga tudo sem tocar nas demais preferências", async () => {
    await updateOrgSettings(c.ctx, { showValues: false });
    await updateOrgSettings(c.ctx, { menuRotulos: {} });

    const s = await getOrgSettings(c.org.id);
    expect(s.menuRotulos).toEqual({});
    expect(s.showValues).toBe(false); // a outra preferência sobreviveu
    expect(gruposVisiveis({}, s.menuRotulos).flatMap((g) => g.itens)
      .find((i) => i.href === "/ativos")?.label).toBe("Bens móveis");
  });
});
