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

Resumo para decidir a publicação:

- [SECURITY_REMEDIATION_MATRIX.json](SECURITY_REMEDIATION_MATRIX.json): os 48 achados, com arquivo,
  linha, evidência, correção, commit, teste e risco residual de cada um;
- [RESIDUAL_RISKS.md](RESIDUAL_RISKS.md): o que continua exposto e por quê;
- [SECURITY_RELEASE_CHECKLIST.md](SECURITY_RELEASE_CHECKLIST.md): HML, validação e produção, passo a passo.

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
- [x] **APIs e integrações** (§10): inventário das 29 rotas abaixo; toda rota exige credencial ou está numa lista de 6 exceções com motivo, conferida por teste. Ver V2-API abaixo
- [x] **CSP e navegador** (§11), política com nonce e sem `unsafe-inline` (V2-CSP-01): em modo relatório de 17/12 a 19/12, valendo no HML desde 19/12 e na produção desde 20/12/2026
- [x] **Arquivos** (§12): rota pública da identidade visual sem SVG e com CSP `sandbox` (V2-ARQ-01); teto de envios da captura por QR, que nunca bloqueava, corrigido (V2-ARQ-02)
- [x] **Dependências e supply chain** (§13): Vitest 4.1.12, imagens da CI por digest, `npm audit fix`. Ver [SUPPLY_CHAIN_SECURITY.md](SUPPLY_CHAIN_SECURITY.md)
- [x] **Contêineres** (§14): `no-new-privileges`, `cap_drop` e limites, validados com `docker compose config`; validação funcional no HML. Ver [CONTAINER_HARDENING.md](CONTAINER_HARDENING.md)
- [x] **Cloudflare** (§15), verificação só leitura do SIGPAT: cache, origem, HSTS, regras da borda e DNS conferidos; `security.txt` ausente (contato a definir); o que é da zona inteira foi para a auditoria da zona `lidera.app.br`. Ver V2-CF abaixo
- [x] **Auditoria e alertas** (§16): privilégios reais medidos nos dois ambientes; oito alertas pedidos, sete novos (V2-AUD-02) mais o da fila, que já existia; parâmetros de consulta fora do log (V2-AUD-03). A cadeia de hash da trilha segue pendente (V2-AUD-01). Ver V2-AUD abaixo
- [x] **Backup e ransomware** (§17), levantamento e restauração de teste: dumps diários conferidos, restauração provada em contêiner isolado (4 s + 1 s, contagens iguais à produção). Sem cópia fora do servidor, sem cifra, sem imutabilidade e sem backup dos arquivos: plano com aprovação. Ver [BACKUP_RESILIENCE.md](BACKUP_RESILIENCE.md)

### P2

- [x] **Resiliência e observabilidade** (§18): liveness, readiness interna e métricas (V2-RES-01..03); ensaio de carga controlado no HML em 17/12 (0 erro, memória estável). Ver V2-RES abaixo

### Publicação

