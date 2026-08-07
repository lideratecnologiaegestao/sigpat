---
name: nova-entidade
description: Cria uma nova entidade de domínio do SIGPAT ponta a ponta (schema Drizzle, migration, triggers de auditoria e soft-delete, service, permissões RBAC e chaves i18n). Use ao adicionar qualquer tabela nova ao sistema.
---

# Skill: Nova Entidade (SIGPAT)

Ao criar uma entidade de domínio, siga EXATAMENTE este checklist para manter os padrões do plano (ver `docs/02-modelo-dados.md` e `docs/04-seguranca-auditoria.md`).

## Passos
1. **Schema Drizzle** em `src/db/schema/<entidade>.ts`:
   - Inclua sempre: `id`, `organizationId` (se org-scoped), colunas de trilha (`createdAt, updatedAt, createdBy, updatedBy, deletedAt, deletedBy`).
   - Índices: `(organizationId, deletedAt)` + os de consulta quente.
2. **Migration**: `drizzle-kit generate` → revisar SQL.
3. **Auditoria + soft-delete**: anexe os triggers (`audit.log_change`, `guard.no_hard_delete`) à tabela.
4. **Service** em `src/modules/<entidade>/`: CRUD que faz *soft-delete* (nunca DELETE), injeta contexto de auditoria (`app.current_user_id`, `request_id`, `client_ip`), filtra `deletedAt IS NULL`.
5. **Validação Zod** compartilhada (`create`/`update`).
6. **RBAC**: registre permissões `entidade:view|create|update|delete|restore|export` e adicione à matriz.
7. **i18n**: chaves em pt-BR (e stubs en/es).
8. **Testes**: Vitest do service + Playwright do fluxo principal.
9. **Rodar** `checar_padroes` (MCP dev) para validar trilha/soft-delete/RBAC/i18n.

## Regras invioláveis
- Nada de hard-delete. Toda "exclusão" é `deletedAt`.
- Toda escrita é auditável.
- Toda tabela org-scoped filtra por `organizationId`.
