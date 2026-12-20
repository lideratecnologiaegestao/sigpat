/**
 * Todo UPDATE/DELETE do Drizzle numa tabela que pertence a uma organização
 * leva `organization_id` no WHERE (V2-TENANT, 17/12/2026).
 *
 * A auditoria white box contou 69 mutações por id sem o filtro, numa
 * classificação heurística. Revisadas uma a uma em 17/12/2026: todas as de
 * tabela da organização usavam um id vindo de leitura já filtrada, mas nada
 * garantia isso no próprio comando. O filtro entrou em todas, e este teste
 * impede que uma nova volte sem ele.
 *
 * O que fica sem filtro está na lista EXCECOES, com o motivo. Uma exceção nova
 * ou uma contagem diferente quebra o teste e obriga a revisão.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = join(__dirname, "..");

/** `arquivo|tabela` → quantas mutações sem filtro de organização são aceitas, e por quê. */
const EXCECOES: Record<string, { qtd: number; motivo: string }> = {
  // --- catálogo global e scripts de manutenção (não rodam por organização)
  "src/db/guia-sistema.ts|kbCommands": { qtd: 2, motivo: "manual de TI global, sincronizado pelo db:guia" },
  "src/db/guia-sistema.ts|kbGuides": { qtd: 2, motivo: "manual de TI global, sincronizado pelo db:guia" },
  "src/db/guia-sistema.ts|kbScenarios": { qtd: 2, motivo: "manual de TI global, sincronizado pelo db:guia" },
  "src/db/perfis.ts|roleScopes": { qtd: 1, motivo: "script db:permissoes; id lido do próprio papel da organização" },
  "src/db/seed-cristo-salva.ts|s.assets": { qtd: 1, motivo: "seed de demonstração, organização criada pelo próprio script" },
  "src/db/seed-cristo-salva.ts|s.categories": { qtd: 1, motivo: "seed de demonstração, organização criada pelo próprio script" },
  "src/db/cifrar-segredos-2fa.ts|users": { qtd: 1, motivo: "script de migração da SEC-40 e da rotação da chave (V2-CRED-02), varre todas as contas" },
  "src/db/revogacao-global.ts|sessions": { qtd: 1, motivo: "resposta a incidente (V2-CRED-03): o filtro de organização entra quando o alcance é --org; --todas é a plataforma inteira" },
  "src/db/revogacao-global.ts|netInstallations": { qtd: 1, motivo: "resposta a incidente (V2-CRED-03): o filtro de organização entra quando o alcance é --org; --todas é a plataforma inteira" },
  // --- a própria credencial é a autoridade (o token/sessão já foi conferido)
  "src/lib/session.ts|sessions": { qtd: 1, motivo: "sessão do próprio usuário (sid + userId do JWT verificado)" },
  "src/modules/sessoes.ts|sessions": { qtd: 1, motivo: "revoga as sessões de um usuário, por userId" },
  "src/modules/api-tokens.ts|apiTokens": { qtd: 1, motivo: "último uso do token já conferido pelo hash" },
  "src/modules/capture.ts|captureSessions": { qtd: 1, motivo: "o token da captura é a credencial; linha travada for update" },
  "src/modules/devices.ts|deviceTokens": { qtd: 1, motivo: "último uso do token de dispositivo já conferido" },
  "src/modules/rede-app.ts|netInstallations": { qtd: 1, motivo: "último uso da instalação já autenticada" },
  "src/modules/rede-revogacao.ts|netInstallations": { qtd: 1, motivo: "revoga as instalações de um usuário, por userId" },
  "src/modules/password-reset.ts|users": { qtd: 1, motivo: "a nova senha vai para o dono do pedido de redefinição" },
  "src/modules/two-factor.ts|users": { qtd: 1, motivo: "consome o código de recuperação do próprio usuário" },
};

