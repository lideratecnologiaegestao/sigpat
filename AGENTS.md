# AGENTS.md — regras para quem desenvolve o SIGPAT (pessoas e IAs)

Este arquivo é a fonte única das regras de trabalho no repositório. O Claude Code o lê por
meio do `CLAUDE.md`; Codex, Cursor, Gemini, Copilot e outras ferramentas leem o `AGENTS.md`
diretamente. Se uma regra mudar, mude aqui.

Idioma: **português do Brasil** em telas, mensagens, documentação, commits e PRs.

---

## 1. O projeto em uma tela

- **SIGPAT** — gestão de patrimônio, inventário, frota e (em breve) RFID em tempo real e ativos
  de TI, para órgãos públicos e entidades privadas. Multi-organização na mesma instância.
- **Stack:** Next.js 15 (App Router, RSC, Server Actions), TypeScript estrito, PostgreSQL 17/18,
  Drizzle ORM, Vitest. Node 22 ou 24.
- **Produção:** <https://sigpat.lidera.app.br> (ver `deploy/LEIA-ME.md`). **Você não publica.**
- **Próxima frente:** `docs/16-plano-rfid-ti-frota.md` — leia antes de qualquer tarefa de RFID,
  ativos de TI, frota ou setor público.

## 2. Comandos

```bash
npm ci                 # instalar (nunca `npm install` para "consertar" o lock sem dizer no PR)
npm run dev            # http://localhost:3000
npm run lint
npm run typecheck
npm test               # precisa de DATABASE_URL; cria o esquema sigpat_test, não toca seus dados
npm run db:generate    # gera migração a partir do esquema Drizzle
npm run db:migrate && npm run db:triggers && npm run db:permissoes
```

Antes de dizer que terminou: `lint`, `typecheck` e `test` verdes. Se algum não rodou, diga qual
e por quê — não declare sucesso sem a saída.

## 3. Regras que não se negociam

1. **Nada é apagado fisicamente.** Tabela de domínio tem `deleted_at`/ativo e o banco recusa
   `DELETE` (`fn_guard_no_hard_delete`).
2. **Nenhuma alteração sem trilha.** A auditoria é por gatilho no banco (`fn_audit_log_change`).
   👉 **Tabela nova de domínio entra na lista `DOMAIN_TABLES` de `src/db/apply-triggers.ts`**
   (ou em `APPEND_ONLY_TABLES`, se for só de inclusão, como leituras RFID). Sem isso ela nasce
   sem auditoria e sem guarda — e o teste de garantias tem de provar que entrou.
3. **Nenhuma lista fixa no código.** Classificações são cadastráveis (`docs/14-listas-cadastraveis.md`).
4. **Nenhuma consulta escapa do filtro de organização e de abrangência.** Toda leitura filtra por
   `organizationId` e respeita o recorte do usuário (`src/lib/rbac.ts`, `docs/11-controle-de-acesso.md`).
5. **GLPI: só estudo, nunca código.** O GLPI é GPLv3. Não copie, não traduza, não "adapte" código
   dele — nem trechos. Estude pela documentação e pelo uso. **O Agente SIGPAT não usa o agente
   do GLPI:** a base é o osquery, sob a licença **Apache 2.0** (ele é Apache 2.0 ou GPLv2, à
   escolha — escolhemos a Apache), sem modificação, com os avisos de licença no instalador.
   Se você leu o código do GLPI para uma tarefa, diga no PR e não escreva o módulo equivalente.
   **Zabbix: a mesma regra, mais rígida.** É AGPLv3 desde a 7.0: nada de código, nem dos modelos
   (templates) dele. Modelos de monitoramento são escritos do zero a partir das MIBs dos
   fabricantes. Coletores de métricas abertos e permissivos (node_exporter, Apache 2.0;
   windows_exporter, MIT) podem ser usados sem modificação.
   **AD Manager: o código é da Lidera e pode ser reaproveitado** (repositório privado
   `lideratecnologiaegestao/ADManager`, base do `conector-diretorio/`). Só a dependência `ldap3` é
   **LGPLv3**: vai sem modificação, como pacote separado, com o aviso de licença — nunca copie
   trecho dela para o nosso código. O conector **nunca lê** a senha do LAPS nem a chave do
   BitLocker, e **nunca escreve no AD sem uma operação aprovada** na fila do SIGPAT (`docs/16`,
   seção 15.4). Teste do diretório usa só o laboratório com dados sintéticos — dado de domínio de
   cliente (exportação, CSV, nome de servidor) não entra no git.
