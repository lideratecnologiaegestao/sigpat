# SIGPAT — Backup e recuperação contra ransomware (§17)

Levantamento de 17/12/2026, só leitura, no servidor `192.168.130.4`, mais uma restauração de teste
em contêiner isolado. Nenhuma configuração de produção foi alterada.

## 1. O que existe hoje

| Item | Como está | Evidência |
|---|---|---|
| Banco principal (`sigpat`) | `pg_dump -Fc` diário às 03:00 pelo `backup-postgres-global.timer`, que cobre todos os bancos do PostgreSQL do `.4`. Cada dump é medido (piso de 2 KB) e aberto com `pg_restore --list` | `/opt/lidera/backups/postgres/2026-12-17/sigpat.dump` (780 KB) |
| Banco de auditoria (`sigpat_auditoria`) | o mesmo timer | `sigpat_auditoria.dump` (412 KB) |
| Papéis do cluster | `pg_dumpall --globals-only` no mesmo timer (sem eles o restore não tem login) | `_globais.sql` |
| Cópia antes de publicar | `publicar.sh` faz `pg_dump` conferido antes de migrar | `/opt/lidera/sigpat/copias/sigpat-antes-*.dump`, modo 600 |
| Arquivos enviados (fotos) | volume Docker `sigpat_storage`. **Nenhuma rotina copia** | produção: 0 arquivos (16 KB) |
| Cópia fora do servidor | **não há** | os dumps ficam no mesmo disco do `.4` |
| Cifra | **não há** | dumps em claro |
| Imutabilidade | **não há** | |
| Retenção | 14 dias no script, **travada desde 23/10** (ver §3) | 65 pastas diárias, de 14/10 a 17/12 |
| Acesso de administrador de organização | não alcança: `/api/backups/[nome]` exige a conta da plataforma, que desde V2-MFA-01 exige MFA; o download vai para a trilha e gera alerta (V2-AUD-02) | `tests/guarda-plataforma.test.ts`, `tests/integracao/alertas-de-seguranca.test.ts` |

## 2. Restauração de teste (17/12/2026)

Feita no contêiner descartável `sigpat-teste-efemero` (`postgis/postgis:17-3.6`), no `.4`, sem rede
para fora e sem ligação com a produção. Os bancos restaurados foram apagados ao fim.

| Banco | Dump | Tempo do `pg_restore` | Conferência contra a produção |
|---|---|---|---|
| `sigpat` | 2026-12-17 03:03 | 4 s | 83 tabelas, 43 migrações, 158 gatilhos, PostGIS; organizações, usuários, bens e papéis com as mesmas contagens |
| `sigpat_auditoria` | 2026-12-17 03:03 | 1 s | 2.713 eventos, último id igual, os 2 gatilhos de somente inclusão |

**RPO e RTO medidos hoje:**

| Cenário | RPO | RTO |
|---|---|---|
| Banco corrompido ou apagado, servidor inteiro | até 24 h (dump das 03:00) | minutos: restaurar leva segundos com o volume atual; o resto é parar o app e subir de novo |
| Publicação que deu errado | zero (cópia do `publicar.sh`) | minutos |
| Perda do disco do `.4`, ou ransomware com acesso ao servidor | **sem recuperação**: não há cópia fora da máquina | indefinido |
| Perda dos arquivos enviados | **sem recuperação** (hoje não há arquivo nenhum) | — |

## 3. Achados

| ID | Achado | Gravidade | Situação |
|---|---|---|---|
| V2-BKP-01 | Nenhuma cópia fora do `.4`. Disco perdido ou servidor cifrado por ransomware leva os dumps junto com o banco | alta | plano no §4, depende de aprovação |
| V2-BKP-02 | Dumps em claro, `root:root 644`, em pasta `755`: qualquer processo ou conta local do `.4` lê. O dump tem os hashes de senha e as sementes de 2FA (estas cifradas desde SEC-40) | média | recomendação: pasta `700` e arquivos `600` no script global, que é de todos os sistemas do `.4` (não alterado) |
| V2-BKP-03 | O volume `sigpat_storage` (fotos de entrega, inventário, kits) não tem backup | média (latente: produção sem arquivos hoje) | plano no §4 |
| V2-BKP-04 | A retenção do backup global não roda desde 23/10. Um banco de outro sistema (`saude_dev_painel`, vazio) reprova no piso de tamanho todo dia, e o script só aplica a retenção em dia sem falha. São 65 pastas de ~345 MB; o disco está em 60% | média (operacional) | fora do escopo do SIGPAT: avisado ao responsável, nada alterado |
| V2-BKP-05 | Nenhuma imutabilidade: quem tem `root` no `.4` apaga o histórico inteiro | alta | plano no §4 |

## 4. Plano recomendado (precisa de aprovação: credencial nova e mudança no servidor)

O padrão já existe na casa e está em uso nas cópias da câmara e da prefeitura: MinIO dedicado na
OPEN Data Center, sem custo de saída.

1. **Balde próprio** `bkp-sigpat`, versionado. Se o MinIO aceitar, criado **com Object Lock**
   (modo *governance*), o que precisa ser decidido na criação: depois não se liga mais.
2. **Usuário só de gravação** para o servidor: grava e lista só nesse balde; `Deny` para apagar
   objeto, apagar versão, desligar versionamento e mexer em ciclo de vida e política. A chave fica
   num arquivo `600` do `.4`, separada das chaves do app e da do PostgreSQL.
3. **Cifra antes de sair:** `gpg --symmetric --cipher-algo AES256` com chave própria do SIGPAT,
   guardada também fora do servidor (cofre). Sem a chave a cópia não abre: a guarda dela faz
   parte do procedimento.
4. **O que vai:** os dois dumps do dia (`sigpat`, `sigpat_auditoria`), `_globais.sql` e um `tar` do
   volume `sigpat_storage`, cada um com sha256 no metadado do objeto.
5. **Quando:** logo depois do timer das 03:00, num timer próprio do SIGPAT (não mexe no script
   global). Falhou o envio, o serviço fica em falha no journal e o vigia de segurança avisa.
6. **Retenção no servidor de objetos:** definida por quem responde pelos dados.
7. **Restauração de teste mensal:** baixar a cópia mais recente da OPEN, decifrar e restaurar num
   contêiner descartável, conferindo as contagens como no §2.

O que fica fora deste plano e é decisão do responsável:

- corrigir a retenção travada do backup global (V2-BKP-04);
- mudar as permissões dos dumps no script global (V2-BKP-02).

As duas coisas mexem em todos os sistemas do `.4`.