- [x] **HML** em 17/12/2026, `015c311` (`sigpat:hml-015c311`), conferido conforme o SECURITY_RELEASE_CHECKLIST §2–3.
- [x] **Produção** em 17/12/2026 13:41, `f507682` (mesmo código do HML, mais documentação), com aprovação do responsável. Imagem `sigpat:20261217-134151`; cópia prévia `copias/sigpat-antes-20261217-134151.dump`. Conferido: 44 migrações com 80 FKs compostas válidas; contêineres com `no-new-privileges` e `cap_drop`; `/api/saude/pronto` pronto; vigia com os alertas sem falha; CSP em relatório com nonce; `/api/cron/*` com 403 na borda.
- [ ] A conta da plataforma da produção cadastra o autenticador (V2-MFA-01). Em 19/12/2026 (consulta só de leitura) a conta 1, a única, segue sem 2FA.
- [x] Alguns dias de relatos de CSP no HML e na produção, depois a troca da política (V2-CSP-01). Trocada no HML em 19/12 e na produção em 20/12/2026 (ver "Como fica a CSP agora").
  - 19/12/2026: **0 relatos** nos dois ambientes desde a publicação. Isso só prova as páginas públicas, porque:
    - o caminho do relato funciona: um relato sintético POSTado no HML (rede interna) apareceu no log como `[csp-relato]`;
    - em `/login` e `/recuperar` da produção, 19 de 20 `<script>` levam o nonce do cabeçalho; o 20º é o do tema, e o hash dele bate com o da política;
    - essas duas páginas, abertas num Chrome sem interface, renderizaram o formulário sem nenhum relato.
  - **Ainda não provado:** as telas logadas. O HML não teve nenhum acesso desde 17/12 (atrás do Cloudflare Access) e a produção teve só `/login` e `/`. A troca da política continua bloqueada até alguém navegar logado pelas telas principais (`/dashboard`, `/ativos`, `/inventario`, `/imoveis` e `/frota` com mapa, `/relatorios`, `/scan` com câmera, `/config`) e os relatos seguirem zerados.
  - 19/12/2026, **navegação logada no HML** (Chrome sem interface, conta temporária com o papel Administrador da organização, sem plataforma; desativada e na lixeira ao fim):
    - **91 telas, 0 violações**, 0 erros de JavaScript e 0 relatos no log. Foram 81 listas e formulários e 10 fichas. Em todas, o único `<script>` sem nonce é o do tema, coberto pelo hash.
    - Controle positivo na tela logada: um `onerror` inline injetado em `/dashboard` gerou a violação `script-src-attr` na página, o relato chegou ao servidor (204) e apareceu no log. Os 2 relatos do log nesse intervalo são os do controle.
    - **Limites:** só carregamento de tela, sem cliques, diálogos nem envios. 15 tipos de ficha não têm exemplo no HML (frota, imóveis, inventário, pessoas, licenças etc.). O contábil redireciona para as preferências (módulo desligado). A câmera do `/scan` foi simulada.
    - 🔴 **A navegação não passou pela borda.** A zona tem a **ofuscação de e-mail da Cloudflare ligada** (só leitura, 19/12). A borda troca e-mails do HTML por `[email protected]` e injeta `/cdn-cgi/scripts/…/email-decode.min.js`, que não leva nonce. Com `'strict-dynamic'`, o `'self'` deixa de valer e esse script seria barrado. 13 telas levam e-mail no HTML, por exemplo `/config/usuarios` (12), `/config/usuarios/[id]`, `/config/seguranca`, `/config/preferencias` e `/relatorios/construtor`. Resolvido em 19/12 com aprovação: regra de configuração `SIGPAT: sem ofuscação de e-mail (CSP com nonce)`, só no host `sigpat.lidera.app.br` (ver CLOUDFLARE_HARDENING.md §0).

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

### V2-API: inventário de `src/app/api` (§10)

| Rota | Métodos | Credencial | Autorização além da credencial |
|---|---|---|---|
| `backups/[nome]` | GET | sessão | só superadministrador (com MFA, V2-MFA-01) |
| `branding/[tipo]` | GET | **pública** | só JPEG/PNG/GIF/WebP, CSP `sandbox` (V2-ARQ-01) |
| `buscar/bens` | GET | sessão | `asset:view` |
| `captura` | POST | sessão | origem conferida; destino da organização e ao alcance de quem abre (`recusaDeArea`) |
| `captura/[token]` | GET | sessão | só quem abriu, na organização dele |
| `captura/[token]` | POST | **token do QR** | prazo de 15 min, teto por token e por endereço (V2-ARQ-02) |
| `cron/auditoria`, `cron/run` | POST | segredo do cron | bloqueadas também no Cloudflare |
| `csp-relatorio` | POST | **pública** | nada vai ao banco; teto de 8 KB e de 120 relatos por endereço em 10 min (V2-CSP-01) |
| `inventario/count` | POST | sessão | `asset:audit` |
| `media/[...path]` | GET | sessão | arquivo da organização de quem pede (ver risco residual R-API-01) |
| `painel/eventos` | GET | sessão | só as chaves dos cartões do próprio painel; teto de conexões |
| `relatorios/[key]` | GET | sessão | permissão do relatório e `report:export` |
| `scan` | POST | sessão | `asset:view` e recorte por área |
| `termos/[id]/pdf` | GET | sessão | dono do termo ou quem enxerga o item (`recusaDoTermo`) |
| `tombos/faixa` | GET | sessão | `asset:create` |
| `v1/assets`, `v1/reports/[key]`, `v1/summary`, `v1/tags/[code]/resolve` | GET | token de API | escopo do token |
| `v1/rede/entrar` | POST | **pública** | é o login do app; teto por endereço |
| `v1/rede/entrar/codigo` | POST | **pública** | 2ª etapa; desafio de uso único |
| `v1/rede/*` (6 rotas) | GET/POST | token da instalação | organização ativa (V2-RBAC-05); teto por instalação |
| `v1/scan/batch` | POST | dispositivo ou sessão | `asset:view`/`asset:audit` |
| `webhook-echo` | POST | **pública** | 404 em produção |

