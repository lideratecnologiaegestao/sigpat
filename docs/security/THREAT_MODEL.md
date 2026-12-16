# Modelo de ameaças do SIGPAT

Método STRIDE sobre os fluxos de dados. Atualizado em dezembro de 2026 com a auditoria
([SECURITY_AUDIT.md](SECURITY_AUDIT.md)).

## 1. O sistema

O SIGPAT gerencia patrimônio de várias organizações (clientes) numa mesma instalação: bens,
pessoas, empréstimos com termo assinado, inventário, frota, licenças, contabilidade
patrimonial e rede de TI. Os dados pessoais tratados são nome, CPF, RG, telefone, e-mail,
CNH, assinatura e fotos.

```
Navegador ─► Cloudflare (WAF, TLS) ─► túnel ─► nginx ─► Next.js (RSC, Server Actions, API) ─► PostgreSQL
                                                    │                                   └─► banco da trilha de auditoria
App SIGPAT Rede ─► /api/v1/rede/* (token por instalação)                                 └─► storage/ (fotos, backups)
Coletor/portal RFID ─► /api/v1/scan/batch (token do aparelho)
MCP de domínio ─► /api/v1/* (token de serviço)
Celular sem sessão ─► /captura/<token> (QR de 15 min)
Cron do servidor ─► /api/cron/* (x-cron-secret)
```

## 2. Ativos a proteger

| Ativo | Por quê |
|---|---|
| Dados pessoais de pessoas e usuários | LGPD; vazamento entre organizações é incidente notificável |
| Trilha de auditoria | prova do que aconteceu; imutável; contém IP e autor |
| Termos assinados e fotos | documentos com valor de prova |
| Backups (`pg_dump`) | contêm **todas** as organizações, hashes e segredos TOTP |
| Credenciais: hash de senha, segredo TOTP, códigos de recuperação, tokens | tomada de conta |
| `AUTH_SECRET`, `CRON_SECRET`, `SEGREDO_2FA_CHAVE`, tokens da API v1, credenciais do banco | forjar sessão, acionar rotinas, gerar código de 2FA, ler a organização (no escopo do token) |
| Integridade do patrimônio (saldo, portador, inventário) | prestação de contas do cliente |

## 3. Atores

| Ator | Acesso | Motivação típica |
|---|---|---|
| Anônimo na internet | tela de login, recuperação, `/captura`, `/termos`, `/p/` | robô de credenciais, varredura, phishing |
| Usuário de uma organização (Colaborador, TV, Agente setorial) | o que o papel e o recorte permitem | curiosidade, ampliar o próprio acesso |
| Administrador de **uma** organização | `org:manage`, usuários, papéis | ultrapassar a própria organização ou filial |
| Administração da plataforma (super-admin) | tudo | erro operacional; conta comprometida |
| Aparelho ou app com token | `/api/v1/*` | token vazado |
| Insider com acesso ao servidor ou ao banco | dados em repouso | cópia de backup, leitura de segredos |

## 4. Fronteiras de confiança

1. **Internet ↔ Cloudflare:** TLS, WAF, limite de taxa (CLOUDFLARE_HARDENING.md).
2. **Cloudflare ↔ origem:** só pelo túnel. O nginx reescreve o `X-Forwarded-For` com o
   `CF-Connecting-IP`.
3. **Navegador ↔ aplicação:** cookie de sessão revogável. Toda decisão de autorização acontece no
   servidor (middleware, para abrir a tela, e action ou rota, para executar).
4. **Organização ↔ organização:** a mesma base, separada pelo `organization_id` conferido em toda
   consulta (MULTI_TENANT_SECURITY.md).
5. **Área ↔ área** dentro da organização: os recortes do papel (local, departamento, empresa,
   categoria).
6. **Aplicação ↔ banco da trilha:** gravação por fila; a trilha não aceita UPDATE, DELETE nem
   TRUNCATE.

## 5. Ameaças (STRIDE) e controles

