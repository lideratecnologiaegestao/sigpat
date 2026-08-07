# 09 — UX & Acessibilidade

## Princípios de UX
1. **Rápido de operar**: as tarefas frequentes (cadastrar, entregar, devolver, inventariar) em poucos cliques/toques.
2. **Consistência**: mesmo padrão de grid, ficha (abas), formulário e ações em todos os módulos.
3. **Contexto sempre visível**: organização atual, quem está logado, migalhas (breadcrumbs).
4. **Feedback imediato**: toasts, estados de carregamento (skeletons), otimista onde seguro.
5. **Mobile-first no campo**: scanner e inventário pensados para o celular.
6. **Prevenção de erro**: confirmação para ações destrutivas (que aqui são *desativações*, nunca exclusões).

## Design System
- **shadcn/ui + Radix + TailwindCSS**: componentes acessíveis por padrão (foco, teclado, ARIA).
- **Tokens de tema**: cores, tipografia, espaçamento; **modo claro/escuro**; marca por organização.
- Componentes-chave: DataTable (TanStack), FormField (Zod + react-hook-form), StatCard, StatusBadge, Timeline (histórico), Scanner, LabelPreview, TreeSelect (locais), AuditDiff.
- Ícones: lucide-react.
- Densidade ajustável (confortável/compacto) nas grids.

## Acessibilidade — WCAG 2.2 nível AA
- **Semântica correta**: `<table>/<thead>/<th scope>`, landmarks, headings hierárquicos.
- **Teclado 100%**: toda ação alcançável por Tab/Setas/Enter/Espaço; atalhos (ex.: `/` busca, `n` novo, `g a` ir para ativos).
- **Foco visível**: `:focus-visible` com contraste ≥ 3:1; nunca remover outline sem substituto.
- **Tabelas acessíveis**: `aria-sort` nos cabeçalhos ordenáveis; `aria-live="polite"` para anunciar mudanças de ordenação/filtragem/contadores de inventário.
- **Contraste**: texto ≥ 4.5:1 (AA); componentes/estado ≥ 3:1.
- **Formulários**: `label` associado, mensagens de erro ligadas por `aria-describedby`, `aria-invalid`.
- **Alvo de toque** ≥ 24×24px (WCAG 2.2), espaçamento adequado no mobile.
- **Movimento reduzido**: respeitar `prefers-reduced-motion`.
- **Leitores de tela**: testar com NVDA/VoiceOver; textos alternativos em imagens de ativos.
- **Não depender só de cor**: status usa cor + ícone + texto.

## Internacionalização
- **next-intl**, padrão **pt-BR**; en-US e es como próximos.
- Datas/números/moeda por locale da organização; timezone por org.

## Testes de acessibilidade
- `@axe-core/playwright` nos e2e; lint `eslint-plugin-jsx-a11y`; checagem manual por teclado a cada fase.
- Meta: **0 violações críticas/sérias** por release.

## Padrões de tela (reuso)
- **Listagem**: barra de filtros + busca + ações em massa + tabela + paginação + exportar.
- **Ficha**: header com identidade + status + ações; abas (Detalhes/Histórico/Anexos/Manutenção/Auditoria).
- **Formulário**: seções, campos dinâmicos por modelo, validação inline, salvar/cancelar fixos.
- **Wizard** (inventário, importação): passos com progresso e possibilidade de voltar.
- **Vazios (empty states)**: orientam a próxima ação.