A tabela é conferida pelo `tests/guarda-plataforma.test.ts`: rota nova sem `getSession`/`apiAuth`/
`autenticar`/`segredoConfere`, e fora da lista de exceções com motivo, quebra a CI.

**R-API-01** (risco residual, baixo): `/api/media` confere que o arquivo é da organização de quem
pede, mas não a área nem a permissão. Dentro da mesma organização, quem conhece o número de um bem
de outra área pode abrir a foto de entrega dele. Não há dado de outra organização em jogo.

### V2-ARQ e V2-CSP: arquivos e navegador (§11, §12)

| ID | Achado | Correção | Teste |
|---|---|---|---|
| V2-ARQ-01 | `/api/branding` é pública e servia `.svg`. Um SVG com script, aberto direto, roda na origem do SIGPAT. O envio já recusava SVG pela assinatura do arquivo (SEC-16), e HML e produção não têm identidade gravada | SVG fora da lista; branding e mídia respondem com `Content-Security-Policy: default-src 'none'; sandbox` e `nosniff` | `tests/seguranca-arquivos-e-rotas.test.ts` |
| V2-ARQ-02 | O limitador devolve `{ bloqueado }`, e a captura testava `!(await consumir(...))`. Um objeto nunca é falso, então o teto de envios por QR Code (SEC-25) e o teto por endereço **nunca bloquearam**. Entrou no #37 e está em produção desde 16/12. Na produção não houve uso de captura por terceiros (só o superadministrador tem conta) | As duas chamadas leem `.bloqueado`; trava estática para qualquer chamador futuro | `tests/integracao/concorrencia-e-chaves.test.ts` (falha no código antigo: o 7º envio entrava), `tests/csp-relatorio.test.ts` |
| V2-CSP-01 | A CSP que vale tem `'unsafe-inline'` em `script-src`. Um XSS refletido rodaria | Política sem `unsafe-inline`, com nonce por requisição e `'strict-dynamic'`, mais o hash do script do tema, em modo relatório de 17/12 a 19/12 e **valendo desde 19/12** (HML primeiro). Os relatos chegam em `/api/csp-relatorio` e viram uma linha no log do contêiner, sem a consulta da URL. `CSP_MODO=relatorio` volta ao arranjo anterior | `tests/csp-relatorio.test.ts` |

Como fica a CSP agora (troca feita em 19/12/2026, primeiro no HML):

- **Vale (bloqueia) nas telas e nas APIs:** a do `src/middleware.ts`, sem `unsafe-inline` nos
  scripts: nonce novo a cada pedido, `'strict-dynamic'` e o hash do script do tema. Continua com
  `report-uri /api/csp-relatorio`, então o que ela barrar vira linha `[csp-relato]` no log.
- **Arquivos estáticos** (`/_next/*` e caminhos com extensão, onde o middleware não passa): política
  fixa do `next.config.mjs`, com `script-src 'self'`, também sem `unsafe-inline`. A política antiga,
  com `unsafe-inline` e valendo para tudo, saiu do `next.config.mjs`.
