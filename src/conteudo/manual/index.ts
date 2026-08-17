import type { Capitulo } from "./tipos";
import { PRIMEIROS_PASSOS, ESTRUTURA } from "./basico";
import { BENS_MOVEIS, FROTA, OUTROS_BENS } from "./patrimonio";
import { ESTOQUE, OPERACAO, PESSOAS } from "./operacao";
import { CONTABILIDADE, RELATORIOS } from "./contabilidade";
import { ACESSOS, ADMINISTRACAO, DUVIDAS } from "./acessos";
import { DADOS_PESSOAIS } from "./privacidade";

export * from "./tipos";

/** Ordem de leitura do manual — vale para a tela e para os arquivos gerados. */
export const MANUAL: Capitulo[] = [
  PRIMEIROS_PASSOS,
  ESTRUTURA,
  BENS_MOVEIS,
  FROTA,
  OUTROS_BENS,
  ESTOQUE,
  OPERACAO,
  PESSOAS,
  CONTABILIDADE,
  RELATORIOS,
  ACESSOS,
  ADMINISTRACAO,
  DADOS_PESSOAIS,
  DUVIDAS,
];

export function capituloPorSlug(slug: string): Capitulo | undefined {
  return MANUAL.find((c) => c.slug === slug);
}

/** Capítulos que fazem sentido para os módulos habilitados na organização. */
export function capitulosVisiveis(flags: { contabil?: boolean } = {}): Capitulo[] {
  return MANUAL.filter((c) => !c.requer || flags[c.requer]);
}
