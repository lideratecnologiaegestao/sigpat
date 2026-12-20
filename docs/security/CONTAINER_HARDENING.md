# SIGPAT — Endurecimento dos contêineres (Hardening 2.0)

Este documento faz parte da etapa [SECURITY_HARDENING_V2.md](SECURITY_HARDENING_V2.md), §14 da
missão. O escopo são **só os contêineres do SIGPAT** no `192.168.130.4`. Ficam fora o
PostgreSQL único da máquina, o Portainer, o Redis e os outros sistemas.

## 1. Situação medida em 17/12/2026 (só leitura)

| Contêiner | Usuário | `cap_drop` | `no-new-privileges` | Memória | Processos |
|---|---|---|---|---|---|
| `sigpat-app` | `node` | — | — | sem limite (uso ~180 MB) | sem limite (12) |
| `sigpat-auditoria-envio` | `node` | — | — | sem limite (~90 MB) | sem limite (37) |
| `sigpat-nginx` | root → `nginx` | — | — | sem limite (~13 MB) | sem limite (17) |
| `sigpat-cloudflared` | 65532 | — | — | sem limite (~31 MB) | sem limite (17) |

O HML tem os mesmos contêineres, com prefixo `sigpat-hml-` e sem cloudflared próprio.

Pontos que já estavam certos:

- Nenhuma porta publicada em produção: a entrada é só o túnel.
- A aplicação roda como `node`, com `tini` como PID 1 e healthcheck.
- Os segredos entram como variáveis de ambiente, sem arquivo montado.
- O papel dono do banco de auditoria só entra no contêiner de migração (`profiles: [ferramentas]`).

## 2. Mudança (V2-CONT-01)

Em `deploy/docker-compose.yml` e `deploy/hml/docker-compose.yml`:

| Serviço | `no-new-privileges` | `cap_drop: [ALL]` | `mem_limit` | `pids_limit` |
|---|---|---|---|---|
| `app` | sim | sim | 1536m (o backup pela tela roda `pg_dump` aqui) | 512 |
| `auditoria-envio` | sim | sim | 512m | 256 |
| `auditoria-migracao` | sim | sim | — | — |
| `nginx` | sim | **não** | 256m | 256 |
| `cloudflared` (produção) | sim | sim | 256m | 256 |

Por que essas escolhas:

- **`cap_drop: [ALL]`** na aplicação, no envio e no túnel: os três já rodam sem root e não usam
  nenhuma capacidade do kernel.
- **nginx sem `cap_drop`**: o processo mestre roda como root para abrir a porta 80 e trocar para
  o usuário `nginx`. Tirar as capacidades exigiria validar uma por uma (`CHOWN`, `SETUID`,
  `SETGID`, `NET_BIND_SERVICE`…). Ficou com `no-new-privileges` e limites.
- **Limites** com folga de 5× a 10× sobre o uso medido. A máquina é compartilhada: um vazamento
  ou uma bomba de processos dentro do contêiner não deve derrubar os outros sistemas.

**Validação.** `docker compose config` dos dois arquivos no `.4`, numa pasta temporária, sem
tocar nos contêineres em execução. A validação funcional vem com a publicação no HML: subir,
entrar, gerar backup pela tela e conferir o envio da auditoria. Só depois vai para produção,
com aprovação.

**Efeito na publicação.** O `docker compose up -d` dos scripts recria os contêineres cuja
configuração mudou. Há alguns segundos de indisponibilidade, como em toda publicação.

**Rollback.** Publicar o compose anterior (o `publicar*.sh` copia o do repositório) ou remover os
campos e rodar `docker compose up -d`.

## 3. Não feito (risco residual)

- **Sistema de arquivos só leitura** (`read_only: true`): o Next escreve cache em `.next/cache`,
  e os scripts tocam `/tmp`. Pede `tmpfs` e um ensaio próprio.
- **Imagem base por digest**: ver [SUPPLY_CHAIN_SECURITY.md](SUPPLY_CHAIN_SECURITY.md) §4.
- **Rede de saída**: a aplicação alcança qualquer destino. Ela precisa sair para o e-mail e para
  os webhooks que cada organização cadastra. Limitar exige regra no host, fora do escopo do
  SIGPAT.
- **Docker rootless / userns-remap**: é mudança no daemon da máquina e afeta todos os sistemas
  do `.4`.