- O Next marca os próprios scripts com o nonce que lê do cabeçalho de política **da requisição**. O
  middleware descarta qualquer política mandada pelo cliente e põe a sua.
- **Fora da produção** vale a política do modo de desenvolvimento (`unsafe-eval` e websocket do hot
  reload).

Para voltar atrás sem reconstruir a imagem: `CSP_MODO=relatorio` no env do contêiner e recriá-lo.
Volta a valer a política antiga (com `unsafe-inline`) e a nova só relata, como de 17/12 a 19/12.

Como a troca foi provada:

1. 17/12 a 19/12: a política nova rodou em modo relatório no HML e na produção, com 0 relatos.
2. 19/12: navegação logada automatizada em 91 telas do HML, com 0 violações e controle positivo
   relatado (ver Publicação).
3. 19/12: a ofuscação de e-mail da Cloudflare, que injeta um script sem nonce, foi desligada só no
   host do SIGPAT.
4. 19/12, **troca publicada no HML** (`sigpat:hml-811fe2c`): uma única CSP nas telas, a com nonce,
   valendo; estáticos com `script-src 'self'`. Navegação logada de novo nas mesmas 91 telas: **0
   violações**, 0 erros de console e 0 exceções. Controle com a política valendo:
   - a tela de login fica interativa;
   - o login funciona pelo formulário (ação do servidor);
   - a navegação pelo menu acontece sem recarregar a página;
   - um `onerror` inline injetado foi **barrado** (`script-src-attr`, `enforce`) e relatado (204).
5. 20/12/2026 01:05 (-04), **troca publicada na produção** com aprovação do responsável: imagem
   `sigpat:20261220-005104`, cópia prévia `copias/sigpat-antes-20261220-005104.dump` (828K), sem
   migração nova. Pela internet, `/login` e `/recuperar` mandam só a CSP com nonce, valendo; 19 de 20
   `<script>` levam o nonce (o 20º é o do tema, pelo hash) e nenhum `email-decode`. Os estáticos
   saem do nginx com `script-src 'self'`; a borda ainda serviu, por algumas horas, cópias em cache
   com o cabeçalho antigo (`max-age=14400`), o mesmo que valia antes. Telas logadas da produção não
   foram navegadas: não há conta de teste lá.

O `'unsafe-inline'` de `style-src` fica: o React escreve `style=""` em vários componentes, e tirá-lo
exige outra rodada.

### V2-AUD: auditoria e alertas (§16)

**Medido em 17/12/2026, só leitura (`default_transaction_read_only`), produção e HML:**

| Verificação | Produção | HML |
|---|---|---|
| Papel da aplicação no banco de auditoria | `sigpat_auditoria_app`: não é superusuário nem dono | `sigpat_auditoria_hml_app`: idem |
| Privilégios na `audit_log` | SELECT e INSERT; **sem** UPDATE, DELETE, TRUNCATE | idem |
| Gatilhos que recusam UPDATE/DELETE/TRUNCATE (até para o dono) | `trg_audit_log_somente_inclusao`, `trg_audit_log_sem_truncate` | idem |
| Eventos na trilha | 2.713, desde 02/10 | 2.654, desde 04/12 |
| Eventos com hash | **0** | **0** |
| Fila (`audit_outbox`) no banco principal | vazia | vazia |
| Papel da aplicação no banco principal | dono das tabelas, sem superusuário, sem BYPASSRLS | idem |
| Vigia da fila (`sigpat-auditoria-vigia@.timer`) | ativo, a cada 5 min, sem falha | idem |
| E-mail do SIGPAT (`MAIL_*`, `AUDIT_ALARM_EMAIL`) | **não configurado** | **não configurado** |

O atraso máximo de 70 dias entre `occurred_at` e `recebido_em` na produção não é fila parada: é a
cópia da trilha antiga para o banco separado na AUD-05.

