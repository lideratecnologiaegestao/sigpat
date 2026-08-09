# 04 — Segurança & Auditoria

> Princípio-mestre: **nada é apagado; tudo é auditado.**
> Este documento distingue o que está **implementado** do que continua **previsto**.

## 1. Autenticação — implementado

- Sessão própria: JWT HS256 assinado com `jose`, no cookie `sigpat_session`
  (`httpOnly`, `sameSite=lax`, `secure` quando `NODE_ENV=production`).
- Senhas em **Argon2id** (`@node-rs/argon2`).
- Recuperação de senha por token de uso único e validade curta, enviado por e-mail.
- Usuário desativado não entra, mesmo com a senha correta.
- Proteção de rotas por middleware sobre o grupo `(app)`.

**Previsto e não implementado:** 2FA TOTP, OAuth (Google/Microsoft), política de senha
configurável, bloqueio por tentativas, revogação de sessão individual.

## 2. Autorização — implementado

Três camadas independentes, detalhadas em [11 — Controle de acesso](11-controle-de-acesso.md).

1. **Permissões** `recurso:ação` em `permissions` × `role_permissions`.
   22 recursos, 10 ações. Sincronizadas por `npm run db:permissoes`.
2. **Abrangência** em `role_scopes`: recortes por filial, departamento, empresa e categoria,
   com marcador de somente leitura. Filiais em profundidade livre; o recorte desce a árvore.
3. **Guardas na gravação**: `autorizar(permissao, alvo)` e `autorizarCriacao(permissao, destino)`
   conferem permissão **e** área antes de qualquer alteração.

Papéis de sistema: Super-Admin, Administrador, Gestor de Patrimônio, Operador, Colaborador,
Auditor.

O **contexto de trabalho** (cookie `sigpat_contexto`) é revalidado contra a abrangência a cada
leitura — um cookie adulterado não concede acesso a filial alheia.

## 3. Row-Level Security — previsto, não implementado

O isolamento entre organizações é garantido pelo filtro obrigatório por `organizationId` em toda
consulta. RLS no PostgreSQL continua desejável como rede de segurança contra SQL escrito à mão:

```sql
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY org_isolation ON assets USING (
  organization_id = current_setting('app.current_org_id')::bigint
  OR current_setting('app.is_super_admin', true) = 'on'
);
```

## 4. Auditoria imutável — implementado

- `fn_audit_log_change()` dispara `AFTER INSERT/UPDATE/DELETE` nas tabelas de domínio e grava em
  `audit_log`: tabela, registro, ação, valores antes e depois em JSONB, autor, IP e requisição.
- O contexto do ator é estabelecido **na transação** por `withAudit(ctx, tx => …)` — a trilha sabe
  quem agiu, de onde e em qual requisição.
- `audit_log` é **somente-inclusão**: não há tela, permissão ou script que altere ou remova um
  evento gravado.
- `apply-triggers.ts` separa `DOMAIN_TABLES` (auditoria + guarda) de `APPEND_ONLY_TABLES`.
- A consulta da trilha respeita a abrangência: `condicaoAuditoria` filtra por subconsulta `EXISTS`
  sobre a tabela de cada registro. Tabelas de administração só aparecem para quem é irrestrito.

**Previsto e não implementado:** particionamento mensal de `audit_log`, eventos de
`LOGIN`/`LOGIN_FAIL`/`EXPORT` como ações próprias.

## 5. Soft-delete universal — implementado

- Toda tabela de domínio tem `deleted_at` e `deleted_by`; as listas filtram `deleted_at IS NULL`.
- `fn_guard_no_hard_delete()` **recusa `DELETE`** nas tabelas de domínio. A regra é do banco:
  nem o super-admin a contorna, e nenhum caminho de código a evita.
- **Lixeira** em `/lixeira`, com restauração.
- Consequência prática: rotinas que precisariam "apagar e regravar" usam
  `onConflictDoUpdate` limpando `deletedAt` — é assim que o refazimento de um fechamento contábil
  revive as linhas anteriores.

**Não implementado:** purga por retenção. Hoje não há caminho para remoção física, e isso é
intencional.

## 6. Proteções da aplicação

| Proteção | Situação |
|----------|----------|
| Validação de entrada (Zod) nas ações | Implementado |
| CSRF | Coberto pelas Server Actions |
| Uploads servidos por rota própria, fora do estático | Implementado |
| Segredos em `.env`, fora do versionamento | Implementado |
| Rotinas protegidas por `CRON_SECRET` | Implementado |
| Rate limiting em login e API | **Não implementado** |
| Headers de segurança (CSP, HSTS) | **Não implementado** |
| Sanitização de SVG no upload | **Não implementado** |
| Webhooks com assinatura HMAC e allowlist de destino | **Não implementado** — risco de SSRF registrado em [07](07-roadmap-fases.md) |
| Criptografia de campos sensíveis (chaves de licença) | **Não implementado** |

## 7. LGPD e privacidade

- Dados pessoais mínimos: nome, documento, contato e vínculo.
- O aceite de termo de responsabilidade é registrado com data, hora e IP.
- Toda consulta e alteração de dados de pessoas passa pela trilha de auditoria.
- **Anonimização em vez de exclusão** é a única via coerente com o soft-delete e com a trilha
  imutável — a rotina de anonimização ainda **não** existe.

## 8. Backup e continuidade

- `npm run db:backup` (`pg_dump`) e `npm run db:restore`; geração e listagem também pela tela
  **Configurações › Backups**.
- Poda automática de backups antigos pela rotina.
- **Backup no mesmo servidor não é backup.** Leve as cópias para fora e teste a restauração.

## 9. Ao acrescentar uma tabela de domínio

1. Incluir `deleted_at` / `deleted_by` e `organization_id`.
2. Registrar a tabela em `DOMAIN_TABLES` e rodar `npm run db:triggers`.
3. Acrescentar o recurso em `RESOURCES` e rodar `npm run db:permissoes`.
4. Filtrar por escopo nas listagens e guardar as gravações — ver
   [11](11-controle-de-acesso.md).
