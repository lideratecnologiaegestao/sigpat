/**
 * As telas do módulo contábil.
 *
 * Exportada porque o manual guia por estes nomes: renomear um item aqui e
 * esquecer o manual transforma a instrução em caça ao tesouro, e um teste
 * cobra os dois lados.
 *
 * Mora fora do layout.tsx porque o Next.js só aceita exportações próprias de
 * layout ali (default, metadata, dynamic…) e recusa o `next build` com
 * qualquer outra.
 */
export const ABAS_CONTABEIS = [
  { href: "/contabil", label: "Painel" },
  { href: "/contabil/plano", label: "Plano de contas" },
  { href: "/contabil/indices", label: "Índices" },
  { href: "/contabil/fechamento", label: "Fechamento" },
  { href: "/contabil/relatorio", label: "Relatório de valores" },
  { href: "/contabil/prestacao", label: "Prestação de contas" },
] as const;
