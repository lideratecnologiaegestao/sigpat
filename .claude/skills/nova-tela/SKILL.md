---
name: nova-tela
description: Cria uma tela do SIGPAT (listagem, ficha ou formulário) seguindo o design system shadcn/ui, acessibilidade WCAG 2.2 AA e os padrões de UX do plano. Use ao adicionar qualquer tela nova.
---

# Skill: Nova Tela (SIGPAT)

Referências: `docs/03-modulos-e-telas.md`, `docs/09-ux-acessibilidade.md`.

## Tipos de tela e padrões
- **Listagem**: `DataTable` (TanStack, server-side) com filtros, busca, ordenação (`aria-sort`), paginação, seleção múltipla, ações em massa, exportar (CSV/XLSX/PDF), densidade, salvar visão. Empty state orientando ação.
- **Ficha**: header (identidade + `StatusBadge` + ações) e abas: Detalhes · Histórico · Anexos · Manutenção · **Auditoria** (sempre presente).
- **Formulário**: `react-hook-form` + Zod; campos dinâmicos por modelo; erros ligados por `aria-describedby`; botões fixos salvar/cancelar.

## Acessibilidade (obrigatório)
- Teclado 100% (Tab/Setas/Enter/Espaço); `:focus-visible` com contraste ≥ 3:1.
- Tabela semântica; `aria-live="polite"` para anúncios de ordenação/filtragem.
- Contraste AA; status por cor + ícone + texto; alvo de toque ≥ 24px.
- Rodar `@axe-core/playwright` — 0 violações críticas.

## i18n
- Strings via next-intl (pt-BR padrão). Nunca hard-code texto.

## Checklist final
- [ ] RBAC aplicado (esconder/desabilitar ações sem permissão)
- [ ] Estados de carregamento (skeleton) e erro
- [ ] Responsivo (mobile-first no campo)
- [ ] Teste e2e do fluxo principal
