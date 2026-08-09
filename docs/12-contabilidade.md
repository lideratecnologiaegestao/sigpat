# 12 — Contabilidade do patrimônio

> Módulo opcional. A versão para quem opera está no [manual](manual/09-contabilidade.md).

## Por que é opcional

A maioria das entidades pequenas quer saber onde estão as coisas, não fazer contabilidade.
O módulo é ligado em **Configurações › Preferências** (`contabilAtivo`); desligado, a seção some
do menu e os campos contábeis não aparecem nos cadastros. **Desligar não apaga nada** — os
lançamentos ficam guardados e voltam quando o módulo é religado. Por isso `camposContabeis()`
distingue `undefined` (módulo desligado, não mexa) de `null` (o usuário limpou o campo).

## Plano de contas por natureza jurídica

`src/db/planos-de-contas.ts` traz dois modelos:

| Modelo | Para |
|--------|------|
| `EMPRESA` | Sociedades e empresários |
| `SEM_FINS_LUCRATIVOS` | Igrejas, institutos, associações, fundações |

Cada conta traz `codigo`, `nome`, `grupo`, `natureza`, `analitica`, `taxa` (percentual anual),
`depreciacao` e `indice`. `PLANOS` mapeia a natureza jurídica da organização para o modelo, e
`semearPlanoDeContas(tx, org, userId, natureza)` o instala.

A instalação é **idempotente pelo código da conta**. Ao mudar a natureza jurídica, os nomes
padrão são realinhados — mas só os que o próprio sistema gerou (conferidos contra `NOMES_PADRAO`),
de modo que renomeações do usuário sobrevivem.

> `src/db/seed-plano.ts` não importa `server-only`, e isso é proposital: sem essa separação o
> módulo não carregaria nos scripts de CLI. Ver `MEMORY.md`.

## Índices econômicos

`indicesEconomicos` + `indiceValores` (percentual por competência). Padrão: **IPCA, IGP-M, INCC,
INPC e FIPE**.

Resolução do índice de um bem: **categoria → conta contábil**. Foi acrescentado `indiceId` em
`contasContabeis` justamente porque, sem ele, um bem com conta mas sem categoria nunca seria
corrigido.

Na prática: veículo pela FIPE, imóvel pelo INCC, o resto pelo IPCA.

## Fechamento de competência

`fecharCompetencia()` percorre os bens elegíveis do mês e grava uma linha em `bemCompetencias`
por bem e competência:

- **Depreciação linear** — a partir de valor de aquisição, vida útil em meses, valor residual e
  data de início.
- **Correção pelo índice** — composta, mês a mês.

A tabela é polimórfica: `bemTipo` (`asset`, `vehicle`, `real_estate`) + `assetId`, com índice
único em `(bemTipo, assetId, competencia)`.

> Refazer um fechamento usa `onConflictDoUpdate`, **incluindo `deletedAt: null`**, para reviver
> linhas desativadas. `delete` não é opção: a guarda do banco recusa exclusão física.

## Os dois valores

| Campo | O que é | Onde vale |
|-------|---------|-----------|
| `valorContabil` | Custo menos depreciação acumulada | Balanço, prestação de contas, obrigações legais |
| `valorAtualizado` | O mesmo valor corrigido pelos índices | Gestão, seguro, reposição, decisão de renovação |

A separação não é preciosismo: a **Lei 11.638/07** eliminou a reavaliação espontânea de ativos da
escrituração brasileira. Corrigir o valor contábil pelo IPCA produziria um balanço irregular.
A correção é, portanto, **gerencial**, e mora em campo próprio.

Referências que orientaram o módulo: **CPC 27** (ativo imobilizado), **ITG 2002** (entidade sem
finalidade de lucros) e a **IN RFB 1.700/2017** (taxas de depreciação).

## Relatórios

| Função | Entrega |
|--------|---------|
| `posicaoImobilizado` | Saldo por conta, grupo, filial ou departamento |
| `relatorioValores` | Série mensal, bimestral, semestral ou anual |
| `prestacaoDeContas` | Saldo inicial, aquisições, baixas, depreciação e saldo final |
| `pendenciasContabeis` | Bens sem conta, sem valor ou sem início de depreciação |

`pendenciasContabeis` é a lista de trabalho antes do primeiro fechamento.

## Armadilhas conhecidas

- Toda consulta a `bemCompetencias` precisa de `isNull(deletedAt)` — sem isso, linhas desativadas
  por um fechamento refeito voltam a somar.
- `contabil.ts` e `org.ts` não podem se importar mutuamente: os enums compartilhados moram em
  `src/db/schema/enums.ts`, um módulo-folha.
