# SIGPAT — Instalação e operação

Next.js 15 + PostgreSQL 18 + Drizzle. Este documento é para quem instala e mantém o sistema.
Quem vai **usar** o SIGPAT procura o [Manual do SIGPAT](docs/manual/README.md).

## Pré-requisitos

- **Node.js 20+**
- **PostgreSQL 18** (no Windows, o serviço `postgresql-x64-18`)
- **PostGIS 3.6** para o PostgreSQL instalado. No Windows, ele vem pelo Stack Builder, em
  *Spatial Extensions*. No Docker, use a imagem `postgis/postgis:17-3.6`.
- Um banco e um usuário para a aplicação. O usuário precisa poder criar funções e gatilhos.
  A extensão é criada pelo **superusuário** (`postgres`), dentro do banco da aplicação:

```sql
CREATE USER sigpat WITH PASSWORD 'defina-uma-senha';
CREATE DATABASE sigpat OWNER sigpat;
\c sigpat
CREATE EXTENSION IF NOT EXISTS postgis;
```

## Primeira instalação

```bash
npm install
cp .env.example .env
```

Preencha o `.env`. Dois valores são obrigatórios:

- `DATABASE_URL` — a conexão com o banco.
- `AUTH_SECRET` — a chave que assina o cookie de sessão. Gere uma:
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
  ```
- `SEGREDO_2FA_CHAVE` — só obrigatória em produção: cifra a semente do aplicativo
  autenticador no banco. Gere outra, do mesmo jeito, e guarde uma cópia no cofre — sem
  ela, quem usa o autenticador só entra pelo código de recuperação.

Depois monte o banco:

```bash
npm run db:migrate     # aplica as migrações (esquema completo)
npm run db:auditoria:migrate   # banco de auditoria, separado do principal (docs/20)
npm run db:triggers    # auditoria imutável + guarda contra exclusão física
npm run db:seed        # organização, papéis, permissões e administrador inicial
```

O seed **imprime a senha do administrador uma única vez** ao final — anote antes de fechar o
terminal. Para escolher a senha em vez de recebê-la gerada:

```bash
SEED_ADMIN_EMAIL=voce@suaentidade.org SEED_ADMIN_PASSWORD='sua-senha-forte' npm run db:seed
```

No PowerShell:

```powershell
$env:SEED_ADMIN_EMAIL="voce@suaentidade.org"; $env:SEED_ADMIN_PASSWORD="sua-senha-forte"; npm run db:seed
```

## Rodar

```bash
npm run dev            # desenvolvimento — http://localhost:3000
npm run auditoria:envio      # em outro terminal: leva a fila da auditoria ao banco de auditoria
npm run build && npm start   # produção
```

O SIGPAT **não sobe sem `AUDIT_DATABASE_URL`**: a trilha de auditoria mora num banco separado
(`docs/20`). Toda alteração entra numa fila no banco principal, e o `auditoria:envio` a leva ao banco
de auditoria em segundos. Sem ele rodando, nada se perde, mas a tela de auditoria mostra
"alterações a caminho" e o histórico fica para trás.

## Primeiros passos dentro do sistema

1. Entre com o administrador criado pelo seed.
2. **Configurações › Organizações** — ajuste os dados da entidade e a **natureza jurídica**
   (ela define o plano de contas, se a contabilidade for usada).
3. **Configurações › Catálogo padrão** — instale categorias, status, fabricantes e modelos prontos.
4. **Configurações › Locais** — monte a árvore de unidades (Matriz › Filial A › Filial AA).
5. **Configurações › Departamentos** — cadastre os setores.
6. **Configurações › Listas do sistema** — ajuste os tipos de pessoa e demais classificações.
7. **Configurações › Papéis e permissões** — crie os grupos e defina a abrangência de cada um.
8. **Configurações › Usuários** — cadastre quem vai usar.

O passo a passo de cada tela está no [manual](docs/manual/README.md).

## Scripts

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run build` / `npm start` | Build e execução de produção |
| `npm run lint` / `npm run typecheck` | ESLint e checagem de tipos |
| `npm test` / `npm run test:watch` | Testes (unidade + integração) — ver [docs/15](docs/15-testes.md) |
| `npm run docs:manual` | Regenera `docs/manual/` a partir de `src/conteudo/manual` |
| `npm run db:generate` | Gera migração a partir do esquema Drizzle |
| `npm run db:migrate` | Aplica as migrações pendentes |
| `npm run db:auditoria:migrate` | Aplica as migrações do banco de auditoria (`AUDIT_MIGRATION_URL`, ou `AUDIT_DATABASE_URL` no desenvolvimento) |
| `npm run db:auditoria:generate` | Gera migração do banco de auditoria a partir de `src/db/auditoria/schema.ts` |
| `npm run auditoria:envio` | Leva a fila da auditoria ao banco de auditoria, a cada 2 s; `-- --uma-vez` esvazia e sai |
| `npm run db:auditoria:copiar-antiga` | Copia a trilha antiga (`audit_log` do banco principal) para o banco de auditoria com os mesmos ids, confere por `md5` e a renomeia para `audit_log_ate_AAAAMMDD`. Uma vez só; depois não faz nada |
| `npm run db:push` | Sincroniza o esquema sem migração (só em desenvolvimento) |
| `npm run db:triggers` | (Re)aplica os gatilhos de auditoria e a guarda de exclusão |
| `npm run db:seed` | Dados iniciais — idempotente |
| `npm run db:permissoes` | Sincroniza o catálogo de permissões após novos módulos |
| `npm run db:tipos` | Semeia as listas cadastráveis conforme o tipo da entidade |
| `npm run db:seed-contabil` | Instala o plano de contas e os índices econômicos |
| `npm run db:backfill-terms` | Preenche termos de responsabilidade de registros antigos |
| `npm run db:backup` / `npm run db:restore` | Dump e restauração do banco |
| `npm run db:rede-exemplo` | Carrega uma rede inteira de demonstração (ver abaixo) |
| `npm run exportar:acessos [slug]` | Planilha .xlsx com logins, unidades e grupos de uma organização |

