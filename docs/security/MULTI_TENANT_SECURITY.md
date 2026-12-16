# Isolamento entre organizações

Como o SIGPAT impede que uma organização leia ou altere dados de outra, e o que um
desenvolvedor precisa fazer ao escrever código novo.

## 1. Modelo

- **Base compartilhada:** todas as organizações estão nas mesmas tabelas, separadas pela coluna
  `organization_id` (obrigatória nas tabelas de domínio).
- **A organização vem do servidor, nunca do cliente.** Ela sai da sessão (`session.orgId`), que é
  lida do banco a cada requisição (SEC-01, SEC-07). Nenhuma action nem rota aceita
  `organizationId` de formulário, consulta ou corpo.
- **Dentro da organização** há o recorte por área (local, departamento, empresa, categoria),
  vindo dos papéis da pessoa (`src/modules/escopo.ts`, docs/11 e docs/21).
- **A plataforma** (super-admin) fica acima das organizações: backup do banco, criar e desativar
  organizações, identidade da tela de entrada (SEC-11, `exigirPlataforma`).

## 2. As camadas de defesa

| Camada | Onde | O que garante |
|---|---|---|
| 1. Sessão | `src/lib/session.ts` (`sessaoDoToken`) | conta ativa, organização existente, sessão não revogada |
| 2. Tela | `src/middleware.ts` + `src/lib/porteiro.ts` | a permissão da tela antes de renderizar (SEC-20) |
| 3. Permissão | `can`/`assertCan` (`src/lib/rbac.ts`) | negação por padrão; `recurso:manage` cobre as ações; `deny` vence |
| 4. Registro principal | `autorizar`/`recusaDeArea` (`src/lib/guarda.ts`) | o registro **existe na organização** (sempre, inclusive para o irrestrito, SEC-10) e está na área |
| 5. Chaves de apoio | `existeNaOrganizacao`, `exigirDaOrganizacao`, `exigirDestinatario` (`src/lib/da-organizacao.ts`) | categoria, local, pessoa, conta… são da organização (SEC-13, SEC-14) |
| 6. Consulta | cada `select`/`update` com `eq(tabela.organizationId, orgId)`; `join` com organização **e** tipo | nada de outra organização volta, nem por `join` polimórfico |
| 7. Arquivos | `/api/media` com o caminho resolvido e o dono conferido (SEC-15); `saveUpload` estrito (SEC-16) | fotos e anexos por organização |
| 8. Operações de plataforma | `exigirPlataforma()` | backup, organizações e identidade fora do alcance dos clientes (SEC-11) |
| 9. API v1 | `apiAuth` + `api_tokens` (`src/modules/api-tokens.ts`) | o token é de **uma** organização, com escopo, validade e revogação; organização excluída derruba o token (SEC-48) |

## 3. Por que não RLS (Row Level Security) agora

O PostgreSQL permite isolar por política de linha (`SET app.org_id` + `CREATE POLICY`). Avaliamos e
**não** adotamos nesta etapa, por três motivos:

1. A aplicação usa um único usuário de banco, com pool de conexões. A RLS exigiria
   `SET LOCAL app.org_id` em **toda** transação, inclusive nas leituras fora de `withAudit`; uma
   esquecida devolve **zero linhas sem erro**, o que é difícil de diagnosticar.
2. As rotinas da plataforma (backup, cron para todas as organizações, migração da trilha) precisam
   atravessar organizações e exigiriam um papel de banco separado com `BYPASSRLS`.
3. As camadas 4 a 6 já estão cobertas por teste com duas organizações (§5).

**Recomendação:** adotar a RLS como segunda barreira, começando pelas tabelas de dados pessoais
(`people`, `users`, `checkout_acceptances`), com um papel de banco da aplicação **sem** `BYPASSRLS`
e um papel de plataforma separado. Também recomendamos chaves estrangeiras compostas
`(organization_id, id)`, que impedem no próprio banco a referência cruzada (SEC-13).

## 4. Regras para código novo

1. **Nunca** leia `organizationId` do cliente. Use `s.orgId` ou `ctx.orgId`.
2. Toda ação que altera um registro existente passa por `autorizar(permissão, { tipo, id })`.
3. Todo id de apoio vindo do formulário passa por `exigirDaOrganizacao(tabela, id, orgId)`.
4. Todo destinatário polimórfico passa por `exigirDestinatario(tx, orgId, tipo, id)`.
5. Todo `join` por id inclui `eq(<tabela>.organizationId, <origem>.organizationId)` e, se for
   polimórfico, o tipo (`eq(x.itemType, "asset")`).
6. Operações que alcançam a organização inteira (importar, numerar tudo, gerir usuários e
   papéis) usam `autorizarGeral`.
7. Operações acima das organizações usam `exigirPlataforma`.
8. Rota de API: `getSession` → `can(...)` → recorte → `semCache`, com `origemConfere` em POST com
   cookie e `mensagemSegura` no `catch`.
9. Busca de chave em objeto literal com entrada do usuário: `Object.hasOwn`.
10. O teste estático `tests/guarda-das-acoes.test.ts` falha se uma action nova não chamar a guarda.

## 5. Testes com duas organizações

Todos criam as organizações A e B num banco descartável e provam que A não lê nem grava em B:

| Arquivo | Cobre |
|---|---|
| `tests/integracao/isolamento.test.ts` | guarda com irrestrito (SEC-10), chaves de apoio (SEC-13), entrega a pessoa de B (SEC-14), tipo inválido de destinatário, índice de B (SEC-12), contagem em sessão de B e encerrada (SEC-17), `join` polimórfico |
| `tests/integracao/concorrencia-e-chaves.test.ts` | bem com categoria, local ou situação de B (SEC-13) |
| `tests/integracao/escalada.test.ts` | conta de B fora do alcance, local pai de B (SEC-33, SEC-35) |
| `tests/integracao/escopo.test.ts`, `guarda.test.ts`, `comigo.test.ts` | recorte por área dentro da organização |
| `tests/integracao/rotas-api.test.ts` | rotas de API com sessão real: permissão, origem e cache |
| `tests/integracao/api-tokens.test.ts` | token da organização A não é revogado por B; rota da API v1 com token, sem token e com escopo errado (SEC-48) |

**Lacuna conhecida:** não há teste automatizado para conta de **organização excluída** (o filtro
`organizations.deletedAt is null` em `sessaoDoToken` e na entrada foi revisado no código).
