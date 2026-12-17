# SIGPAT — Hardening de segurança 2.0

Esta etapa consolida as auditorias black box e white box e as verificações independentes
feitas sobre o commit `94f57711df3671f54dccb46173cc924309153a89`.

| | |
|---|---|
| Branch | `security/hardening-v2` |
| SHA inicial | `94f57711df3671f54dccb46173cc924309153a89` (main em 17/12/2026) |
| SHA final | _a preencher no fechamento_ |
| Matriz de achados | [SECURITY_REMEDIATION_MATRIX.json](SECURITY_REMEDIATION_MATRIX.json) |

Regras desta etapa:

- só dados fictícios, no ambiente local e no HML;
- nenhuma migration destrutiva e nenhuma mudança em produção sem aprovação;
- nenhum controle desligado para um teste passar;
- um commit por grupo de alterações.

## Checklist de progresso

Este checklist é atualizado a cada commit.

### P0

- [x] **Frota, camada de serviço** (§3 da missão): commit `V2-FROTA`, testes em `tests/integracao/frota-isolamento.test.ts`
- [x] **Auditoria multi-tenant global** (§4): mutações revisadas uma a uma, filtro em 34, V2-10 corrigido, trava estática. Ver [TENANT_ISOLATION_V2.md](TENANT_ISOLATION_V2.md)
- [x] **Integridade no PostgreSQL** (§5): HML e produção medidos sem alterar nada (0 cruzadas, 0 órfãs); 80 FKs compostas (migração 0043) com rollback. Ver [DATABASE_INTEGRITY.md](DATABASE_INTEGRITY.md). Falta aplicar no HML e na produção
- [x] **Autorização e RBAC** (§7): telas negadas por padrão, recusa vence `manage`, papel de outra organização não conta, organização desativada sai do app e dos leitores, travas de plataforma testadas. Ver V2-RBAC abaixo
- [x] **Credenciais, sessões e incidentes** (§2): MFA obrigatório para a plataforma, rotação versionada das duas chaves, revogação em massa, revisão de SEC-10/11/13/14/20 na trilha. Ver [AUTHENTICATION_HARDENING.md](AUTHENTICATION_HARDENING.md) e [INCIDENT_REVIEW.md](INCIDENT_REVIEW.md)

### P1

- [x] **RLS, prova de conceito** (§6): piloto em `people` só no banco de teste, com papel comum; plano em fases. Nada aplicado em HML nem em produção. Ver [RLS_MIGRATION_PLAN.md](RLS_MIGRATION_PLAN.md)
- [x] **Autenticação avançada** (§8): MFA da plataforma (V2-MFA-01), política de senha única (V2-AUTH-01); Argon2, TOTP RFC 6238 com passo único e sessão revogável já existiam. Ver [AUTHENTICATION_HARDENING.md](AUTHENTICATION_HARDENING.md)
- [x] **Recuperação de senha** (§9): já tinha token de 32 bytes com hash, 30 min, uso único e derrubada de sessões; entrou a política de senha com o e-mail da conta e o bloqueio de link para organização desativada (V2-AUTH-02)
- [ ] APIs e integrações, inventário de `src/app/api` (§10)
- [ ] CSP e navegador (§11)
- [ ] Arquivos (§12)
- [x] **Dependências e supply chain** (§13): Vitest 4.1.12, imagens da CI por digest, `npm audit fix`. Ver [SUPPLY_CHAIN_SECURITY.md](SUPPLY_CHAIN_SECURITY.md)
- [x] **Contêineres** (§14): `no-new-privileges`, `cap_drop` e limites, validados com `docker compose config`; validação funcional no HML. Ver [CONTAINER_HARDENING.md](CONTAINER_HARDENING.md)
- [ ] Cloudflare (§15)
- [ ] Auditoria e alertas (§16)
- [ ] Backup e ransomware (§17)

### P2

- [ ] Resiliência e observabilidade (§18)

## Como rodar os testes de integração fora da CI

A CI sobe um `postgis/postgis:17-3.6` próprio. Fora dela, use qualquer Postgres descartável e
nunca o banco de um ambiente:

```bash
DATABASE_URL=postgres://sigpat:sigpat@127.0.0.1:55432/sigpat SIGPAT_TESTE_BANCO=1 \
AUTH_SECRET=teste-somente-local-xxxxxxxxxxxxxxxxxxxxxxxx CRON_SECRET=teste NODE_ENV=test \
  npx vitest run tests/integracao
```

Os testes criam e recriam o esquema `sigpat_test`.

## Registro por grupo

### V2-FROTA: defesa em profundidade na frota

