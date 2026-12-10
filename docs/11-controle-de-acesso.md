# 11 — Controle de acesso

> Como o SIGPAT decide o que cada pessoa pode fazer e sobre o que pode fazer.
> A versão para quem opera está no [manual](manual/11-acessos.md).

## As três camadas

O acesso é resolvido por três mecanismos independentes. Confundi-los é a causa da maioria dos
"não estou vendo o que deveria".

| Camada | Pergunta | Onde mora |
|--------|----------|-----------|
| **Permissão** | O que pode fazer? | `permissions`, `role_permissions` → `src/lib/rbac.ts` |
| **Abrangência** | Sobre o que pode fazer? | `role_scopes` → `src/modules/escopo.ts` |
| **Contexto** | Onde está trabalhando agora? | cookie `sigpat_contexto` → `src/modules/contexto.ts` |

Permissão sem abrangência não concede nada; abrangência sem permissão também não. O contexto
**não restringe** — ele preenche formulários.

## Camada 1 — permissões

Cada permissão é o par `recurso:ação`.

- **Recursos:** `asset`, `movement`, `location`, `department`, `category`, `manufacturer`,
  `supplier`, `asset_model`, `status`, `user`, `role`, `org`, `audit`, `report`, `contabil`,
  `vehicle`, `real_estate`, `kit`, `person`, `tag`, `webhook`, `license`.
- **Ações:** `view`, `create`, `update`, `delete`, `restore`, `checkout`, `checkin`, `export`,
  `audit`, `manage`.

O catálogo é sincronizado por `npm run db:permissoes` — idempotente, cria só o que falta.
**Módulo novo sem essa sincronização fica inacessível a todo mundo menos ao super-admin.**

Papéis de sistema: Super-Admin, Administrador, Gestor de Patrimônio, Operador, Colaborador, Auditor.

## Camada 2 — abrangência

`role_scopes` guarda **recortes**. Cada linha tem até quatro dimensões, todas opcionais:
`locationId`, `departmentId`, `companyId`, `categoryId` — mais o marcador `somenteLeitura`.

- **Dentro de um recorte, conjunção.** Filial B + departamento Louvor + categoria Instrumentos
  significa "os instrumentos do louvor na filial B".
- **Entre recortes, disjunção.** Um segundo recorte amplia o alcance.
- **Grupo sem nenhum recorte enxerga a organização inteira** — é o padrão e o comportamento
  de quem nunca abriu essa tela.
- As dimensões hierárquicas **descem a árvore**: dar a Filial A dá também a AA e a AB, e dar um
  departamento dá os seus subordinados.
- **Cada recorte decide leitura ou escrita por si** (desde a PERF-02). Um recorte
  `somenteLeitura` amplo ao lado de um de escrita estreito dá leitura em tudo e alteração só no
  estreito. Antes, bastava um recorte de escrita para alterar tudo o que se via.
- **Recorte vazio só existe como somente leitura**: é o "vê a organização inteira, não altera
  nada". Recorte vazio de escrita é recusado — seria o mesmo que não ter recorte.

### Por que a expansão é por raiz, e não uma lista só

`Escopo` guarda `locaisPorRaiz` e `departamentosPorRaiz`, não um conjunto único de locais e outro
de departamentos. Com dois recortes — "Filial A + Louvor" e "Filial B + Mídia" — a união ingênua
produziria `locais = {A, B}` e `departamentos = {Louvor, Mídia}`, e a condição
`local ∈ locais AND departamento ∈ departamentos` deixaria passar **Filial B + Louvor**, que
nenhum recorte concedeu. A condição correta é a disjunção das conjunções, recorte a recorte.

### O vínculo do usuário com a unidade

`user_roles.locationId` estreita o alcance do grupo **para aquele usuário**. É o que permite um
grupo por função servir a uma rede inteira: "Ministério de Louvor" existe uma vez, e quem diz de
qual igreja é cada pessoa é o vínculo dela.

| Grupo tem recorte? | Vínculo tem unidade? | Alcance efetivo |
|---|---|---|
| não | não | organização inteira |
| não | sim | a unidade do vínculo e a subárvore dela |
| sim | não | os recortes do grupo |
| sim | sim | cada recorte com a unidade do vínculo no lugar da do grupo — se ela estiver **dentro** da subárvore do recorte |
| sim | sim, fora do recorte | nada (`ESCOPO_NENHUM`) |

A última linha é deliberada: vínculo apontando para fora do que o grupo alcança é cadastro torto,
e a saída segura é não enxergar nada, não enxergar tudo.

### O vínculo do usuário com o setor

