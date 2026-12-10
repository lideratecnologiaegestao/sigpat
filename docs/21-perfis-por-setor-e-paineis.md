# 21 — Perfis de acesso por setor e painéis ao vivo

> Desenho da frente PERF. Continua o `docs/11` (controle de acesso), que segue valendo; aqui entra o
> que muda. Tarefas no `ANDAMENTO.md` (PERF-01 a PERF-09).

## 1. Decisão (10/12/2026)

- **Perfis prontos por setor**, na primeira entrega: Patrimônio, Frotas, Contabilidade e controle,
  Equipe de TI.
- **A Equipe de TI administra tudo**: é o administrador do sistema (usuários, papéis, configuração e
  todos os módulos).
- **Cada setor vê tudo e altera só o seu.** Consultar o patrimônio inteiro ajuda a achar um bem
  emprestado; emprestar, transferir, alterar e dar baixa ficam restritos ao próprio setor.
- **Painéis em tempo real com o que o sistema já tem.** O agente nas estações (frente FP), o RFID
  (F2) e o rastreador (F3) entram nos painéis quando as frentes deles existirem.

## 2. Como é hoje

| O quê | Situação |
| --- | --- |
| Permissões | 22 recursos × 10 ações (220). `deny` vence `allow`; `recurso:manage` vale por todas as ações do recurso |
| Recorte por área | Funciona: unidade, setor, CNPJ e categoria, com subárvore, e o marcador `somenteLeitura` |
| Papéis | Seis do sistema. **Gestor de Patrimônio, Operador e Colaborador nascem sem nenhuma permissão**: só Super-Admin, Administrador e Auditor recebem. Cada entidade monta o resto à mão, permissão por permissão |
| Frota | Um recurso só (`vehicle`) para cadastro, viagem, abastecimento, pneu, seguro, peça, multa e documento. Não dá para separar o gestor de frota do condutor |
| Painel | 11 cartões personalizáveis, cada um com permissão e recorte. **Não atualiza sozinho** |

Dois defeitos achados no levantamento, que a decisão "altera só o seu" torna urgentes:

