# SIGPAT em produção — 192.168.130.4

**Endereço:** https://sigpat.lidera.app.br · **No ar desde:** 02/10/2026
**Credenciais:** `D:\Site\.secrets\CREDENCIAIS-SIGPAT.txt` · env: `D:\Site\.secrets\ambiente-sigpat.env`

## Caminho de uma requisição

```
navegador ─► Cloudflare ─► túnel "sigpat" ─► sigpat-cloudflared ─► sigpat-nginx:80 ─► sigpat-app:3000 ─► postgres:5432
                           (08ae2b6a-…)        └──────────── rede interna do compose ───────────┘     (rede docker `lidera`)
```

- **Nenhuma porta publicada** no `.4`. O único caminho de entrada é o túnel.
- O **nginx interno** reescreve `X-Forwarded-For` com o `CF-Connecting-IP`. O app
  identifica o cliente pelo primeiro item do `X-Forwarded-For`, e a Cloudflare
  *acrescenta* ao que o cliente mandar; sem a reescrita, qualquer um escolheria
  o próprio IP no bloqueio de força-bruta e na trilha de auditoria.
- O banco é o **PostgreSQL único do `.4`** (17.11): banco `sigpat`, papel `sigpat`,
  colação ICU `pt-BR`. Não existe Postgres próprio do SIGPAT. O README pede a
  versão 18, mas nada no código depende dela: a bateria inteira (267 testes) passou
  no 17 em 02/10/2026.

## Onde fica cada coisa

| O quê | Onde |
|---|---|
| Código-fonte (fonte da verdade) | `github.com/lideratecnologiaegestao/sigpat`, clonado em `D:\Site\SIGPAT` |
| Cópia usada no build | `/opt/lidera/build/SIGPAT` (sobrescrita a cada publicação) |
| Compose e nginx | `/opt/lidera/sigpat/` (vêm de `deploy/` a cada publicação) |
| Segredos | `/opt/lidera/sigpat/env/sigpat.env` e `cloudflared.env` (600, **não** são enviados pelo script) |
| Fotos, termos e backups gerados pela tela | volume `sigpat_storage` → `/app/storage` |
| Imagem | `sigpat:local` + uma etiqueta `sigpat:AAAAMMDD-HHMMSS` por publicação |
| Rotinas diárias | `/opt/lidera/sigpat/rotinas/` + `sigpat-rotinas.timer` (vêm de `deploy/rotinas/`, instalação manual) |

## Publicar uma versão nova

No Git Bash desta máquina:

```bash
bash /d/Site/SIGPAT/deploy/publicar.sh
```

Envia o código, gera a imagem, aplica `db:migrate`, `db:triggers` e `db:permissoes`,
recria os contêineres e só termina verde quando `https://sigpat.lidera.app.br/login`
responde 200.

> ⚠️ **Migração aplicada não volta.** Antes de publicar uma versão com migração
> nova, faça um dump (abaixo). Voltar a imagem não desfaz a coluna criada.

### Voltar para a versão anterior

```bash
ssh lidera@192.168.130.4 'docker images sigpat'      # escolha a etiqueta
ssh lidera@192.168.130.4 'docker tag sigpat:<etiqueta> sigpat:local && cd /opt/lidera/sigpat && docker compose up -d app'
```

## Comandos do dia a dia (no `.4`, em `/opt/lidera/sigpat`)

```bash
docker compose ps                                  # estado
docker logs --tail 100 -f sigpat-app               # log do app
docker logs --tail 50 sigpat-nginx                 # acessos (o access.log é /dev/stdout: não use tail no arquivo)
docker compose run --rm app npm run db:permissoes  # depois de módulo novo
docker compose run --rm app npm run db:tipos       # listas cadastráveis em todas as organizações
docker compose run --rm app npm run db:seed-contabil   # plano de contas + índices, se a contabilidade for usada
```

Dump manual do banco (formato custom, restaurável por `pg_restore`):

```bash
docker exec postgres sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -U postgres -Fc sigpat' > sigpat-$(date +%Y%m%d-%H%M).dump
```

## Como o banco foi criado (02/10/2026)

1. Papel `sigpat` (`LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE`) e banco `sigpat`
   (dono `sigpat`, `TEMPLATE template0`, ICU `pt-BR`, `CONNECT` revogado de `PUBLIC`).
2. `db:migrate` → 34 migrações. `db:triggers` → auditoria imutável em 64 tabelas
   de domínio e guarda contra `DELETE` em 66 (as 64 + `tag_scans` e
   `webhook_deliveries`, que são somente-inclusão).
3. `db:seed` → organização #1 "Lidera (Demo)", 220 permissões, 6 papéis,
   admin #1 (`admin@sigpat.lidera.app.br`), 4 status, 3 categorias,
   Matriz › Sala 101, departamento TI e **3 bens de exemplo** (SIGPAT-0001 a 0003).
