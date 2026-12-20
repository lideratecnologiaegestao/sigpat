import { describe, it, expect } from "vitest";
import { permissaoDaRota, podeAbrir, PERMISSAO_DA_ROTA, PERMISSAO_DE_PLATAFORMA, ROTAS_LIVRES } from "@/lib/rotas";
import { NAV_GROUPS, gruposVisiveis } from "@/components/nav-items";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

describe("permissão exigida por rota", () => {
  it("cobre a tela e o que está abaixo dela", () => {
    expect(permissaoDaRota("/ativos")).toBe("asset:view");
    expect(permissaoDaRota("/ativos/123")).toBe("asset:view");
    expect(permissaoDaRota("/ativos/123/editar")).toBe("asset:view");
  });

  it("o prefixo mais específico ganha", () => {
    // /config pede org:manage, mas a tela de usuários pede user:view
    expect(permissaoDaRota("/config")).toBe("org:manage");
    expect(permissaoDaRota("/config/usuarios")).toBe("user:view");
    expect(permissaoDaRota("/config/usuarios/novo")).toBe("user:view");
    expect(permissaoDaRota("/config/papeis/3")).toBe("role:view");
  });

  it("painel, manual e segurança da conta são de todos", () => {
    for (const r of ["/dashboard", "/manual", "/manual/frota", "/notificacoes", "/config/seguranca"]) {
      expect(permissaoDaRota(r), r).toBeNull();
    }
  });

  it("rota desconhecida é negada por padrão: só a plataforma abre (V2-RBAC-01)", () => {
    expect(permissaoDaRota("/rota-que-nao-existe")).toBe(PERMISSAO_DE_PLATAFORMA);
    // nem quem tem tudo da organização passa
    const tudo = Object.values(PERMISSAO_DA_ROTA).filter((p) => p !== PERMISSAO_DE_PLATAFORMA);
    expect(podeAbrir("/rota-que-nao-existe", tudo)).toBe(false);
    expect(podeAbrir("/rota-que-nao-existe", [], true)).toBe(true);
    // a raiz e os redirecionamentos continuam abertos
    expect(permissaoDaRota("/")).toBeNull();
    expect(permissaoDaRota("/analytics")).toBeNull();
    expect(permissaoDaRota("/sem-permissao")).toBeNull();
  });
});

describe("quem pode abrir", () => {
  it("irrestrito abre tudo", () => {
    expect(podeAbrir("/config/papeis", [], true)).toBe(true);
    expect(podeAbrir("/auditoria", [], true)).toBe(true);
  });

  it("exige a permissão da tela", () => {
    expect(podeAbrir("/ativos", ["asset:view"])).toBe(true);
    expect(podeAbrir("/ativos", ["vehicle:view"])).toBe(false);
    expect(podeAbrir("/auditoria", ["asset:view"])).toBe(false);
  });

  it("`manage` vale por qualquer ação do recurso — a mesma regra do can()", () => {
    expect(podeAbrir("/ativos", ["asset:manage"])).toBe(true);
    expect(podeAbrir("/lixeira", ["asset:manage"])).toBe(true); // pede asset:restore
    expect(podeAbrir("/lixeira", ["asset:view"])).toBe(false);
  });

  it("sem permissão nenhuma, ainda abre o que é de todos", () => {
    expect(podeAbrir("/dashboard", [])).toBe(true);
    expect(podeAbrir("/manual/acessos", [])).toBe(true);
    expect(podeAbrir("/comigo", [])).toBe(true); // o Colaborador (PERF-06)
    expect(podeAbrir("/ativos", [])).toBe(false);
  });
});

