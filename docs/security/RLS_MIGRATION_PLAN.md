# SIGPAT — Plano de migração para RLS (Hardening 2.0)

Este documento faz parte da etapa [SECURITY_HARDENING_V2.md](SECURITY_HARDENING_V2.md), §6 da
missão. A regra da missão é: **não aplicar RLS globalmente antes de validar todos os fluxos
afetados.** Por isso esta etapa entrega só uma prova de conceito e o plano. Nenhuma política
foi criada em HML nem em produção.

## 1. Situação em 17/12/2026

O isolamento entre organizações é feito hoje pela aplicação, em camadas, com testes:

- porteiro das telas;
- guardas de área;
- chaves de apoio;
- filtro de organização em toda gravação (trava estática).

O banco acrescenta as FKs compostas da migração 0043 ([DATABASE_INTEGRITY.md](DATABASE_INTEGRITY.md)).

Bloqueios medidos para a RLS:

| Bloqueio | Medida |
|---|---|
| O papel da aplicação é **dono** das tabelas. Sem `FORCE ROW LEVEL SECURITY`, a política não vale para o dono | HML: `sigpat_hml` dono de `people` e `assets`, sem superusuário nem `BYPASSRLS` |
| Leituras **fora** de transação com contexto (`db.select` direto) | **444** chamadas `db.select` e 2 `db.selectDistinct`, contra 112 `tx.select` |
| Leituras e `join` por tabela candidata | `people`: 19 em 15 arquivos. `checkout_acceptances`: 10 em 8. `users`: 50 em 31. `assets`: 108 em 47 |
| Rotinas que atravessam organizações | Cron de todas as organizações, backup (`pg_dump`), envio da trilha, scripts `db:*` e o login (procura o e-mail em todas) |

Uma leitura sem contexto, com a RLS ligada, devolve **zero linhas e nenhum erro**. A tela
aparece vazia, e o defeito é difícil de notar. A prova de conceito confirma esse comportamento.

## 2. Prova de conceito (V2-RLS-01)

`tests/integracao/rls-piloto.test.ts` cria, só no esquema descartável dos testes, uma política
em `people` e a remove no fim:

```sql
alter table people enable row level security;
alter table people force row level security;
create policy people_da_organizacao on people
  using (organization_id = nullif(current_setting('app.current_org_id', true), '')::bigint
         or current_setting('app.rls_plataforma', true) = 'on')
  with check (organization_id = nullif(current_setting('app.current_org_id', true), '')::bigint
              or current_setting('app.rls_plataforma', true) = 'on');
```

Cada transação do teste assume um papel comum (sem superusuário, sem `BYPASSRLS`), como será o
da aplicação. O teste prova cinco comportamentos:

1. Com `app.current_org_id`, que o `withAudit` já grava, só a organização aparece.
2. Inserir pessoa em outra organização é recusado pelo banco (`WITH CHECK`).
3. Alterar pessoa de outra organização não alcança a linha.
4. **Sem contexto, a leitura devolve zero linhas, sem erro.**
5. A plataforma atravessa organizações só com `app.rls_plataforma = on`, explícito.

## 3. Plano em fases

Cada fase vai primeiro ao HML, fica em observação e só depois segue para produção, com
aprovação. Cada uma tem rollback de uma linha (`alter table … disable row level security`).

### Fase 1: contexto em toda leitura (sem RLS ainda)

- Criar `comOrganizacao(orgId, fn)`: uma transação de leitura com o mesmo `set_config` do
  `withAudit`.
- Migrar as leituras de `people`, `checkout_acceptances` e `users` para ela, arquivo por arquivo.
- Criar uma trava estática, como a de `tests/isolamento-mutacoes.test.ts`, que recuse
  `db.select` sobre tabela com RLS planejada.
- **Critério de saída:** zero `db.select` fora de contexto nessas três tabelas, com a trava verde.

### Fase 2: papéis de banco

- `sigpat_app`: sem `BYPASSRLS`, para a aplicação.
- `sigpat_plataforma`: com `BYPASSRLS` (ou o interruptor `app.rls_plataforma`), só para cron,
  backup, envio da trilha e scripts. Ele entra nos contêineres de rotina, não no `app`.
- O login procura a conta em todas as organizações: passa a usar uma função `SECURITY DEFINER`
  que devolve só o necessário, ou o papel de plataforma.
- A troca de papel é mudança de credencial em produção e exige aprovação. Segue o procedimento
  de [AUTHENTICATION_HARDENING.md](AUTHENTICATION_HARDENING.md).

### Fase 3: RLS na tabela-piloto

- `people` com `ENABLE` + `FORCE` + a política acima, no HML.
- Observar: telas de pessoas, termo, entrega, importação, relatórios, painel e API v1.
- **Critério de saída:** suíte de integração verde com o papel `sigpat_app` e uma semana de HML
  sem tela vazia.

### Fase 4: ampliar

Ampliar na ordem `checkout_acceptances`, `users`, `assets` e depois as demais tabelas com
`organization_id`, uma por publicação, cada uma com a mesma observação.

## 4. O que não fazer

- Não ligar `FORCE` em produção antes da fase 1. A tela vazia não dá erro e passaria despercebida.
- Não dar `BYPASSRLS` ao papel da aplicação "para destravar": anula a barreira inteira.
- Não usar a RLS como **única** barreira. Ela complementa as camadas da aplicação, não as
  substitui.
