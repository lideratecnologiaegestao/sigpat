# Auditoria de segurança do SIGPAT — dezembro de 2026

Branch `security/hardening` (PR #37). Referências: OWASP Top 10 2021 (A01–A10),
OWASP API Security Top 10 2023 (API1–API10), ASVS 4.0.3, CWE, LGPD (art. 46 a 49).

Documentos irmãos: [THREAT_MODEL.md](THREAT_MODEL.md) (modelo de ameaças),
[SECURITY_HARDENING.md](SECURITY_HARDENING.md) (o que mudou e por quê),
[MULTI_TENANT_SECURITY.md](MULTI_TENANT_SECURITY.md) (isolamento entre organizações),
[SECURITY_TESTS.md](SECURITY_TESTS.md) (como cada item é testado),
[INCIDENT_RESPONSE.md](INCIDENT_RESPONSE.md), [CLOUDFLARE_HARDENING.md](CLOUDFLARE_HARDENING.md),
[SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md).

## 1. Método

1. **Inventário:** rotas (`src/app/**/route.ts`), Server Actions (`"use server"`), middleware,
   módulos de domínio, esquema do banco, dependências (`npm audit`), Dockerfile e `deploy/`.
2. **Leitura do código:** três frentes, cobrindo cada arquivo: actions, rotas de API e camada de dados.
3. **Confirmação:** cada achado foi confirmado de uma de duas formas: pela leitura do caminho
   completo, da entrada até o banco, ou por um teste que reproduz o problema antes da correção.
4. **Correção e validação:** cada correção vem acompanhada de teste automatizado (unitário ou de
   integração com PostgreSQL real no CI). "Corrigido" só aparece com o teste verde no CI do PR #37.
5. **Sem produção:** nenhum teste foi feito contra produção, e nenhum dado real de cidadão foi
   usado. Os testes criam organizações fictícias num banco descartável.

## 2. Resumo

| Situação | Quantidade |
|---|---|
| Corrigidos (SEC-01 a SEC-38) | 38 |
| Mitigados pela infraestrutura, sem mudança de código (SEC-39) | 1 |
| Pendentes, com risco residual descrito (SEC-40 a SEC-48) | 9 |

Dos 38 corrigidos, 37 têm teste automatizado. O SEC-38 (rota de eco desligada em
produção) foi validado por revisão de código, e o SEC-23, em parte (a rota de serviço, sem
sessão). Os testes de integração rodam no CI contra PostgreSQL real.

| ID | Sev. | Achado | Situação |
|---|---|---|---|
| SEC-01 | Alta | Sessão sem revogação no servidor (selo de 7 dias) | Corrigido |
| SEC-02 | Alta | Limite de tentativas em memória, zerado por login válido, sem atomicidade | Corrigido |
| SEC-03 | Alta | `AUTH_SECRET` com valor padrão conhecido em produção | Corrigido |
| SEC-04 | Média | Enumeração de contas pela resposta do login | Corrigido |
| SEC-05 | Baixa | Redirecionamento aberto (`volta`, `voltarPara`) | Corrigido |
| SEC-06 | Alta | Senha, 2FA e desativação não derrubavam sessões nem tokens do app | Corrigido |
| SEC-07 | Média | Superadministração e organização congeladas no cookie | Corrigido |
| SEC-08 | Média | Resultado do desafio aritmético dentro do cookie; desafio reutilizável | Corrigido |
| SEC-09 | Alta | Código TOTP reutilizável, corrida no código de recuperação, 2FA desligável por recadastro | Corrigido |
| SEC-10 | Alta | Guarda aprovava id de outra organização para quem não tem recorte | Corrigido |
| SEC-11 | **Crítica** | Backup do banco inteiro, criação de organizações e tela de login global nas mãos do admin de qualquer organização | Corrigido |
| SEC-12 | Alta | Variação de índice econômico gravada em índice de outra organização | Corrigido |
| SEC-13 | Média | Chaves estrangeiras do formulário não conferidas contra a organização | Corrigido |
| SEC-14 | Alta | Entrega a pessoa de outra organização (CPF/telefone no termo) | Corrigido |
| SEC-15 | Alta | `/api/media`: `%2F` contornava a verificação de dono | Corrigido |
| SEC-16 | Alta | Upload gravava fora da pasta (path traversal) e sem conferir conteúdo | Corrigido |
| SEC-17 | Alta | Contagem de inventário em sessão de outra organização ou encerrada, sem permissão | Corrigido |
| SEC-18 | Baixa | Respostas autenticadas sem `Cache-Control` | Corrigido |
| SEC-19 | Média | Mensagens internas do Postgres e do disco devolvidas ao cliente | Corrigido |
| SEC-20 | Alta | Guarda de tela só no layout (navegação no cliente e caminho com ponto) | Corrigido |
| SEC-21 | Média | Injeção de fórmula no CSV exportado | Corrigido |
| SEC-22 | Média | `report:export` nunca exigido | Corrigido |
| SEC-23 | Média | API v1: token comparado com `!==`, organização padrão 1, trilha exportada sem registro | Corrigido |
| SEC-24 | Baixa | CSRF de mesmo site nas rotas JSON com cookie | Corrigido |
| SEC-25 | Média | Captura por QR: destino sem dono, envios ilimitados, leitura por qualquer logado | Corrigido |
| SEC-26 | Média | Rotas sem RBAC (`buscar/bens`, `scan`, `v1/scan/batch`) | Corrigido |
| SEC-27 | Média | Importação de pessoas e licenças autorizada por `asset:create` | Corrigido |
| SEC-28 | Baixa | HTML injetado nos e-mails | Corrigido |
| SEC-29 | Média | Trilha exibia chave de licença, configuração de rede e comandos | Corrigido |
| SEC-30 | Média | Condições de corrida (estoque, entrega, assento, contagem, fotos) | Corrigido |
| SEC-31 | Baixa | DoS pela quantidade de assentos de licença | Corrigido |
| SEC-32 | **Crítica** | Next.js 15.5.22 com avisos críticos (RCE no otimizador de imagem, DoS em Server Actions) | Corrigido |
| SEC-33 | Alta | Escalada pela configuração: admin com recorte gerava conta irrestrita; conta/papel mais forte alterado por quem tem menos | Corrigido |
| SEC-34 | Média | Salvar permissões revogava a recusa (`deny`), o que equivale a conceder | Corrigido |
| SEC-35 | Média | Recorte removido de outro grupo; hierarquia com pai de outra organização ou em ciclo | Corrigido |
| SEC-36 | Baixa | Segredo do cron comparado com `!==` | Corrigido |
| SEC-37 | Baixa | Chaves do protótipo (`constructor`) quebravam rotas com 500 | Corrigido |
| SEC-38 | Info | `/api/webhook-echo` aberto em produção | Corrigido |
| SEC-39 | Baixa | IP do cliente lido do `X-Forwarded-For` | Mitigado (infra) |
| SEC-40 | Média | Segredo TOTP em texto puro no banco e copiado para a trilha | Pendente |
| SEC-41 | Média | Destino não conferido ao alterar ou devolver (acessório, imóvel, pessoa, kit) | Pendente |
| SEC-42 | Média | Kit como porta entre áreas (empréstimo do kit não confere cada item) | Pendente |
| SEC-43 | Baixa | Pontos isolados de escopo (categoria no cadastro em campo, veículo, preventiva) | Pendente |
| SEC-44 | Baixa | Dependências residuais sem correção compatível (drizzle-orm, xlsx, zod, postcss) | Pendente (não exploráveis hoje) |
| SEC-45 | Baixa | Imagem Docker leva as dependências de desenvolvimento | Pendente (exige mudança de deploy) |
| SEC-46 | Baixa | SSE do painel sem teto de conexões por usuário | Pendente |
| SEC-47 | Baixa | Webhooks: janela de DNS rebinding entre a conferência e a conexão | Pendente |
| SEC-48 | Baixa | API v1 com token único de serviço, sem escopo por token | Pendente |

As severidades usam CVSS 3.1 como referência (vetor indicado em cada item). Em sistema
multiorganização, vazar ou alterar dado de **outra** organização conta como alto impacto em
confidencialidade ou integridade (C:H/I:H), mesmo quando exige conta válida (PR:L).

## 3. Achados

Formato de cada item: **severidade e CVSS** · **CWE / OWASP** · **onde** · **impacto** ·
**evidência** · **correção** · **teste de validação** · **risco residual** · **situação**.
As linhas citadas são as do código **depois** da correção, no ponto onde ela está.

### Autenticação e sessão

#### SEC-01 — Sessão sem revogação no servidor
- **Severidade:** Alta · CVSS 7.1 (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N)
- **CWE-613** · A07 · ASVS V3.3
- **Onde:** `src/lib/session.ts:41` (`createSession`), `:97` (`sessaoDoToken`)
- **Impacto:** o cookie de sessão era um selo autossuficiente de 7 dias. Sair, trocar a senha
  ou desativar a conta não o invalidava, e um cookie copiado continuava valendo.
- **Evidência:** sem consulta ao banco em `getSession`; o teste "sair encerra no servidor"
  falhava contra o código anterior.
- **Correção:** sessão com linha na tabela auditada `sessions` (sid aleatório de 62 bits). Toda
  leitura confere, junto, a sessão (não apagada, não vencida), a conta (ativa, não excluída) e a
  organização (não excluída). Sair apaga a linha (exclusão lógica).
- **Teste:** `tests/integracao/sessao.test.ts` › "SEC-01 — sessão revogável no servidor" (7 casos).
- **Risco residual:** um cookie furtado vale até sair, vencer ou ser revogado. Não há vínculo
  com o aparelho.
- **Situação:** Corrigido. **Efeito colateral documentado:** na publicação todos saem uma vez,
  porque os cookies antigos não têm sid.

#### SEC-02 — Limite de tentativas fraco
- **Severidade:** Alta · CVSS 7.5 (AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N)
- **CWE-307** · A07 · API4 · ASVS V2.2.1
- **Onde:** `src/lib/rate-limit.ts:34` (`consumir`), `:76` (`usarUmaVez`); `src/app/(auth)/login/actions.ts`
- **Impacto:** o contador vivia na memória de cada processo e zerava com qualquer login válido
  vindo do mesmo IP. Isso abria caminho a força bruta distribuída, *spraying* e *stuffing*.
- **Correção:** contadores na tabela `auth_limites` (migração `0041`), atualizados por
  `INSERT … ON CONFLICT … RETURNING` atômico. O balde por IP conta **só falhas** e não zera com
  sucesso. Há limites próprios para recuperação de senha (por IP e por e-mail), senha atual
  (5/15 min), API v1 (20 falhas/min) e captura. A tabela é técnica e fica fora da trilha de
  auditoria, por decisão: ela registraria cada tentativa.
- **Teste:** `sessao.test.ts` › "SEC-02 — limitador e uso único no banco" (atomicidade com
  chamadas simultâneas, janela vencida, uso único concorrente).
- **Risco residual:** o limite por IP depende do IP real do cliente (ver SEC-39). Um ataque
  muito distribuído ainda é contido pelo bloqueio por conta (5 falhas → 15 min).
- **Situação:** Corrigido.

#### SEC-03 — Segredo de assinatura com valor padrão
- **Severidade:** Alta (condicional) · CVSS 8.1 (AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:N)
- **CWE-1188 / CWE-798** · A02, A07
- **Onde:** `src/lib/selo.ts:34`
- **Impacto:** sem `AUTH_SECRET`, o sistema assinava com `"dev-secret"`, e qualquer um forjaria
  sessão e desafio.
- **Correção:** em produção a aplicação **recusa** assinar se o segredo faltar, for conhecido
  (dev-secret, changeme…) ou tiver menos de 32 caracteres.
- **Teste:** `tests/seguranca-autenticacao.test.ts` › "SEC-03".
- **Risco residual:** nenhum no código. **Ação de implantação:** conferir o **comprimento** (sem
  exibir) do `AUTH_SECRET` do HML e da produção antes de publicar, porque com menos de 32
  caracteres a aplicação não sobe.
- **Situação:** Corrigido.

#### SEC-04 — Enumeração de contas
- **Severidade:** Média · CVSS 5.3 (AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N)
- **CWE-204** · A07 · ASVS V2.2.3
- **Onde:** `src/modules/entrada.ts:45` (`ERRO_DE_ENTRADA`); `src/app/(auth)/recuperar/actions.ts`
- **Impacto:** mensagens e tempos diferentes para "conta não existe", "senha errada" e
  "bloqueada" revelavam quais e-mails têm conta.
- **Correção:** mensagem única, com o mesmo custo de verificação nos três casos. A recuperação
  responde igual exista ou não a conta, e o e-mail sai depois da resposta (`after()`).
- **Teste:** `sessao.test.ts` › "SEC-04".
- **Situação:** Corrigido.

#### SEC-05 — Redirecionamento aberto
- **Severidade:** Baixa · CVSS 3.1 · **CWE-601** · A01
- **Onde:** `src/lib/destino-interno.ts:9` (`caminhoInterno`), usado em `contexto-actions.ts` e na preventiva.
- **Correção:** só caminho interno; `//`, `\`, caracteres de controle e outra origem são recusados.
- **Teste:** `seguranca-autenticacao.test.ts` › "SEC-05".
- **Situação:** Corrigido.

#### SEC-06 — Mudança crítica não derrubava o acesso
- **Severidade:** Alta · CVSS 7.1 · **CWE-613** · A07 · ASVS V3.3.3
- **Onde:** `src/modules/sessoes.ts:34` (`revogarAcessosDaPessoa`), chamado por
  `password-reset.ts` (`redefinir`), `two-factor.ts` (ligar e desligar), `users.ts`
  (desativar e excluir).
- **Correção:** essas operações revogam as sessões **e** os tokens do app SIGPAT Rede da pessoa.
  Ligar ou desligar o 2FA mantém só a sessão de quem fez a mudança.
- **Teste:** `sessao.test.ts` (desativação, redefinição) e `rede-app.test.ts` ›
  "autenticador recadastrado ou desligado e senha redefinida derrubam os tokens".
- **Situação:** Corrigido.

#### SEC-07 — Privilégio congelado no cookie
- **Severidade:** Média · CVSS 6.5 · **CWE-269** · A01
- **Onde:** `src/lib/session.ts:97`
- **Correção:** `isSuperAdmin`, nome e e-mail vêm do banco a cada requisição, não do cookie.
- **Teste:** `sessao.test.ts` › "superadministração vem da conta, não do cookie".
- **Situação:** Corrigido.

#### SEC-08 — Desafio aritmético com a resposta no cookie
- **Severidade:** Média · CVSS 5.3 · **CWE-312 / CWE-294** · A07
- **Onde:** `src/lib/two-factor.ts:74` (`respostaConfere`); `login/actions.ts` (uso único do `nonce`)
- **Impacto:** o selo é assinado, mas legível, e trazia a resposta. Um robô a lia e reaproveitava o
  mesmo desafio à vontade.
- **Correção:** o cookie leva só um `nonce` e uma prova HMAC(nonce|resposta). Cada desafio vale
  uma vez (`usarUmaVez("desafio:<nonce>")`), e a resposta aceita só dígitos (`4.2e1` não passa).
- **Teste:** `seguranca-autenticacao.test.ts` › "SEC-08".
- **Observação:** o desafio aritmético é **anti-robô**, não um segundo fator. O segundo fator
  real é o TOTP, que deve ser exigido de quem administra (ver SECURITY_CHECKLIST.md).
- **Situação:** Corrigido.

#### SEC-09 — Fragilidades do TOTP e dos códigos de recuperação
- **Severidade:** Alta · CVSS 7.4 · **CWE-294 / CWE-362 / CWE-620** · A07 · ASVS V2.8
- **Onde:** `src/modules/two-factor.ts` (`conferirNaEntrada`, `iniciarCadastro`, `desativar`,
  `renovarCodigos`); `src/lib/totp.ts` (`passoDoTotp`)
- **Impacto:**
  - o mesmo código valia várias vezes dentro da janela (*replay*);
  - duas entradas simultâneas gastavam o mesmo código de recuperação;
  - recadastrar o autenticador com o 2FA ligado o desligava sem pedir a senha;
  - renovar os códigos de recuperação não pedia a senha.
- **Correção:**
  - marca de uso único por conta e passo (`totp:<uid>:<passo>`);
  - remoção atômica do código de recuperação (`jsonb -` com `WHERE codes @> …`);
  - recadastro recusado com o 2FA ativo;
  - senha atual exigida para desligar e renovar, com limite de 5 tentativas a cada 15 min.
- **Teste:** `tests/integracao/acesso.test.ts` (uso único, simultâneos, recadastro, senha).
- **Situação:** Corrigido.

### Isolamento entre organizações (BOLA / IDOR)

#### SEC-10 — Guarda aprovava registro de outra organização
- **Severidade:** Alta · CVSS 8.1 (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N)
- **CWE-639** · A01 · API1
- **Onde:** `src/lib/guarda.ts:195` (`recusaDeArea`)
- **Impacto:** para quem não tem recorte (administrador), a guarda saía **antes** de conferir que
  o registro era da organização. Manutenção, RFID e outras ações aceitavam o id de um bem alheio
  e gravavam apontando para ele, o que também permitia enumerar nomes e tombos.
- **Correção:** a existência do registro **na organização** é conferida antes de qualquer atalho.
- **Teste:** `tests/integracao/isolamento.test.ts` › "SEC-10".
- **Situação:** Corrigido.

#### SEC-11 — Operações da plataforma nas mãos de cada organização
- **Severidade:** **Crítica** · CVSS 9.1 (AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:N)
- **CWE-269 / CWE-285** · A01 · API5
- **Onde:** `src/lib/guarda.ts:235` (`exigirPlataforma`); `config/backups`, `config/organizacoes`,
  `config/identidade` e `api/backups/[nome]`.
- **Impacto:**
  - o `pg_dump` do banco **inteiro**, com todas as organizações, hashes, segredos TOTP e trilha,
    era gerado, baixado e apagado por quem tem `org:manage`, que todo Administrador e toda Equipe
    de TI de cada cliente têm;
  - o mesmo valia para criar e desativar organizações;
  - a tela de login (global) podia ser trocada por qualquer cliente, o que abria phishing interno.
- **Correção:** exigência de `isSuperAdmin` nessas telas e ações; a rota fica fora do catálogo
  (`plataforma:operar`); o download de backup gera evento EXPORT e sai com `no-store`.
- **Teste:** `tests/seguranca-arquivos-e-rotas.test.ts` (rotas de plataforma) e
  `isolamento.test.ts`.
- **Risco residual:** quem já baixou um backup antes da correção tem a cópia. Ver
  INCIDENT_RESPONSE.md §5: avaliar os registros de download e, se houver indício, girar
  credenciais e segredos TOTP.
- **Situação:** Corrigido.

#### SEC-12 — Índice econômico de outra organização
- **Severidade:** Alta · CVSS 7.1 · **CWE-639** · A01 · API1
- **Onde:** `src/modules/contabil.ts:62` (`lancarIndice`); `contabil/actions.ts`
- **Correção:** o índice e a conta são conferidos contra a organização; `select` e `update`
  filtram por ela.
- **Teste:** `isolamento.test.ts` › "SEC-12".
- **Situação:** Corrigido.

#### SEC-13 — Chaves estrangeiras não conferidas
- **Severidade:** Média · CVSS 5.4 · **CWE-639 / CWE-20** · A01 · API1
- **Onde:** `src/lib/da-organizacao.ts` (`existeNaOrganizacao`, `exigirDaOrganizacao`);
  `src/modules/assets.ts:146` (`conferirChavesDoBem`); `src/config/crud.ts:27` (`conferir`);
  contábil, frota, licenças, reservas e kits.
- **Impacto:** um id de outra organização era gravado como categoria, local, setor, modelo,
  situação ou conta, e as telas que fazem `join` só pelo id exibiam o nome alheio.
- **Correção:**
  - conferência de cada chave de apoio contra a organização;
  - os `join` polimórficos também passaram a filtrar por organização e tipo (movimentações,
    manutenção, painel, relatórios, empréstimos).
- **Teste:** `isolamento.test.ts`, `concorrencia-e-chaves.test.ts` › "SEC-13", `escalada.test.ts`.
- **Risco residual:** o banco não tem chave estrangeira composta `(organization_id, id)`, que
  fecharia o assunto de vez. Isso fica como recomendação (SECURITY_CHECKLIST.md).
- **Situação:** Corrigido.

#### SEC-14 — Entrega a pessoa de outra organização
- **Severidade:** Alta · CVSS 7.1 · **CWE-639 / CWE-359** · A01 · LGPD art. 46
- **Onde:** `src/lib/da-organizacao.ts:56` (`exigirDestinatario`), usado em entregas de bem,
  acessório, kit, assento, reserva e condutor.
- **Impacto:** entregar um bem a `person:<id>` de outra organização punha o nome, o CPF, o
  telefone e o e-mail dela no termo e lhe mandava o e-mail.
- **Correção:**
  - o destinatário é conferido por tipo e organização;
  - o tipo é validado com `Object.hasOwn`;
  - o termo e o PDF filtram pessoa, bem e movimento pela organização.
- **Teste:** `isolamento.test.ts` › "SEC-14" (dois casos).
- **Situação:** Corrigido.

#### SEC-15 — `/api/media`: barra codificada
- **Severidade:** Alta · CVSS 6.5 · **CWE-22** · A01
- **Onde:** `src/app/api/media/[...path]/route.ts:11` (`SEGMENTO`)
- **Impacto:** `loans%2F12%2F…` dentro de um segmento escapava da verificação de dono, e o
  arquivo de outra organização era lido.
- **Correção:**
  - cada segmento é validado por expressão estrita;
  - a verificação de dono usa o caminho relativo **resolvido**;
  - as respostas levam `nosniff` e `inline`.
- **Teste:** `seguranca-arquivos-e-rotas.test.ts`.
- **Situação:** Corrigido.

#### SEC-16 — Upload fora da pasta e sem conferir conteúdo
- **Severidade:** Alta · CVSS 7.6 · **CWE-22 / CWE-434** · A01, A04
- **Onde:** `src/lib/uploads.ts:19` (`tipoDaImagem`), `saveUpload`, `nomeDeArquivo`; `ativos/campo/actions.ts`
- **Impacto:** o tombo digitado virava nome de arquivo (`../../public/x`), e qualquer conteúdo era
  aceito com extensão de imagem.
- **Correção:**
  - pasta e nome validados por expressão estrita;
  - a extensão é decidida pelos *magic bytes* (jpg, png, gif, webp);
  - limite de 15 MB;
  - o caminho final precisa ficar dentro da raiz.
- **Teste:** `seguranca-arquivos-e-rotas.test.ts` › "SEC-16".
- **Situação:** Corrigido.

#### SEC-17 — Contagem de inventário
- **Severidade:** Alta · CVSS 7.1 · **CWE-639 / CWE-862** · A01 · API1, API5
- **Onde:** `src/app/api/inventario/count/route.ts`; `src/modules/inventory-sessions.ts:30` (`countByTag`)
- **Correção:**
  - exige `asset:audit` e a sessão de inventário dentro da área;
  - a sessão tem de ser da organização e estar aberta;
  - coordenadas validadas, etiqueta limitada, erro genérico (422).
- **Teste:** `isolamento.test.ts` › "SEC-17" (dois casos).
- **Situação:** Corrigido.

### Exposição de dados e respostas

#### SEC-18 — Cache de respostas autenticadas
- **Severidade:** Baixa · CVSS 3.7 · **CWE-524 / CWE-525** · A04
- **Onde:** `src/lib/resposta-api.ts:14` (`semCache`), aplicado nas rotas de API com sessão, CSV/XLSX e backup.
- **Correção:** `Cache-Control: no-store, private`.
- **Teste:** `tests/integracao/rotas-api.test.ts` (busca e relatório conferem o cabeçalho).
- **Situação:** Corrigido. `/api/media` mantém `private, max-age=3600` (risco residual em
  computador compartilhado; ver checklist).

#### SEC-19 — Mensagens internas no cliente
- **Severidade:** Média · CVSS 5.3 · **CWE-209** · A05
- **Onde:** `src/lib/resposta-api.ts:38` (`mensagemSegura`); `src/lib/acao.ts` (`tentar`, `destinoDe`)
- **Impacto:** o texto do Postgres (nome de tabela, de restrição, de tipo) e do disco (caminho
  absoluto) chegava à tela e à URL (`?erro=`). Também servia de oráculo de existência de registro.
- **Correção:** erro de infraestrutura (SQLSTATE, `PostgresError`, `errno`, `E*`, "Failed query")
  vira mensagem genérica e vai para o log do servidor. As mensagens de negócio continuam.
- **Teste:** `seguranca-arquivos-e-rotas.test.ts` › `mensagemSegura`.
- **Situação:** Corrigido. Corresponde ao "HTTP 500 no login" do relatório externo (§4).

#### SEC-20 — Guarda de tela só no layout
- **Severidade:** Alta · CVSS 7.1 · **CWE-862** · A01 · API5
- **Onde:** `src/middleware.ts:55` (`runtime: "nodejs"`), `src/lib/porteiro.ts:41` (`decidirTela`),
  `src/app/(app)/sem-permissao/page.tsx`
- **Impacto:** o layout não renderiza de novo na navegação pelo cliente, e o middleware não
  rodava em caminho com ponto (`/config/usuarios/5.0`). Nos dois casos a tela abria sem a
  permissão dela.
- **Correção:**
  - a decisão (login, seguir, TV, sem permissão) é tomada no middleware, em runtime Node, a cada
    requisição;
  - o `matcher` só exclui arquivos estáticos;
  - cabeçalhos internos (`x-sigpat-*`) vindos de fora são apagados.
- **Teste:** `seguranca-arquivos-e-rotas.test.ts` (rotas e permissões); `menu.test.ts`, `modo-tv.test.ts`.
- **Situação:** Corrigido.

#### SEC-21 — Fórmula no CSV
- **Severidade:** Média · CVSS 5.4 · **CWE-1236** · A03
- **Onde:** `src/lib/csv.ts:7` (`csvCell`)
- **Correção:** texto que começa com `= + - @ \t \r` recebe apóstrofo. Números não são tocados.
  O XLSX grava texto como texto (`t: "s"`).
- **Teste:** `seguranca-entradas-e-saidas.test.ts` › "SEC-21"; `rotas-api.test.ts` (ponta a ponta).
- **Situação:** Corrigido.

#### SEC-22 — `report:export` nunca exigido
- **Severidade:** Média · CVSS 6.5 · **CWE-862** · A01 · API5
- **Onde:** `src/app/api/relatorios/[key]/route.ts:25`; `src/app/(app)/relatorios/[key]/page.tsx`
- **Impacto:** o perfil "Agente patrimonial setorial", sem `report:export` de propósito, baixava
  qualquer relatório em CSV/XLSX.
- **Correção:**
  - download exige `report:export`, além da permissão do relatório;
  - os botões somem para quem não pode;
  - toda exportação gera evento EXPORT.
- **Teste:** `rotas-api.test.ts` › "SEC-22".
- **Situação:** Corrigido. **Mudança de comportamento:** quem tinha só `report:view` passa a ver
  o relatório na tela, mas não a baixá-lo.

#### SEC-23 — API v1 (token de serviço)
- **Severidade:** Média · CVSS 6.5 · **CWE-208 / CWE-285 / CWE-778** · A07, A09 · API2
- **Onde:** `src/lib/api-auth.ts:25`; `src/app/api/v1/reports/[key]/route.ts:18`
- **Correção:**
  - comparação em tempo constante;
  - token com 32 ou mais caracteres;
  - `MCP_ORG_ID` obrigatório (antes caía na organização 1, de outro cliente);
  - 20 falhas por minuto por IP;
  - relatório com permissão própria (a trilha) não sai pelo token;
  - toda exportação é registrada.
- **Teste:** `seguranca-entradas-e-saidas.test.ts` › "SEC-36" (comparação); o restante é coberto
  por revisão de código (rota de serviço sem sessão).
- **Risco residual:** ver SEC-48.
- **Situação:** Corrigido.

#### SEC-24 — CSRF de mesmo site
- **Severidade:** Baixa · CVSS 4.3 · **CWE-352** · A01
- **Onde:** `src/lib/resposta-api.ts:54` (`origemConfere`), aplicado em `scan`, `inventario/count`,
  `captura` e `v1/scan/batch` (pela sessão).
- **Correção:** `Origin` tem de bater com `x-forwarded-host`/`host`, a mesma regra que o Next
  aplica às Server Actions. O `SameSite=Lax` continua.
- **Teste:** `seguranca-entradas-e-saidas.test.ts` › "SEC-24"; `rotas-api.test.ts`.
- **Situação:** Corrigido.

#### SEC-25 — Captura por QR
- **Severidade:** Média · CVSS 5.4 · **CWE-639 / CWE-770 / CWE-362** · A01, A04 · API4
- **Onde:** `src/modules/capture.ts:39` (`alvoDoDestino`), `receberFoto`; `src/app/api/captura/**`
- **Correção:**
  - o destino (`loans/12`) é traduzido no cadastro e conferido contra a organização e a área;
  - teto de envios por token (roteiro + 5) e de 60 por IP a cada 15 min;
  - gravação com a linha travada, de modo que a foto única não entra duas vezes;
  - a consulta exige ser quem abriu;
  - erros genéricos.
- **Teste:** `seguranca-entradas-e-saidas.test.ts` › "SEC-25"; `concorrencia-e-chaves.test.ts`
  (envios simultâneos).
- **Situação:** Corrigido.

#### SEC-26 — Rotas sem RBAC
- **Severidade:** Média · CVSS 6.5 · **CWE-862** · A01 · API5
- **Onde:** `src/app/api/buscar/bens/route.ts:21`, `src/app/api/scan/route.ts:14`,
  `src/app/api/v1/scan/batch/route.ts:88`
- **Impacto:** o perfil "Colaborador" (sem permissões) e a conta da TV listavam o acervo inteiro.
- **Correção:**
  - `asset:view` para consultar;
  - para alimentar inventário pela sessão: `asset:audit` mais a área;
  - local informado conferido contra a organização;
  - códigos limitados a 128 caracteres.
- **Teste:** `rotas-api.test.ts` › "SEC-26" (dois casos).
- **Situação:** Corrigido.

#### SEC-27 — Importação com permissão de bens
- **Severidade:** Média · CVSS 6.5 · **CWE-269 / CWE-863** · A01
- **Onde:** `src/modules/importer.ts:19` (`RECURSO_DA_IMPORTACAO`); `src/app/(app)/importar/actions.ts`
- **Correção:**
  - cada planilha pede `<recurso>:create` do próprio cadastro (pessoas → `person`,
    licenças → `license`…);
  - `:update` quando pede para atualizar;
  - escopo irrestrito, como antes.
- **Teste:** `seguranca-entradas-e-saidas.test.ts` › "SEC-27".
- **Situação:** Corrigido. **Mudança de comportamento:** quem importava pessoas só com
  `asset:create` precisa de `person:create`.

#### SEC-28 — HTML nos e-mails
- **Severidade:** Baixa · CVSS 4.3 · **CWE-80** · A03
- **Onde:** `src/lib/html-seguro.ts:7` (`h`); `mail-term.ts`, `mail-reset.ts`, `mail-alerts.ts`
- **Correção:** escape de `& < > " '` em toda interpolação; quebra de linha removida do assunto.
- **Teste:** `seguranca-entradas-e-saidas.test.ts` › "SEC-28".
- **Situação:** Corrigido.

#### SEC-29 — Segredos exibidos na trilha
- **Severidade:** Média · CVSS 4.9 · **CWE-532 / CWE-312** · A09 · LGPD art. 46
- **Onde:** `src/modules/auditoria.ts:33` (`SIGILOSOS`)
- **Correção:** `product_key`, `token`, `content` (configuração de equipamento) e `command`
  aparecem como "não exibido".
- **Teste:** `tests/auditoria.test.ts` › "nunca mostra senha…".
- **Risco residual:** o valor continua **gravado** na trilha (o gatilho copia a linha inteira);
  a correção é só na exibição. Ver SEC-40.
- **Situação:** Corrigido (exibição).

### Integridade e disponibilidade

#### SEC-30 — Condições de corrida
- **Severidade:** Média · CVSS 5.9 · **CWE-362 / CWE-367** · A04
- **Onde:**
  - `src/modules/inventory.ts:52` (`stockMove`);
  - `assets.ts` (`checkoutAsset`, `checkinAsset`);
  - `licenses.ts:99` (`assignSeat`, `SKIP LOCKED`);
  - `inventory-sessions.ts` (`countByTag`, `contarLote`);
  - `capture.ts` (`receberFoto`).
- **Impacto:** duas saídas simultâneas deixavam o saldo errado; duas entregas do mesmo bem
  geravam dois termos; dois pedidos pegavam o mesmo assento.
- **Correção:** `SELECT … FOR UPDATE` na linha disputada, dentro da transação.
- **Teste:** `tests/integracao/concorrencia-e-chaves.test.ts` (estoque, entrega, assento, captura),
  com `Promise.allSettled` sobre a mesma linha.
- **Situação:** Corrigido.

#### SEC-31 — Quantidade de assentos
- **Severidade:** Baixa · CVSS 4.3 · **CWE-770** · A04 · API4
- **Onde:** `src/modules/licenses.ts:26` (`MAX_ASSENTOS = 10 000`); importador
- **Teste:** `concorrencia-e-chaves.test.ts` › "SEC-31" (inclui `Infinity`).
- **Situação:** Corrigido.

#### SEC-32 — Next.js com avisos críticos
- **Severidade:** **Crítica** · CVSS 9.8 (avisos do fornecedor) · **CWE-1395** · A06
- **Onde:** `package.json`; `next.config.mjs:33`
- **Impacto:** a versão 15.5.22 tinha avisos públicos de execução remota no otimizador de imagem
  (SVG/AVIF), de DoS em Server Actions, de envenenamento de cache e de exposição de cookie.
- **Correção:**
  - `next` e `eslint-config-next` em 15.5.31, correção da mesma linha;
  - otimizador de imagem **desligado** (`images.unoptimized`), já que não era usado;
  - `nodemailer` em 10.6.7 (único requisito novo: Node 20, e usamos o 24);
  - `sharp`, `nanoid`, `semver` e `source-map-js` atualizados dentro das faixas
    (`npm audit fix` sem `--force`).
- **Evidência:** `npm audit --omit=dev` sem nenhuma crítica; build, lint, tipos e testes verdes.
- **Teste:** CI (`verificar`) e o job `dependencias` do workflow `seguranca.yml`, que bloqueia
  dependência crítica.
- **Situação:** Corrigido.

### Controle de acesso da configuração

#### SEC-33 — Escalada pela configuração
- **Severidade:** Alta · CVSS 8.1 · **CWE-269 / CWE-863** · A01 · API5
- **Onde:**
  - `src/lib/rbac.ts:102` (`recusaDeAlvoMaisForte`), `:120` (`recusaDePapelMaisForte`);
  - `config/usuarios/actions.ts`, `config/papeis/actions.ts`, `config/numeracao/actions.ts`;
  - `src/app/(app)/config/actions.ts:17` (hierarquia).
- **Impacto:**
  - o administrador de uma filial criava conta sem unidade, com papel sem recorte, e ganhava a
    rede inteira;
  - quem tinha `role:manage` tirava o recorte do próprio grupo;
  - quem tinha `user:update` desativava o TI e o super-admin;
  - quem tinha `role:update` esvaziava o papel Administrador.
- **Correção:**
  - gerir contas, vínculos, papéis, recortes, faixas de numeração e a hierarquia de locais e
    setores exige escopo **irrestrito**;
  - ninguém (fora a plataforma) mexe em conta ou papel com acesso além do seu;
  - conta super-admin só a plataforma toca;
  - a área do próprio grupo é alterada por outro administrador.
- **Teste:** `tests/integracao/escalada.test.ts` › "SEC-33" (dois casos).
- **Situação:** Corrigido. **Mudança de comportamento:** administradores com recorte deixam de
  gerir usuários, papéis e a hierarquia. Era o que o modelo de perfis pressupunha.

#### SEC-34 — Revogar recusa é conceder
- **Severidade:** Média · CVSS 6.5 · **CWE-863** · A01
- **Onde:** `src/modules/roles.ts:39` (`setRolePermissions`)
- **Correção:** salvar o formulário não toca nas recusas (`deny`) e não concede por cima delas;
  reviver uma linha a volta para `allow`.
- **Teste:** `escalada.test.ts` › "SEC-34".
- **Situação:** Corrigido.

#### SEC-35 — Recorte e hierarquia
- **Severidade:** Média · CVSS 6.5 · **CWE-639 / CWE-863** · A01
- **Onde:** `src/modules/escopo.ts:524` (`removerRecorte` com o grupo); `src/config/crud.ts:27`
  (pai da mesma organização, sem ciclo).
- **Teste:** `escalada.test.ts` › "SEC-35" e "SEC-13/achado 8".
- **Situação:** Corrigido.

### Menores

| ID | Onde | Correção | Teste |
|---|---|---|---|
| SEC-36 (CWE-208, Baixa) | `src/lib/segredo-confere.ts:11`; `api/cron/run`, `api/cron/auditoria`, `api-auth.ts` | comparação SHA-256 + `timingSafeEqual`; sem segredo, rota fechada | `seguranca-entradas-e-saidas.test.ts` › "SEC-36" |
| SEC-37 (CWE-1321/CWE-20, Baixa) | `src/reports/registry.ts:150`, `config/registry.ts`, `importar/actions.ts` | `Object.hasOwn` | `seguranca-entradas-e-saidas.test.ts` › "R-18"; `rotas-api.test.ts` › "SEC-37" |
| SEC-38 (Info) | `src/app/api/webhook-echo/route.ts:9` | 404 em produção e no HML | revisão de código |

### Mitigado pela infraestrutura

#### SEC-39 — IP do cliente pelo `X-Forwarded-For`
- **Severidade:** Baixa · **CWE-348** · A07
- **Situação:** **Mitigado** na produção, onde o nginx interno **reescreve** o `X-Forwarded-For`
  com o `CF-Connecting-IP`, e a origem só é alcançável pelo túnel (`deploy/nginx/sigpat.conf`).
  No HML a mesma regra existe, mas o cabeçalho pode ser forjado por quem alcança a máquina na
  rede interna (`deploy/hml/nginx/sigpat.conf`). Mudar a origem do túnel ou expor a porta 80
  reabre o problema; ver CLOUDFLARE_HARDENING.md.

### Pendentes

| ID | Sev. | Descrição | Por que não agora | Recomendação |
|---|---|---|---|---|
| SEC-40 | Média | `users.two_factor_secret` (`src/db/schema/org.ts:43`) em texto puro, e o gatilho copia a linha para a trilha imutável. **CWE-312**, A02 | exige cifra com chave fora do banco, migração dos segredos existentes e decisão sobre a trilha (que não se altera) | AES-256-GCM com chave em variável própria; gatilho omitindo colunas sigilosas em `old_data/new_data`. Hoje a exposição exige acesso ao banco (o backup já é só da plataforma: SEC-11) |
| SEC-41 | Média | Alterar ou devolver acessório, imóvel, pessoa ou kit não confere a área do **destino** (PERF-03). **CWE-863** | mexe em seis fluxos de tela; regra de negócio a confirmar com quem usa | `recusaDeDestino` no destino resolvido, como em `updateAssetAction` |
| SEC-42 | Média | O empréstimo de kit autoriza o kit, não cada item. **CWE-863** | idem | `recusaDeArea(..., "alterar")` por item ao emprestar e devolver |
| SEC-43 | Baixa | Categoria fora do destino no cadastro em campo; `updateVehicleAction` sem `recusaDeDestino`; preventiva de veículo com `asset:update`; pasta da foto do inventário pelo id do formulário | baixo impacto | corrigir junto com SEC-41 |
| SEC-44 | Baixa | `drizzle-orm` < 0.45.2 (escape de identificador), `xlsx` (sem correção), `zod` 3 (validação de coleção enorme), `postcss` interno do Next | **não exploráveis hoje:** identificadores são estáticos; o `xlsx` só **gera** planilha (os avisos são na leitura); entradas validadas por zod são pequenas e limitadas antes; o postcss roda só no build | atualizar o drizzle (versão maior, com teste de regressão); trocar o `xlsx` por `exceljs` quando houver importação de planilha |
| SEC-45 | Baixa | A imagem Docker leva as dependências de desenvolvimento (para os comandos de banco) | mudar `deploy/` exige aprovação | imagem de execução enxuta + imagem de ferramentas separada |
| SEC-46 | Baixa | SSE do painel sem teto de conexões por usuário. **CWE-770** | — | teto por usuário e por IP |
| SEC-47 | Baixa | Webhook: o IP conferido não é o conectado (DNS rebinding). **CWE-918**, A10 | — | conectar no IP já conferido (agente HTTP com `lookup` fixo) |
| SEC-48 | Baixa | API v1: um token por instalação, alcance da organização inteira | exige tabela de tokens e tela de emissão | tokens por organização, com escopo, validade e revogação |

## 4. Relatório externo (Drael): análise item a item

| Apontamento | Análise | Situação |
|---|---|---|
| Respostas **307** nas rotas de autenticação | Redirecionamento normal do Next (`redirect()` em Server Action/middleware): quem não tem sessão vai para `/login`. Não expõe dado nem pula verificação. Com a guarda no middleware (SEC-20), o redirecionamento acontece antes de qualquer renderização | Sem falha; comportamento esperado |
| **HTTP 500** no login | Duas causas plausíveis no código anterior: o selo sem `AUTH_SECRET` válido e as exceções do banco repassadas cruas. As duas foram tratadas: segredo obrigatório e conferido na subida (SEC-03) e erros internos convertidos em mensagem genérica (SEC-19); o desafio antigo é recusado sem exceção (SEC-08) | Corrigido |
| Rotas *catch-all* | `/api/media/[...path]` era a única com risco real (SEC-15). As demais rotas dinâmicas validam o parâmetro e conferem a organização | Corrigido |
| Fluxos de Server Action (login, 2FA, escolha de organização) | Login: limite no banco, resposta única (SEC-02, SEC-04). 2FA: desafio de uso único, TOTP de uso único, código de recuperação atômico (SEC-08, SEC-09). Escolha de organização: lista vinda de selo assinado com 5 min de validade, nunca do formulário | Revisado e endurecido |
| Configuração do desafio aritmético | Agora só prova HMAC + nonce de uso único, resposta só com dígitos, validade de 5 min. É anti-robô; o segundo fator é o TOTP | Corrigido |
| Exposição de informação interna | Mensagens do banco e do disco (SEC-19), cabeçalhos internos `x-sigpat-*` apagados na entrada (SEC-20), `poweredByHeader: false`, sem *stack trace* em produção | Corrigido |
| Identificadores de Server Action públicos | **Não é falha.** O id da action é público por desenho do Next; a segurança está na autorização feita **dentro** de cada action, que foi revisada (achados SEC-10 a SEC-35) | Não se aplica |

## 5. O que foi conferido e está correto

- **Senhas:** argon2 (`@node-rs/argon2`), bloqueio por conta (5 falhas → 15 min), tamanho máximo
  de 256 para evitar DoS no hash.
- **Cookies:** `HttpOnly`, `Secure` em produção, `SameSite=Lax`.
- **SQL:** consultas pelo Drizzle com parâmetros. Não há SQL montado com entrada do usuário; os
  `sql.raw`/`sql.identifier` usam nomes fixos do próprio código (migração da trilha).
- **Cabeçalhos:** CSP restritiva (`frame-ancestors 'none'`, `object-src 'none'`), `X-Frame-Options:
  DENY`, `nosniff`, HSTS, `Referrer-Policy`, `Permissions-Policy`.
- **Auditoria:** gatilhos no banco em todas as tabelas de domínio, trilha imutável em banco separado
  e consulta da trilha registrada.
- **Exclusão:** lógica em todo o domínio ("nada é apagado").
- **Webhooks:** destino externo conferido contra faixas internas (resta SEC-47).