4. `db:tipos` → 101 tipos em 18 listas (organização criada pela tela já ganha
   essas listas; a do seed não).

## Homologação — https://sigpat-hml.lidera.app.br (desde 04/12/2026)

**Toda versão passa por aqui antes da produção.**

```bash
bash /d/Site/SIGPAT/deploy/publicar-hml.sh                    # o commit atual
bash /d/Site/SIGPAT/deploy/publicar-hml.sh origin/feature/x   # a branch de um PR
```

O script envia o **commit** (`git archive`), não a pasta: o que não está commitado não vai.

| O quê | Produção | Homologação |
|---|---|---|
| Endereço | `sigpat.lidera.app.br` | `sigpat-hml.lidera.app.br` |
| Entrada | túnel próprio `sigpat` no `.4` | curinga `*.lidera.app.br` → nginx do Windows (`C:\nginx\conf\sites\sigpat-hml.conf`) → `192.168.130.4:3140` |
| Pasta no `.4` | `/opt/lidera/sigpat` | `/opt/lidera/sigpat-hml` (compose e nginx vêm de `deploy/hml/`) |
| Imagem | `sigpat:local` | `sigpat:hml` + `sigpat:hml-<commit>` |
| Banco | `sigpat` | `sigpat_hml` (mesmo PostgreSQL único) |
| Arquivos | volume `sigpat_storage` | volume `sigpat_hml_storage` |
| E-mail | — | nenhum (`MAIL_*` não definidos) |
| Credenciais | `.secrets/CREDENCIAIS-SIGPAT.txt` | `.secrets/CREDENCIAIS-SIGPAT-HML.txt` (cópia de `/opt/lidera/sigpat-hml/env/`) |

Os segredos da homologação são **outros** (`AUTH_SECRET`, `CRON_SECRET`, senha do banco);
nada cifrado na produção abre aqui. Buscadores são barrados (`X-Robots-Tag: noindex` e
`robots.txt`).

**Recriar do zero** (dados de homologação são descartáveis). A ordem importa: o `db:seed`
insere o catálogo de permissões e **falha** se o `db:permissoes` já rodou antes dele.

```bash
cd /opt/lidera/sigpat-hml && docker compose stop app
# DROP DATABASE sigpat_hml WITH (FORCE); CREATE DATABASE ... (ver o histórico do PR #4)
R="docker compose run --rm -T app npm run -s"
$R db:migrate && $R db:triggers && $R db:seed && $R db:tipos && $R db:permissoes
docker compose up -d
```

## Rotinas diárias (alertas, notificações, webhooks, resumo por e-mail)

Desde 04/12/2026, o `sigpat-rotinas.timer` chama `POST /api/cron/run` **todo dia às 06:30**
(horário de Cuiabá; `Persistent=true` recupera a rodada se a máquina estava desligada).
A chamada é feita **de dentro do contêiner** (`docker exec sigpat-app node -e 'fetch(...)'`):
o app não publica porta e o `CRON_SECRET` não sai do ambiente do contêiner.

```bash
systemctl list-timers | grep sigpat                    # próxima execução
sudo systemctl start sigpat-rotinas.service            # rodar agora
journalctl -u sigpat-rotinas.service -n 20 --no-pager  # resultado (status HTTP + JSON)
```

Os arquivos estão em `deploy/rotinas/`. O `publicar.sh` **não** os instala; se mudarem,
copie para `/opt/lidera/sigpat/rotinas/` e para `/etc/systemd/system/` e rode
`sudo systemctl daemon-reload`.

## Pendências conhecidas

- **E-mail desligado.** Sem SMTP não há recuperação de senha nem alertas. Ao
  configurar, use `MAIL_USERNAME`/`MAIL_PASSWORD`.
- **Backup no mesmo disco.** O `backup-postgres-global.timer` (03:00) despeja o
  `sigpat` todo dia, mas a cópia fica no próprio `.4`.
- **Sem `AUTH_SECRET` o código assina a sessão com `"dev-secret"` sem avisar**
  (`src/lib/session.ts`). O env tem o segredo; nunca deixe a variável vazia.

## Correções feitas no código para a primeira publicação

- `package-lock.json` estava fora de sincronia (`npm ci` falhava em qualquer
  máquina): faltavam `@emnapi/core` e `@emnapi/runtime` 1.10.0, opcionais,
  aninhados em `@unrs/resolver-binding-wasm32-wasi`. Regenerado com
  `npm install --package-lock-only`: duas entradas novas, nenhuma versão alterada.
- `ABAS_CONTABEIS` saiu de `contabil/layout.tsx` para `contabil/abas.ts`: o
  Next.js recusa o `next build` quando um layout exporta algo além do permitido.
