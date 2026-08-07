---
name: auditoria-check
description: Verifica se uma entidade/tela respeita as regras de auditoria imutável, soft-delete universal e RBAC do SIGPAT ("nada é apagado"). Use antes de concluir qualquer módulo ou PR.
---

# Skill: Verificação de Auditoria & Soft-delete

Antes de dar um módulo por pronto, confirme:

## Banco
- [ ] Tabela tem `deletedAt` / `deletedBy`.
- [ ] Trigger `audit.log_change` (AFTER INSERT/UPDATE/DELETE) anexada.
- [ ] Trigger `guard.no_hard_delete` (BEFORE DELETE) anexada.
- [ ] `audit_log` continua append-only (sem GRANT de UPDATE/DELETE ao app).
- [ ] Índice `(organizationId, deletedAt)`.

## Aplicação
- [ ] Services fazem soft-delete (UPDATE deletedAt), nunca DELETE.
- [ ] Contexto injetado por transação: `app.current_user_id`, `app.request_id`, `app.client_ip`.
- [ ] Todas as consultas filtram `deletedAt IS NULL` (exceto lixeira/auditoria).
- [ ] Restaurar e purgar exigem permissão e são auditados.

## RBAC
- [ ] Permissões `view/create/update/delete/restore/export` existem e são checadas.
- [ ] Escopo por `organizationId` garantido nas 3 camadas (middleware/service/RLS).

## Evidência
- [ ] Teste que prova: DELETE físico é bloqueado; alteração gera linha em `audit_log`; item soft-deletado some das listas e aparece na lixeira; restaurar funciona.

Se algum item falhar, corrija antes de concluir.