> Depois de acrescentar um módulo com permissões novas, rode `npm run db:permissoes`.
> Sem isso o recurso existe mas nenhum grupo consegue recebê-lo.

## Rede de demonstração

`npm run db:rede-exemplo` monta a "Comunidade Evangélica Cristo Salva": sede nacional em
Brasília, cinco subsedes regionais, a igreja sede de cada capital e congregações de bairro e de
interior — 96 unidades, 2.400 membros, 1.152 usuários dos doze grupos, 3.813 bens, 40 veículos e
96 imóveis, sendo 37 alugados com contrato e vencimento.

Serve para conhecer o sistema com volume real: abrangência de grupo, contexto de trabalho,
alertas e contabilidade só mostram o que fazem quando há dados suficientes para se atrapalharem.

- Roda numa transação só: ou entra tudo, ou não entra nada.
- Recusa rodar se a organização já existir — não duplica.
- Todos os usuários têm a mesma senha, definida em `SEED_SENHA` (padrão `CristoSalva@2026`).
  **É dado de demonstração; não use numa instalação de produção.**

```bash
npm run db:rede-exemplo
# entre com, por exemplo, louvor.manaus-am@cristosalva.org.br

npm run exportar:acessos          # planilha dos logins em storage/exportacoes/
```

A planilha sai em `storage/exportacoes/`, pasta **fora do controle de versão**: ela lista o login
de todo mundo e, na entrega inicial, a senha em texto. Trate-a como documento sigiloso — entregue
a cada líder só a linha dele, e apague o arquivo depois.

## Configuração opcional

