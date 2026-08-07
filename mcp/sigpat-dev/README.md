# MCP sigpat-dev

Acelera o desenvolvimento do SIGPAT gerando código que **segue os padrões do plano** (Drizzle schema + triggers de auditoria/soft-delete + service + Zod + telas shadcn + testes).

## Ferramentas (tools)

| Tool | Descrição | Entrada |
|------|-----------|---------|
| `scaffold_entidade` | Gera schema Drizzle + migration + service + rotas para uma nova entidade (já com colunas de trilha e trigger de auditoria) | `{ nome, campos[], orgScoped? }` |
| `scaffold_tela` | Gera listagem (DataTable) + ficha (abas) + formulário (Zod) shadcn para uma entidade | `{ entidade, telas[] }` |
| `gerar_migration` | Cria migration Drizzle a partir do diff do schema | `{ nome }` |
| `aplicar_auditoria` | Anexa triggers de auditoria/soft-delete a uma tabela | `{ tabela }` |
| `gerar_permissoes` | Cria permissões (recurso×ação) e adiciona à matriz RBAC | `{ recurso }` |
| `gerar_seed` | Cria dados de exemplo para uma entidade | `{ entidade, quantidade }` |
| `gerar_teste` | Cria testes Vitest/Playwright do fluxo | `{ entidade, fluxo }` |
| `checar_padroes` | Lint arquitetural: trilha, soft-delete, RBAC, i18n presentes | `{ caminho }` |

## Garantias (guardrails)
- Só escreve dentro de `PROJECT_ROOT`.
- Toda entidade gerada já inclui: `organization_id` (se orgScoped), colunas de trilha, trigger de auditoria, filtro de soft-delete, permissões RBAC e chaves i18n.
- Nunca aplica migration em produção sem flag explícita.
- Gera código em pt-BR nas strings de UI (chaves i18n).

Ver [ARQUITETURA.md](ARQUITETURA.md) para o esqueleto.
