# SIGPAT — Revisão de incidentes (Hardening 2.0)

Este documento responde à pendência da seção 5 de [INCIDENT_RESPONSE.md](INCIDENT_RESPONSE.md).
A pergunta é se as falhas corrigidas na auditoria de dezembro (SEC-10, SEC-11, SEC-13, SEC-14 e
SEC-20) chegaram a ser exploradas antes da correção. A revisão também registra o retrato das
credenciais em 17/12/2026.

## 1. Como a revisão foi feita

As consultas foram feitas em 17/12/2026, com autorização do responsável, **só para leitura**.
Cada conexão abriu com `default_transaction_read_only = on`, conferido na saída de cada consulta.
Foram lidos os bancos de produção e de HML, e os bancos de auditoria separados de cada um.

As consultas devolveram só contagens, ids, booleanos e datas: nenhum nome, e-mail, senha, hash,
semente ou token. Os arquivos `.sql` estão em `.scratch/sigpat-sec/v2/` na máquina de trabalho,
fora do repositório.

## 2. Retrato das credenciais

| | Produção | HML |
|---|---|---|
| Organizações (desativadas) | 1 (0) | 1 (0) |
| Usuários já criados (excluídos) | 1 (0) | 11 (0) |
| Contas da plataforma | 1 | 1 |
| Usuários ativos com autenticador | 0 de 1 | 0 de 11 |
| Sessões já abertas desde SEC-01 (16/12) | 0 | 0 |
| Sessões ativas agora | 0 | 0 |
| Tokens da API v1 ativos | 0 | 0 |
| Computadores com o app SIGPAT Rede | 0 | 0 |
| Leitores RFID ativos | 0 | 0 |
| Vínculo com papel, local ou setor de outra organização | 0 | 0 |
| Recusas (`deny`) gravadas | 0 | 0 |

Observações:

- A coluna `users.last_login_at` existe, mas o sistema nunca a grava. Não serve de evidência de
  acesso. A evidência de entrada é a tabela `sessions`, que tem linha por sessão desde SEC-01.
- A conta de plataforma de produção não tem autenticador. Com a V2-MFA-01 publicada, ela precisa
  cadastrá-lo antes de qualquer operação de plataforma (ver
  [AUTHENTICATION_HARDENING.md](AUTHENTICATION_HARDENING.md)).

## 3. Trilha de auditoria

| | Produção | HML |
|---|---|---|
| Eventos na trilha | 2.713 | 2.654 |
| Período | 02/10/2026 a 16/12/2026 | 04/12/2026 a 11/12/2026 |
| Atores distintos | 1 (a conta da plataforma) | 4 |
| Geração ou exclusão de backup (`backups`) | 0 | 0 |
| Mudança na identidade visual (`app_settings`) | 0 | 0 |
| `organizations` | 1 criação (sistema) e 2 alterações (conta da plataforma) | 1 criação (sistema) |
| Contas criadas (`users`, INSERT) | 1 | 11 |

A trilha de produção começa em 02/10/2026, mesma data da criação da conta de plataforma. Ela
cobre a vida inteira da instalação.

## 4. Conclusão por achado

| Achado | O que exigia | Produção | HML |
|---|---|---|---|
| SEC-10, guarda aprovava id de outra organização | Conta autenticada de uma organização, sem recorte | **Não explorável**: só existiu uma organização e uma conta, a da plataforma | Dados fictícios, uma organização: sem alvo em outra organização |
| SEC-11, backup e operações de plataforma ao alcance de qualquer administrador | Conta de administrador que não fosse da plataforma | **Não explorável**: nenhuma conta além da plataforma. A trilha não tem nenhuma geração de backup | Nenhuma geração de backup na trilha |
| SEC-13, chaves estrangeiras de outra organização | Duas organizações | **Não explorável**: uma organização. Medição de 17/12: 0 referências cruzadas em 93 FKs ([DATABASE_INTEGRITY.md](DATABASE_INTEGRITY.md)) | 0 referências cruzadas |
| SEC-14, entrega a pessoa de outra organização | Duas organizações | **Não explorável**: uma organização | Uma organização |
| SEC-20, tela aberta por navegação no cliente ou caminho com ponto | Conta autenticada sem a permissão da tela | **Não explorável**: a única conta era irrestrita | Possível em tese para as contas de teste. Os dados são fictícios e não há o que proteger |

**Conclusão.** Nenhuma das falhas teve como ser explorada em produção, porque a instalação
nunca teve conta de cliente nem segunda organização. Não há incidente a comunicar ao DPO por
causa delas, e as medidas da seção 5 de INCIDENT_RESPONSE.md não se aplicam:

- girar o `AUTH_SECRET`;
- pedir troca de senha;
- pedir recadastro do autenticador.

Esta conclusão vale para o **estado medido em 17/12/2026**. Ela não afirma que o sistema esteja
livre de falhas: outras podem existir e não ter sido achadas.

## 5. Limites desta revisão

- O **download** de um backup (`/api/backups/<nome>`) não vai para a trilha, só a geração e a
  exclusão. A revisão não leu os logs do nginx nem do contêiner. Em produção isso não muda a
  conclusão, porque não houve conta capaz de baixar além da plataforma. Em HML, os dados são
  fictícios.
- A trilha registra alterações. Leituras indevidas (SEC-20 em HML) não deixam rastro nela.
- A revisão não cobre a máquina, o Docker nem o Cloudflare. Eles estão nas seções §14 e §15 da
  missão.

## 6. Ações tomadas nesta etapa

- MFA obrigatório para operar a plataforma (V2-MFA-01).
- Rotação versionada das duas chaves, com procedimento (V2-CRED-01, V2-CRED-02).
- Revogação em massa por organização, por pessoa ou de todas (V2-CRED-03).
- Organização desativada derruba também o app de rede e os leitores (V2-RBAC-05).

Nenhuma chave foi girada: não houve motivo (seção 4) e a regra desta etapa é não girar sem
necessidade.