1. **O "somente leitura" vale para o usuário inteiro, não para o recorte.** `exigirEscrita` só recusa
   quando *todos* os recortes do usuário são de leitura. O `docs/11` diz outra coisa ("recusa quando
   o recorte que alcança o registro é `somenteLeitura`"). Com um recorte de leitura amplo e um de
   escrita estreito, a pessoa alteraria tudo o que enxerga.
2. **Muitas alterações conferem a permissão e não a área.** Só 16 ações passam por `autorizar` /
   `autorizarCriacao`. Na frota, abastecimento, pneu, seguro, peça, multa, documento e condutor
   usam só `assertCan`: quem altera os veículos da filial A lança abastecimento num veículo da
   filial B informando o número dele. O mesmo padrão aparece em agenda, empréstimos, licenças,
   manutenção, lote, campo, importação, RFID e solicitações (seção 4.3).

## 3. Perfis

Cada perfil é um **modelo**: o sistema cria o papel com as permissões abaixo, e a entidade ajusta
pela tela de papéis. Papel que a entidade já personalizou não é tocado (seção 5).

| Perfil | Permissões | Área |
| --- | --- | --- |
| **Equipe de TI** | Todas, como o Administrador | Organização inteira |
| **Gestor de Patrimônio** | `manage` em bens, movimentação, kits, etiquetas, imóveis, locais, categorias, fabricantes, fornecedores, modelos e situações; pessoas (ver, criar, alterar); relatórios (ver, exportar); contabilidade e frota (ver) | Organização inteira |
| **Agente patrimonial setorial** (o papel Operador) | Bens e kits: ver, emprestar, devolver, alterar; movimentação (ver, criar: aceite de transferência); pessoas e relatórios (ver) | Vê tudo, altera o próprio setor |
| **Comissão de inventário** | Bens: ver, conferir, exportar; movimentação, locais e relatórios: ver e exportar | Vê tudo, não altera cadastro |
| **Gestor de Frota** | `manage` em veículos, viagens e multas; pessoas (ver, criar, alterar: os condutores); relatórios (ver, exportar); locais (ver) | Organização inteira, ou a filial pelo vínculo |
| **Condutor** | Veículos (ver); viagens **só as próprias**: abrir, fechar, lançar abastecimento | As próprias viagens |
| **Contador** | `manage` em contabilidade; bens, imóveis, frota e movimentação: ver e exportar; relatórios (ver, exportar) | Organização inteira |
| **Controle interno** (o papel Auditor) | Ver, exportar e conferir em tudo, mais a trilha de auditoria | Organização inteira, nada altera |
| **Colaborador** | Nenhuma de módulo. Vê o que está com ele, os termos que assinou, as notificações, e abre solicitação | O que é dele |
| **Tela de painel (TV)** (PERF-09) | Bens e veículos: ver. Não é de uma pessoa: é a conta de uma TV, presa ao modo TV | Organização inteira, só contagens |

**Equipe de TI × Administrador:** os dois têm todas as permissões. O perfil Equipe de TI existe para a
tela de usuários dizer quem é quem, e para o painel de TI (seção 7) ser o padrão desse grupo.
A marca de super-admin (`users.is_super_admin`, de quem opera a plataforma) continua separada e não
faz parte de nenhum perfil.

## 4. "Vê tudo, altera só o seu"

### 4.1 Recorte de leitura e recorte de escrita

O usuário passa a ter dois alcances, calculados dos mesmos recortes:

- **alcance de leitura:** todos os recortes (como hoje);
- **alcance de escrita:** só os recortes sem `somenteLeitura`.

`alcanca()` continua valendo para listar e abrir; entra `alcancaParaAlterar()`, que usa só os
recortes de escrita. `autorizar` e `autorizarCriacao` passam a usar `alcancaParaAlterar`, e
`exigirEscrita` (a regra "todos de leitura") deixa de existir: ela é um caso particular da nova.
O `docs/11` fica certo.

### 4.2 O recorte "organização inteira, só leitura" e o setor da pessoa

- O recorte **sem dimensão nenhuma e `somenteLeitura`** passa a ser aceito: é o "vê tudo". Hoje um
  grupo sem recorte é irrestrito; um grupo com só esse recorte enxerga tudo e não altera nada.
- O vínculo usuário × papel já carrega a **unidade** (um papel "Ministério de Louvor" serve a cem
  igrejas). Ganha também o **setor** (`user_roles.department_id`): um papel só, "Agente patrimonial
  setorial", serve a todos os setores, e é o vínculo que diz de qual setor a pessoa é. Sem isso,
  cada setor precisaria de uma cópia do papel.
- O perfil Agente setorial nasce com o recorte de leitura geral; o de escrita vem do setor do
  vínculo.

### 4.3 Fechar as alterações que não conferem a área

Toda Server Action que altera algo passa por `autorizar` ou `autorizarCriacao`, sem exceção. O
levantamento achou ações de escrita que conferem só a permissão (`assertCan`) nestes arquivos; cada
ação será revista uma a uma:

| Arquivo | Exemplos |
| --- | --- |
| `frota/actions.ts` | abastecimento, condutor, pneu, seguro, peça, multa, documento, retorno, cancelamento |
| `agenda/`, `emprestimos/` | reservas, empréstimo e devolução |
| `licencas/` | licenças e assentos |
| `manutencao/`, `manutencao/preventiva/` | ordens e planos |
| `ativos/`, `ativos/lote/`, `ativos/campo/` | alteração em lote, cadastro em campo |
| `kits/`, `acessorios/`, `componentes/` | as ações que ainda não usam `autorizar` |
| `importar/`, `lixeira/`, `rfid/`, `solicitacoes/`, `contabil/` | importação, restauração, etiquetas, pedidos, lançamentos |

Algumas podem já conferir a área dentro do módulo que chamam (a manutenção tem
`alcancaManutencao`); a revisão separa essas das que estão de fato abertas.

As de configuração (`config/*`) não têm área: pedem `org:manage`, `user:*` ou `role:*`, que só a
Equipe de TI e o Administrador têm.

Um teste de integração percorre os arquivos `actions.ts` e falha se uma ação exportada chama
`assertCan` com ação de escrita sem passar por `autorizar`/`autorizarCriacao` ou constar numa lista
de exceções comentada. Sem isso, o próximo módulo reabre o buraco.

**Como ficou (PERF-03, 10/12/2026):**

- `autorizar` aceita também registros **sem área própria**, que herdam a do cadastro-pai lido do
  banco: viagem → veículo, linha do kit → kit, entrega → acessório, instalação → componente,
  ordem e plano de manutenção, reserva, termo e solicitação → o item; contagem → sessão de
  inventário → o local dela. O id do pai que vem no formulário não decide nada.
- `{ basta: "ver" }` para o que não altera o registro: pedir reserva, reenviar o termo, pôr no kit
  uma peça que se enxerga.
- `autorizarGeral` para o que alcança a organização inteira de uma vez (importar planilha, numerar
  todos os tombamentos pendentes, gerar as rotinas): só quem tem escopo irrestrito.
- Mudar um bem de área (edição ou lote "local") exige que o **destino** também seja de quem
  altera. Transferência entre áreas é com quem altera as duas — em geral, o Patrimônio.
- Inventário sem local é da organização inteira: só quem altera tudo abre ou conta nele.
- Solicitação sem item cadastrado ("três cadeiras") só é decidida por quem altera tudo.
- Reserva: cancela quem altera o item **ou quem a pediu**.
- O teste é `tests/guarda-das-acoes.test.ts` (unitário, lê os arquivos). As exceções ficam nele,
  cada uma com o motivo: configuração, entrar/2º fator, licenças (sem local nem setor), contábil,
  modelos de relatório, painel e notificações do próprio usuário, leitores RFID, pedir uma
  solicitação, simular leitura.
- De quebra: "Gerar agora" em Notificações passou a pedir `org:manage` (disparava o resumo por
  e-mail da organização para qualquer logado), "marcar lida" deixou de marcar os avisos pessoais
  dos outros, e o reenvio de termo passou a exigir permissão (não exigia nenhuma).

## 5. Frota em três recursos e "só as próprias viagens"

| Recurso | Cobre |
| --- | --- |
| `vehicle` | Cadastro do veículo, documentos, seguro, pneus, peças |
| `trip` (novo) | Saída, retorno, cancelamento, abastecimento lançado na viagem |
| `fine` (novo) | Multas e indicação do condutor |

- **Sem quebrar quem já usa:** a migração dá `trip:*` e `fine:*` a todo papel que hoje tem a ação
  correspondente em `vehicle` (`vehicle:checkout` → `trip:checkout`, `vehicle:update` →
  `trip:update` e `fine:update`, e assim por diante).
- **Só as próprias:** ação nova `trip:own`. Quem tem `trip:own` e não tem `trip:view` vê e mexe só nas
  viagens em que é o condutor: `condutor_tipo = 'user'` com o próprio id, ou `condutor_tipo =
  'person'` de uma pessoa com `people.user_id` igual ao dele. Na saída, o condutor já vem preenchido
  com ele mesmo e não muda.

**Como ficou (PERF-04, 10/12/2026):**

| Ação | Antes | Agora |
| --- | --- | --- |
| Saída de veículo | `vehicle:checkout` | `trip:checkout`, ou `trip:own` saindo como ele mesmo |
| Retorno | `vehicle:checkin` | `trip:checkin`, ou `trip:own` na viagem em que é o condutor |
| Cancelar saída | `vehicle:checkin` | `trip:checkin` (o condutor não cancela: o hodômetro volta) |
| Abastecimento | `vehicle:update` | `trip:update`, ou `trip:own` no veículo que está dirigindo agora |
| Multa | `vehicle:update` | `fine:update`; a aba Multas pede `fine:view` |
| Desempenho dos condutores | `vehicle:view` | `trip:view` |
| Cadastro, documentos, seguro, pneus, peças | `vehicle:*` | sem mudança |

- O espelho é feito pelo `db:permissoes` (que o `publicar*.sh` já roda) **uma vez só**, quando
  `trip`/`fine` entram no catálogo: cada papel recebe neles o que tinha em `vehicle`, com o mesmo
  efeito — inclusive `deny`. Lógica em `src/db/permissoes-espelho.ts`.
- `alcanceDeViagens` (guarda) decide entre todas / só as próprias / nenhuma, e as listas
  (`viagensAbertas`, `historicoViagens`) recebem o id do condutor quando é "só as próprias".
- Quem só tem `trip:own` precisa **enxergar** o veículo (área de leitura); não precisa alterá-lo.

## 6. Perfis como modelos

- Os modelos ficam no código (`src/modules/perfis.ts`), com nome, slug e lista de permissões.
- **Organização nova** recebe todos os perfis (`createOrganization`).
- **Organização existente:** `npm run db:perfis` (e o `db:permissoes` o chama):
  - cria o papel do perfil que falta, pelo slug;
  - completa **só** os papéis do sistema que estão **vazios** (Gestor, Operador, Colaborador);
  - **nunca** tira nem acrescenta permissão num papel que já tem alguma: ele foi montado pela
    entidade, e mexer nele mudaria o acesso de gente que ninguém avisou.
- A tela de papéis ganha "Restaurar o modelo", que mostra a diferença e só aplica com confirmação.

**Como ficou (PERF-05, 10/12/2026):**

- Os modelos estão em `src/db/perfis.ts` (e não em `src/modules`: o script de banco não pode importar
  `server-only`). Slugs: `ti`, `gestor`, `operador` (Agente setorial), `comissao-inventario`,
  `gestor-frota`, `condutor`, `contador`, `auditor` (Controle interno), `colaborador` e, desde a
  PERF-09, `painel-tv` (a conta da TV).
- Organização nova: Super-Admin e Administrador com tudo, e os nove perfis pelos modelos (dez desde a PERF-09, com a conta da TV).
- `npm run db:perfis` — e o `db:permissoes` o chama ao final, então o `publicar*.sh` já aplica:
  cria o papel que falta; completa só papel **de sistema** e **vazio**; papel apagado pela entidade
  não volta; papel com o mesmo slug que não é de sistema é da entidade e não é tocado.
- A Equipe de TI entra na lista do `db:permissoes` que recebe toda permissão nova, como o
  Administrador (o Controle interno recebe as de ver, exportar e conferir).
- O Agente setorial nasce com o recorte "vê tudo, só leitura"; a escrita vem do setor do vínculo.
  Sem setor no vínculo, ele enxerga tudo e não altera nada — o padrão seguro.
- "Restaurar o modelo" (tela do grupo): lista o que o grupo ganha, perde e deixa de recusar; só
  aplica com a confirmação marcada. As áreas do grupo ficam; só as do modelo são repostas.
- **Ninguém dá o que não tem:** atribuir papel (cadastro do usuário, vínculo), acrescentar permissão
  a um grupo e restaurar modelo recusam quando isso daria a alguém permissão que quem age não tem
  (`permissoesQueFaltam` / `acrescimosQueFaltam` em `src/lib/rbac.ts`). Tirar é sempre livre. O
  super-admin não tem essa trava.
- De quebra: modelo de relatório só é apagado por quem o criou, ou por quem tem `report:manage`.

**Como ficou (PERF-06, 10/12/2026):**

- Tela **Comigo** (`/comigo`), livre para quem está logado e no menu de todos: os bens, conjuntos e
  acessórios que estão com a pessoa, os termos dela e as solicitações que abriu, com o formulário de
  pedido. Nada disso pede `asset:view`. Consultas em `src/modules/comigo.ts`.
- A pessoa responde por um item como **usuário** do sistema ou como a **pessoa do cadastro** ligada
  à conta (`people.user_id`) — quem recebeu o notebook antes de ter login continua vendo o notebook.
- Termo é dela quando o aceite aponta para uma pessoa ligada a ela, ou quando a entrega que o gerou
  foi para o próprio usuário (o aceite de entrega a usuário não guarda o responsável; a
  movimentação guarda).
- **Termo fechado:** a tela do termo, o PDF e a assinatura passam por `recusaDoTermo` (em
  `src/lib/guarda.ts`): o próprio termo abre sempre; o de outra pessoa pede `asset:view` **e** a
  área do bem. Antes, qualquer usuário logado abria qualquer termo pelo número.
- Abrir solicitação é de todos (já era na prática: a ação não pedia permissão); quem pede pela tela
  Comigo volta para ela.

## 7. Painéis ao vivo

### 7.1 Painel por perfil

O painel personalizável continua. Cada perfil traz um **conjunto pronto de cartões**, aplicado na
primeira vez e por um botão "Usar o painel do meu perfil".

| Perfil | Cartões |
| --- | --- |
| Patrimônio | Movimentações agora, empréstimos atrasados, inventário em andamento (% conferido), bens sem responsável, vencimentos (garantia) |
| Frota | Veículos em viagem e disponíveis, viagens atrasadas, documentos e seguro vencendo, consumo e custo por km do mês, multas sem condutor indicado |
| TI | Computadores e periféricos por situação, licenças (uso e vencimento), garantias vencendo, saúde do sistema (fila da auditoria, rotinas) |
| Contabilidade | Valor do patrimônio, depreciação do mês, baixas, fechamento |
| Executivo | Valor do patrimônio, perdas e baixas do mês, frota em uso, ranking por setor |

Os cartões que dependem de equipamento — computador ligado/desligado (FP), planta ao vivo e alarmes
(F2), posição do veículo (F3) — entram com as frentes deles.

**Como ficou (PERF-07, 10/12/2026):**

- Treze cartões novos em `src/modules/painel-setores.ts`, todos com permissão e recorte:
  - Patrimônio: movimentações agora, empréstimos atrasados, bens sem responsável (nem com alguém, nem
    com setor), garantias vencendo em 60 dias; o de inventário passou a medir o % conferido certo.
  - Frota: viagens atrasadas, documentos e seguro (vencidos ou em 30 dias; de cada documento só o mais
    recente do veículo), consumo do mês (km, litros, custo/km, km/l) e multas sem condutor indicado; o
    cartão Frota ganhou "disponíveis" e deixou de contar veículo baixado.
  - TI: licenças (assentos em uso e vencimento) e saúde do sistema (fila da trilha **da própria
    organização**, alarmes e webhooks com falha em 24 h, com `org:manage`).
  - Contabilidade e executivo: posição contábil da última competência (valor contábil e depreciação,
    somando só os bens alcançados), baixas e perdas (baixados e não encontrados no último inventário
    encerrado) e bens por setor.
- Conjunto pronto por perfil (`PAINEL_DO_PERFIL` em `src/modules/painel.ts`), pelo slug do papel. O
  "Executivo" é o conjunto do Administrador, do Super-Admin e do Controle interno. Quem tem dois
  perfis recebe a soma; o que a pessoa não pode ver cai fora; sem perfil conhecido, o padrão continua
  sendo tudo o que ela pode ver. "Usar o painel do meu perfil" substitui "Voltar ao padrão".
- Três cartões antigos somavam fora da área e foram corrigidos: movimentações por mês, custo de
  manutenção (cartão Valores) e inventário (o total era a organização inteira e "contados" incluía os
  não achados).
- Limites do que existe hoje:
  - "Computadores e periféricos" da TI usa os cartões por situação e por categoria da área inteira:
    não há marca de "categoria de TI" no cadastro.
  - A baixa não tem data própria (a situação muda no cadastro do bem), então não há "baixas do mês";
    a lista mostra as mais recentes pela última alteração do bem.
  - O consumo é de caixa: o combustível comprado no mês contra os km das viagens que voltaram no mês.

### 7.2 Atualização ao vivo

Toda alteração no SIGPAT já passa pela fila da auditoria (`audit_outbox`, `docs/20`). Ela vira
também o sinal dos painéis:

1. Um gatilho por comando em `audit_outbox` faz `pg_notify('sigpat_mudanca', '<org>:<tabela>')`.
   O aviso não leva dado nenhum, só "a tabela X da organização Y mudou".
2. **Uma** conexão do servidor escuta o canal (`LISTEN`) e repassa aos navegadores com o painel
   aberto, por Server-Sent Events (`/api/painel/eventos`), agrupando os avisos de 2 s.
3. O navegador recarrega só os cartões afetados. Os dados vêm de novo do servidor, com a permissão
   e o recorte de quem olha: o aviso não vaza nada, porque não carrega nada.
4. Sem conexão aberta (rede caiu, proxy fechou), o painel volta a consultar a cada 60 s.

Por que assim: o `.4` está saturado (`maquina-130-4`); consultar todos os cartões a cada poucos
segundos, para cada tela aberta, pesaria mais do que uma conexão escutando e recargas só quando algo
muda.

**Como ficou (PERF-08, 10/12/2026):**

- Gatilho por comando na `audit_outbox` (`fn_avisar_painel`, em `src/db/triggers/001_functions.sql`,
  aplicado pelo `db:triggers` do publicar): `pg_notify('sigpat_mudanca', '<org>:<tabela>')`. O aviso
  só sai quando a transação confirma, e o Postgres junta os repetidos da mesma transação.
- `src/lib/painel-ao-vivo.ts`: uma escuta `LISTEN` por processo (o `client.listen` do postgres.js, que
  reconecta sozinho), aberta na primeira tela inscrita, com avisos agrupados em 2 s por organização.
- `GET /api/painel/eventos` (SSE): manda só as **chaves** dos cartões do painel da pessoa que dependem
  das tabelas avisadas (`TABELAS_DO_CARTAO` em `src/lib/painel-avisos.ts` — cartão novo sem entrada não
  compila). Pulso a cada 25 s; a conexão fecha a cada 15 min e o navegador reconecta, conferindo a
  sessão de novo. Cabeçalhos contra buffer (`X-Accel-Buffering: no`, sem compressão): o nginx do
  deploy já respeita.
- O navegador recarrega só os cartões afetados por `recarregarCartoesAction`, que só devolve cartões
  do painel da própria pessoa, com o recorte dela. Sem a conexão, consulta o painel inteiro a cada 60 s.
  O painel mostra "Ao vivo" ou "Atualiza a cada minuto".
- Testes: o aviso não carrega dado (nem nome, nem tombamento), transação desfeita não avisa, a
  vizinha não chega ao inscrito, o agrupamento e o mapa cartão → tabelas.
- Fica para o HML (portão PERF): medir os 5 s com o túnel e o nginx de verdade no caminho.

### 7.3 Modo TV

`/dashboard/tv`: tela cheia, sem menu, letras grandes, troca de cartões em rodízio. Usa sessão
normal; para a TV da portaria, uma conta própria com perfil de só leitura. Quanto a sessão da TV
dura é decisão da PERF-09 (hoje a sessão segue a regra geral de expiração).

**Como ficou (PERF-09, 10/12/2026):**

- `/dashboard/tv` (`src/app/(tv)/dashboard/tv`, fora do grupo `(app)` para não herdar o menu): o
  painel da pessoa, com os mesmos cartões, permissão e recorte, em telas de até 4 cartões que trocam
  a cada 20 s. `?segundos=` (8 a 300) e `?por=` (1 a 6) ajustam o rodízio. Letras maiores (a letra da
  raiz cresce enquanto a TV está aberta), relógio, botões de tela cheia e de parar o rodízio; setas
  trocam a tela e o espaço pausa. Onde o navegador deixa, a tela não apaga sozinha (Wake Lock).
- Os números vêm do mesmo motor do painel (`usePainelAoVivo`, tirado do `PainelAoVivo`): ao vivo
  pelo SSE da PERF-08, ou consulta a cada 60 s. Sem conexão ao vivo e sem recarga que tenha voltado
  há mais de 3 minutos, a TV mostra em destaque "Sem contato com o SIGPAT desde HH:MM. Os números
  abaixo podem estar desatualizados." — número velho não aparece como se fosse de agora.
- No painel comum, o botão **Modo TV** abre a TV; na TV, **Sair do modo TV** volta.
- **Conta da TV:** o modelo `painel-tv` ("Tela de painel (TV)", em `src/db/perfis.ts`) só tem
  `asset:view` e `vehicle:view`, e o painel pronto dele são só contagens: resumo do patrimônio, bens
  por situação, bens por categoria e frota. Nome de pessoa, tombamento e valor não aparecem. Quem tem
  esse papel fica preso à TV: o layout do sistema manda de volta para `/dashboard/tv` qualquer tela,
  menos **Personalizar**, onde quem instala a TV escolhe os cartões (entre os que a conta pode ver).
  Por isso o papel é de uma TV, nunca de uma pessoa. Super-Admin nunca fica preso.
- Como todo modelo, o `db:perfis` do publicar cria o papel nas organizações que não o têm, sem
  ninguém nele; organização nova já nasce com ele.
- **Quanto a sessão dura (decisão):** a regra geral, 7 dias, sem exceção para a TV. Uma sessão mais
  longa numa tela exposta na portaria é um cookie que vale mais tempo se alguém o levar. Quando
  vence, a recarga seguinte passa pela sessão e a TV cai na tela de entrar (com o 2º fator, se a
  organização exige), em vez de seguir mostrando o número da semana anterior.
- Testes: rodízio, faixa das opções, aviso de número velho, rotas liberadas à conta da TV, o modelo
  só com consulta; no banco, a conta da TV é reconhecida (e solta com vínculo revogado ou papel
  apagado), e mesmo com permissão a mais o painel pronto dela não traz cartão com nomes.
- Corrigido junto: o "perfil" da pessoa (`perfisDe`) contava vínculo de papel já revogado.

## 8. Tarefas

| Tarefa | Entrega |
| --- | --- |
| PERF-01 | Este desenho |
| PERF-02 | Leitura × escrita por recorte (`alcancaParaAlterar`), recorte "tudo, só leitura", setor no vínculo; `docs/11` corrigido |
| PERF-03 | Todas as alterações com guarda de área (4.3) e o teste que impede regressão |
| PERF-04 | Frota em `vehicle`/`trip`/`fine`, migração das concessões, `trip:own` |
| PERF-05 | Modelos de perfil, `db:perfis`, papéis vazios completados, "Restaurar o modelo" |
| PERF-06 | Colaborador: o que está com ele, termos e solicitação sem precisar de `asset:view` |
| PERF-07 | Cartões novos e conjunto pronto por perfil |
| PERF-08 | Ao vivo: `pg_notify` + SSE + recarga por cartão, com recuo para 60 s |
| PERF-09 | Modo TV |

### 8.1 Portão PERF no HML (10/12/2026, `a3d5828`)

**Como foi feito.** No HML só havia o administrador, então foram criados um usuário de teste por
perfil (`portao-perf-<slug>@…`, sem senha utilizável) e dois setores com um bem em cada, tudo com
"Portão PERF" no nome. A sessão de cada um foi assinada dentro do contêiner do HML, válida por 2 h:
o portão testa a **autorização** (o que cada perfil abre e altera), não o login. As telas foram
abertas pelo endereço público, passando pelo Cloudflare e pelos dois nginx.

| Item | Resultado |
| --- | --- |
| Cada perfil abre só o que este documento diz | 10 perfis × 47 telas, comparadas com `podeAbrir` e os modelos: tudo bate. `/contabil` manda para as Preferências em quem tem `contabil:view` porque o módulo está desligado na organização do HML (comportamento esperado). A conta da TV só abre `/dashboard/tv` e Personalizar; o resto volta para a TV |
| Agente setorial consulta bem de outro setor e não altera | O agente do Setor A abre o bem do Setor B, inclusive o formulário; ao gravar, a ação recusa ("Você pode consultar, mas não alterar: este bem é de outra área") e o bem fica como estava. O bem do Setor A grava |
| Relatório de quem perderia o quê | `npm run -s relatorio:acessos-perf` (só leitura) numa cópia do dump de produção de 10/12 restaurada num Postgres descartável no `.4`, migrada com o código novo, antes do `db:permissoes`. Resultado: 1 pessoa ativa (a organização de demonstração), **ninguém perde**; os papéis de sistema vazios Gestor de Patrimônio e Operador seriam completados pelo modelo, **sem membros**; 6 papéis novos, vazios. Aplicar o `db:permissoes` na cópia deu o previsto ("6 criados, 2 completados"). O contêiner foi apagado no fim |
| Painel atualiza em até 5 s | Gestor com o canal ao vivo aberto, agente alterando um bem, ambos pelo endereço público: aviso em 2,7 s depois do envio nas 3 rodadas (2 s são a janela de agrupamento), mais a recarga dos cartões (o painel inteiro leva ≤ 0,4 s): ~3,1 s |
| TV num aparelho de verdade | Falta: com o usuário |

**Achado do portão, corrigido em seguida:** o formulário de edição de um bem de outra área abria e só
recusava ao gravar — e a tela de edição nem conferia a área de **leitura**: com o id, quem tinha
recorte lia o cadastro inteiro de um bem que a ficha escondia (404). Agora `modoDoItem`
(`src/modules/escopo.ts`) dá à tela a mesma resposta que a ação daria: `fora` (404 na ficha e na
edição), `outra-area` (ficha com "Só consulta", sem Editar, Desativar, entrega, devolução e planos de
manutenção; a edição mostra o aviso em vez do formulário) ou `alterar`. Os botões também somem para
quem não tem a permissão (`asset:update`, `asset:delete`, `asset:checkout`, `asset:checkin`,
`asset:create` para Duplicar).

**Produção:** o `main` leva a AUD-04/05, e a aplicação não sobe sem o banco de auditoria. Publicar a
PERF em produção depende da AUD-05 em produção (portão em 17/12/2026 e nova autorização). Como a
produção hoje só tem a organização de demonstração, não há entidade a avisar.

## 9. Riscos

| Risco | Medida |
| --- | --- |
| Fechar a área nas ações tranca quem trabalhava com acesso a mais | Antes de publicar, relatório no HML de quem perderia o quê; publicação com aviso às entidades |
| A migração da frota dá ou tira acesso por engano | Concessão espelhada da `vehicle`, testada por papel; nada é revogado |
| Modelo sobrescreve papel personalizado | Só completa papel vazio; o resto é botão com diferença e confirmação |
| Conexões SSE abertas demais no `.4` | Uma conexão `LISTEN` por processo; avisos agrupados; recuo para consulta |
| A TV da portaria mostra dado demais | Conta própria, perfil só leitura, cartões escolhidos |

## 10. Perguntas em aberto

1. **Comissão de inventário:** a comissão assina o inventário anual dentro do SIGPAT (termo com
   assinatura de cada membro) ou só confere e exporta? Muda a PERF-07 do setor público.
2. **Condutor sem login:** hoje pessoa sem conta já pode ser condutora, lançada pelo gestor. O perfil
   Condutor é só para quem tem login — confirmar.
3. **TV da portaria:** que cartões aparecem para quem passa na frente da tela. Até a entidade decidir,
   o padrão da PERF-09 é só contagem (resumo, situação, categoria e frota); a escolha final se faz
   em Personalizar, com a conta da TV.