describe("menu e guarda contam a mesma história", () => {
  it("todo item do menu tem uma regra conhecida — ou é livre, ou exige algo", () => {
    for (const g of NAV_GROUPS) {
      for (const it of g.itens) {
        const exigida = permissaoDaRota(it.href);
        const livre = ROTAS_LIVRES.some((r) => it.href === r || it.href.startsWith(`${r}/`));
        expect(exigida != null || livre, `${it.href} ficou sem regra`).toBe(true);
      }
    }
  });

  it("o menu só mostra o que a pessoa abriria de fato", () => {
    const acesso = { permissoes: ["asset:view", "person:view"], irrestrito: false };
    const menu = gruposVisiveis({ contabil: true }, {}, acesso);
    const hrefs = menu.flatMap((g) => g.itens.map((i) => i.href));

    expect(hrefs).toContain("/ativos");
    expect(hrefs).toContain("/pessoas");
    expect(hrefs).toContain("/dashboard");   // livre
    expect(hrefs).toContain("/manual");      // livre
    expect(hrefs).toContain("/comigo");      // livre

    expect(hrefs).not.toContain("/frota");       // vehicle:view
    expect(hrefs).not.toContain("/auditoria");   // audit:view
    expect(hrefs).not.toContain("/contabil");    // contabil:view
    expect(hrefs).not.toContain("/config");      // org:manage

    // e tudo o que sobrou passa na guarda
    for (const href of hrefs) expect(podeAbrir(href, acesso.permissoes), href).toBe(true);
  });

  it("seção que ficou sem item nenhum não aparece", () => {
    const menu = gruposVisiveis({ contabil: true }, {}, { permissoes: ["person:view"], irrestrito: false });
    expect(menu.some((g) => g.chave === "patrimonio")).toBe(false);
    expect(menu.some((g) => g.chave === "pessoas")).toBe(true);
    expect(menu.every((g) => g.itens.length > 0)).toBe(true);
  });

  it("quem é irrestrito continua vendo o menu inteiro", () => {
    const completo = gruposVisiveis({ contabil: true }, {}, { permissoes: [], irrestrito: true });
    expect(completo.flatMap((g) => g.itens).length)
      .toBe(NAV_GROUPS.flatMap((g) => g.itens).length);
  });

  it("sem informação de acesso, o menu não esconde nada", () => {
    // as telas que ainda não passam `acesso` não podem perder o menu
    expect(gruposVisiveis({ contabil: true }).flatMap((g) => g.itens).length)
      .toBe(NAV_GROUPS.flatMap((g) => g.itens).length);
  });

  it("toda rota do mapa existe de fato no aplicativo", () => {
    /*
     * Um prefixo com erro de digitação não guardaria tela nenhuma — e a falha
     * seria silenciosa, do pior tipo: a tela continuaria aberta e ninguém
     * saberia. Por isso a conferência é contra o disco, e não contra o menu:
     * há telas legítimas fora do menu, alcançadas pelo índice de configurações.
     */
    const raiz = join(process.cwd(), "src", "app", "(app)");
    const semRota: string[] = [];

    for (const rota of Object.keys(PERMISSAO_DA_ROTA)) {
      const pasta = join(raiz, ...rota.slice(1).split("/"));
      const existe = existsSync(join(pasta, "page.tsx"))
        // cadastros genéricos moram em [resource]; a rota é o parâmetro
        || (rota.startsWith("/config/") && existsSync(join(raiz, "config", "[resource]", "page.tsx")));
      if (!existe) semRota.push(rota);
    }
    expect(semRota).toEqual([]);
  });
});

describe("frota em três recursos (PERF-04)", () => {
  it("saída e retorno pedem o recurso da viagem, não o do veículo", () => {
    expect(permissaoDaRota("/frota/saida")).toBe("trip:checkout");
    expect(permissaoDaRota("/frota/retorno")).toBe("trip:checkin");
    expect(permissaoDaRota("/frota/123")).toBe("vehicle:view");
    expect(podeAbrir("/frota/saida", ["vehicle:view", "vehicle:checkout"])).toBe(false);
    expect(podeAbrir("/frota/saida", ["trip:checkout"])).toBe(true);
    expect(podeAbrir("/frota/saida", ["trip:manage"])).toBe(true);
  });

  it("o condutor (trip:own) abre saída e retorno, e só elas", () => {
    const condutor = ["vehicle:view", "trip:own"];
    expect(podeAbrir("/frota/saida", condutor)).toBe(true);
    expect(podeAbrir("/frota/retorno", condutor)).toBe(true);
    expect(podeAbrir("/frota/condutores", condutor)).toBe(false);
    expect(podeAbrir("/frota/novo", condutor)).toBe(true); // tela; a ação pede vehicle:create
    expect(podeAbrir("/frota/saida", ["vehicle:view"])).toBe(false);
  });
});

describe("negar por padrão não fecha tela existente (V2-RBAC-01)", () => {
  /*
   * Com a rota fora do mapa negada, uma tela esquecida no mapa sumiria para
   * todos menos o superadministrador. Este teste lista as telas do disco e
   * exige que cada uma tenha regra explícita: livre ou um prefixo do mapa.
   */
  function telas(dir: string, base = ""): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      if (e.isDirectory()) {
        // grupos `(app)` não entram no caminho
        const seg = /^\(.*\)$/.test(e.name) ? "" : `/${e.name}`;
        return telas(join(dir, e.name), base + seg);
      }
      return e.name === "page.tsx" ? [base || "/"] : [];
    });
  }

  it("toda tela autenticada tem regra explícita", () => {
    const raiz = join(process.cwd(), "src", "app");
    const autenticadas = [
      ...telas(join(raiz, "(app)")),
      ...telas(join(raiz, "(tv)")),
      "/",
    ];
    expect(autenticadas.length).toBeGreaterThan(80);
    const prefixos = Object.keys(PERMISSAO_DA_ROTA);
    const semRegra = autenticadas.filter((t) => {
      if (permissaoDaRota(t) === null) return false; // livre
      return !prefixos.some((p) => t === p || t.startsWith(`${p}/`));
    });
    expect(semRegra, "Tela sem regra: ponha em PERMISSAO_DA_ROTA ou em ROTAS_LIVRES (src/lib/rotas.ts)").toEqual([]);
  });
});