6. **Os nomes "GLPI" e "Zabbix" não aparecem** em tela, mensagem, manual, relatório ou material
   para cliente. Para o usuário, o coletor é o "Agente de Inventário SIGPAT". Comentário de código
   pode citar.
7. **Segredo nunca entra no git:** `.env`, tokens, senhas, certificados, dumps (`*.dump`, `*.sql`
   de dados), `storage/backups`, `storage/uploads`, `storage/exportacoes`. Confira o
   `git status` antes de cada commit; prefira adicionar caminhos explícitos a `git add -A`.
8. **Migração aplicada não se edita.** Mudou o esquema? Gere uma migração nova.

## 4. Como fazer cada tipo de mudança

| Mudança | Onde mexer | Não esquecer |
| --- | --- | --- |
| Tabela nova | `src/db/schema/*.ts` → `npm run db:generate` | `organization_id`, soft-delete, entrada em `DOMAIN_TABLES`, teste de integração |
| Permissão nova | `src/db/seed-permissoes.ts` | Rodar `db:permissoes`; papel padrão que a recebe |
| Lista cadastrável nova | `src/db/tipos-padrao.ts` | Organização existente recebe via `db:tipos` |
| Tela nova | `src/app/(app)/…` | Permissão na rota, abrangência na consulta, item de menu, capítulo do manual se o usuário precisa saber |
| Relatório novo | `src/reports/` | Cada relatório declara a permissão que exige |
| Rota de API | `src/app/api/…` | Autenticação por token com escopo, limite de taxa, sem vazar outra organização |
| Texto do manual | `src/conteudo/manual/` | `npm run docs:manual` regenera `docs/manual/` |

Há receitas prontas em `.claude/skills/` (nova entidade, nova tela, checagem de auditoria) — valem
para qualquer IA, não só o Claude.

## 5. Armadilhas conhecidas

- O `package-lock.json` já saiu de sincronia uma vez e quebrou `npm ci` em qualquer máquina. Se
  o lock mudar no seu PR, explique por quê.
- Um `layout.tsx` do App Router **não pode exportar** nada além do permitido — o `next build`
  recusa. Constantes compartilhadas vão num arquivo ao lado (ex.: `contabil/abas.ts`).
- Os scripts `db:*` chamam `process.loadEnvFile(".env")`, que **lança erro** se o arquivo não
  existir. Em contêiner, a imagem leva um `.env` vazio e os segredos vêm por variável de ambiente.
- Sem `AUTH_SECRET`, `src/lib/session.ts` assina a sessão com `"dev-secret"` sem avisar.
- E-mail: o código lê `MAIL_USERNAME` / `MAIL_PASSWORD` (não `MAIL_USER` / `MAIL_PASS`).
- O app identifica o cliente pelo primeiro item do `X-Forwarded-For`. Em produção o nginx
  interno o reescreve com o `CF-Connecting-IP`; não remova isso.
- Testes: `server-only` é apelidado para um módulo vazio e as suítes rodam em série
  (`fileParallelism: false`) porque compartilham o esquema. Cada teste de integração cria a
  própria organização via `tests/fabrica.ts`.
- `xlsx` é a versão 0.18.5 do npm (sem correções novas): não use para ler planilha de origem
  desconhecida sem validar.

## 6. Git, PR e revisão

- **Toda tarefa do plano está em `ANDAMENTO.md`.** Ao começar, mude a linha para
  `EM ANDAMENTO: <quem>, branch <nome>` no primeiro commit; ao terminar, marque `[x]` com a data
  no próprio PR. Siga o "Pronto quando" da tarefa à risca; se não der, pare e pergunte.
- Branch a partir da `main`: `feature/<assunto>`, `fix/<assunto>`, `docs/<assunto>` (use a
  branch sugerida na tarefa, quando houver).
- **Nunca commite direto na `main`.** Nunca force-push em branch de outra pessoa.
- Commits pequenos, mensagem em português, no imperativo: `Adiciona portal RFID ao cadastro de salas`.
- PR com o modelo de `.github/pull_request_template.md` preenchido, incluindo **quem escreveu**
  (pessoa, IA ou ambos — e qual modelo).
- Merge só com CI verde e revisão de uma pessoa da equipe.
- Uma tarefa por PR. Achou outro problema no caminho? Anote no PR ou abra issue; não misture.

## 7. Quando parar e perguntar

Pare e pergunte a uma pessoa da equipe antes de:

- apagar arquivo, tabela, coluna ou migração;
- mudar regra de permissão, abrangência ou auditoria;
- adicionar dependência nova de produção;
- tocar em `deploy/`, em segredos ou em qualquer coisa que rode contra a produção;
- decidir algo de negócio que o plano (`docs/16`) deixou em aberto.