| ID | Achado | Correção | Teste |
|---|---|---|---|
| V2-AUD-01 | A cadeia de hash (AUD-06) está no esquema, mas nunca foi implementada: as colunas `hash` e `hash_anterior` estão nulas. A trilha é protegida por privilégio e gatilho, não por prova criptográfica. Quem tem o superusuário do PostgreSQL pode desligar o gatilho e reescrever eventos sem deixar rastro | **Pendente.** Exige migração no banco de auditoria e uma âncora fora dele (o último hash publicado em outro lugar); sem a âncora, quem reescreve a trilha reescreve a cadeia também | — (risco residual R-AUD-01) |
| V2-AUD-02 | Dos oito alertas pedidos, só existia o da fila parada | Sete detectores novos em `src/modules/alertas-de-seguranca.ts`, rodando no vigia de 5 min. Leem dado que o sistema já grava (a trilha e os contadores de `auth_limites`). Cada alerta sai uma vez só, vai ao log, ao sino das contas da plataforma e ao e-mail quando houver SMTP. Trilha ilegível vira alerta e faz o vigia responder 503 | `tests/integracao/alertas-de-seguranca.test.ts` (10 casos) |
| V2-AUD-03 | `mensagemSegura` e a ficha do bem escreviam o erro inteiro no log. No Drizzle 0.45, a mensagem do erro de consulta é `Failed query: <sql>\nparams: <valores>`, com o que a tela gravava: hash de senha, CPF, e-mail. Exceção não tratada sai no log pelo próprio Next, do mesmo jeito. Os logs atuais dos dois contêineres têm 0 linhas `params:` | `erroParaLog` escreve nome, SQLSTATE, SQL com `$1` e a mensagem do PostgreSQL, sem parâmetros e sem o `detail`. Um filtro no `console.error`/`console.warn`, instalado na partida, faz o mesmo com o que o Next escreve | `tests/log-sem-parametros.test.ts` |
| V2-AUD-04 | Nenhum ambiente tem e-mail configurado: o alarme da fila e os alertas novos não saem por e-mail | Os alertas novos também vão ao sino das contas da plataforma, que funciona sem SMTP. Configurar `MAIL_*` e `SECURITY_ALARM_EMAIL` é decisão de operação (ver SECURITY_RELEASE_CHECKLIST) | — |

**Alertas e limiares de partida** (constantes no topo do módulo, para ajuste com o uso):

| Alerta | Fonte | Dispara quando |
|---|---|---|
| Tentativas repetidas de autenticação | `auth_limites` | 10 entradas recusadas do mesmo endereço; 4 códigos errados na 2ª etapa; 5 pedidos de recuperação do mesmo endereço; 3 para o mesmo e-mail; 4 senhas atuais erradas; 10 tokens inválidos de API ou do app (janela de 15 min) |
| | trilha (`LOGIN_FAIL`) | 5 senhas erradas para a mesma conta em 15 min |
| Acesso administrativo incomum | trilha (`LOGIN`) | conta da plataforma entra de um endereço que ela não usou nos 30 dias anteriores |
| Negação recorrente de autorização | `auth_limites` (`recusa:`) | 15 recusas da mesma pessoa em 15 min. Contadas em `assertCan` e na tela "sem permissão" |
| Exportação volumosa | trilha (`EXPORT`) | relatório com 5.000 linhas ou mais (a rota passou a gravar `linhas`); 10 exportações da mesma pessoa em 60 min; **todo** download de backup global |
| Alteração de permissões | trilha | qualquer mudança em `roles`, `role_permissions`, `user_roles`, `permissions`, `api_tokens`, ou na marca `is_super_admin` |
| Mudança em organização | trilha | qualquer mudança em `organizations` |
| Falha de auditoria | fila e trilha | fila parada há mais de 5 min (já existia); trilha ilegível |
| Erros recorrentes da aplicação | `auth_limites` (`erro-app`) | 20 erros internos em 15 min. Contados em `mensagemSegura` e no `onRequestError` do Next |

O que o alerta leva: tipo, gravidade, número da conta e da organização e, nos de autenticação, o
endereço IP. Não leva e-mail, senha, token nem conteúdo de registro.

