# 04 — Segurança & Auditoria

> Princípio-mestre: **nada é apagado; tudo é auditado.**

## 1. Autenticação
- **Auth.js (NextAuth v5)** com provedor de credenciais (senha via Argon2id) + OAuth opcional (Google/Microsoft para escolas/empresas).
- **2FA TOTP** (app autenticador) com códigos de backup; pode ser **obrigatório por organização**.
- Política de senha configurável (tamanho, complexidade, expiração), bloqueio por tentativas (`login_attempts`), lockout temporário.
- Sessões com expiração, "lembrar-me", revogação; cookies `HttpOnly`, `Secure`, `SameSite`.
- Recuperação de senha por token de uso único com expiração.

## 2. Autorização (RBAC + escopo)
- Modelo **`roles` × `permissions`** (recurso × ação) com efeito `allow|deny`.
- Recursos: asset, license, consumable, accessory, component, vehicle, real_estate, movement, inventory, maintenance, report, audit, user, role, org, settings, webhook, tag.
- Ações: `view, create, update, delete(desativar), restore, checkout, checkin, approve, audit, export, purge, manage`.
- **Escopo por organização** (obrigatório) e opcional por **local/departamento** (ex.: operador só do Prédio A).
- Papéis do sistema pré-definidos: Super-Admin, Admin da Org, Gestor de Patrimônio, Almoxarife, Operador, Colaborador, Auditor (read-only).
- Aplicação em **3 camadas**: middleware de rota (coarse) → Server Action/service (fina, `assertCan(user, 'asset:checkout', asset)`) → **RLS** no banco (defesa final).

## 3. Row-Level Security (opcional, recomendado)
Mesmo no modelo multi-org "mesma instância", ativar RLS por `organization_id` protege contra vazamento entre orgs, inclusive em SQL cru:
```sql
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY org_isolation ON assets USING (
  organization_id = current_setting('app.current_org_id')::bigint
  OR current_setting('app.is_super_admin', true) = 'on'
);
```

## 4. Auditoria imutável (journal)
- Trigger `AFTER INSERT/UPDATE/DELETE` em todas as tabelas de domínio grava em `audit_log` (JSONB old/new + campos alterados). Ver [02 — Modelo de Dados](02-modelo-dados.md).
- `audit_log` é **append-only**: `REVOKE UPDATE, DELETE` do papel da aplicação + trigger que bloqueia alteração; particionada por mês.
- Contexto do ator (`app.current_user_id`, `app.client_ip`, `app.request_id`) injetado por transação — a trilha sabe **quem/de onde/em qual requisição**.
- Ações especiais registradas: `SOFT_DELETE`, `RESTORE`, `PURGE`, `LOGIN`, `LOGIN_FAIL`, `PERMISSION_CHANGE`, `EXPORT`.

## 5. Soft-delete universal ("nada é apagado")
- Toda tabela de domínio tem `deleted_at` / `deleted_by`.
- Desativar = set `deleted_at`; restaurar = limpar. Listas do app filtram `deleted_at IS NULL`.
- Trigger `BEFORE DELETE` **impede hard-delete** (ou converte em soft) salvo purga administrativa autorizada (`SET LOCAL app.allow_purge = 'on'` + permissão `purge`).
- **Lixeira lógica** (tela L2) para ver e restaurar desativados.
- **Purga** só por retenção (ex.: dados soft-deletados há > N anos), sempre logada e sob permissão especial.

## 6. Proteções da aplicação
- **Validação Zod** em toda entrada (client + server); nunca confiar no cliente.
- Server Actions já mitigam CSRF; APIs externas exigem token assinado.
- **Rate limiting** (por IP/usuário/rota) para login, API e scanners.
- **Upload seguro**: tipos permitidos, verificação de conteúdo, **sanitização de SVG**, antivírus opcional, storage fora do webroot.
- **Headers de segurança**: CSP, HSTS, X-Frame-Options, Referrer-Policy; `ALLOW_IFRAMING` configurável.
- **Segredos**: `.env` fora do versionamento; chaves de licença e campos sensíveis **criptografados** (pgcrypto/coluna encrypted).
- **Webhooks** assinados (HMAC), com allowlist de destino (evita SSRF a alvos internos).
- **API tokens** com escopo, expiração e hash; revogáveis.

## 7. LGPD / Privacidade
- Dados pessoais mínimos; base legal registrada.
- Exportar/portar dados de um titular; anonimização em vez de exclusão (coerente com soft-delete + auditoria).
- Registro de consentimento para termos de responsabilidade.
- Trilha de acesso a dados sensíveis (quem exportou/visualizou).

## 8. Backup & continuidade
- `pg_dump` agendado + snapshot de storage; retenção configurável.
- Restauração testada; migrations idempotentes; healthchecks.

## 9. Matriz de permissões (exemplo resumido)

| Recurso \ Papel | Super-Admin | Admin Org | Gestor | Almoxarife | Operador | Colaborador | Auditor |
|-----------------|:-----------:|:---------:|:------:|:----------:|:--------:|:-----------:|:-------:|
| Ativos ver | ✔ | ✔ | ✔ | ✔ | ✔ | próprios | ✔ |
| Ativos criar/editar | ✔ | ✔ | ✔ | – | – | – | – |
| Check-out/in | ✔ | ✔ | ✔ | ✔ | ✔ | – | – |
| Desativar (soft) | ✔ | ✔ | ✔ | – | – | – | – |
| Restaurar | ✔ | ✔ | – | – | – | – | – |
| Purga física | ✔ | – | – | – | – | – | – |
| Estoque mov. | ✔ | ✔ | ✔ | ✔ | – | – | – |
| Config/Usuários | ✔ | ✔ | – | – | – | – | – |
| Auditoria ler | ✔ | ✔ | ✔ | – | – | – | ✔ |
| Exportar | ✔ | ✔ | ✔ | ✔ | – | – | ✔ |
