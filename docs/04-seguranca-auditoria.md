# 04 — Segurança & Auditoria

> Princípio-mestre: **nada é apagado; tudo é auditado.**
> Este documento distingue o que está **implementado** do que continua **previsto**.

## 1. Autenticação — implementado

- Sessão própria: JWT HS256 assinado com `jose`, no cookie `sigpat_session`
  (`httpOnly`, `sameSite=lax`, `secure` quando `NODE_ENV=production`).
- Senhas em **Argon2id** (`@node-rs/argon2`).
- Recuperação de senha por token de uso único e validade curta, enviado por e-mail.
- Usuário desativado não entra, mesmo com a senha correta.
- Proteção de rotas por middleware sobre o grupo `(app)`.
- **Bloqueio por tentativas em duas frentes:** por conta, contando os eventos
  `LOGIN_FAIL` do journal imutável (sobrevive a reinícios, sem tabela extra); e por
  endereço, em memória (`src/lib/rate-limit.ts`), que cobre também as tentativas contra
  e-mails inexistentes. A resposta a e-mail inexistente gasta o mesmo tempo de um hash
  real — senão o tempo revelaria quais contas existem.

### Verificação em duas etapas

Duas coisas diferentes, que convivem:

| Mecanismo | Alcance | Quando usar |
|-----------|---------|-------------|
| **TOTP** (`src/lib/totp.ts`, `src/modules/two-factor.ts`) | Por usuário, em **Configurações › Segurança da conta** | O caminho forte: código de 6 dígitos do aplicativo autenticador |
| **Conta simples** (`twoFactorMath`) | Por organização | Entidades sem celular corporativo; barra robô, não atacante decidido |

O TOTP tem precedência: com ele ligado, a conta simples não é pedida.

- RFC 6238 implementado à mão sobre `node:crypto` — trinta linhas de HMAC e base32, e uma
  dependência a menos numa rotina de autenticação. Conferido contra os vetores oficiais da
  RFC nos testes.
- Tolerância de **um passo** (±30 s) para os dois lados: o relógio do celular quase nunca
  bate com o do servidor. Comparação em tempo constante.
- **Dez códigos de recuperação**, guardados como hash Argon2id e **consumidos ao uso** —
  usar o mesmo papel duas vezes seria não ter segunda etapa.
- Entre a senha correta e a sessão existe um estado intermediário em cookie assinado
  (`sigpat_2fa`), com validade de 5 minutos. A sessão só nasce depois da etapa cumprida.

**Previsto e não implementado:** OAuth (Google/Microsoft), política de senha configurável,
revogação de sessão individual.

## 2. Autorização — implementado

Três camadas independentes, detalhadas em [11 — Controle de acesso](11-controle-de-acesso.md).

1. **Permissões** `recurso:ação` em `permissions` × `role_permissions`.
   22 recursos, 10 ações. Sincronizadas por `npm run db:permissoes`.
2. **Abrangência** em `role_scopes`: recortes por filial, departamento, empresa e categoria,
   com marcador de somente leitura. Filiais em profundidade livre; o recorte desce a árvore.
3. **Guardas na gravação**: `autorizar(permissao, alvo)` e `autorizarCriacao(permissao, destino)`
   conferem permissão **e** área antes de qualquer alteração.

O e-mail do usuário é único **por organização**, não na instalação: a mesma pessoa pode ter
conta na igreja e na escola que rodam na mesma instância. Quando a senha confere em mais de
uma, a entrada pergunta em qual organização trabalhar — e a lista de contas elegíveis viaja
em cookie assinado, nunca no formulário.

Papéis de sistema: Super-Admin, Administrador, Gestor de Patrimônio, Operador, Colaborador,
Auditor.

O **contexto de trabalho** (cookie `sigpat_contexto`) é revalidado contra a abrangência a cada
leitura — um cookie adulterado não concede acesso a filial alheia.

## 3. Row-Level Security — previsto, não implementado

O isolamento entre organizações é garantido pelo filtro obrigatório por `organizationId` em toda
consulta. RLS no PostgreSQL continua desejável como rede de segurança contra SQL escrito à mão:

```sql
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY org_isolation ON assets USING (
  organization_id = current_setting('app.current_org_id')::bigint
  OR current_setting('app.is_super_admin', true) = 'on'
);
```

## 4. Auditoria imutável — implementado

- `fn_audit_log_change()` dispara `AFTER INSERT/UPDATE/DELETE` nas tabelas de domínio e grava em
  `audit_log`: tabela, registro, ação, valores antes e depois em JSONB, autor, IP e requisição.
- O contexto do ator é estabelecido **na transação** por `withAudit(ctx, tx => …)` — a trilha sabe
  quem agiu, de onde e em qual requisição.
- `audit_log` é **somente-inclusão**: não há tela, permissão ou script que altere ou remova um
  evento gravado.
- `apply-triggers.ts` separa `DOMAIN_TABLES` (auditoria + guarda) de `APPEND_ONLY_TABLES`.
- A consulta da trilha respeita a abrangência: `condicaoAuditoria` filtra por subconsulta `EXISTS`
  sobre a tabela de cada registro. Tabelas de administração só aparecem para quem é irrestrito.
- **A trilha exige `audit:view`** — na tela, no relatório e na exportação. Enxergar um bem não dá
  direito de ver quem mexeu nele, de qual endereço e a que horas.
- **A consulta é registrada** (`AUDIT_VIEW`) e a exportação também (`EXPORT`). Ver a seção 7.

**Previsto e não implementado:** particionamento mensal de `audit_log`.