**Filas e reprocessamento:** o envio trava o lote com `FOR UPDATE SKIP LOCKED`, grava no banco de
auditoria com `ON CONFLICT (id) DO NOTHING` e só então tira da fila. Queda no meio não perde nem
duplica (`tests/integracao/auditoria-fila.test.ts`).

**Retenção:** a trilha não tem poda. Nenhum prazo foi proposto aqui: a decisão é do responsável.

**R-AUD-02** (residual, baixo): o papel da aplicação é dono da `audit_outbox` no banco principal e
pode apagar ou alterar um item antes do envio. A janela é de segundos. Fechá-la pede um papel
separado para o envio, junto com a fase de papéis do plano de RLS.

### V2-CF: Cloudflare, verificação só leitura (§15)

Feita em 17/12/2026 com o token já autorizado (só leitura) e pela borda, sem alterar nada.

| Item | Resultado | Evidência |
|---|---|---|
| Cache de resposta autenticada | A origem manda `Cache-Control: private, no-cache, no-store`, e o Cloudflare respeita. Caminhos com extensão estática (`/qualquer.css`, `/bens/1/x.css`) saem `cf-cache-status: BYPASS`: a armadilha de cache deception não pega. As regras de cache da zona não são legíveis com este token | `curl -D -` em 17/12 |
| Proteção da origem (produção) | O nginx da produção não publica porta: só o `cloudflared` chega a ele. O nginx reescreve o `X-Forwarded-For` com o `CF-Connecting-IP` (SEC-39) | `docker ps` no `.4` |
| Proteção da origem (HML) | O nginx do HML publica `192.168.130.4:3140` na rede local. Quem está nela chega sem passar pelo Cloudflare e pode forjar o `CF-Connecting-IP`; sem o cabeçalho, todos caem no mesmo balde de limite (`desconhecido`) | V2-CF-02 |
| HSTS | Um cabeçalho só, vindo da zona: 180 dias, `includeSubDomains`, sem `preload`. O app pede 1 ano, mas a zona sobrescreve | V2-CF-03 |
| Endpoints administrativos | `POST /api/cron/*` e `PUT` recebem 403 da borda; `TRACE` recebe 405. As telas de plataforma exigem a conta da plataforma com MFA (V2-MFA-01) | `curl -X` em 17/12 |
| Limite de taxa | Regra da plataforma com o login do SIGPAT por OR (16/12): 15 por 10 s por IP | `CLOUDFLARE_HARDENING.md` §0 |
| Monitoramento dos eventos de segurança | **Não verificável**: o token não tem `Analytics:Read` | erro da API GraphQL |
| DNS do SIGPAT | `sigpat.lidera.app.br` é um CNAME com proxy para o túnel próprio | API de DNS |
| Curinga `*.lidera.app.br` | Existe, com proxy, apontando para OUTRO túnel | vai para a auditoria da zona |
| DNSSEC | Desligado | API `dnssec` |
| CAA | Nenhum registro | API de DNS |
| TLS | Mínimo 1.2, `always_use_https`, modo SSL `full` (não `strict`); o SIGPAT, por túnel, não depende do modo | configurações da zona |
| `security.txt` | **Não existe** (404) | V2-CF-01 |

| ID | Achado | Situação |
|---|---|---|
| V2-CF-01 | Sem `/.well-known/security.txt` | **Pendente de decisão:** qual contato publicar (e-mail ou formulário que alguém leia). Com o contato, é um arquivo estático |
| V2-CF-02 | HML alcançável pela rede local sem o Cloudflare. A porta 3140 é publicada de propósito: o nginx do `192.168.130.1` encaminha o HML para ela | Recomendação: no firewall do `.4`, liberar a 3140 só para o `192.168.130.1`. Mudança no servidor: com aprovação |
| V2-CF-03 | HSTS do app (1 ano) diferente da zona (180 dias) | Baixo. A zona vale para todos os sistemas: decidir na auditoria da zona |
| V2-CF-04 | Eventos de segurança da borda não verificáveis com o token atual | Recomendação: token só leitura com `Analytics:Read`, ou conferência periódica no painel |

