# 15 — Testes

```bash
npm test          # roda tudo
npm run test:watch
```

## O que é coberto

| Arquivo | Prova |
|---------|-------|
| `tests/totp.test.ts` | TOTP contra os **vetores oficiais da RFC 6238**, base32 de ida e volta, janela de tolerância, códigos de recuperação |
| `tests/destino-externo.test.ts` | Bloqueio de SSRF: todas as faixas internas, IPv4 mapeado em IPv6, protocolos, credenciais na URL |
| `tests/listas-e-manual.test.ts` | `codigoDe` (o bug dos acentos), marcação do manual, integridade dos capítulos |
| `tests/integracao/escopo.test.ts` | Abrangência de grupo — inclusive o caso que já falhou: dois recortes não podem gerar a combinação cruzada |
| `tests/integracao/garantias.test.ts` | Gatilhos: trilha grava antes/depois e autor, `DELETE` é recusado, `audit_log` é imutável, organizações não se enxergam |
| `tests/integracao/frota.test.ts` | Uma viagem aberta por veículo, hodômetro que não anda para trás, CNH congelada, avaliação do condutor |
| `tests/integracao/contabil.test.ts` | Depreciação linear conferida à mão, acúmulo mês a mês, refazer sem duplicar, valor contábil ≠ valor atualizado |
| `tests/integracao/kits.test.ts` | Kit dá baixa em consumível, entrega acessório, devolve o acessório e não devolve o consumível; sem saldo não sai |
| `tests/integracao/reservas.test.ts` | Fila, promoção e **a notificação de quem estava esperando** |
| `tests/integracao/acesso.test.ts` | Ciclo completo do 2FA e e-mail único por organização |
| `tests/integracao/webhooks.test.ts` | A conferência de destino está ligada ao caminho real de gravação |

Os testes existem para as invariantes que doem quando quebram, não para inflar cobertura.
Vários deles guardam um bug que já aconteceu — o comentário no teste diz qual.

## Como o banco de teste funciona

`tests/preparar-banco.ts` (globalSetup) cria o **esquema `sigpat_test`** no mesmo banco,
do zero, a cada execução. Rodar os testes nunca toca os dados de desenvolvimento.

Duas decisões que valem explicação:

- **Esquema, não banco.** O usuário da aplicação não tem `CREATEDB`, e pedir superusuário
  para rodar teste seria pior do que o problema. `CREATE SCHEMA` basta.
- **Migrador próprio, não o do Drizzle.** As migrações qualificam os tipos como
  `"public"."audit_action"`; rodá-las como estão tentaria recriar no esquema público os tipos
  que já existem lá. Removendo a qualificação, tudo — tabelas e tipos — nasce no esquema de
  teste. São vinte linhas em `migrar()`.

Os **gatilhos de auditoria e a guarda de exclusão são aplicados no esquema de teste**. Sem
eles, os testes exercitariam um banco sem as garantias que o sistema promete.

`tests/ambiente.ts` (setupFiles) troca `DATABASE_URL` antes de cada arquivo ser importado —
é a única janela para isso, já que `src/db/index.ts` monta a conexão na importação.

Sem banco acessível, as suítes de integração se declaram puladas (`describe.skipIf`) e as de
unidade continuam rodando.

## Convenções

- Cada teste de integração cria a **sua própria organização** (`tests/fabrica.ts`). Isolar por
  organização é mais barato que limpar tabelas, e exercita o filtro por `organizationId`.
- A fábrica monta sempre a árvore `Matriz › Filial A › Filial AA` mais `Filial B`: é o que os
  testes de abrangência precisam para provar que o recorte desce e não vaza de lado.
- `fileParallelism: false` — as suítes compartilham o esquema.
- `server-only` é apelidado para um módulo vazio (`vitest.config.ts`); sem isso nenhum módulo
  de negócio carregaria fora do Next.

## O que ainda não é testado

Telas e Server Actions não têm teste automatizado — a verificação continua manual, com sessão
forjada e `curl`. Um teste de ponta a ponta (Playwright) é o próximo passo natural.