**Decidido em 09/12/2026:** a trilha vai para um **banco de auditoria separado** do principal, por
uma fila local com envio, e tudo fica guardado para sempre. Enquanto as tarefas AUD não estiverem
prontas, vale o que está descrito acima. Desenho em [`docs/20`](20-auditoria-banco-separado.md).

## 5. Soft-delete universal — implementado

- Toda tabela de domínio tem `deleted_at` e `deleted_by`; as listas filtram `deleted_at IS NULL`.
- `fn_guard_no_hard_delete()` **recusa `DELETE`** nas tabelas de domínio. A regra é do banco:
  nem o super-admin a contorna, e nenhum caminho de código a evita.
- **Lixeira** em `/lixeira`, com restauração.
- Consequência prática: rotinas que precisariam "apagar e regravar" usam
  `onConflictDoUpdate` limpando `deletedAt` — é assim que o refazimento de um fechamento contábil
  revive as linhas anteriores.

**Não implementado:** purga por retenção. Hoje não há caminho para remoção física, e isso é
intencional.

## 6. Proteções da aplicação

| Proteção | Situação |
|----------|----------|
| Validação de entrada (Zod) nas ações | Implementado |
| CSRF | Coberto pelas Server Actions |
| Uploads servidos por rota própria, fora do estático | Implementado |
| Segredos em `.env`, fora do versionamento | Implementado |
| Rotinas protegidas por `CRON_SECRET` | Implementado |
| Rate limiting em login (por conta e por IP) | Implementado |
| Webhooks assinados com HMAC-SHA256 | Implementado |
| Webhooks bloqueados para a rede interna (SSRF) | Implementado — ver abaixo |
| Headers de segurança (CSP, HSTS) | **Não implementado** |
| Sanitização de SVG no upload | **Não implementado** |
| Criptografia de campos sensíveis (chaves de licença) | **Não implementado** |

### Webhooks e SSRF

`src/lib/destino-externo.ts` recusa destino que resolva para endereço interno: loopback,
faixas privadas, CGNAT, link-local — inclusive `169.254.169.254`, o serviço de metadados das
nuvens — unique-local IPv6 e IPv4 mapeado em IPv6. Sem isso, quem cadastra um webhook faz o
servidor bater em qualquer endereço que ele alcance e lê o resultado no histórico de entregas;
o servidor é o alvo melhor justamente por estar dentro da rede.

Três decisões que importam:

1. **Confere duas vezes** — ao cadastrar (erro legível na tela) e de novo no disparo. A segunda
   não é redundância: o dono do domínio pode apontá-lo para dentro depois do cadastro
   (*DNS rebinding*).
2. **Não segue redirecionamento** (`redirect: "manual"`): um 302 para `localhost` desfaria a
   conferência.
3. **Bloqueia sempre**, inclusive fora de produção. Liberar quando `NODE_ENV !== "production"`
   seria confiar numa variável que ninguém lembra de trocar ao publicar. A exceção existe, mas
   tem de ser pedida: `WEBHOOK_PERMITIR_REDE_INTERNA=1`.

## 7. LGPD e privacidade

- Dados pessoais mínimos: nome, documento, contato e vínculo.
- O aceite de termo de responsabilidade é registrado com data, hora e IP.
- Toda alteração de dados de pessoas passa pela trilha de auditoria.

### A trilha é o maior depósito de dado pessoal do sistema

Ela guarda o retrato de cada linha **antes e depois** de cada alteração — inclusive CPF, RG,
telefone, e-mail e hash de senha. Três medidas tratam disso (`src/modules/auditoria.ts`):

1. **Acesso restrito.** Permissão própria (`audit:view`), tela fora do menu de operação, e o
   relatório de auditoria some do catálogo de quem não pode abri-lo.
2. **Minimização na exibição.** Senha, segredo de duas etapas, códigos de recuperação, tokens e
   assinatura **nunca** aparecem. Documento, RG, e-mail, telefone, habilitação, matrícula e IP
   aparecem mascarados — duas pontas visíveis bastam para reconhecer o registro sem revelar o
   número; o e-mail preserva o domínio e esconde o nome.
3. **Registro do acesso.** Consultar grava `AUDIT_VIEW`; exportar grava `EXPORT`. A consulta tem
   janela de 10 minutos — sem ela, paginar dez páginas gravaria dez linhas iguais e o registro,
   que existe para ser lido por quem fiscaliza, viraria ruído. A exportação não tem janela: levar
   dado pessoal para fora do sistema é evento único, sempre. Quem administra a trilha vê, na
   própria tela, **quem andou consultando** — a auditoria da auditoria.

O painel principal **não** mostra a trilha. Atividade recente era informação de conferência
disfarçada de informação de trabalho, e colocava nome de pessoa e ação alheia na primeira tela de
todo mundo.

**Anonimização em vez de exclusão** continua sendo a única via coerente com o soft-delete e com a
trilha imutável — a rotina de anonimização ainda **não** existe.

## 8. Backup e continuidade

- `npm run db:backup` (`pg_dump`) e `npm run db:restore`; geração e listagem também pela tela
  **Configurações › Backups**.
- Poda automática de backups antigos pela rotina.
- **Backup no mesmo servidor não é backup.** Leve as cópias para fora e teste a restauração.

## 9. Ao acrescentar uma tabela de domínio

1. Incluir `deleted_at` / `deleted_by` e `organization_id`.
2. Registrar a tabela em `DOMAIN_TABLES` e rodar `npm run db:triggers`.
3. Acrescentar o recurso em `RESOURCES` e rodar `npm run db:permissoes`.
4. Filtrar por escopo nas listagens e guardar as gravações — ver
   [11](11-controle-de-acesso.md).
