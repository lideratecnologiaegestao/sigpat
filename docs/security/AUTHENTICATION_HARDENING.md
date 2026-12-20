# SIGPAT — Endurecimento da autenticação (Hardening 2.0)

Este documento faz parte da etapa [SECURITY_HARDENING_V2.md](SECURITY_HARDENING_V2.md). Ele cobre:

- o MFA obrigatório para a plataforma;
- a rotação das duas chaves do sistema;
- a revogação de sessões em massa.

Os achados estão em [SECURITY_REMEDIATION_MATRIX.json](SECURITY_REMEDIATION_MATRIX.json).

## 1. O que já existia antes desta etapa

| Controle | Onde | Desde |
|---|---|---|
| Sessão com linha no banco, conferida a cada requisição | `src/lib/session.ts` | SEC-01 |
| Selo (JWT) com uso marcado no `aud` | `src/lib/selo.ts` | 11/12/2026 |
| Senha com Argon2 (`@node-rs/argon2`) | `src/modules/entrada.ts` | — |
| Limite de tentativas por endereço e bloqueio por conta | `src/lib/rate-limit.ts`, `src/modules/bloqueio-de-login.ts` | SEC-02, SEC-04 |
| TOTP (RFC 6238) com o mesmo passo aceito uma vez só | `src/lib/totp.ts`, `src/modules/two-factor.ts` | — |
| Semente do TOTP cifrada (AES-256-GCM, AAD por pessoa) | `src/lib/cifra-segredo.ts` | SEC-40 |
| Troca de senha, de autenticador ou desativação derrubam as sessões e os tokens do app | `src/modules/sessoes.ts` | SEC-01, FR-07 |

## 2. MFA obrigatório para a plataforma (V2-MFA-01)

**Antes.** O superadministrador entrava só com a senha. Em 17/12/2026, produção e HML tinham
**uma** conta de plataforma cada, **as duas sem autenticador** (consulta só leitura, ver
[INCIDENT_REVIEW.md](INCIDENT_REVIEW.md)).

**Agora.** A sessão calcula o `isSuperAdmin` **efetivo**: a conta precisa ser da plataforma e
ter o autenticador ligado, com a semente gravada. Tudo o que decide por plataforma lê esse campo:

- o porteiro das telas;
- `exigirPlataforma`;
- o `can()`;
- a rota de download de backup.

Por isso nenhuma operação de plataforma passa sem MFA, seja por tela, por action ou por API.

**Ninguém fica trancado.** Sem o autenticador, a conta da plataforma age como um usuário comum
da própria organização. A tela **Configurações › Segurança da conta** é livre, mostra um aviso e
é onde se cadastra o autenticador. Uma tela de plataforma pedida por essa conta leva direto
para lá. Ao confirmar o cadastro, a mesma sessão passa a operar a plataforma.

**Efeito na publicação.** Depois da publicação, a conta de plataforma de produção precisa
cadastrar o autenticador antes de criar organização, gerar backup ou mudar a identidade visual.

