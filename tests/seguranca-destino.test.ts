import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * SEC-41, SEC-42 e SEC-43 (docs/security/SECURITY_AUDIT.md): cada ação abaixo
 * precisa conferir, além do registro, o DESTINO da mudança — ou as peças do
 * kit. O guarda de área geral (`tests/guarda-das-acoes.test.ts`) só vê que a
 * ação passa por um guarda; este confere que passa pelo guarda CERTO.
 *
 * A lógica das funções é testada com banco em
 * `tests/integracao/destino-e-kit.test.ts`.
 */

const APP = join(__dirname, "..", "src", "app", "(app)");

/** Corpo de uma ação exportada: do `export async function` até a próxima exportação. */
function corpo(arquivo: string, acao: string): string {
  const s = readFileSync(join(APP, arquivo), "utf8");
  const ini = s.indexOf(`export async function ${acao}(`);
  if (ini < 0) throw new Error(`${acao} não encontrada em ${arquivo}`);
  const fim = s.indexOf("\nexport ", ini + 1);
  return s.slice(ini, fim < 0 ? undefined : fim);
}

const CASOS: [arquivo: string, acao: string, exige: RegExp, item: string][] = [
  ["acessorios/actions.ts", "atualizarAcessorioAction", /recusaDeDestino\(escopo, \{ locationId: data\.locationId, categoryId: data\.categoryId \}\)/, "SEC-41"],
  ["imoveis/actions.ts", "updateRealEstateAction", /recusaDeDestino\(escopo, \{ locationId: data\.locationId, categoryId: data\.categoryId \}\)/, "SEC-41"],
  ["pessoas/actions.ts", "updatePersonAction", /recusaDeDestino\(escopo, \{ departmentId: data\.departmentId \}\)/, "SEC-41"],
  ["kits/actions.ts", "atualizarKitAction", /recusaDeDestino\(escopo, \{ locationId: data\.locationId, categoryId: data\.categoryId \}\)/, "SEC-41"],
  ["kits/actions.ts", "devolverKitAction", /recusaDeDestino\(escopo, \{ locationId: localDaVolta \}\)/, "SEC-41"],
  ["ativos/actions.ts", "checkinAssetAction", /recusaDeDestino\(escopo, \{ locationId: localDaVolta \}\)/, "SEC-41"],
  ["kits/actions.ts", "emprestarKitAction", /recusaDosItensDoKit\(s, escopo, kitId\)/, "SEC-42"],
  ["kits/actions.ts", "devolverKitAction", /recusaDosItensDoKit\(s, escopo, kitId\)/, "SEC-42"],
  ["frota/actions.ts", "updateVehicleAction", /recusaDeDestino\(escopo, \{ categoryId: data\.categoryId \}\)/, "SEC-43"],
  ["ativos/campo/actions.ts", "cadastrarEmCampoAction", /categoryId: num\(formData\.get\("categoryId"\)\),\s*\};\s*await autorizarCriacao\("asset:create", destino\)/, "SEC-43"],
  ["inventario/actions.ts", "recordCountAction", /saveUpload\(photo, `inventory\/\$\{cont\.sessao\}`/, "SEC-43"],
  ["manutencao/preventiva/actions.ts", "createScheduleAction", /autorizar\(`\$\{recursoDo\(itemType\)\}:update`/, "SEC-43"],
  ["manutencao/preventiva/actions.ts", "completeScheduleAction", /autorizar\(`\$\{recursoDo\(await tipoDoPlano\(id\)\)\}:update`/, "SEC-43"],
  ["manutencao/preventiva/actions.ts", "deleteScheduleAction", /autorizar\(`\$\{recursoDo\(await tipoDoPlano\(id\)\)\}:delete`/, "SEC-43"],
];

describe("destino conferido nas ações (SEC-41..43)", () => {
  for (const [arquivo, acao, exige, item] of CASOS) {
    it(`${item}: ${arquivo} › ${acao}`, () => {
      expect(corpo(arquivo, acao)).toMatch(exige);
    });
  }

  it("a pasta da foto do inventário não vem mais do formulário", () => {
    expect(corpo("inventario/actions.ts", "recordCountAction")).not.toMatch(/inventory\/\$\{sessionId\}/);
  });

  it("a preventiva não pede mais `asset:*` fixo para veículo", () => {
    const s = readFileSync(join(APP, "manutencao/preventiva/actions.ts"), "utf8");
    expect(s).not.toMatch(/autorizar\("asset:(update|delete)"/);
  });
});