DNSSEC, CAA, modo SSL, curinga e HSTS são da zona inteira: ficam para a auditoria da zona
`lidera.app.br`, que tem de conferir todos os sistemas antes de propor mudança.

### V2-RES: resiliência e observabilidade (§18)

A falta de `/api/health` não foi tratada como vulnerabilidade: o `HEALTHCHECK` do Dockerfile já
consultava `/login`. O que entrou:

| ID | Rota | Acesso | O que responde |
|---|---|---|---|
| V2-RES-01 | `GET /api/saude` | pública | só `ok`. Não toca no banco nem diz versão |
| V2-RES-02 | `GET /api/saude/pronto` | segredo do cron | 200 ou 503: os dois bancos respondem e a fila da auditoria tem menos de 5 min de atraso. Cada sonda tem teto de 2 s, então banco travado não trava a resposta |
| V2-RES-03 | `GET /api/saude/metricas` | segredo do cron | texto do Prometheus: prontidão, latência dos dois bancos, fila, memória (RSS e heap), tempo de vida, atraso do event loop (p50, p99, máximo) |

Nenhuma delas expõe dado de organização ou de pessoa. Teste: `tests/integracao/saude.test.ts`,
incluindo o banco de auditoria num endereço que não responde (a sonda devolve em ~2 s).

Leitura por dentro do servidor, como o vigia:

```bash
docker exec sigpat-app node -e 'fetch("http://127.0.0.1:3000/api/saude/metricas",{headers:{"x-cron-secret":process.env.CRON_SECRET}}).then(r=>r.text()).then(console.log)'
```

O `HEALTHCHECK` continua em `/login`. Trocá-lo por `/api/saude` deixaria a sonda mais leve; fica
para depois da publicação, para não mudar duas coisas de uma vez.

**Já cobertos antes desta etapa:** teto de conexões do painel ao vivo (por pessoa e por endereço),
upload de até 8 MB com conferência pelos bytes, limites de memória e de processos dos contêineres
(V2-CONT).

**Ensaio de carga no HML (17/12/2026, `sigpat:hml-015c311`).**

Configuração:

- 20 conexões simultâneas por 5 min, direto à porta do HML na rede local (sem Cloudflare);
- rotas: `/login` (renderiza a página) e `/api/saude`, na proporção de 2 para 1;
- critério de parada: p99 da janela de 15 s acima de 5 s, qualquer 5xx, ou memória acima de 80% do teto.

O critério não disparou.

| Requisições | Vazão média | p50 | p95 | p99 | máx. | 5xx | Memória do app (pico) | CPU do app (pico) |
|---|---|---|---|---|---|---|---|---|
| 8.016 | 26,7/s | 534 ms | 2.394 ms | 2.813 ms | 4.056 ms | 0 | 329 MiB (21% de 1,5 GiB) | ~190% |

A vazão caiu pela metade no meio do ensaio, de ~45/s para ~15/s, sem erro. A carga do servidor seguia
em 9 (16 núcleos) depois do fim. A causa não foi isolada: pode ser o próprio app ou os outros sistemas
do `.4`. A memória voltou ao repouso, e nenhum erro interno apareceu no log. Na produção, nenhum
teste de indisponibilidade foi feito.

**Publicação no HML (17/12/2026, `015c311`), conferida:**

- migrações: 44, com 80 FKs compostas válidas e nenhuma pendente de validação;
- contêineres com `no-new-privileges`, `cap_drop: ALL` (exceto nginx) e os limites;
- `Content-Security-Policy-Report-Only` com nonce novo por pedido;
- na tela de entrada, 19 dos 20 scripts levam o nonce, e o 20º (tema) bate com o hash da política;
- `/api/saude/pronto` pronto; o vigia roda a fila e os alertas sem falha.

Ainda falta navegar, logado, pelas telas principais com o navegador e acompanhar os relatos de CSP.