| # | STRIDE | Ameaça | Controle | Ref. |
|---|---|---|---|---|
| T1 | S | Força bruta, *stuffing* ou *spraying* no login | limite no banco por IP (só falhas) e por conta; desafio anti-robô; resposta única | SEC-02, SEC-04, SEC-08 |
| T2 | S | Forjar sessão | selo HMAC com segredo forte obrigatório; sessão conferida no banco | SEC-01, SEC-03 |
| T3 | S | Reusar código TOTP ou de recuperação | marca de uso único; remoção atômica | SEC-09 |
| T4 | S | Cookie furtado continua valendo | revogação ao sair, trocar a senha, mexer no 2FA ou desativar a conta | SEC-01, SEC-06 |
| T5 | T | Gravar em registro de outra organização pelo id | guarda confere a organização antes de tudo; chaves de apoio conferidas | SEC-10, SEC-12, SEC-13 |
| T6 | T | Corrida em saldo, entrega, assento ou contagem | `FOR UPDATE` / `SKIP LOCKED` | SEC-30 |
| T7 | T | Gravar arquivo fora da pasta | nome e pasta estritos, tipo por bytes, caminho resolvido | SEC-16 |
| T8 | T | Fórmula na planilha exportada | neutralização no CSV | SEC-21 |
| T9 | R | Negar ter feito uma operação | gatilhos de auditoria em todas as tabelas; trilha imutável; exportação registrada | SEC-22, SEC-23 |
| T10 | I | Ler dado de outra organização (BOLA) | filtros por organização em consultas e `join`s; mídia por caminho resolvido | SEC-14, SEC-15, SEC-17 |
| T11 | I | Backup com todas as organizações | só a plataforma gera e baixa; download registrado | SEC-11 |
| T12 | I | Mensagem de erro revelando esquema ou caminho | mensagens genéricas; detalhe no log | SEC-19 |
| T13 | I | Resposta autenticada em cache | `no-store` | SEC-18 |
| T14 | I | Enumerar contas | resposta e custo iguais | SEC-04 |
| T15 | I | Segredo legível na trilha | máscara na exibição; credenciais gravadas como "[sigiloso]"; semente do 2FA cifrada no banco | SEC-29, SEC-40 |
| T16 | D | Abuso de recurso (assentos, uploads, lotes) | tetos; limite por token e IP | SEC-25, SEC-31 |
| T17 | D | DoS por avisos do Next | versão corrigida; otimizador de imagem desligado | SEC-32 |
| T18 | E | Tela aberta sem permissão | guarda no middleware em toda requisição | SEC-20 |
| T19 | E | Rota de API sem RBAC | permissão conferida em cada rota | SEC-22, SEC-26 |
| T20 | E | Admin de filial vira admin da rede | configuração exige escopo irrestrito; alvo mais forte protegido | SEC-33, SEC-34, SEC-35 |
| T21 | E | Admin de cliente vira admin da plataforma | operações da plataforma exigem `isSuperAdmin` | SEC-11 |
| T22 | E | CSRF de mesmo site | `SameSite=Lax` + conferência de `Origin` | SEC-24 |
| T23 | S/E | Token de serviço vazado | token por organização, com escopo, validade e revogação; só o hash no banco; limite por IP; sem acesso à trilha | SEC-23, SEC-48 |
| T24 | I | SSRF por webhook | destino externo conferido e conexão no IP conferido | SEC-47 |
| T25 | E | Pegar recurso de outra área por kit ou devolução | destino e cada peça do kit conferidos | SEC-41, SEC-42 |

## 6. Premissas

- A origem só é alcançável pelo túnel da Cloudflare. Se deixar de ser, T1 enfraquece (SEC-39).
- Segredos ficam nos arquivos `env/*.env` do servidor (permissão 600), fora do git e da imagem.
- Quem tem acesso ao servidor ou ao banco está fora do alcance destes controles; o que vale para
  esse caso são os controles operacionais (INCIDENT_RESPONSE.md).
- Super-admins usam 2FA (recomendação operacional no SECURITY_CHECKLIST.md).

## 7. Riscos aceitos ou pendentes

SEC-40 a SEC-48 foram fechados no PR #38. Fica um risco aceito, à espera de decisão: as
sementes de 2FA gravadas na trilha **antes** do PR #38 continuam lá, porque a trilha é imutável.
Só quem tem acesso ao banco de auditoria as lê, e recadastrar o autenticador as invalida
(SECURITY_AUDIT.md, SEC-40, "Decisão").