| Assunto | Variáveis | Sem isso |
|---------|-----------|----------|
| Envio de e-mail | `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | Alertas por e-mail e envio de termos ficam desligados |
| Rotinas automáticas | `CRON_SECRET` | Os endpoints de rotina recusam a chamada |
| Backup | `PG_BIN_DIR` | Só funciona se `pg_dump` estiver no PATH |
| Webhook para a própria máquina | `WEBHOOK_PERMITIR_REDE_INTERNA=1` | Endereços da rede interna são recusados (proteção contra SSRF) |
| Captura pelo celular | `APP_URL` alcançável pelo aparelho | O QR de captura aponta para um endereço inválido |
| API v1 e servidores MCP | token emitido em **Configurações › Tokens da API** | As integrações não conectam |

### Rotinas

As tarefas periódicas (resumo de pendências por e-mail, poda de backups) são disparadas por
`POST /api/cron/run`, com o `CRON_SECRET` no cabeçalho. Agende pelo Agendador de Tarefas do
Windows, pelo `cron` ou pelo agendador da sua hospedagem. A tela
**Configurações › Rotinas e integrações** dispara e acompanha manualmente.

## Antes de colocar em produção

- [ ] `AUTH_SECRET`, `CRON_SECRET` e `SEGREDO_2FA_CHAVE` com valores aleatórios (nunca os do exemplo),
      e uma cópia da `SEGREDO_2FA_CHAVE` guardada no cofre.
- [ ] Senha do administrador trocada.
- [ ] **HTTPS** publicado — sem ele o navegador bloqueia a câmera, e leitura de QR,
      captura de foto e NFC deixam de funcionar.
- [ ] `NODE_ENV=production` (é o que marca o cookie de sessão como `secure`).
- [ ] `APP_URL` apontando para o endereço público real.
- [ ] Backup agendado **e copiado para fora do servidor**.
- [ ] Restauração testada pelo menos uma vez — backup não testado não é backup.
- [ ] `WEBHOOK_PERMITIR_REDE_INTERNA` **vazio** (só se usa para testar localmente).
- [ ] Verificação em duas etapas ligada para quem administra
      (**Configurações › Segurança da conta**).
- [ ] `npm test` verde.

## Garantias no banco

| Garantia | Como |
|----------|------|
| Nada é apagado | `fn_guard_no_hard_delete()` recusa `DELETE` nas tabelas de domínio |
| Toda alteração fica registrada | `fn_audit_log_change()` grava valores antes e depois no journal |
| A trilha não se altera | `audit_log` é somente-inclusão: sem `UPDATE`, sem `DELETE` |
| Um veículo não sai duas vezes | Índice único parcial sobre a viagem em andamento |
| Um grupo não repete recorte | Índice único com `coalesce` nas dimensões em branco |

Essas regras vivem no banco, não na aplicação. Nenhuma tela, permissão ou script as contorna.

## Estrutura

```
src/app/(app)/      telas autenticadas       src/app/api/     rotas HTTP
src/components/     UI                       src/conteudo/    fonte do manual
src/config/         cadastros genéricos      src/db/          esquema, migrações, gatilhos, seeds
src/lib/            sessão, RBAC, guardas    src/modules/     regra de negócio
src/reports/        registro de relatórios   scripts/         utilitários
docs/               documentação e manual    mcp/             servidores MCP
```

## Problemas comuns

| Sintoma | Causa provável |
|---------|----------------|
| `AUTH_SECRET` trocado e todo mundo caiu | É o esperado: a chave assina as sessões. Basta entrar de novo. |
| Erro de permissão ao rodar `db:triggers` | O usuário do banco não pode criar funções. Rode como dono do banco. |
| Câmera não abre no celular | Falta HTTPS. |
| Backup falha no Windows | `pg_dump` fora do PATH — preencha `PG_BIN_DIR`. |
| `PG_BIN_DIR` aponta para um caminho corrompido | O leitor de `.env` trata a contrabarra como escape. Use barra normal: `C:/Program Files/PostgreSQL/18/bin`. |
| Webhook não salva o endereço | Destino na rede interna é recusado de propósito. |
| Código de duas etapas sempre recusado | Relógio do celular fora de hora — o código depende dele. |
| Módulo novo sem permissão para ninguém | Falta `npm run db:permissoes`. |
| Alterei o manual e a tela não mudou | O manual sai de `src/conteudo/manual`; rode `npm run docs:manual` para atualizar o Markdown. |
