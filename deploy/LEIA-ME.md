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
| Segredos | `/opt/lidera/sigpat/env/sigpat.env`, `cloudflared.env`, `auditoria.env` e `auditoria-migracao.env` (600, **não** são enviados pelo script) |
| Fotos, termos e backups gerados pela tela | volume `sigpat_storage` → `/app/storage` |
| Imagem | `sigpat:local` + uma etiqueta `sigpat:AAAAMMDD-HHMMSS` por publicação |
| Rotinas diárias | `/opt/lidera/sigpat/rotinas/` + `sigpat-rotinas.timer` (vêm de `deploy/rotinas/`, instalação manual) |

## Publicar uma versão nova

No Git Bash desta máquina:

```bash
bash /d/Site/SIGPAT/deploy/publicar.sh
```

Envia o código, gera a imagem, aplica `db:migrate`, `db:triggers` e `db:permissoes`,
as migrações do banco de auditoria, recria os contêineres (com o envio da auditoria),
copia a trilha antiga na primeira vez e só termina verde quando o envio está saudável e
`https://sigpat.lidera.app.br/login` responde 200.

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

Os segredos da homologação são **outros** (`AUTH_SECRET`, `CRON_SECRET`, `SEGREDO_2FA_CHAVE`,
senha do banco); nada cifrado na produção abre aqui — inclusive a semente do 2FA: um banco de
produção copiado para a homologação deixa o autenticador de todos sem funcionar lá. Buscadores são barrados (`X-Robots-Tag: noindex` e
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

## Banco de auditoria (desde a AUD-05)

A trilha de auditoria mora num **banco separado**, no mesmo PostgreSQL único do `.4`
(desenho em `docs/20`). Toda alteração entra primeiro numa fila (`audit_outbox`) no banco
principal, na mesma transação; o serviço `auditoria-envio` leva a fila ao banco de auditoria a
cada 2 s. **O SIGPAT não sobe sem o banco de auditoria configurado.**

| O quê | Produção | Homologação |
|---|---|---|
| Banco | `sigpat_auditoria` | `sigpat_auditoria_hml` |
| Papel dono (só migrações) | `sigpat_auditoria` | `sigpat_auditoria_hml` |
| Papel da aplicação (só `INSERT` e `SELECT`) | `sigpat_auditoria_app` | `sigpat_auditoria_hml_app` |
| `env/auditoria.env` | `AUDIT_DATABASE_URL` (papel da aplicação) | idem |
| `env/auditoria-migracao.env` | `AUDIT_MIGRATION_URL` (papel dono) | idem |
| Envio | contêiner `sigpat-auditoria-envio` | `sigpat-hml-auditoria-envio` |
| Vigia (a cada 5 min) | `sigpat-auditoria-vigia@sigpat.timer` | `sigpat-auditoria-vigia@sigpat-hml.timer` |

- **A credencial do dono fica num arquivo à parte** e só entra no serviço `auditoria-migracao`
  (perfil `ferramentas`, não sobe com o `up`). A aplicação e o envio só recebem o papel que
  grava e lê: nem o SIGPAT consegue alterar ou apagar a trilha.
- **A publicação cuida do resto:** migrações dos dois bancos, o envio e, na primeira vez, a
  cópia da trilha antiga (`db:auditoria:copiar-antiga`): mesmos ids, conferência linha a linha
  por `md5` e renomeação da tabela antiga para `audit_log_ate_AAAAMMDD`, que **nunca se apaga**.
- **Criar o banco** (feito no HML em 09/12/2026; na produção, antes de publicar a AUD-05):
  pelo superusuário, o papel dono e o da aplicação, o banco com dono = papel dono,
  `CONNECT` revogado de `PUBLIC`, e os privilégios padrão do dono dando só `SELECT, INSERT`
  ao papel da aplicação. As URLs vão nos dois arquivos acima (600). Tudo isso é o
  `deploy/preparar-auditoria.sh`, que roda **no servidor**, uma vez, e gera as senhas sem
  imprimi-las (para sem mexer em nada se algo já existir):

  ```bash
  scp deploy/preparar-auditoria.sh lidera@192.168.130.4:/tmp/
  ssh lidera@192.168.130.4 'bash /tmp/preparar-auditoria.sh sigpat; rm -f /tmp/preparar-auditoria.sh'
  ```

  Publique no mesmo dia: o backup global reprova banco vazio.
- **Antes das migrações** o `publicar.sh` guarda um `pg_dump` do banco principal em
  `/opt/lidera/sigpat/copias/sigpat-antes-<versão>.dump` (600) e só segue se o `pg_restore --list`
  ler a cópia. **Depois de subir**, instala e liga o vigia `@sigpat` (abaixo).

```bash
docker compose ps auditoria-envio                     # "healthy" = rodada boa nos últimos 5 min
docker logs --tail 50 sigpat-auditoria-envio          # lotes enviados e falhas
docker compose run --rm -T auditoria-migracao         # migrações do banco de auditoria
sudo systemctl start sigpat-auditoria-vigia@sigpat    # conferir a fila agora
journalctl -u 'sigpat-auditoria-vigia@*' -n 20 --no-pager
```

### Alarme da fila

O vigia chama `POST /api/cron/auditoria` a cada 5 min. Com o item mais antigo da fila acima de
5 min (envio parado ou banco de auditoria fora):

- a execução termina com **503** e fica como falha no journal;
- cada organização com alterações paradas recebe um aviso no sino (no máximo um a cada 6 h);
- vai e-mail para `AUDIT_ALARM_EMAIL`, se o SMTP estiver configurado (hoje não está);
- quem administra a auditoria vê o painel do envio em vermelho em `/auditoria`.

Nada se perde enquanto isso: a fila guarda tudo e esvazia sozinha quando o envio volta.

### Alertas de segurança

A mesma chamada roda os alertas de segurança (V2-AUD-02, lista e limiares em
`docs/security/SECURITY_HARDENING_V2.md`, seção V2-AUD). Cada alerta novo:

- vira uma linha `[SIGPAT][alerta-seguranca]` no log do contêiner do app;
- chega ao sino de cada conta da plataforma;
- vai por e-mail para `SECURITY_ALARM_EMAIL` (ou, na falta dele, `AUDIT_ALARM_EMAIL`), se houver SMTP.

Se a trilha não puder ser lida, a execução também termina com **503**.

```bash
docker logs sigpat-app 2>&1 | grep 'alerta-seguranca' | tail -20
```

**Instalar o vigia** (a produção já recebe pelo `publicar.sh`; no HML, à mão):

```bash
AMB=sigpat-hml   # ou sigpat
mkdir -p /opt/lidera/$AMB/rotinas
cp deploy/rotinas/sigpat-auditoria-vigia.sh /opt/lidera/$AMB/rotinas/
sudo cp 'deploy/rotinas/sigpat-auditoria-vigia@.service' 'deploy/rotinas/sigpat-auditoria-vigia@.timer' /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now sigpat-auditoria-vigia@$AMB.timer
```

### Backup e restauração dos dois bancos

O `backup-postgres-global.timer` (03:00) despeja **todos** os bancos do `.4`, inclusive os de
auditoria, sem dono nem privilégios (`--no-owner --no-acl`).

> ⚠️ **O dump da auditoria precisa ser feito depois do dump do principal.** Um registro só sai
> da fila depois de gravado na auditoria; com a auditoria despejada depois, todo registro que
> já não está na fila do dump principal está no dump da auditoria. O backup global segue a
> ordem alfabética: na produção isso dá certo (`sigpat` antes de `sigpat_auditoria`), no HML
> não (`sigpat_auditoria_hml` antes de `sigpat_hml`) — aceitável só porque os dados do HML são
> descartáveis.

> ⚠️ **Banco vazio reprova o backup inteiro.** O script exige pelo menos 2 KB por dump; um
> banco recém-criado, sem tabelas, fica abaixo disso e o dia sai como FALHA (e a retenção não
> roda). Foi o que aconteceu em 10/12/2026 com o `sigpat_auditoria_hml` criado na véspera.
> Crie o banco e aplique as migrações no mesmo dia.

**Ordem de restauração — auditoria primeiro, depois o principal:**

1. Pare o app e o envio: `docker compose stop app auditoria-envio`.
2. Banco de auditoria: recrie o banco (dono = papel dono) e restaure **como o papel dono**
   (`pg_restore --no-owner --role=<papel dono> -d <banco> <arquivo>`). Como o dump não leva
   privilégios, devolva ao papel da aplicação só o que ele pode:
   `docker compose run --rm -T -e AUDIT_APP_ROLE=<papel da aplicação> auditoria-migracao`.
3. Banco principal: restaure normalmente.
4. `docker compose up -d`. O envio reenvia o que estava na fila do dump principal; o que já
   estava na auditoria é ignorado (`ON CONFLICT (id)`), e o resto entra.

Restaurar **só o principal** deixa o sistema sem a trilha de antes. Restaurar a auditoria de um
dia anterior ao do principal perde os registros que, nesse intervalo, já tinham saído da fila.
Restaure sempre os dois da **mesma** rodada de backup.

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
  `sigpat` e o `sigpat_auditoria` todo dia, mas a cópia fica no próprio `.4`.
- **Sem `AUTH_SECRET` o código assina a sessão com `"dev-secret"` sem avisar**
  (`src/lib/session.ts`). O env tem o segredo; nunca deixe a variável vazia.
  Desde 16/12/2026 a produção recusa subir sem ele (SEC-03), e os `publicar*.sh`
  conferem o tamanho dele e da `SEGREDO_2FA_CHAVE` antes de enviar o código.
- **`SEGREDO_2FA_CHAVE` (SEC-40)** cifra a semente do autenticador no banco. Perder a
  chave = ninguém com 2FA entra pelo aplicativo (só pelo código de recuperação). Mantenha
  uma cópia no cofre, junto das credenciais do SIGPAT. Trocar a chave exige decifrar com a
  antiga e cifrar com a nova — não é só editar o env.

## Correções feitas no código para a primeira publicação

- `package-lock.json` estava fora de sincronia (`npm ci` falhava em qualquer
  máquina): faltavam `@emnapi/core` e `@emnapi/runtime` 1.10.0, opcionais,
  aninhados em `@unrs/resolver-binding-wasm32-wasi`. Regenerado com
  `npm install --package-lock-only`: duas entradas novas, nenhuma versão alterada.
- `ABAS_CONTABEIS` saiu de `contabil/layout.tsx` para `contabil/abas.ts`: o
  Next.js recusa o `next build` quando um layout exporta algo além do permitido.