**Origem.** O achado WB-01 da auditoria white box apontava `registrarSeguro` e
`registrarDocumento` sem conferência de organização na camada de serviço. As actions já chamam
`autorizar`, então o veículo em si estava protegido pela action. A revisão completa achou, porém,
falhas exploráveis **pela própria action**:

| ID | Achado | Explorável pela UI? |
|---|---|---|
| V2-01 | `registrarSeguro` e `registrarPeca` gravavam o `supplierId` do formulário sem conferir a organização; a action também não conferia | **Sim**: fornecedor de outra organização ligado à apólice ou à peça |
| V2-02 | `registrarPeca` aceitava `manutencaoId` de outra organização ou de outro veículo | **Sim**, pelo campo do formulário |
| V2-03 | `registrarSaida` gravava o `locationId` do formulário sem conferir a organização | **Sim** |
| V2-04 | Uma viagem **cancelada** podia ser "devolvida" depois: o retorno só olhava `retorno_em`, e o cancelamento não o preenche. O hodômetro e a situação do veículo mudavam | **Sim**, para quem tem `trip:checkin` |
| V2-05 | O condutor desativado (pessoa inativa ou usuário excluído) ainda podia sair com veículo | **Sim** |
| V2-06 | Os `UPDATE` em `vehicles` filtravam só pelo `id`, sem organização nem conferência das linhas alteradas | Não diretamente; defesa em profundidade (WB-01) |
| V2-07 | `trocasPendentes` fazia o `join` com `vehicles` só pelo id | Só se já existisse referência cruzada; defesa em profundidade |
| V2-08 | `createVehicle` e `updateVehicle` não conferiam categoria, subcategoria, local e conta contábil no serviço | A action confere o escopo; o serviço passa a conferir a organização |
| V2-09 | Sem trava, saída, retorno e cancelamento concorrentes liam o veículo fora da transação | Concorrência |

**Correção.**

- `src/lib/da-organizacao.ts` ganhou `orgDoContexto(ctx)`: sem organização no contexto, a operação
  não roda. Ganhou também `exigirUmaLinha(linhas)`, que confere a linha efetivamente alterada.
- Em `src/modules/frota.ts` e `src/modules/vehicles.ts`, toda gravação roda dentro de `withAudit`:
  - lê e trava o veículo da organização (`for update`) e recusa registro desativado;
  - confere fornecedor, ordem de manutenção (do mesmo veículo), local, condutor (ativo), categoria,
    subcategoria e conta contábil com `exigirDaOrganizacao(..., tx)`;
  - faz `UPDATE` com `organization_id` e `deleted_at is null` e confere a linha alterada.
- O retorno e o cancelamento exigem a viagem `em_andamento`.

Qualquer recusa desfaz a transação inteira.

**Teste.** `tests/integracao/frota-isolamento.test.ts`, 15 testes com duas organizações fictícias,
chamando os serviços sem passar por action. Contra o código anterior, 13 falham; com a correção,
os 15 passam, junto com os testes de frota que já existiam.

### V2-RBAC: autorização e RBAC

**Escopo revisado.** `src/middleware.ts`, `src/lib/porteiro.ts`, `src/lib/rotas.ts`,
`src/lib/rbac.ts`, `src/lib/guarda.ts`, `src/lib/auth.ts`, `src/lib/session.ts`,
`src/lib/api-auth.ts`, as autenticações do app de rede e dos leitores, as 28 rotas de
`src/app/api` e as Server Actions de plataforma.

**O que já estava correto e foi mantido.**

- Toda Server Action de `actions.ts` passa por um guarda de área ou é exceção com motivo
  (`tests/guarda-das-acoes.test.ts`, PERF-03).
- A sessão web e os tokens da API v1 já recusavam organização desativada.
- A identidade visual é global por decisão e só a plataforma a altera (`exigirPlataforma`).
  A desativação de organização também é da plataforma.
- `permissoesQueFaltam`, `acrescimosQueFaltam`, `recusaDeAlvoMaisForte` e
  `recusaDePapelMaisForte` impedem escalar por papel ou mexer em conta mais forte.

