# SIGPAT — Sistema Integrado de Gestão de Patrimônio

> Patrimônio, inventário e controle de uso para **órgãos públicos** (prefeituras, câmaras,
> secretarias de estado, assembleias legislativas) e para **empresas, igrejas, escolas,
> institutos e associações**.
> Next.js 15 + PostgreSQL + Drizzle, com auditoria imutável, soft-delete universal e
> multi-organização na mesma instância.
>
> **Próxima grande frente: inventário em tempo real por RFID**, ativos de TI e frota por RFID —
> ver o [plano](docs/16-plano-rfid-ti-frota.md).

**Código do projeto:** `LD-SIG-PAT` · **Desenvolvido por** Lidera Tecnologia e Gestão · Repositório privado

---

## Sumário

- [Situação atual](#situação-atual)
- [O que o sistema faz](#o-que-o-sistema-faz)
- [Para onde vamos: RFID, ativos de TI e frota](#para-onde-vamos-rfid-ativos-de-ti-e-frota)
- [Começando](#começando)
- [Trabalho em equipe com IA](#trabalho-em-equipe-com-ia)
- [Documentação](#documentação)
- [Como o sistema é construído](#como-o-sistema-é-construído)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Produção e publicação](#produção-e-publicação)
- [Segurança e dados](#segurança-e-dados)

---

## Situação atual

| Item | Estado |
| --- | --- |
| Produção | <https://sigpat.lidera.app.br> — no ar desde 02/10/2026 (organização de demonstração, sem dado real) |
| Homologação | <https://sigpat-hml.lidera.app.br> — desde 04/12/2026; toda versão passa por ela antes da produção |
| Versão | `0.1.0` (`package.json`) |
| Banco | PostgreSQL (o README pedia 18; produção roda no 17 sem nenhuma diferença nos testes) |
| Testes | Mais de 200 casos, unidade e integração, em `tests/` — ver [15](docs/15-testes.md) |
| CI | GitHub Actions: lint, typecheck e testes com Postgres a cada push e PR |
| Backup | Dump diário do banco `sigpat` às 03:00, com retenção de 14 dias |
| Rotinas | Alertas e notificações rodam todo dia às 06:30 (`/api/cron/run`) |
| Pendências de produção | E-mail desligado (sem recuperação de senha nem resumo de alertas por e-mail) |

---

## O que o sistema faz

| Área | Módulos |
|------|---------|
| **Patrimônio** | Bens móveis, frota de veículos, bens imóveis, licenças de software, kits |
| **Estoque** | Almoxarifado por quantidade, acessórios, componentes |
| **Operação** | Empréstimos com termo de responsabilidade, agenda de reservas com fila, movimentações, manutenção preventiva e corretiva, solicitações, terminal de balcão, leitura por QR/código de barras/RFID, sessões de inventário |
| **Pessoas** | Cadastro com tipos definidos pela própria entidade, habilitação de condutores |
| **Contabilidade** *(opcional)* | Plano de contas por natureza jurídica, índices econômicos, depreciação linear, fechamento de competência, prestação de contas |
| **Painel** | Cartões montados conforme o acesso de cada um, personalizáveis: incluir, remover, reordenar e criar atalhos |
| **Relatórios** | Catálogo pronto + construtor, exportação CSV/XLSX/PDF, central de alertas |
| **Administração** | Usuários, grupos com abrangência por filial/departamento/categoria, listas cadastráveis, **nomes de menu no vocabulário da entidade**, identidade visual, backups, rotinas, importação de planilhas |

### Implantação de um acervo grande — a passada única

Inventariar milhares de bens quebra não pela quantidade, mas pelo número de vezes que alguém
precisa voltar à mesma sala. O caminho é entrar uma vez: **imprimir uma folha A4 com um bloco de
etiquetas em branco** e **cadastrar em campo pelo celular** — a tela diz qual etiqueta colar, você
descreve, fotografa e segue para o próximo. Filial, departamento e faixa escolhem-se **uma vez** e
valem para a sessão inteira. Os cadastros feitos sem sinal ficam guardados no aparelho até dar
para enviar.

### Numeração de patrimônio de uma rede

O prefixo é opcional. Sem ele, a sequência é **uma só** para a entidade inteira: cada filial recebe
um **bloco reservado** (`1–9.999`, `10.000–19.999`…), em *Configurações › Numeração dos bens*. As
faixas não se cruzam, quem não tem bloco continua a sequência **pulando** os reservados, e bloco
esgotado interrompe o cadastro em vez de invadir a vizinha.

### Frota — controle completo de uso

Saída e retorno em um só registro (hodômetro, origem, destino, motivo, passageiros, tanque,
avarias), **avaliação do condutor**, abastecimentos com consumo real em km/l, pneus por posição,
seguro, peças e óleo com próxima troca, multas com indicação de condutor, documentos e **custo
total por quilômetro**. O veículo é um bem patrimonial: tem etiqueta, entra na conta contábil,
deprecia e é corrigido pela FIPE.

### Contabilidade — legal e gerencial separadas

O fechamento apura o **valor contábil** (custo menos depreciação acumulada) e o **valor
atualizado** (corrigido pelos índices, para a gestão). Planos de contas distintos para empresa e
para entidade sem fins lucrativos. *A contabilidade pública (PCASP, NBC TSP, reavaliação) está no
plano, fase F1.*

### Segurança

Sessão própria em JWT com Argon2id, **verificação em duas etapas por aplicativo autenticador**
(TOTP, dez códigos de recuperação), bloqueio por tentativas em conta e em endereço, e webhooks
que **não alcançam a rede interna**. E-mail único **por organização**.

### Trilha de auditoria com cuidado de dado pessoal

A trilha guarda o retrato de cada linha antes e depois de cada alteração. Ela fica em tela própria
com permissão própria, o sigiloso nunca aparece, o pessoal aparece mascarado, e **a consulta e a
exportação são registradas**: quem olha também fica olhado.

### Controle de acesso em três camadas

1. **Permissões** — o que o grupo pode fazer (recurso × ação).
2. **Abrangência** — sobre o que pode fazer: recortes de filial, departamento, empresa e categoria,
   com opção de somente leitura. Filiais têm profundidade livre e o recorte desce a árvore inteira.
3. **Contexto de trabalho** — a filial e o departamento ativos no cabeçalho. Conveniência, não restrição.

---

## Para onde vamos: RFID, ativos de TI e frota

Plano completo: **[docs/16-plano-rfid-ti-frota.md](docs/16-plano-rfid-ti-frota.md)** (cópia
versionada) · documento colaborativo com diagramas:
[SIGPAT — Inventário em tempo real por RFID, ativos de TI e frota](https://claude.ai/artifact/8s4ymc1TKuLbKeRuy21j33).

- **RFID é o eixo.** Leitor em cada porta de sala, portal em cada saída do prédio. Alarme quando um
  bem sai sem autorização, aparece em outra sala ou deixa o prédio. O alarme é decidido por um
  gateway no prédio e funciona sem internet.
- **Frota por RFID.** Portão da garagem, crachá do condutor, armário de chaves, bomba de
  combustível e pneus registram sozinhos.
- **Ativos de TI.** Estudamos tudo o que o GLPI oferece e implantamos do nosso jeito — **sem fusão
  e sem código do GLPI** (ver regra abaixo). Inventário por agente, descoberta de rede, software
  autorizado e apoio às **56 salvaguardas do CIS Controls v8.1 IG1**.
- **Setor público.** PCASP, reavaliação, comissão de inventário, transferência entre órgãos,
  cessão, leilão e remessa ao Tribunal de Contas.
- **Monitoramento.** O que o Zabbix faz — disponibilidade, SNMP de impressora, nobreak e switch,
  alertas sem enxurrada — construído do nosso jeito, com o alerta ligado ao bem e à planta do
  prédio. Sem Zabbix e sem código dele (AGPLv3).
- **Agente SIGPAT na estação (frente paralela, já).** Componentes internos em tempo real: pente de
  memória que some, pendrive não autorizado, disco enchendo, memória e processador altos, rede
  alta e comunicação exagerada entre máquinas da mesma rede.
- **Diretório (frente paralela, já).** Os recursos do AD Manager entram no SIGPAT: um conector na
  rede do cliente lê o Active Directory, e o SIGPAT cruza computadores, contas e OUs com os bens —
  computador sem patrimônio, máquina fantasma, SO sem suporte, servidor desligado que não devolveu
  o equipamento — além da saúde do diretório e, se a organização quiser, operações com aprovação.

Roteiro: **F1** base pública → **F2** RFID em tempo real → **F3** frota RFID → **F4** ativos de TI
→ **F5** governança e CIS → **F6** monitoramento — 40 semanas, com critério de passagem entre fases.
Em paralelo: **FP** Agente SIGPAT na estação (desde 07/12/2026) e **FD** diretório, o AD Manager
no SIGPAT (desde 09/12/2026).
O que já foi feito e o que está livre: **[ANDAMENTO.md](ANDAMENTO.md)**.

> **Regra de licença (inegociável):** o GLPI é GPLv3. Nenhuma linha do código dele entra aqui —
> estudo só pela documentação e pelo uso. O Agente SIGPAT usa o **osquery** (licença Apache 2.0,
> sem modificação), não o agente do GLPI.
> O nome "GLPI" não aparece em tela, manual ou material para cliente.
> **Zabbix, a mesma regra:** é AGPLv3 desde a 7.0 — nada de código nem de modelos dele, e o nome
> fora das telas.

---

## Começando

Requisitos: **Node.js 22 ou 24**, **Docker** (ou um PostgreSQL 17/18 instalado), Git.
Passo a passo completo para quem está chegando: **[ANDAMENTO.md › Comece aqui](ANDAMENTO.md#comece-aqui-quem-está-chegando)**.

```bash
npm ci
docker compose -f docker-compose.dev.yml up -d   # Postgres de desenvolvimento
cp .env.example .env      # já aponta para esse Postgres; troque AUTH_SECRET e CRON_SECRET
npm run db:migrate        # cria o esquema
npm run db:auditoria:migrate  # banco de auditoria (docs/20)
npm run db:triggers       # auditoria imutável + guarda contra exclusão física
npm run db:permissoes     # catálogo de permissões
npm run db:seed           # organização, papéis e administrador inicial
npm run db:tipos          # listas cadastráveis padrão
npm run dev               # http://localhost:3000
```

Antes de abrir um PR:

```bash
npm run lint
npm run typecheck
npm test        # cria o esquema sigpat_test no mesmo banco; não toca seus dados
```

Detalhes, scripts de manutenção e checklist de produção em **[COMO-RODAR.md](COMO-RODAR.md)**.

---

## Trabalho em equipe com IA

O projeto é desenvolvido por pessoas e por agentes de IA (Claude Code e outros). As regras são as
mesmas para os dois.

| Arquivo | Para quem |
| --- | --- |
| [`ANDAMENTO.md`](ANDAMENTO.md) | **O plano em tarefas: o que está feito, quem está em quê, o que está livre** |
| [`CLAUDE.md`](CLAUDE.md) | Instruções que o Claude Code lê sozinho ao abrir o projeto |
| [`AGENTS.md`](AGENTS.md) | As mesmas regras no formato lido por outras IAs (Codex, Cursor, Gemini, Copilot e afins) |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Fluxo de branch, commit, PR e revisão |
| [`.claude/agents/`](.claude/agents/) | Subagentes do projeto: arquiteto, DBA, front-end, QA, segurança |
| [`.claude/skills/`](.claude/skills/) | Receitas: nova entidade, nova tela, checagem de auditoria, migração de outra base |
| [`mcp/`](mcp/) | Servidores MCP: domínio (operar o patrimônio por IA) e dev (gerar entidade/tela) |

**Em resumo:**

1. Uma tarefa = uma branch `feature/<assunto>` = um PR para `main`. Ninguém (pessoa ou IA) commita
   direto na `main`.
2. Todo PR passa na CI (lint, typecheck, testes) e tem revisão humana antes do merge.
3. Toda tabela nova segue os quatro princípios abaixo; o teste prova.
4. Nunca entra no repositório: `.env`, credencial, dump de banco, planilha de acesso, foto de termo.
5. Quem é IA diz no PR que é IA e qual modelo — a revisão humana olha diferente.

---

## Documentação

### Para quem usa o sistema

**[Manual do SIGPAT](docs/manual/README.md)** — 13 capítulos, do primeiro acesso à prestação de
contas. O mesmo manual está **dentro do sistema**, em **Ajuda › Manual do sistema**. Os dois saem
da mesma fonte (`src/conteudo/manual/`) e são regenerados com `npm run docs:manual`.

### Para quem instala e mantém

- **[COMO-RODAR.md](COMO-RODAR.md)** — instalação, scripts e operação.
- **[deploy/LEIA-ME.md](deploy/LEIA-ME.md)** — a instalação que está no ar: como publicar, voltar versão e o que falta.
- **[.env.example](.env.example)** — todas as variáveis, comentadas.

### Para quem desenvolve

| # | Documento | Assunto |
|---|-----------|---------|
| 00 | [Visão do produto](docs/00-visao-produto.md) | Objetivo, personas, princípios |
| 01 | [Arquitetura & Stack](docs/01-arquitetura.md) | Camadas, tenancy, deploy |
| 02 | [Modelo de Dados](docs/02-modelo-dados.md) | Entidades, ERD, triggers, soft-delete |
| 03 | [Módulos & Telas](docs/03-modulos-e-telas.md) | Todas as telas em operação |
| 04 | [Segurança & Auditoria](docs/04-seguranca-auditoria.md) | RBAC, journal imutável, LGPD |
| 05 | [QR / Código de barras / RFID](docs/05-identificacao.md) | Etiquetas e leitura |
| 06 | [Inventário & Relatórios](docs/06-inventario-relatorios.md) | Contagem e exportações |
| 07 | [Roadmap](docs/07-roadmap-fases.md) | O que está pronto e o que falta |
| 08 | [API & Contratos](docs/08-api-contratos.md) | Endpoints e DTOs |
| 09 | [UX & Acessibilidade](docs/09-ux-acessibilidade.md) | WCAG 2.2 AA, design system |
| 10 | [Pesquisa & Benchmark](docs/10-pesquisa-benchmark.md) | Concorrentes e decisões |
| 11 | [Controle de acesso](docs/11-controle-de-acesso.md) | Permissões, abrangência e contexto |
| 12 | [Contabilidade do patrimônio](docs/12-contabilidade.md) | Plano de contas, depreciação, índices |
| 13 | [Frota](docs/13-frota.md) | Viagens, custos e manutenção veicular |
| 14 | [Listas cadastráveis](docs/14-listas-cadastraveis.md) | Como não existe lista fixa no código |
| 15 | [Testes](docs/15-testes.md) | O que é coberto e como o banco de teste funciona |
| **16** | **[Plano RFID, ativos de TI e frota](docs/16-plano-rfid-ti-frota.md)** | **Próxima frente: catálogo, mercado, RFID, CIS IG1, roteiro** |
| 19 | [Campo: embarcações e fiscalização](docs/19-campo-embarcacoes-fiscalizacao.md) | Estudo da F7: Marinha, auto de infração, posição em campo, satélite, mapa, PostGIS |
| 20 | [Auditoria em banco separado](docs/20-auditoria-banco-separado.md) | Fila local + envio ao banco de auditoria; tarefas AUD |

Diagramas em Mermaid: [arquitetura](docs/diagramas/arquitetura.md) · [ER](docs/diagramas/er-diagram.md) · [check-out/check-in](docs/diagramas/fluxo-checkout.md) · [auditoria](docs/diagramas/fluxo-auditoria.md) · [inventário](docs/diagramas/fluxo-inventario.md) · [estados do ativo](docs/diagramas/estados-ativo.md)

---

## Como o sistema é construído

- **Next.js 15** (App Router, React Server Components, Server Actions) e **TypeScript** estrito.
- **PostgreSQL** com **Drizzle ORM**; migrações versionadas em `src/db/migrations/`.
- Sessão própria em JWT assinado (`jose`) e senhas em **Argon2id**.
- **Auditoria por gatilho PL/pgSQL**: toda alteração é gravada por `fn_audit_log_change()` num
  journal somente-inclusão, com valores antes e depois. Não é o programa que registra — é o banco.
- **Nada é apagado**: `fn_guard_no_hard_delete()` recusa `DELETE` nas tabelas de domínio.
- **Multi-organização** por coluna, com toda consulta filtrada por `organizationId`.

### Princípios que não se negociam

1. Nenhum registro é excluído fisicamente.
2. Nenhuma alteração passa sem trilha de auditoria.
3. Nenhuma lista de classificação é fixa no código — todas se cadastram.
4. Nenhuma consulta escapa do filtro de organização e de abrangência.

Os quatro têm teste automatizado que os prova ([15](docs/15-testes.md)).

---

## Estrutura do repositório

```
src/
  app/(app)/       telas autenticadas
  app/api/         rotas HTTP (scan, relatórios, cron, mídia, API v1)
  components/      componentes de UI
  conteudo/manual/ fonte única do manual do usuário
  config/          registro dos cadastros genéricos de configuração
  db/              esquema, migrações, gatilhos e seeds
  lib/             sessão, RBAC, guardas, utilidades
  modules/         regras de negócio por assunto
  reports/         registro dos relatórios
tests/             unidade + integração (tests/integracao)
docs/              documentação técnica, plano e manual gerado
deploy/            compose, nginx e scripts de publicação (produção e homologação)
scripts/           utilitários (gerador do manual, exportações)
mcp/               servidores MCP para uso com IA
.claude/           subagentes e skills do Claude Code
.github/           CI e modelo de PR
```

---

## Produção e publicação

Produção roda num servidor Linux próprio, atrás de um túnel Cloudflare (nenhuma porta exposta),
com um nginx interno que reescreve o IP real do cliente. Tudo em
**[deploy/LEIA-ME.md](deploy/LEIA-ME.md)**.

- **Homologação primeiro:** `bash deploy/publicar-hml.sh [branch]` publica um commit em
  <https://sigpat-hml.lidera.app.br>, com banco e segredos próprios.
- Publicar em produção: `bash deploy/publicar.sh` — envia o código, gera a imagem, aplica
  migrações, gatilhos e permissões e só termina verde quando `/login` responde 200.
- **Migração aplicada não volta.** Antes de publicar uma versão com migração nova, faça um dump.
- Só quem tem acesso ao servidor publica. PR aprovado na `main` não publica sozinho.

---

## Segurança e dados

- Segredos ficam no `.env` (fora do git) e no servidor. Sem `AUTH_SECRET`, o código assina a sessão
  com um valor de desenvolvimento **sem avisar** — nunca deixe vazio fora da sua máquina.
- `storage/backups`, `storage/uploads` e `storage/exportacoes` guardam dumps, fotos de termos e
  planilhas de acesso com dados pessoais: **nunca** vão para o repositório.
- Encontrou uma falha de segurança? Não abra issue pública: avise o responsável técnico da Lidera
  diretamente.

---

© Lidera Tecnologia e Gestão. Repositório privado — uso restrito à equipe e a quem a Lidera autorizar.