`user_roles.departmentId` (PERF-02, migração 0036) diz **onde a pessoa altera**, sem mexer no que
ela vê — é o "vê tudo, altera só o seu" (docs/21, 4.2). A unidade do vínculo estreita leitura e
escrita; o setor estreita **só a escrita**.

| Recortes do grupo | Setor no vínculo | Efeito |
|---|---|---|
| nenhum | sim | recorte de escrita {unidade do vínculo, setor} — vê e altera só o setor |
| só de leitura (ex.: o vazio "vê tudo") | sim | lê o que o grupo lê; ganha um recorte de escrita {unidade, setor} |
| de escrita, sem departamento | sim | o recorte vira leitura; a escrita fica no setor dentro dele |
| de escrita, com departamento que **contém** o setor | sim | idem |
| de escrita, com departamento que **não** contém o setor | sim | só a leitura; o vínculo nunca alarga |

O vínculo se edita na ficha do usuário (`/config/usuarios/[id]`), que mostra também a área
efetiva — o que ele vê e o que ele altera. Ninguém edita os próprios vínculos, exceto o
super-admin.

Sem isso, uma rede com noventa congregações precisaria de noventa cópias de cada grupo — 1.080
grupos e outras tantas linhas de recorte — e a tela de grupos viraria um paredão.

### Onde se aplica

```ts
const { s, escopo } = await requireUserComEscopo();
const cond = condicaoDeEscopo(escopo, { locationId: assets.locationId, departmentId: assets.departmentId });
```

Para gravação e alteração, os guardas de `src/lib/guarda.ts`:

```ts
await autorizar("asset:update", { tipo: "asset", id });   // lê o registro e confere o recorte
await autorizarCriacao("asset:create", destino);          // confere o destino antes de gravar
```

`autorizar` e `autorizarCriacao` conferem com `alcancaParaAlterar`, que só considera os recortes
de escrita (`escritaDe`). Quando o registro é visível mas não alterável, a mensagem diz isso
("você pode consultar, mas não alterar"), em vez de "fora da sua área". Listagem e ficha seguem
com `condicaoDeEscopo` / `alcanca`, que consideram todos os recortes.

Desde a PERF-03, **toda** ação que altera algo passa por um guarda — `autorizar`,
`autorizarCriacao`, `autorizarGeral` ou `recusaDeArea` (nas ações em lote) — ou é exceção com
motivo em `tests/guarda-das-acoes.test.ts`, que falha quando aparece ação nova sem nenhum dos dois.
Registros sem área própria (viagem, ordem de manutenção, reserva…) herdam a do cadastro-pai lido
do banco; o detalhe está em docs/21, 4.3.

### Dimensão ausente não recorta

`alcanca` distingue a **ausência** da chave do valor nulo, e confundir as duas já causou 404 em
toda ficha de pessoa:

| No objeto perguntado | Significa | Efeito |
|---|---|---|
| chave ausente | a entidade não tem essa dimensão (pessoa não tem local) | não recorta |
| chave presente e nula | a entidade tem a dimensão e o registro está sem valor | recorte por ela não alcança |

É a mesma regra de `condicaoDeEscopo`, que já ignorava a dimensão quando o chamador não passava a
coluna. **Lista e ficha precisam concordar**: mostrar na listagem e recusar na abertura faz o
sistema mentir para quem o usa.

### Entidades polimórficas

Manutenção, reserva e trilha de auditoria não têm filial nem departamento próprios: apontam para
um bem, um veículo, um imóvel. Nesses casos o filtro é uma subconsulta `EXISTS` sobre a tabela
alvo (`condicaoManutencao`, `condicaoReserva`, `condicaoAuditoria`).

> A subconsulta **não usa alias**, de propósito: a condição de escopo já cita as colunas pelo nome
> real da tabela (`"assets"."location_id"`), e um alias as deixaria sem referência.

Na auditoria, as tabelas de administração (papéis, tipos, contas contábeis, organizações) só
aparecem para quem é irrestrito — não há registro de área para recortar.

### Menu e guarda de rota

`src/lib/rotas.ts` é a fonte única: rota → permissão exigida. Dois consumidores leem dela e
**precisam concordar**:

| Consumidor | Onde | O que faz |
|---|---|---|
| Menu | `gruposVisiveis(flags, rotulos, acesso)` | esconde item que a pessoa não abriria; seção vazia some |
| Guarda | `(app)/layout.tsx` | recusa a tela quando alguém chega pelo endereço |

Esconder sem guardar é enfeite — bastaria digitar o caminho. Guardar sem esconder é grosseria — a
pessoa clica e leva um "sem permissão". Por isso as duas leem do mesmo mapa, e há teste provando
que contam a mesma história.