/** Tabelas com `organization_id`, lidas do schema (não de uma lista à mão). */
function tabelasDaOrganizacao(): Set<string> {
  const pasta = join(raiz, "src/db/schema");
  const nomes = new Set<string>();
  for (const arq of readdirSync(pasta)) {
    const s = readFileSync(join(pasta, arq), "utf8");
    for (const m of s.matchAll(/export const (\w+)\s*=\s*pgTable\(\s*"\w+"\s*,\s*\{/g)) {
      let d = 1; let j = m.index! + m[0].length;
      const ini = j;
      while (d > 0 && j < s.length) { if (s[j] === "{") d++; else if (s[j] === "}") d--; j++; }
      if (/organizationId|orgId\(\)/.test(s.slice(ini, j))) nomes.add(m[1]);
    }
  }
  return nomes;
}

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return arquivos(p);
    return /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}

function fecha(s: string, i: number): number {
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "(") d++;
    else if (s[j] === ")" && --d === 0) return j;
  }
  return s.length;
}

type Mutacao = { arq: string; linha: number; tabela: string; where: string | null };

function mutacoes(): Mutacao[] {
  const r: Mutacao[] = [];
  const re = /\b(tx|db|leitor|t|trx|banco)\s*\.\s*(update|delete)\s*\(\s*([A-Za-z_][\w.]*)\s*\)/g;
  for (const p of arquivos(join(raiz, "src"))) {
    const s = readFileSync(p, "utf8");
    for (const m of s.matchAll(re)) {
      const fim = m.index! + m[0].length;
      const trecho = s.slice(fim, fim + 1500);
      const w = /\.where\s*\(/.exec(trecho);
      const pv = trecho.indexOf(";");
      let where: string | null = null;
      if (w && (pv === -1 || pv > w.index)) {
        const a = fim + w.index + w[0].length - 1;
        where = s.slice(a, fecha(s, a) + 1);
      }
      r.push({ arq: relative(raiz, p).replaceAll("\\", "/"), linha: s.slice(0, m.index).split("\n").length, tabela: m[3], where });
    }
  }
  return r;
}

describe("isolamento: mutações em tabela da organização", () => {
  const daOrg = tabelasDaOrganizacao();
  const todas = mutacoes();

  it("o varredor enxerga as mutações e as tabelas", () => {
    expect(daOrg.size).toBeGreaterThan(60);
    expect(todas.length).toBeGreaterThan(100);
  });

  it("nenhuma mutação fica sem WHERE", () => {
    expect(todas.filter((m) => m.where == null).map((m) => `${m.arq}:${m.linha}`)).toEqual([]);
  });

  it("toda mutação em tabela da organização filtra pela organização (ou é exceção justificada)", () => {
    const semFiltro = new Map<string, string[]>();
    for (const m of todas) {
      const base = m.tabela.split(".").pop()!;
      if (!daOrg.has(base)) continue;
      // filtro direto, ou um auxiliar que recebe a organização como 1º argumento
      // (ex.: veiculoDaOrg(org, id)), cuja condição já leva organization_id
      if (/organizationId|organization_id|\w\(\s*(org|orgId|ctx\.orgId!?)\s*,/.test(m.where ?? "")) continue;
      const chave = `${m.arq}|${m.tabela}`;
      semFiltro.set(chave, [...(semFiltro.get(chave) ?? []), `${m.arq}:${m.linha}`]);
    }
    const inesperadas: string[] = [];
    for (const [chave, locais] of semFiltro) {
      const ex = EXCECOES[chave];
      if (!ex || locais.length > ex.qtd) inesperadas.push(...locais);
    }
    expect(inesperadas, "UPDATE/DELETE sem organization_id: acrescente o filtro ou justifique em EXCECOES").toEqual([]);
    // exceção que não existe mais sai da lista
    const sobrando = Object.entries(EXCECOES)
      .filter(([chave, ex]) => (semFiltro.get(chave)?.length ?? 0) !== ex.qtd)
      .map(([chave]) => chave);
    expect(sobrando, "EXCECOES desatualizada").toEqual([]);
  });
});