**Testes.** `tests/integracao/sessao.test.ts` › "V2-MFA-01". O teste SEC-01 ("superadministração
vem da conta") também foi ajustado à regra nova.

## 3. Rotação das chaves

As duas chaves moram no ambiente (`env/sigpat.env` no servidor), nunca no banco nem no
repositório. Gire uma chave só quando houver motivo: suspeita de vazamento, saída de alguém
que teve acesso ao ambiente, ou a política periódica que a Lidera definir. Não gire as duas
juntas sem necessidade.

### 3.1 `AUTH_SECRET` (V2-CRED-01)

Assina a sessão, a etapa do 2º fator, a escolha de organização e o desafio do app.

- `AUTH_SECRET`: a chave atual. Tudo é assinado com ela.
- `AUTH_SECRET_ANTERIOR` (opcional): continua aceita **na leitura** durante a rotação.

**Rotação sem derrubar ninguém:**

1. Gere a chave nova (48+ caracteres aleatórios, ex.: `openssl rand -base64 48`), fora do
   terminal compartilhado.
2. No `env/sigpat.env`, mova o valor atual para `AUTH_SECRET_ANTERIOR` e ponha o novo em
   `AUTH_SECRET`.
3. Publique pelo fluxo normal (HML primeiro).
4. Depois de **7 dias** (a validade da sessão), retire `AUTH_SECRET_ANTERIOR` e publique de novo.

**Rotação para derrubar todos de imediato** (incidente): troque `AUTH_SECRET` **sem** preencher
`AUTH_SECRET_ANTERIOR`. Toda sessão, etapa de 2º fator e desafio em andamento cai. Para derrubar
só as sessões, sem mexer na chave, use o comando da seção 4.

Em produção, chave anterior com menos de 32 caracteres impede o sistema de abrir selos: é
defeito de implantação e aparece no primeiro acesso.

### 3.2 `SEGREDO_2FA_CHAVE` (V2-CRED-02)

Cifra a semente do autenticador. O dado cifrado leva a versão da chave no prefixo (`v1:`,
`v2:`…).

- `SEGREDO_2FA_CHAVE`: a chave atual.
- `SEGREDO_2FA_VERSAO`: a versão dela. O padrão é 1.
- `SEGREDO_2FA_CHAVE_V<N>`: as chaves anteriores, enquanto houver semente cifrada com elas.

**Rotação:**

1. Guarde a chave atual **no cofre** antes de qualquer passo. Sem ela, as sementes cifradas não
   abrem e as pessoas teriam de recadastrar o autenticador.
2. No `env/sigpat.env`, copie o valor atual para `SEGREDO_2FA_CHAVE_V1` (ou a versão em uso).
   Ponha a chave nova em `SEGREDO_2FA_CHAVE` e suba `SEGREDO_2FA_VERSAO` (ex.: `2`).
3. Publique (HML primeiro). A publicação roda `npm run db:cifrar-2fa`, que recifra cada semente
   na versão nova:
   - confere a volta antes de gravar;
   - não sobrescreve quem recadastrou no meio;
   - registra cada linha na trilha com `request_id = segredo-2fa:v<N>`.
4. Confira que o comando terminou com "0 fora da versão atual". Só então retire
   `SEGREDO_2FA_CHAVE_V1` do ambiente (o cofre continua com ela).

Se a chave anterior faltar, a semente antiga **não abre**. A falha é fechada: o código digitado
não é aceito contra uma semente que não se conseguiu ler, e o erro nomeia a variável que falta.

**Testes.** `tests/selo.test.ts` › "rotação do AUTH_SECRET" e `tests/cifra-segredo.test.ts` ›
"rotação da SEGREDO_2FA_CHAVE".

## 4. Revogação de sessões

| Alcance | Como | Quando |
|---|---|---|
| Uma pessoa, automático | Troca de senha, de autenticador ou desativação da conta | Sempre |
| Um computador do app | Configurações › Segurança da conta, ou Rede › Instalações | A pessoa ou o gestor |
| Token da API / leitor RFID | Configurações › Tokens da API; RFID › Dispositivos | Um a um |
| Uma pessoa, uma organização ou **todas** | `npm run db:encerrar-sessoes` (V2-CRED-03) | Resposta a incidente |
| Tudo, inclusive etapas em andamento | Girar o `AUTH_SECRET` sem a anterior (3.1) | Incidente grave |

O comando de operação:

```bash
npm run db:encerrar-sessoes -- --org=<id> --motivo="<motivo curto>"
npm run db:encerrar-sessoes -- --usuario=<id> --motivo="<motivo curto>"
npm run db:encerrar-sessoes -- --todas --motivo="<motivo curto>" --confirmo
```

Ele encerra as sessões do navegador e os tokens do app SIGPAT Rede. Nada é apagado: a linha fica
com `deleted_at`/`revoked_at`, e o motivo vai para o `request_id` da trilha. Tokens da API v1 e
leitores RFID **não** entram: são integrações de terceiros e têm revogação própria, um a um.

No servidor, o comando roda dentro do contêiner da aplicação, com o mesmo ambiente. Isso é uma
intervenção em produção e pede a aprovação do responsável, como qualquer outra.

**Testes.** `tests/integracao/revogacao-global.test.ts`.

## 5. Política de senha (V2-AUTH-01)

**Antes.** Cada porta tinha a sua regra:

- 6 caracteres para criar usuário e o administrador de organização nova;
- 8 caracteres para redefinir pelo link;
- sem teto na criação;
- nenhuma barreira a senha comum.

Senha de administrador com menos de 6 caracteres fazia o administrador **sumir em silêncio**: a
organização nascia sem ninguém dentro.

**Agora.** `src/lib/politica-de-senha.ts` é a regra única. Ela segue o NIST SP 800-63B:

- de **12 a 256** caracteres;
- recusa senhas da lista das mais usadas e um único caractere repetido;
- recusa a senha que contém o e-mail da conta;
- **não** exige maiúscula, número ou símbolo.

A regra é conferida nas funções de domínio (`createUser`, `createOrganization`, `redefinir`) e
mostrada nas telas. Vale para senha **nova**: quem já tem a sua continua entrando, e a regra pega
na próxima troca.

**Testes.** `tests/politica-de-senha.test.ts` e `tests/integracao/politica-de-senha.test.ts`.

## 6. Recuperação de senha (§9)

Já estava correto antes desta etapa:

- token de 32 bytes aleatórios, guardado só como SHA-256;
- validade de 30 minutos e uso único, queimado antes da troca, inclusive em envios simultâneos;
- pedido novo invalida os anteriores;
- limite por endereço e por e-mail;
- resposta idêntica exista ou não a conta;
- a troca derruba as sessões e os tokens do app.

Mudou nesta etapa:

- a senha nova passa pela política, com o e-mail da conta. Senha fraca **não** queima o link;
- organização desativada não recebe link (V2-AUTH-02).

## 7. Ainda aberto

- A "conta" da tela de acesso (desafio aritmético, opção por organização) é proteção contra robô,
  **não** segundo fator. Contas que precisam de 2º fator devem usar o autenticador.
- MFA obrigatório para todos os usuários de uma organização (opção por organização) não foi
  feito. Hoje é obrigatório só para a plataforma.
