import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

/**
 * Toda Server Action que altera algo confere a ÁREA, não só a permissão
 * (PERF-03, docs/21 §4.3).
 *
 * A permissão diz que a pessoa pode editar veículos; a área diz se pode editar
 * AQUELE veículo. Até a PERF-03, dezenas de ações conferiam só a primeira, e
 * quem tinha o recorte de uma secretaria alterava a frota das outras pelo id.
 *
 * Este teste lê os `actions.ts` e falha quando uma ação exportada não passa por
 * um dos guardas de `src/lib/guarda.ts` — direto ou por uma função auxiliar do
 * mesmo arquivo — nem consta das exceções abaixo, cada uma com o seu motivo.
 * É o que impede o próximo módulo de reabrir o buraco.
 */

const RAIZ = join(__dirname, "..", "src", "app");
const GUARDA = /\b(autorizar|autorizarCriacao|autorizarGeral|autorizarViagem|recusaDeArea|recusaDoTermo)\(/;

/** Pastas inteiras sem área: administração da organização. */
const PASTAS_SEM_AREA: Record<string, string> = {
  "(app)/config/": "configuração: pede org:manage, user:*, role:* — só a TI e o Administrador têm, e não há área",
  "(auth)/": "entrar, 2º fator e recuperar senha: ainda não há sessão",
};

/** Ações sem área, uma a uma. `arquivo::ação` → por quê. */
const EXCECOES: Record<string, string> = {
  "(app)/actions.ts::logoutAction": "sair da própria sessão",
  "(app)/dashboard/actions.ts::recarregarCartoesAction": "só lê os cartões do próprio painel, com o recorte de quem pede (PERF-08)",
  "(app)/dashboard/personalizar/actions.ts::incluirCartaoAction": "o painel é do próprio usuário",
  "(app)/dashboard/personalizar/actions.ts::removerCartaoAction": "o painel é do próprio usuário",
  "(app)/dashboard/personalizar/actions.ts::moverCartaoAction": "o painel é do próprio usuário",
  "(app)/dashboard/personalizar/actions.ts::restaurarPainelAction": "o painel é do próprio usuário",
  "(app)/dashboard/personalizar/actions.ts::criarAtalhoAction": "o painel é do próprio usuário",
  "(app)/dashboard/personalizar/actions.ts::removerAtalhoAction": "o painel é do próprio usuário",
  "(app)/notificacoes/actions.ts::markReadAction": "as notificações são do próprio usuário",
  "(app)/notificacoes/actions.ts::markAllReadAction": "as notificações são do próprio usuário",
  "(app)/licencas/actions.ts::createLicenseAction": "licença de software não tem local nem setor (recurso license:*, da TI)",
  "(app)/licencas/actions.ts::updateLicenseAction": "licença de software não tem local nem setor",
  "(app)/licencas/actions.ts::assignSeatAction": "licença de software não tem local nem setor",
  "(app)/licencas/actions.ts::freeSeatAction": "licença de software não tem local nem setor",
  "(app)/licencas/actions.ts::deactivateLicenseAction": "licença de software não tem local nem setor",
  "(app)/contabil/actions.ts::lancarIndiceAction": "índices e plano de contas são da organização (recurso contabil:*)",
  "(app)/contabil/actions.ts::fecharCompetenciaAction": "o fechamento é da organização inteira",
  "(app)/contabil/actions.ts::vincularCategoriasAction": "plano de contas é da organização",
  "(app)/contabil/actions.ts::reinstalarPlanoAction": "plano de contas é da organização",
  "(app)/contabil/actions.ts::definirIndiceDaContaAction": "plano de contas é da organização",
  "(app)/contabil/actions.ts::vincularCategoriaAction": "plano de contas é da organização",
  "(app)/relatorios/construtor/actions.ts::saveTemplateAction": "modelo de relatório não tem área; o relatório gerado é que recorta",
  "(app)/relatorios/construtor/actions.ts::deleteTemplateAction": "modelo de relatório não tem área; apaga o próprio, ou todos com report:manage",
  "(app)/rede/guia/actions.ts::conferirEntradaAction": "o guia de consulta é da organização inteira, sem área (network:execute)",
  "(app)/rfid/actions.ts::simulateScanAction": "só registra a leitura; não altera o bem",
  "(app)/rfid/dispositivos/actions.ts::criarDispositivoAction": "leitor RFID é da organização (org:manage)",
  "(app)/rfid/dispositivos/actions.ts::revogarDispositivoAction": "leitor RFID é da organização (org:manage)",
  "(app)/rede/instalacoes/actions.ts::revogarInstalacaoAction": "computador com o app é da pessoa, não de uma área (network:manage); revogar só tira acesso (FR-07)",
  "(app)/rede/actions.ts::previaDaImportacaoAction": "só lê; bem fora da vista conta como não achado, e a gravação passa pelo guarda linha a linha (FR-02)",
  "(app)/solicitacoes/actions.ts::createRequestAction": "pedir é de todos e não altera nada (PERF-06); quem decide passa pelo guarda",
};

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return arquivos(p);
    return n === "actions.ts" ? [p] : [];
  });
}

/** Corpo de cada função de nível superior, exportada ou não. */
function funcoes(fonte: string) {
  const re = /^(export )?(?:async )?function (\w+)/gm;
  const marcas = [...fonte.matchAll(re)];
  return marcas.map((m, i) => ({
    nome: m[2],
    exportada: Boolean(m[1]),
    corpo: fonte.slice(m.index, marcas[i + 1]?.index ?? fonte.length),
  }));
}

const todas = arquivos(RAIZ).flatMap((p) => {
  const rel = relative(RAIZ, p).split(sep).join("/");
  const fs = funcoes(readFileSync(p, "utf-8"));
  const auxiliaresComGuarda = fs.filter((f) => !f.exportada && GUARDA.test(f.corpo)).map((f) => f.nome);
  return fs.filter((f) => f.exportada).map((f) => ({
    chave: `${rel}::${f.nome}`,
    rel,
    guardada: GUARDA.test(f.corpo)
      || auxiliaresComGuarda.some((a) => new RegExp(`\\b${a}\\(`).test(f.corpo)),
  }));
});

describe("guarda das ações (PERF-03)", () => {
  it("acha as ações — o teste não pode passar por não ler nada", () => {
    expect(todas.length).toBeGreaterThan(100);
  });

  it("toda ação passa por um guarda de área ou é exceção com motivo", () => {
    const abertas = todas
      .filter((a) => !a.guardada)
      .filter((a) => !Object.keys(PASTAS_SEM_AREA).some((p) => a.rel.startsWith(p)))
      .filter((a) => !(a.chave in EXCECOES))
      .map((a) => a.chave);
    expect(abertas, "Ação sem conferência de área. Use autorizar/autorizarCriacao "
      + "(src/lib/guarda.ts) ou, se ela não tem área, ponha em EXCECOES com o motivo.").toEqual([]);
  });

  it("nenhuma exceção sobra: ação removida ou que passou a ter guarda sai da lista", () => {
    const porChave = new Map(todas.map((a) => [a.chave, a]));
    const sobrando = Object.keys(EXCECOES).filter((k) => !porChave.has(k) || porChave.get(k)!.guardada);
    expect(sobrando).toEqual([]);
  });
});