- O prefixo **mais específico** ganha: `/config` pede `org:manage`, mas `/config/usuarios` pede
  `user:view`.
- `recurso:manage` vale por qualquer ação daquele recurso, como no `can()`.
- `ROTAS_LIVRES` — painel, manual, notificações, alertas e segurança da própria conta — não exige
  nada. Negar o manual a quem está aprendendo o sistema seria absurdo.
- Um teste confere **contra o disco** que toda rota do mapa existe: um prefixo com erro de
  digitação não guardaria tela nenhuma, e a falha seria silenciosa.

A guarda mora no layout, e não nas quase cem telas, porque regra repetida noventa vezes é regra
esquecida na nonagésima. **Limite honesto:** o layout impede a exibição, mas o componente da
página pode ter executado as consultas dele antes de o resultado ser descartado — nada chega ao
navegador. O que protege de verdade contra estrago são as conferências nas **ações**, que gravam,
e essas continuam cada uma com o seu `assertCan` / `autorizar`.

As ações sem conferência são as da própria pessoa — sair do sistema, marcar notificação como lida,
montar o próprio painel, ligar o próprio segundo fator. Não há o que autorizar aí.

## Camada 3 — contexto de trabalho

Cookie `sigpat_contexto`, no formato `locId:depId`.

- É **revalidado contra a abrangência a cada leitura**: valor fora do alcance é descartado em
  silêncio e substituído pela primeira opção válida. Sem isso, bastaria editar o cookie para
  cadastrar em filial alheia.
- As opções vêm de `montarUnidades()`: são unidades os locais de tipo `branch` **em qualquer
  profundidade**, mais os locais sem pai. Um local intermediário que não seja unidade (um prédio)
  não vira opção, mas as unidades abaixo dele continuam sendo alcançadas.
- `comContexto(dados, ctx)` preenche `locationId` e `departmentId` em branco.
  `localDoContexto()` faz o mesmo para as entidades que têm local mas não departamento
  (veículo, kit, acessório, componente, consumível, imóvel).
- Quem tem uma única opção de cada não vê seletor — vê o rótulo.

### O contexto também filtra as listas

**Toda lista de coisa que fica em algum lugar começa pela unidade ativa.** Bens móveis, frota,
imóveis, almoxarifado, acessórios, componentes, empréstimo, devolução, saída de veículo,
inventário e o modal de busca de bem.

Foi por tentativa e erro que a regra chegou aqui: primeiro só a busca, depois as telas de balcão,
depois o estoque. A separação entre "operação" e "consulta" que eu havia desenhado não
correspondia a nada que quem usa reconheça — quem abre o almoxarifado quer ver a prateleira que
tem na frente. Uma regra só, aplicada em todo lugar, é mais fácil de explicar e de lembrar.

Use `recorteDaUnidade(s, escopo, sp.todas)`: devolve o contexto, se o filtro está ativo e os ids
da subárvore. E `FiltroDeUnidade` na tela — o filtro **nunca é silencioso**, porque esconder sem
avisar troca uma confusão ("por que aparece bem de outra unidade?") por outra pior ("cadê o bem
que eu sei que existe?").

Duas exceções, ambas por natureza do dado: **pessoas** pertencem a um departamento e não a um
endereço; **licenças** são da organização inteira.

O contexto nunca **amplia** — a abrangência continua sendo o teto.

## Multi-organização

Toda tabela de domínio tem `organizationId` e **toda** consulta o filtra. A abrangência atua
dentro da organização; nunca a atravessa.

## Checklist ao criar um módulo

1. Acrescentar o recurso em `RESOURCES` (`src/db/seed-permissoes.ts`) e rodar `npm run db:permissoes`.
2. Dar à tabela `locationId` e/ou `departmentId` — sem isso ela não é recortável.
3. Filtrar as listagens com `condicaoDeEscopo`.
4. Guardar as gravações com `autorizar` / `autorizarCriacao`.
5. Preencher a área a partir do contexto na criação.
6. **Recortar também as listas de opções** (`select` de local, departamento, destinatário). A
   listagem isolada com o filtro aberto entrega, pelo menu suspenso, a existência e o nome do que
   está do outro lado. Use `locaisParaEscolha` / `departamentosParaEscolha` (`src/modules/contexto.ts`)
   em vez de consultar `locations` direto — elas cruzam a abrangência com a unidade do cabeçalho.
   Já vazaram por aqui: `assetFormOptions`, a sessão de inventário e `checkoutTargets`.
7. Acrescentar o tipo em `recorteDoRegistro` (`src/lib/guarda.ts`) e, se o módulo for auditável
   por bem, em `condicaoAuditoria`.