| ID | Achado | Explorável? | Correção |
|---|---|---|---|
| V2-RBAC-01 | Tela fora do mapa `PERMISSAO_DA_ROTA` abria para qualquer pessoa autenticada. Tela nova esquecida no mapa nascia aberta. O middleware tratava `/termosX` e `/apiX` como públicas (prefixo sem fronteira de segmento) | Não hoje: todas as telas do disco têm regra, conferido pelo teste novo. Era risco de regressão | `permissaoDaRota` devolve a permissão da plataforma para rota desconhecida: só o superadministrador abre. O middleware casa por segmento. Teste: toda `page.tsx` autenticada tem regra explícita |
| V2-RBAC-02 | `createOrganization`, `softDeleteOrganization` e `setBranding` confiavam só na action | Não pela UI: a action chama `exigirPlataforma` | `exigirContextoDaPlataforma(ctx)` dentro das três funções. A pasta `(app)/config/` inteira era exceção no teste das áreas, então um teste próprio exige `exigirPlataforma` em toda ação de organizações, identidade e backups |
| V2-RBAC-03 | `loadPermissions` não exigia que o papel fosse da organização do usuário. `user_roles` não tem coluna de organização, então a FK composta (0043) não o alcança | Não pela UI: `createUser` e `salvarVinculo` conferem o papel. HML e produção: 0 vínculos cruzados | O `join` com `roles` exige `roles.organization_id = users.organization_id` |
| V2-RBAC-04 | Recusa (`deny`) de uma ação era anulada por `recurso:manage` no `can()` e no `podeAbrir` | Não hoje: não há tela que grave recusa. HML e produção: 0 recusas ativas | `aplicarRecusas` troca o `manage` pelas ações do catálogo menos as recusadas. Recusar o `manage` recusa o recurso inteiro |
| V2-RBAC-05 | Desativar a organização não barrava o token do app SIGPAT Rede nem o dos leitores RFID. O 2º passo do login do app também não conferia | Sim, para quem já tinha token emitido antes da desativação | `autenticarInstalacao`, `autenticarDispositivo` e `confirmarCodigoNoApp` exigem organização não desativada |

**Rotas de API.** `tests/guarda-plataforma.test.ts` lista todo método exportado de
`src/app/api/**/route.ts`. Cada um tem de chamar `getSession`, `apiAuth`, `autenticar`,
`autenticarDispositivo` ou `segredoConfere`, direto ou por função auxiliar do mesmo arquivo. Os
que não chamam constam de uma lista de exceções com motivo:

- logotipo da tela de entrada;
- os dois passos do login do app;
- eco de desenvolvimento, que responde 404 em produção;
- envio de foto pelo celular, autenticado pelo token do QR.

Os dois `cron` exigem o segredo em comparação de tempo constante.

**Testes.**

- `tests/rotas.test.ts`: rota desconhecida negada; toda tela do disco tem regra.
- `tests/guarda-plataforma.test.ts`: ações e telas de plataforma; nenhum perfil recebe a permissão
  da plataforma; toda rota de API se autentica.
- `tests/integracao/plataforma.test.ts`: contexto de organização não cria, não desativa e não
  altera a identidade; a plataforma continua operando.
- `tests/integracao/rbac-recusa-e-org.test.ts`: recusa vence `manage`; papel de outra organização
  não concede nada.
- `tests/integracao/rede-app.test.ts`: organização desativada derruba o app e o leitor.

**Risco residual.** As leituras e os `join` de telas ainda não têm trava estática como as
gravações (ver TENANT_ISOLATION_V2.md). O superadministrador continua irrestrito por desenho; o
controle dele é o MFA obrigatório (§2/§8).

### V2-CRED e V2-MFA: credenciais, sessões e incidentes

| ID | Achado | Correção | Teste |
|---|---|---|---|
| V2-MFA-01 | A conta da plataforma entrava só com a senha. Produção e HML tinham uma conta de plataforma cada, as duas sem autenticador | A sessão só dá `isSuperAdmin` com o autenticador ligado. Sem ele, a conta age como usuário comum e é levada à tela de segurança para cadastrá-lo | `tests/integracao/sessao.test.ts` |
| V2-CRED-01 | Girar o `AUTH_SECRET` derrubava tudo de uma vez, sem alternativa | `AUTH_SECRET_ANTERIOR` aceito na leitura durante a rotação | `tests/selo.test.ts` |
| V2-CRED-02 | A `SEGREDO_2FA_CHAVE` não tinha versão: trocá-la tornava todas as sementes ilegíveis | Versão no prefixo (`v<N>:`), chaves anteriores em `SEGREDO_2FA_CHAVE_V<N>`, recifra pelo `db:cifrar-2fa` da publicação | `tests/cifra-segredo.test.ts` |
| V2-CRED-03 | Só havia revogação por pessoa, disparada por mudança na conta | `npm run db:encerrar-sessoes` por organização, por pessoa ou de todas, com motivo na trilha | `tests/integracao/revogacao-global.test.ts` |

A revisão de SEC-10/11/13/14/20 na trilha, só leitura, está em [INCIDENT_REVIEW.md](INCIDENT_REVIEW.md).
Nenhuma das cinco teve como ser explorada em produção, porque a instalação nunca teve conta de
cliente nem segunda organização. Nenhuma chave foi girada.
