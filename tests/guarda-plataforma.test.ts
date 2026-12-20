import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { PERMISSAO_DE_PLATAFORMA, permissaoDaRota, podeAbrir, PERMISSAO_DA_ROTA } from "@/lib/rotas";

/**
 * V2-RBAC (17/12/2026): o que é da PLATAFORMA continua só da plataforma, e
 * toda rota de API se autentica.
 *
 * A identidade visual é global por decisão (uma tela de entrada só), o backup
 * é do banco inteiro e a lista de organizações é de todos os clientes. Os três
 * passam por `exigirPlataforma` (SEC-11). A pasta `(app)/config/` inteira é
 * exceção no teste das áreas (`guarda-das-acoes.test.ts`), então sem este
 * teste ninguém notaria se a trava de plataforma saísse de uma dessas ações.
 */

const APP = join(__dirname, "..", "src", "app");
const ler = (...p: string[]) => readFileSync(join(APP, ...p), "utf-8");

function funcoes(fonte: string) {
  const re = /^(export )?(?:async )?function (\w+)/gm;
  const marcas = [...fonte.matchAll(re)];
  return marcas.map((m, i) => ({
    nome: m[2], exportada: Boolean(m[1]), corpo: fonte.slice(m.index, marcas[i + 1]?.index ?? fonte.length),
  }));
}
const exportadas = (fonte: string) => funcoes(fonte).filter((f) => f.exportada);

describe("operações da plataforma", () => {
  const ARQUIVOS = [
    ["(app)", "config", "organizacoes", "actions.ts"],
    ["(app)", "config", "identidade", "actions.ts"],
    ["(app)", "config", "backups", "actions.ts"],
  ];

  it.each(ARQUIVOS.map((a) => [a.join("/"), a]))("%s: toda ação exportada chama exigirPlataforma", (_n, partes) => {
    const fs = exportadas(ler(...(partes as string[])));
    expect(fs.length).toBeGreaterThan(0);
    const soltas = fs.filter((f) => !/\bexigirPlataforma\(\)/.test(f.corpo)).map((f) => f.nome);
    expect(soltas).toEqual([]);
  });

  it("as funções de domínio também conferem o contexto (defesa em profundidade)", () => {
    const org = readFileSync(join(__dirname, "..", "src", "modules", "organizations.ts"), "utf-8");
    const marca = readFileSync(join(__dirname, "..", "src", "modules", "branding.ts"), "utf-8");
    for (const [fonte, nome] of [[org, "createOrganization"], [org, "softDeleteOrganization"], [marca, "setBranding"]] as const) {
      const f = exportadas(fonte).find((x) => x.nome === nome);
      expect(f, nome).toBeDefined();
      expect(f!.corpo, nome).toMatch(/exigirContextoDaPlataforma\(ctx\)/);
    }
  });

  it("as telas da plataforma pedem a permissão que nenhum papel recebe", () => {
    for (const r of ["/config/organizacoes", "/config/organizacoes/novo", "/config/backups", "/config/identidade"]) {
      expect(permissaoDaRota(r), r).toBe(PERMISSAO_DE_PLATAFORMA);
      // nem o Administrador da organização, com todas as permissões dela
      const tudoDaOrg = Object.values(PERMISSAO_DA_ROTA).filter((p) => p !== PERMISSAO_DE_PLATAFORMA);
      expect(podeAbrir(r, [...tudoDaOrg, "org:manage"]), r).toBe(false);
    }
  });

  it("nenhum perfil, catálogo ou semente concede a permissão da plataforma", () => {
    const db = join(__dirname, "..", "src", "db");
    const achados = readdirSync(db, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && /\.(ts|sql)$/.test(e.name))
      .map((e) => join(e.parentPath, e.name))
      .filter((p) => readFileSync(p, "utf-8").includes(PERMISSAO_DE_PLATAFORMA));
    expect(achados).toEqual([]);
  });

  it("o download de backup confere o superadministrador", () => {
    expect(ler("api", "backups", "[nome]", "route.ts")).toMatch(/if \(!session\.isSuperAdmin\)/);
  });
});

/**
 * Toda rota de `/api` responde sem passar pelo porteiro das telas (o
 * middleware deixa `/api` passar: cada uma se autentica sozinha). Este teste
 * exige que cada método exportado chame um autenticador conhecido — ou conste
 * das exceções abaixo, com o motivo.
 */
const AUTENTICA = /\b(getSession|apiAuth|autenticar|autenticarDispositivo|segredoConfere)\(/;

const ROTAS_SEM_AUTENTICACAO: Record<string, string> = {
  "branding/[tipo]/route.ts::GET": "logotipo e imagem da tela de entrada: públicos por natureza (aparecem antes do login)",
  "v1/rede/entrar/route.ts::POST": "é o próprio login do app de rede (limite por endereço no Cloudflare e no módulo)",
  "v1/rede/entrar/codigo/route.ts::POST": "segundo passo do login do app: confere o desafio emitido pelo primeiro",
  "webhook-echo/route.ts::POST": "eco de desenvolvimento: responde 404 em produção",
  "saude/route.ts::GET": "liveness: responde só \"ok\", sem banco e sem estado (V2-RES-01)",
  "csp-relatorio/route.ts::POST": "relato da CSP em observação: o navegador manda sem sessão; nada vai ao banco, só uma linha no log, com teto de tamanho e por endereço",
  "captura/[token]/route.ts::POST": "foto enviada pelo celular: a credencial é o token do QR (aleatório, com prazo e teto de envios por token e por endereço)",
};

function rotas(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return rotas(p);
    return n === "route.ts" ? [p] : [];
  });
}

const API = join(APP, "api");
const metodos = rotas(API).flatMap((p) => {
  const rel = relative(API, p).split(sep).join("/");
  const fs = funcoes(readFileSync(p, "utf-8"));
  // a autenticação pode morar numa função auxiliar do mesmo arquivo
  const auxiliares = fs.filter((f) => !f.exportada && AUTENTICA.test(f.corpo)).map((f) => f.nome);
  return fs
    .filter((f) => f.exportada && /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(f.nome))
    .map((f) => ({
      chave: `${rel}::${f.nome}`,
      autentica: AUTENTICA.test(f.corpo) || auxiliares.some((a) => new RegExp(`\\b${a}\\(`).test(f.corpo)),
    }));
});

describe("rotas de API se autenticam", () => {
  it("acha as rotas — o teste não pode passar por não ler nada", () => {
    expect(metodos.length).toBeGreaterThan(25);
  });

  it("todo método chama um autenticador ou é exceção com motivo", () => {
    const abertos = metodos.filter((m) => !m.autentica && !(m.chave in ROTAS_SEM_AUTENTICACAO)).map((m) => m.chave);
    expect(abertos, "Rota de API sem autenticação: chame getSession/apiAuth/autenticar/segredoConfere "
      + "ou registre a exceção com o motivo.").toEqual([]);
  });

  it("nenhuma exceção sobra", () => {
    const porChave = new Map(metodos.map((m) => [m.chave, m]));
    const sobrando = Object.keys(ROTAS_SEM_AUTENTICACAO).filter((k) => !porChave.has(k) || porChave.get(k)!.autentica);
    expect(sobrando).toEqual([]);
  });

  it("rotas de cron só com o segredo", () => {
    for (const m of metodos.filter((x) => x.chave.startsWith("cron/"))) {
      const [arq] = m.chave.split("::");
      expect(readFileSync(join(API, arq), "utf-8"), m.chave).toMatch(/segredoConfere\(req\.headers\.get\("x-cron-secret"\), process\.env\.CRON_SECRET\)/);
    }
  });
});
