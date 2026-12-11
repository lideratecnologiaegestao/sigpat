# Manual do SIGPAT — completo

> Todos os capítulos em um arquivo só, para leitura corrida ou impressão.

1. **Primeiros passos** — O que o SIGPAT faz, como entrar e como se orientar nas telas.
2. **Estrutura da organização** — Filiais em níveis, departamentos, locais, categorias e o catálogo padrão.
3. **Bens móveis** — Cadastro, etiquetas, folha de etiquetas, cadastro em campo, lote, importação e a ficha do bem.
4. **Frota** — Veículos, saída e retorno, avaliação do condutor, abastecimento, pneus, seguro, peças e multas.
5. **Imóveis, licenças, rede e kits** — Bens imóveis, softwares com assentos, o acesso de rede aos equipamentos e conjuntos que saem juntos.
6. **Estoque** — Almoxarifado por quantidade, acessórios e componentes.
7. **Operação do dia a dia** — Empréstimos, agenda, movimentações, manutenção, solicitações, terminal e inventário.
8. **Pessoas** — Cadastro de pessoas, tipos próprios da entidade e habilitação de condutor.
9. **Contabilidade do patrimônio** — Plano de contas, índices, depreciação, fechamento mensal e prestação de contas.
10. **Relatórios e auditoria** — Catálogo de relatórios, construtor, analytics, trilha de auditoria e alertas.
11. **Usuários, grupos e acesso** — Quem entra, o que pode fazer e até onde enxerga — permissões, abrangência e contexto.
12. **Administração** — Preferências, identidade visual, listas do sistema, termos, backups, rotinas e lixeira.
13. **Dados pessoais e LGPD** — Que dado pessoal o sistema guarda, quem vê, por quanto tempo e o que fica por conta da entidade.
14. **Dúvidas frequentes** — As perguntas que aparecem toda semana, com a resposta curta.

---

# 1. Primeiros passos

> O que o SIGPAT faz, como entrar e como se orientar nas telas.

## O que é o SIGPAT

O SIGPAT é o sistema onde a entidade registra tudo o que possui e acompanha o que acontece com cada bem: quem está com ele, onde ele fica, quanto custou, quando foi consertado e quanto vale hoje. Serve a igrejas, escolas, empresas, institutos e associações — a mesma instalação atende várias organizações, cada uma enxergando apenas os próprios dados.

O patrimônio vai muito além de computador: o sistema controla **bens móveis**, **veículos**, **bens imóveis**, **licenças de software**, **kits**, **acessórios**, **componentes** e o **almoxarifado** por quantidade.

> **Nota —** Nada é apagado no SIGPAT. O que sai de circulação é **desativado**, continua na lixeira e pode voltar. Toda alteração fica registrada na trilha de auditoria com autor, data e valores antes e depois.

## Entrar no sistema

1. Abra o endereço do SIGPAT no navegador.
2. Informe o e-mail (ou usuário) e a senha que o administrador cadastrou.
3. Esqueceu a senha? Use **Esqueci minha senha** — chega um link por e-mail, válido por tempo limitado.

Se o seu usuário estiver desativado, o acesso é recusado mesmo com a senha certa. Nesse caso procure quem administra o sistema na sua organização.

## O cabeçalho: onde você está trabalhando

No alto de toda tela aparece a **filial** e o **departamento** em que você está trabalhando. Não é enfeite: é o que o sistema usa para preencher sozinho os cadastros que você fizer.

- Quem atua em uma única filial e um único departamento vê apenas o nome escrito — não há o que escolher.
- Quem atende mais de uma área vê um seletor; basta clicar e trocar. A troca vale para as próximas telas e continua valendo no próximo acesso.
- Quem tem acesso geral vê a organização inteira nas opções.

Cadastrou um bem sem informar a filial? Ele entra na filial ativa. O mesmo vale para o departamento. Se você preencher esses campos à mão, o que você escreveu prevalece — desde que esteja dentro da sua área de atuação.

**As listas seguem a unidade do cabeçalho.** Bens móveis, frota, imóveis, almoxarifado, acessórios, componentes, empréstimos, devolução, saída de veículo e inventário mostram o que está na unidade ativa — é lá que a coisa está fisicamente.

> **Nota —** O filtro nunca é silencioso: cada tela mostra uma faixa dizendo **em qual unidade está procurando**, com o link **Ver toda a minha área** ao lado. Um clique, e você vê tudo o que o seu grupo alcança.

Pessoas não seguem a unidade: elas pertencem a um departamento, não a um endereço. E o cabeçalho nunca amplia o que você vê — quem decide isso é a abrangência do seu grupo.

## O painel

A primeira tela depois de entrar é o **Painel**. Ele reúne os números, os gráficos e as pendências do seu dia — o que antes ficava dividido entre duas telas agora está em uma só.

O painel já vem montado conforme o seu **perfil**: o Gestor de Patrimônio encontra movimentações, empréstimos atrasados, inventário e bens sem responsável; o Gestor de Frota, viagens atrasadas, documentos vencendo, consumo do mês e multas sem condutor; a Equipe de TI, licenças, garantias e a saúde do sistema; o Contador, a posição contábil e as baixas; a administração e o controle interno, o valor do patrimônio, as baixas e perdas e o ranking por setor. Quem está em mais de um perfil recebe a soma. Ninguém precisa configurar nada para começar a trabalhar.

Para deixá-lo do seu jeito, clique em **Personalizar**, no alto à direita:

- **Incluir** um cartão da lista de disponíveis — só aparecem os que o seu acesso alcança.
- **Remover** o que não interessa.
- **Mover** para cima ou para baixo, definindo a ordem.
- **Criar atalhos** para as telas que você mais usa; eles aparecem no cartão *Meus atalhos*.
- **Usar o painel do meu perfil**, quando quiser recomeçar do conjunto pronto.

> **Nota —** A personalização é **sua**: não muda o painel de mais ninguém. E os números respeitam a sua área de atuação — o painel nunca soma bens de uma filial que você não administra.

O painel se atualiza **sozinho**: quando alguém registra uma entrega, uma viagem ou uma baixa, os cartões que dependem disso se refazem em poucos segundos, sem recarregar a página. O indicador **Ao vivo** fica abaixo do título; se a conexão cair, aparece **Atualiza a cada minuto** e o painel continua se atualizando nesse ritmo até a conexão voltar.

**Modo TV:** o botão **Modo TV**, ao lado de Personalizar, abre o mesmo painel em tela cheia, sem menu, com letras grandes e os cartões trocando sozinhos a cada 20 segundos. As setas do teclado trocam a tela e a barra de espaço para o rodízio. Se a TV perder contato com o SIGPAT por mais de 3 minutos, aparece um aviso em vermelho dizendo desde quando os números podem estar desatualizados.

Para a **TV da portaria**, crie um usuário só para a TV e dê a ele o papel **Tela de painel (TV)**. Essa conta abre direto no modo TV, não entra nas outras telas e, de início, mostra só contagens (bens, situação, categoria e frota), sem nome de pessoa, tombamento ou valor. Para mudar os cartões, use o botão **Cartões** na própria TV. Não dê esse papel a uma pessoa: ela ficaria presa à TV. A sessão da TV vence em 7 dias, como a de todos; quando vencer, entre de novo.

> **Atenção —** O painel **não mostra a trilha de auditoria**. Ela contém dados pessoais e ferramenta de conferência, não informação de trabalho diário: fica em **Administração › Auditoria**, para quem tem permissão.

## O menu

No computador o menu fica à esquerda, dividido em seções que abrem e fecham (Patrimônio, Estoque, Operação, Pessoas, Contabilidade, Relatórios, Administração, Ajuda). O sistema lembra quais você deixou abertas. No celular o menu vira uma grade de atalhos.

O menu mostra apenas o que você pode usar. Some dali o que o seu grupo não alcança e o que pertence a módulo desligado — e a seção que fica sem nenhum item também some.

> **Nota —** Esconder não é só arrumação: digitar o endereço de uma tela que não é do seu acesso leva à mensagem **Esta tela não é do seu acesso**, com o nome da permissão que falta. Leve esse nome a quem administra — é uma marcação na tela de grupos.

Painel, manual, notificações, alertas e a segurança da sua conta são de todos, sem exigir permissão.

## Como as listas funcionam

Quase toda tela de listagem segue o mesmo padrão: campo de busca, filtros, paginação e um botão de novo cadastro. Os filtros ficam gravados no endereço da página — dá para salvar nos favoritos ou mandar o link pronto para um colega.

- A busca procura por nome, etiqueta, número de série e afins, conforme a tela.
- As listas nunca mostram itens desativados; para vê-los, use **Desativados** em Administração.
- As colunas de valor (preço, custo) só aparecem para quem tem permissão de ver valores.

---

# 2. Estrutura da organização

> Filiais em níveis, departamentos, locais, categorias e o catálogo padrão.

## A organização

Toda informação do SIGPAT pertence a uma organização. No cadastro dela vão o nome, o CNPJ, o tipo (igreja, escola, empresa, instituto, associação) e a **natureza jurídica**, que define qual plano de contas será instalado se a contabilidade for usada.

Em **Configurações › Organizações** o super-administrador cria e edita organizações. Uma instalação pode atender várias — os dados nunca se cruzam.

## Filiais em vários níveis

As unidades ficam em **Configurações › Locais**, e formam uma árvore de profundidade livre. A Matriz tem filiais; uma filial pode ter as suas próprias:

```
Matriz
├── Filial A
│   ├── Filial AA
│   └── Filial AB
└── Filial B
```

O campo **Tipo** de cada local diz o que ele é. Locais do tipo *filial* (e a raiz da árvore) são unidades de trabalho e aparecem no seletor do cabeçalho. Os demais — prédio, andar, sala, prateleira — descrevem onde o bem está fisicamente e não viram opção de trabalho.

> **Nota —** Quem responde por uma filial responde automaticamente pelas filiais abaixo dela. Dar acesso à Filial A alcança a AA e a AB sem precisar cadastrar cada uma.

## Departamentos

Departamentos são as áreas internas — Louvor, Mídia, Secretaria, TI, Manutenção, Ensino. Também aceitam hierarquia (um departamento pai). Ficam em **Configurações › Departamentos**.

Filial e departamento são coisas diferentes e se cruzam: o Ministério de Louvor da Filial B é a filial *Filial B* mais o departamento *Louvor*. É esse cruzamento que a abrangência dos grupos usa.

## Categorias, modelos, fabricantes e fornecedores

| Cadastro | Para que serve |
|---|---|
| Categorias | Agrupam os itens (Informática, Instrumentos, Mobiliário). Definem se a entrega exige termo de responsabilidade e ligam o item à conta contábil e ao índice de correção. |
| Modelos | O modelo de fábrica (Notebook Dell 3420). Diz se o item exige número de série e já traz categoria e fabricante. |
| Fabricantes | Marca, site, telefone de suporte e página de garantia. |
| Fornecedores | De quem se comprou: contato, CNPJ, telefone, endereço. |
| Status | As situações que um bem pode ter (Disponível, Em uso, Manutenção, Baixado), com cor e comportamento. |
| Depreciações | Tabelas de vida útil aplicadas aos modelos. |
| Campos personalizados | Campos extras seus, específicos da entidade. |

## Catálogo padrão

Em **Configurações › Catálogo padrão** o sistema instala de uma vez um conjunto pronto de categorias, status, fabricantes e modelos coerente com o tipo da sua entidade. É o caminho mais rápido para sair do zero.

> **Nota —** A instalação é idempotente: rodar de novo não duplica nada, apenas completa o que faltava.

---

# 3. Bens móveis

> Cadastro, etiquetas, folha de etiquetas, cadastro em campo, lote, importação e a ficha do bem.

## Cadastrar um bem

Em **Patrimônio › Bens móveis**, clique em **Novo**. Só dois campos são obrigatórios: a **etiqueta** (o número de patrimônio, único na organização) e o **nome**.

| Campo | Para que serve |
|---|---|
| Etiqueta | Número de patrimônio. É por ele que o bem é procurado, escaneado e conferido. |
| Nome | Como as pessoas chamam o bem. |
| Modelo / Fabricante | Puxam categoria e dados de fábrica; o modelo pode exigir número de série. |
| Número de série | Identificador do fabricante. |
| Status | Disponível, Em uso, Manutenção, Baixado — conforme os status cadastrados. |
| Local | Onde o bem está fisicamente (sala, prateleira). |
| Departamento | A área responsável por ele. |
| Compra | Fornecedor, nota fiscal, data e valor de aquisição, fim da garantia. |
| Contábeis | Conta, vida útil, valor residual e início da depreciação — aparecem só com o módulo contábil ligado. |

> **Nota —** Deixando local e departamento em branco, o bem entra na filial e no departamento do cabeçalho. É o caso normal do dia a dia.

## Cadastro em lote e importação

- **Bens móveis › Lote** — cadastra vários itens iguais de uma vez (dez cadeiras, vinte carteiras), gerando as etiquetas em sequência.
- **Administração › Importar** — sobe uma planilha (CSV ou XLSX), mostra a correspondência entre as colunas da planilha e os campos do sistema, exibe uma prévia e só grava depois da sua conferência.

No lote, o **local** e o **departamento** escolhidos valem para todas as unidades criadas — não é preciso ajustar uma a uma depois.

Quem já imprimiu as etiquetas pensa em **faixa**, não em quantidade. Marcando **Escolher a faixa**, preencha *Começar em* e *Terminar em*: a quantidade se ajusta sozinha e uma prévia mostra exatamente que números vão sair — por exemplo, `CAD-0001` até `CAD-0100`, 100 unidades — antes de gravar.

> **Nota —** O campo **Prefixo** pode ficar vazio: aí a etiqueta sai só com o número (`0001`). O padrão da entidade já vem preenchido — quem define qual é, e se existe, é **Configurações › Preferências › Numeração dos bens**.

> **Atenção —** Se a faixa pedida invadir uma série já usada, o cadastro é recusado dizendo quantos números estão ocupados e qual é o primeiro deles. Tombo nunca é reaproveitado, nem de bem desativado.

> **Atenção —** Antes de importar em massa, importe cinco linhas e confira o resultado. Corrigir a planilha é muito mais barato do que corrigir mil registros.

## Etiquetas, QR e código de barras

A ficha de cada bem tem **Etiqueta**: uma folha pronta para impressão com QR Code e código de barras. Lida pelo celular em **Operação › Escanear**, ela abre a ficha do bem na hora.

O uso do leitor de câmera exige que o sistema esteja publicado em HTTPS — os navegadores só liberam a câmera em conexão segura.

## Folha de etiquetas para inventariar o acervo

A etiqueta individual serve para repor uma que descolou. Para numerar um acervo inteiro ela é inviável — três mil bens seriam três mil impressões. Em **Bens móveis › Etiquetas** saem dezenas por folha A4, na ordem do tombo, prontas para destacar e colar numa passada só.

A tela tem duas abas, para as duas situações reais:

| Aba | Quando usar |
|---|---|
| De bens cadastrados | Os bens já existem no sistema. Escolha a faixa de tombo, o local, a categoria e o formato. Serve para reetiquetar e para repor plaqueta que descolou. |
| Bloco em branco | Os bens ainda **não** existem. Você informa prefixo (ou nenhum), de, até e dígitos, e sai uma folha só com a numeração — para colar em campo e cadastrar o bem ali mesmo. Números já em uso são pulados. |

- Formatos disponíveis: 24, 33 e 40 por folha (etiquetas adesivas comuns) e 10 por folha para bens grandes.
- Cada etiqueta traz o nome da entidade, o número de tombamento e — quando o bem já existe — o nome dele, com o QR apontando para a consulta pública da ficha.

> **Atenção —** Imprima em blocos de algumas centenas. Acima de 500 etiquetas o navegador engasga e a folha sai torta — o sistema avisa quando o filtro passa disso.

> **Nota —** Papel comum descola em área úmida. Para cozinha, banheiro e área externa, use etiqueta de vinil.

## Cadastro em campo, pelo celular

**Bens móveis › Cadastro em campo** é a tela de quem está de pé, no meio do salão, com o celular numa mão. Ela existe para a passada única: entra-se na sala uma vez, e sai de lá o bem numerado, descrito e fotografado.

A primeira pergunta da tela é **como você está trabalhando**, porque as duas situações são opostas e não se misturam:

| Modo | Quando | De onde vem o tombo |
|---|---|---|
| As etiquetas já estão coladas | Acervo etiquetado numa campanha anterior, reposição de plaqueta | **Ler** abre a câmera e lê o QR — ou digite o número |
| Estou colando agora | Primeiro inventário, com um bloco de etiquetas impresso na mão | Da faixa: a tela mostra em letra grande **qual etiqueta colar**. Não há o que ler — a etiqueta ainda não está no bem |

> **Nota —** O bloco em branco sai de **Bens móveis › Etiquetas**, na aba **Bloco em branco**. Use a mesma faixa nos dois lugares.

- **O que é** sugere os nomes que a entidade já usa, para o mesmo bem não entrar com cinco grafias diferentes.
- **Tirar foto** usa a câmera do aparelho; a imagem entra junto com o cadastro.
- Série, valor e observações ficam em **Mais detalhes** — em campo quase nunca são preenchidos.
- **Salvar e ir para o próximo** grava sem sair da tela e já deixa o cursor no primeiro campo que você realmente preenche. Categoria e modelo continuam escolhidos: numa sala inteira de cadeiras, repetir a escolha a cada item seria trabalho inventado.

**Onde os bens entram** — filial e departamento — também se escolhe uma vez e vale para a sessão inteira. Em branco, cai na unidade do cabeçalho.

> **Nota —** A faixa pula os números já usados e mostra quantos ainda restam no bloco. Quando acaba, diz para imprimir a próxima faixa em vez de repetir um tombo. Bem desativado continua ocupando o número dele.

> **Nota —** A filial, o departamento e a faixa ficam guardados no aparelho: fechando e voltando, o trabalho continua na mesma sala e no mesmo bloco. Você só escolhe outra filial se quiser mudar — nunca é possível cadastrar para fora da sua área de atuação.

> **Atenção —** Depósito e salão costumam não ter sinal. Sem rede, os cadastros ficam guardados no próprio aparelho e um aviso mostra quantos esperam envio — ao voltar a conexão, clique em **Enviar agora**. Não feche o navegador antes disso.

> **Nota —** Etiqueta repetida é recusada dizendo **qual** bem já usa aquele número — é o erro mais provável quando duas pessoas cadastram na mesma sala.

## A ficha do bem

A ficha reúne, em um só lugar, tudo o que aconteceu com o bem: dados de cadastro, quem está com ele, histórico de empréstimos e devoluções, movimentações, ordens de manutenção, componentes instalados, acessórios entregues, arquivos anexados e a trilha de auditoria daquele registro.

Nela também ficam as ações: editar, entregar, receber de volta, mandar para manutenção, transferir de local e desativar.

## Escolher um bem nas telas de operação

Onde é preciso apontar um bem — abrir manutenção, cadastrar um plano periódico, instalar um componente —, o campo funciona sempre do mesmo jeito:

- **Digite o número de patrimônio** e tecle Enter. É o caminho de quem está com o bem na mão.
- **Buscar** abre uma janela com busca por nome, número de série, categoria, local e situação.

> **Nota —** A busca começa pelos bens da **unidade que aparece no cabeçalho** — quem trabalha em uma filial procura o bem dela. Marque *procurar em toda a minha área* para ampliar.

## Desativar e restaurar

Bem quebrado, vendido ou doado não é apagado: é **desativado**. Ele sai das listas, continua em **Administração › Desativados** e pode ser restaurado a qualquer momento, com todo o histórico intacto.

> **Importante —** O banco de dados recusa exclusão física de registro. Nem o administrador consegue apagar o histórico — é assim de propósito.

---

# 4. Frota

> Veículos, saída e retorno, avaliação do condutor, abastecimento, pneus, seguro, peças e multas.

## Cadastrar o veículo

Em **Patrimônio › Frota › Novo**. O veículo é um bem patrimonial como qualquer outro: tem **número de patrimônio**, entra na conta contábil, deprecia e é corrigido pelos índices — a tabela FIPE, quando escolhida.

| Grupo | Campos |
|---|---|
| Identificação | Placa, etiqueta de patrimônio, Renavam, chassi, marca, modelo, ano de fabricação e do modelo, cor |
| Operação | Combustível, categoria, hodômetro atual, situação, se pode ser emprestado, categoria de CNH exigida |
| Consumo | Capacidade do tanque e consumo de referência (km/l) — base para comparar o consumo real |
| Documentos | Vencimento do CRLV e do seguro |
| Unidade | A filial dona do veículo — é o que permite dar a um grupo o controle da frota de uma filial só |
| Contábeis | Conta, data e valor de compra, valor justo, vida útil, valor residual |

## Saída do veículo

**Operação › Saída de veículo** registra a retirada. O sistema copia a CNH do condutor no momento da saída, para que o registro continue verdadeiro mesmo que a habilitação mude depois.

1. Escolha o veículo e o condutor.
2. Informe o **hodômetro de saída** — o sistema não aceita valor menor que o último conhecido.
3. Preencha origem, destino e o motivo da viagem.
4. Se quiser, registre nível do tanque, número de passageiros, previsão de retorno, observações e foto do veículo.

> **Atenção —** Um veículo só pode ter **uma viagem aberta por vez**. Enquanto não houver retorno, ele não sai de novo — a regra é garantida pelo próprio banco, não só pela tela.

## Retorno e avaliação do condutor

**Operação › Retorno de veículo** fecha a viagem. Informe o hodômetro de retorno, o destino realmente cumprido, o nível do tanque, avarias notadas e observações. A quilometragem rodada sai da diferença entre os dois hodômetros e o hodômetro do veículo é atualizado.

No mesmo momento entra a **avaliação do condutor**: uma nota e um comentário sobre a condução, a devolução e o estado em que o veículo voltou. Em **Frota › Condutores** as notas viram um quadro de desempenho por pessoa — média, número de viagens, quilometragem rodada e ocorrências.

## Abastecimentos e consumo

Cada abastecimento registra hodômetro, litros, preço por litro e posto; o total é calculado. Com dois abastecimentos o sistema já calcula o **consumo real em km/l** e compara com o consumo de referência do veículo.

> **Nota —** Consumo muito abaixo do esperado costuma indicar problema mecânico, pneu murcho ou abastecimento não lançado. Vale investigar.

## Manutenção, peças, pneus, seguro, multas e documentos

A ficha do veículo se divide em abas, cada uma com o seu histórico completo:

| Aba | O que se registra |
|---|---|
| Viagens | Todas as saídas e retornos, com quilometragem, motivo e avaliação |
| Abastecimentos | Litros, preço, posto e consumo apurado |
| Manutenção | Ordens preventivas e corretivas, oficina, custo e situação |
| Peças e óleo | Descrição, código, marca, quantidade, custo, fornecedor, garantia e **a próxima troca** (por data ou por quilometragem) |
| Pneus | Posição no veículo, marca, medida, série, sulco, custo, instalação e remoção, vida útil em km |
| Seguro | Seguradora, apólice, corretor, vigência, prêmio, franquia, coberturas e telefone da assistência |
| Multas | Auto de infração, data, local, valor, pontos, vencimento, pagamento e indicação do condutor |
| Documentos | CRLV, licenciamento, laudos — número, validade, valor e arquivo |

Peças e pneus com próxima troca marcada aparecem como **trocas pendentes** no painel da frota assim que a data chega ou a quilometragem se aproxima.

## Custo total do veículo

O painel de cada veículo soma tudo o que ele consumiu — combustível, manutenção, peças, pneus, seguro e multas — e mostra o custo por quilômetro rodado. É o número que responde se vale a pena manter o veículo na frota.

---

# 5. Imóveis, licenças, rede e kits

> Bens imóveis, softwares com assentos, o acesso de rede aos equipamentos e conjuntos que saem juntos.

## Bens imóveis

**Patrimônio › Bens imóveis** guarda terrenos, templos, salões e prédios: matrícula, cartório, área do terreno e construída, endereço, IPTU, valor venal, data e valor de aquisição, benfeitorias e documentos digitalizados.

Imóveis também entram na contabilidade. Terreno não deprecia; edificação deprecia — o plano de contas já separa os dois.

Quando o imóvel é **alugado ou cedido**, o cadastro guarda o contrato: locador e contato, início e fim, valor do aluguel, dia do vencimento e índice de reajuste.

> **Atenção —** O fim do contrato vira **alerta 60 dias antes** — prazo com que se renegocia um aluguel sem pressa. Contrato já vencido aparece em vermelho na central de alertas e no painel.

## Licenças de software

Em **Patrimônio › Licenças** cada licença tem um número de **assentos**. Ao atribuir a licença a uma pessoa ou a um computador, um assento é consumido; ao liberar, ele volta.

O relatório de conformidade mostra assentos usados contra o total e o vencimento de cada licença — é a resposta rápida para "estamos usando mais do que compramos?".

## Rede: como chegar a cada equipamento

Switch, roteador, firewall e servidor são bens como os outros, com uma ficha a mais: o **perfil de rede**. Ele diz como o técnico chega ao equipamento — plataforma, endereço de gerência, protocolo (SSH, Telnet ou cabo serial) e porta, usuário de login, host intermediário quando só se alcança passando por outro, e a impressão digital da chave do host.

> **Importante —** **A senha não fica no SIGPAT.** Ela mora no cofre do computador do técnico (o app SIGPAT Rede). O perfil guarda só o **nome da entrada no cofre**, quem responde por ela e quando foi trocada. Credencial sem troca há mais de 180 dias aparece marcada em **Patrimônio › Rede**.

1. Abra a ficha do bem e, no quadro **Rede**, use **Cadastrar perfil de rede**.
2. Escolha a plataforma e o protocolo e informe o endereço. A porta em branco vira 22 no SSH e 23 no Telnet; na serial, o endereço é a porta do computador (COM3).
3. Marque **Só consulta** nos equipamentos em que o terminal não deve enviar alteração.

Para muitos de uma vez, use **Patrimônio › Rede › Importar**. Entram planilha CSV, lista em texto (um endereço por linha, com o tombamento ao lado), JSON, o arquivo de configuração do SSH e o arquivo de dispositivos do NetAdminDesk exportado sem senhas. Cada linha precisa achar um bem já cadastrado — pelo tombamento, pelo endereço ou pelo nome exato — e a prévia mostra, antes de gravar, o que acontece com cada uma.

- Endereço que já é de outro bem não entra: o mesmo IP em dois bens é sempre erro de cadastro.
- Bem que já tem perfil só é alterado se você marcar **Atualizar**; e o que o arquivo não traz (a credencial, por exemplo) fica como estava.
- Coluna de senha, chave ou comunidade SNMP é descartada sem ser lida, e a prévia diz qual foi.
- Como em todo o sistema, você só cadastra perfil em bem da sua área; bem de outra área aparece como **Bem de outra área** e fica de fora.

Na tela **Rede**, o botão **Ferramentas** abre a **calculadora de sub-rede** — aceita 10.0.5.17/26, a máscara (255.255.255.192) ou o wildcard de ACL (0.0.0.63); mostra rede, broadcast, faixa de hosts e o tipo do endereço; divide a rede em sub-redes e diz o menor prefixo para uma quantidade de hosts — e o **conversor de MAC**, que escreve o endereço no formato de cada fabricante e acha os MACs no texto colado de uma tabela MAC ou ARP. Nada ali é gravado; o endereço da página pode ser enviado a um colega com o cálculo pronto.

O botão **Guia de consulta** reúne centenas de comandos de Linux e de bancos de dados (MySQL, MariaDB e PostgreSQL): o comando, para que serve, as opções, exemplos, onde digitar e quem pode. Escreva o que você quer fazer, do seu jeito — a busca entende "reiniciar", "reiniciando" e "reboot", apelidos como "postgres" e pequenos erros de digitação. Cada comando traz o **risco**: Consulta (só mostra), Alteração, Perigoso (pode parar um serviço ou apagar dados) e Crítico (pode destruir dados ou derrubar o equipamento).

O guia também traz os equipamentos de rede: **Cisco** (IOS e linha Small Business), **HPE Aruba** (ArubaOS-Switch e AOS-CX), **Huawei**, **Intelbras**, **TP-Link**, **MikroTik**, **Fortinet** e **pfSense**. Todas têm o mesmo núcleo — ver as portas, criar VLAN, porta de acesso e tronco, PoE, achar um MAC, salvar e fazer backup —, e o botão **Redes por plataforma** mostra esse núcleo numa tabela, com o comando de cada fabricante lado a lado. Onde aparece um traço, a plataforma não faz aquilo pela linha de comando: passe o mouse para ver o motivo e onde se faz pela tela web. Cada comando diz **a base** dele (o manual do fabricante, ou a versão que pede cuidado); antes de usar num equipamento, confira o modelo e a versão.

O guia de consulta é a parte de busca do **Manual de TI**, que tem mais duas: os **Guias**, textos curtos para aprender um assunto (primeiros passos com SSH e console, VLAN e tronco, PoE, Linux, bancos de dados, o que fazer quando um equipamento não responde, glossário), e os **Roteiros**, o passo a passo de uma tarefa na sintaxe de cada equipamento — passar uma porta para outra VLAN, reiniciar uma câmera pelo PoE, salvar e copiar a configuração, checar um servidor Linux. Cada tarefa aparece uma vez, com as plataformas que a têm. O roteiro de **mudança** (que altera o equipamento) vem marcado: leia os passos antes, tenha um caminho de volta pelo console e salve só depois de conferir. Guias e roteiros também se marcam como conferidos pela equipe.

> **Nota —** Todo comando nasce **Requer conferência**: o conteúdo foi traduzido e ninguém da sua equipe o testou ainda. Quem testou num equipamento abre o comando e clica em **Marcar como conferido** — fica registrado quem conferiu, quando e onde. Se o comando mudar numa atualização do sistema, ele volta a pedir conferência sozinho.

O terminal fica no app **SIGPAT Rede**, instalado no computador do técnico. Ele entra com o login do SIGPAT e o **código do aplicativo autenticador** — sem o autenticador ativo em **Configurações › Segurança da conta**, o app não entra. Cada computador recebe um acesso próprio e vê só os equipamentos da área da pessoa; o que está fora da área de alteração vem como somente leitura. O app devolve ao SIGPAT os comandos executados (com as senhas mascaradas e sem a saída), as cópias de configuração e os diagnósticos.

> **Nota —** Perdeu o notebook ou trocou de computador? Em **Configurações › Segurança da conta**, no quadro **Computadores com o SIGPAT Rede**, clique em **Desconectar**: o acesso daquele computador deixa de funcionar na hora. Quem gere a rede vê e desconecta os computadores de toda a equipe em **Patrimônio › Rede › Computadores**.

## Kits

Kit é um conjunto que anda junto: o kit de som (mesa, dois microfones, cabos), o kit de transmissão (câmera, tripé, cartão). Monte o kit uma vez e empreste o conjunto inteiro em uma operação só.

> **Nota —** O kit não substitui o cadastro dos itens: cada peça continua com a sua etiqueta e o seu histórico próprio.

---

# 6. Estoque

> Almoxarifado por quantidade, acessórios e componentes.

## Almoxarifado

O almoxarifado controla o que se conta por quantidade e acaba: papel, café, material de limpeza, pilhas, cabos. Cada item tem unidade, saldo e **estoque mínimo**.

As saídas dão baixa no saldo e ficam registradas com quem retirou e para quê. Quando o saldo chega ao mínimo, o item aparece no relatório de estoque baixo e na central de alertas.

> **Nota —** A regra prática: se o item tem número de série e volta, é bem móvel; se some no uso e se conta em unidades, é almoxarifado.

Itens de almoxarifado e acessórios que fazem parte de um **kit** saem do estoque junto com o conjunto: o consumível é baixado e o acessório fica registrado como entregue, voltando na devolução do kit. Sem saldo para todos os itens, o kit não sai — o conjunto sai inteiro ou não sai.

## Acessórios

Acessórios são itens que se entregam a pessoas mas não recebem etiqueta individual — mouses, teclados, fones, carregadores. Você controla a quantidade total e a quem cada unidade foi entregue.

## Componentes

Componentes são peças que ficam **dentro** de um bem: memória, disco, placa de vídeo. Ao instalar um componente em um bem, ele passa a constar na ficha daquele bem; ao remover, volta ao estoque.

---

# 7. Operação do dia a dia

> Empréstimos, agenda, movimentações, manutenção, solicitações, terminal e inventário.

## Empréstimos (entrega e devolução)

**Operação › Empréstimos** registra a entrega de um bem a uma pessoa e a devolução. Na entrega informa-se o responsável, a data prevista de devolução e observações; na devolução, o estado em que o bem voltou.

A lista mostra o que está na **unidade do cabeçalho** — é dali que o bem sai. Para atender outra unidade, troque no cabeçalho ou clique em **Ver toda a minha área**.

Se a categoria do bem exigir **termo de responsabilidade**, o sistema gera o termo em PDF e o envia para aceite. O termo aceito fica guardado com data, hora e IP de quem assinou.

Empréstimos vencidos aparecem na central de alertas e podem gerar aviso por e-mail, se a rotina de alertas estiver configurada.

## Agenda e reservas

**Operação › Agenda** reserva um bem, um kit, um acessório ou uma sala para um período. Serve ao caso clássico da igreja e da escola: o kit de som do culto de domingo, o projetor da aula de terça, o salão para o evento do mês.

| Situação | O que significa |
|---|---|
| Solicitada | Pedido feito, aguardando confirmação |
| Fila | O período já estava ocupado; a reserva espera a vaga |
| Confirmada | Aprovada — o período está garantido |
| Em uso | O item foi retirado |
| Concluída | Devolvido, período encerrado |
| Cancelada / Recusada | Não vai acontecer; o período volta a ficar livre |

Ao cancelar ou concluir uma reserva, a primeira da fila daquele item é promovida automaticamente para solicitada.

> **Nota —** Quem estava na fila **recebe um aviso** assim que a reserva é promovida — a notificação aparece no sino do topo, com o item e o horário.

## Movimentações

**Operação › Movimentações** é o livro de entradas, saídas, transferências e baixas. Toda transferência entre locais ou departamentos passa por aqui e fica registrada com origem, destino, data e responsável.

## Manutenção

Abra uma ordem em **Operação › Manutenção › Nova**: tipo (preventiva, corretiva, garantia), bem ou veículo, fornecedor/oficina, datas de início e conclusão, custo e descrição do serviço.

Para escolher o bem, **digite o número de patrimônio** e tecle Enter. Sem o número em mãos, use o botão **Buscar**: abre uma janela com busca por nome, série, categoria, local e situação. A busca começa pela **unidade que está no cabeçalho** — há uma opção para ampliar a toda a sua área.

## Manutenção periódica

Alguns bens precisam de cuidado de tempos em tempos: limpeza dos filtros do ar-condicionado a cada seis meses, revisão do compressor todo ano, limpeza da mesa de som a cada três meses. Isso se cadastra **na ficha do bem**, na seção **Manutenção periódica**.

Um mesmo bem pode ter **quantos planos precisar** — cada um com o seu tipo e o seu intervalo. É o que distingue a limpeza semestral da revisão anual do mesmo aparelho.

1. Abra a ficha do bem e vá até **Manutenção periódica**.
2. Escreva o que será feito (ex.: *Limpeza dos filtros*) e escolha o **tipo**.
3. Informe o intervalo: a cada quantos **meses**, dias, quilômetros ou horas de uso. Os atalhos *Mensal*, *Trimestral*, *Semestral* e *Anual* preenchem de uma vez.
4. Se quiser, informe a data da primeira vez; em branco, ela conta a partir de hoje.

- Quando a data chega, o plano aparece na **central de alertas** e no painel.
- Feita a manutenção, clique em **Feita**: o sistema registra uma ordem concluída e já agenda a próxima.
- Meses são somados como meses — de 31 de janeiro, seis meses depois é 31 de julho, e um mês depois é 28 de fevereiro.

**Manutenção › Preventiva** reúne os planos de todos os bens em uma lista só, útil para conferir o que vence no mês.

## Solicitações

Em **Operação › Solicitações** qualquer pessoa pede um item, informando quantidade e motivo. Quem tem permissão aprova ou recusa, e o pedido aprovado vira entrega ou compra.

## Terminal e escanear

- **Terminal** — tela de balcão: digita-se ou lê-se a etiqueta e a entrega/devolução é feita em sequência, sem sair da tela. Feito para o almoxarife atendendo fila.
- **Escanear** — usa a câmera do celular para ler QR Code ou código de barras e abrir a ficha do bem. Requer HTTPS.

## Inventário

O inventário é a conferência física do patrimônio. Em **Operação › Inventário** abre-se uma **sessão de contagem** delimitando o que será conferido (uma filial, um local, uma categoria).

1. Crie a sessão e defina o recorte a conferir — a lista de locais traz os da **unidade que está no cabeçalho**; troque a unidade para contar outra.
2. Em campo, pelo celular, leia as etiquetas — cada leitura marca o bem como encontrado.
3. Acompanhe o andamento: encontrados, pendentes e itens achados fora do lugar.
4. Ao encerrar, o sistema apresenta as divergências para conciliação.

> **Nota —** Divergência não é erro de quem contou: é informação. O relatório final mostra o que não foi encontrado e o que apareceu em local diferente do cadastrado.

---

# 8. Pessoas

> Cadastro de pessoas, tipos próprios da entidade e habilitação de condutor.

## Cadastrar pessoas

**Pessoas** guarda quem se relaciona com o patrimônio: quem recebe bens, quem dirige, quem responde por um departamento. Nome e tipo são obrigatórios; CPF, RG, matrícula, e-mail, telefone, departamento e observações são opcionais.

Pessoa não é o mesmo que usuário. Pessoa é quem aparece nos empréstimos e nas viagens; usuário é quem entra no sistema. A mesma pessoa pode ser as duas coisas, ou apenas uma.

## Tipos de pessoa

O tipo de pessoa é **cadastrável**: cada entidade usa os seus. A igreja cadastra pastor, diácono, presbítero, líder de célula, líder de louvor, líder de mídia, obreiro, membro; a escola cadastra professor, coordenador, aluno, responsável; a empresa cadastra colaborador, terceirizado, estagiário.

Os tipos ficam em **Configurações › Listas do sistema**, no domínio *Tipo de pessoa*. Ver o capítulo de administração.

## Habilitação (condutores)

Quem dirige veículos da frota tem, no cadastro, o número da **CNH**, a categoria e a validade. Na saída do veículo esses dados são copiados para a viagem, e o sistema confere a categoria exigida pelo veículo.

> **Atenção —** CNH vencida aparece na central de alertas. Mantenha a validade em dia no cadastro.

---

# 9. Contabilidade do patrimônio

> Plano de contas, índices, depreciação, fechamento mensal e prestação de contas.

## Ligar o módulo

A contabilidade é **opcional**. Quem só quer saber onde estão as coisas não precisa dela. Para ligar, vá em **Configurações › Preferências** e marque o módulo contábil; a seção Contabilidade passa a aparecer no menu e os campos contábeis surgem nos cadastros de bens.

> **Nota —** Desligar o módulo depois não apaga nada: os lançamentos ficam guardados e voltam a aparecer quando o módulo for religado.

## Plano de contas

O plano de contas é instalado conforme a **natureza jurídica** da organização, escolhida no cadastro da entidade. Há dois modelos prontos: um para **empresas** e outro para **entidades sem fins lucrativos** (igrejas, institutos, associações), que seguem convenções contábeis diferentes.

Cada conta traz código, nome, grupo, natureza, se é analítica, a taxa anual de depreciação, se deprecia e qual índice a corrige. Exemplo de contas do imobilizado: terrenos, edificações, móveis e utensílios, máquinas e equipamentos, equipamentos de informática, veículos, instrumentos musicais.

Em **Contabilidade › Plano de contas** você revisa e ajusta as contas. Mudar a natureza jurídica da entidade realinha os nomes padrão sem mexer no que você personalizou.

## Ligar os bens às contas

Um bem chega à conta contábil por dois caminhos: pela **categoria** (todo instrumento musical vai para a conta de instrumentos) ou diretamente no cadastro do bem. A categoria é o caminho recomendado — configura-se uma vez e vale para todos.

O painel contábil lista as **pendências**: bens sem conta, sem valor de aquisição ou sem início de depreciação. É a lista de trabalho antes do primeiro fechamento.

## Índices econômicos

Em **Contabilidade › Índices** ficam os índices usados para atualizar valores: IPCA, IGP-M, INCC, INPC e FIPE. Cada um recebe o percentual de cada mês (competência), lançado manualmente ou importado.

O índice aplicado a um bem vem da categoria; se ela não tiver índice, vem da conta contábil. Assim é possível corrigir veículo pela FIPE, imóvel pelo INCC e o restante pelo IPCA — cada tipo de bem pelo índice que faz sentido para ele.

## Fechamento de competência

**Contabilidade › Fechamento** apura um mês. Para cada bem o sistema calcula a **depreciação linear** do período — a partir do valor de aquisição, da vida útil, do valor residual e da data de início — e a **correção pelo índice**, composta mês a mês.

O resultado guarda dois valores diferentes para o mesmo bem, e a distinção é importante:

| Valor | O que é | Onde usar |
|---|---|---|
| Valor contábil | Custo de aquisição menos a depreciação acumulada | Balanço, prestação de contas, obrigações legais |
| Valor atualizado | O mesmo valor corrigido pelos índices | Gestão, seguro, decisão de renovação, valor de reposição |

> **Importante —** A Lei 11.638/07 proíbe reavaliação espontânea de ativos na escrituração. Por isso a correção pelos índices é **gerencial** e fica separada: ela informa a gestão, não substitui o valor contábil nos livros.

Refazer o fechamento de um mês já apurado é permitido e recalcula os valores — útil quando um índice é publicado depois ou um bem entra com atraso.

## Relatórios e prestação de contas

**Contabilidade › Relatório de valores** apresenta a posição do imobilizado por conta, grupo, filial ou departamento, no período que você escolher: **mensal, bimestral, semestral ou anual**.

**Contabilidade › Prestação de contas** monta o documento para a assembleia, o conselho fiscal ou a diretoria: saldo inicial, aquisições, baixas, depreciação do período e saldo final, com o detalhamento por conta.

> **Nota —** Para entidades sem fins lucrativos, é esse relatório que acompanha a prestação de contas anual aos associados e aos órgãos que exigem comprovação do patrimônio.

---

# 10. Relatórios e auditoria

> Catálogo de relatórios, construtor, analytics, trilha de auditoria e alertas.

## Catálogo de relatórios

**Relatórios** traz relatórios prontos, todos exportáveis em **CSV**, **XLSX** e **PDF** (impressão):

| Relatório | Responde |
|---|---|
| Inventário geral | Todos os bens com status e localização |
| Ativos por pessoa | O que cada pessoa tem sob guarda |
| Empréstimos por pessoa | O que está emprestado, desde quando e até quando |
| Almoxarifado — estoque baixo | O que está no mínimo ou abaixo dele |
| Licenças — conformidade | Assentos usados contra comprados e vencimentos |
| Manutenções | Ordens, situação e custos |
| Auditoria | Os últimos eventos da trilha |

Precisa de um recorte que não está na lista? **Relatórios › Construtor** monta o seu: escolha as colunas, os filtros e a ordenação, e exporte.

## Indicadores no painel

Os gráficos deixaram de ter tela própria: viraram **cartões do painel**, onde cada pessoa escolhe se quer vê-los. Bens por categoria, bens por situação, movimentações por mês e valores estão em **Painel › Personalizar**.

## Trilha de auditoria

Toda criação, alteração e desativação é registrada por gatilhos no banco de dados — não pelo programa. O registro guarda a tabela, o registro afetado, a ação, o autor, a data, o IP e os valores **antes e depois**.

A trilha fica em **Administração › Auditoria**, e exige permissão própria — enxergar um bem não dá direito de ver quem mexeu nele, de qual endereço e a que horas. Ela respeita a sua área de atuação: você vê os eventos dos registros que alcança, e não os das outras filiais.

A tela filtra por ação, assunto, pessoa e período, e cada evento tem um **detalhe** que mostra o valor antes e depois de cada campo alterado.

> **Importante —** A trilha guarda **dados pessoais**. Documento, RG, e-mail, telefone e habilitação aparecem mascarados; senhas, segredos de duas etapas e assinaturas nunca são exibidos. E **a sua consulta é registrada**, com data, hora e endereço de origem — quem olha também fica olhado. É o que a LGPD pede de quem guarda dado de terceiro.

> **Importante —** A trilha é somente-inclusão: não existe tela, permissão ou comando que altere ou apague um evento já gravado.

## Alertas e notificações

A **central de alertas** reúne o que precisa de atenção: garantia vencendo, empréstimo atrasado, estoque no mínimo, manutenção preventiva na data, CRLV e seguro vencendo, CNH vencida, trocas de peça e pneu pendentes.

Com o envio de e-mail configurado, a rotina diária manda esses avisos para os responsáveis. Ver **Configurações › Rotinas & Integrações**.

---

# 11. Usuários, grupos e acesso

> Quem entra, o que pode fazer e até onde enxerga — permissões, abrangência e contexto.

## As três perguntas do controle de acesso

O acesso no SIGPAT responde a três perguntas independentes. Confundi-las é a causa mais comum de "não estou vendo o que deveria":

| Pergunta | Quem responde | Onde se configura |
|---|---|---|
| O que a pessoa pode fazer? | As **permissões** do grupo | Configurações › Papéis e permissões |
| Sobre o que ela pode fazer isso? | A **abrangência** do grupo | Na tela do grupo, aba de áreas |
| Onde ela está trabalhando agora? | O **contexto** | Seletor no cabeçalho |

> **Atenção —** Permissão sem abrangência não serve de nada, e abrangência sem permissão também não. As duas precisam concordar. O contexto é só conveniência — ele preenche formulários, não restringe nada.

## Usuários

Em **Configurações › Usuários** cadastram-se quem entra no sistema: nome, e-mail, usuário, senha e os grupos a que pertence. Um usuário pode estar em mais de um grupo — nesse caso ele soma as permissões e soma as áreas de todos eles.

Usuário que sai da entidade é **desativado**, nunca apagado: o histórico do que ele fez precisa continuar apontando para alguém.

## Verificação em duas etapas

Em **Configurações › Segurança da conta** cada pessoa liga a verificação em duas etapas da sua própria conta. Ligada, a entrada passa a pedir um código de seis dígitos gerado no celular, além da senha.

1. Clique em **Ativar verificação**.
2. Leia o QR Code no aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy, 1Password e similares). Se a câmera não ajudar, digite a chave mostrada ao lado.
3. Digite o código que apareceu no aplicativo para confirmar.
4. **Guarde os dez códigos de recuperação** que aparecem em seguida, fora do celular. Eles não são mostrados outra vez.

Perdeu o celular? Entre com um dos códigos de recuperação no lugar do código de seis dígitos. Cada código vale **uma única vez**; quando estiverem acabando, gere um lote novo na mesma tela.

Para desligar, informe a senha atual — sem isso, quem sentasse na sua máquina com a sessão aberta desligaria a proteção.

> **Atenção —** Se o código for recusado repetidamente, confira a **hora do celular**: o código muda a cada 30 segundos e depende do relógio estar certo.

## Grupos e permissões

Grupo (ou papel) é um conjunto de permissões. O sistema já vem com seis: **Super-Admin**, **Administrador**, **Gestor de Patrimônio**, **Operador**, **Colaborador** e **Auditor**. Você pode criar quantos quiser — Frota da Sede, Louvor Filial B, Secretaria Escolar.

Cada permissão é um par **recurso : ação**. Os recursos vão de bens, veículos, imóveis, kits, licenças e pessoas até usuários, papéis, auditoria e contabilidade. As ações são ver, criar, alterar, desativar, restaurar, entregar, receber, exportar, conferir e administrar.

Na tela do grupo, a matriz de permissões cruza recursos e ações; marque o que aquele grupo pode fazer.

## Abrangência: até onde o grupo enxerga

Na mesma tela do grupo você cadastra as **áreas de atuação**. Cada área é um recorte com até quatro dimensões, todas opcionais:

- **Filial** — a unidade e tudo o que estiver abaixo dela na árvore.
- **Departamento** — o setor e os seus subordinados.
- **Empresa** — a pessoa jurídica proprietária, quando a entidade separa por CNPJ.
- **Categoria** — o tipo de bem (instrumentos, informática, veículos).
- **Somente leitura** — o grupo acompanha aquela área, mas não altera nada nela.

Dentro de um recorte as dimensões **se somam**: filial B + departamento Louvor + categoria Instrumentos significa "os instrumentos do louvor na filial B". Entre recortes vale a **união**: acrescentar um segundo recorte amplia o alcance do grupo.

> **Nota —** Grupo **sem nenhuma área cadastrada enxerga a organização inteira**. É o comportamento de acesso geral — e é o padrão de quem nunca mexeu nessa tela.

## Um grupo para uma rede inteira

Uma rede com dezenas de congregações não precisa de um grupo *Louvor* para cada uma. Crie **um** grupo por função — Ministério de Louvor, Mídia, Almoxarifado — e, ao cadastrar o usuário, informe a **unidade** dele.

O grupo diz o **assunto** (o louvor responde pelos instrumentos do departamento de louvor); o vínculo do usuário diz a **igreja**. O líder de louvor de Manaus e o de Recife usam o mesmo grupo e não enxergam nada um do outro.

> **Nota —** A unidade do vínculo **estreita**, nunca alarga: se o grupo já é limitado a uma filial, apontar o usuário para outra não lhe dá acesso a ela — nesse caso ele não enxerga nada, que é a saída segura de um cadastro torto.

## Exemplos práticos

| Precisa de | Permissões | Áreas |
|---|---|---|
| Grupo que só cuida dos veículos da Sede | veículo: ver, criar, alterar, saída, retorno | Uma área: filial **Sede** |
| Ministério de Louvor da Filial B, responsável pelos instrumentos, cabos e microfones | bem: ver, criar, alterar; empréstimo: entregar e receber | Uma área: filial **Filial B** + departamento **Louvor** + categoria **Instrumentos** |
| Coordenador que opera a Filial A e acompanha a Filial B | as permissões de operação | Duas áreas: **Filial A**; e **Filial B** marcada como somente leitura |
| Responsável pela Filial A e por tudo abaixo dela (AA e AB) | as permissões da função | Uma área: filial **Filial A** — as filhas entram sozinhas |
| Auditor da entidade inteira | ver, exportar, conferir | Nenhuma área (acesso geral) |
| Rede com 90 congregações, um grupo de louvor para todas | bem: ver, criar, alterar; empréstimo | Uma área no grupo: departamento **Louvor** + categoria **Instrumentos**; a igreja vem do **vínculo de cada usuário** |

## Contexto de trabalho

O seletor do cabeçalho diz **onde a pessoa está trabalhando agora**. Ele só oferece filiais e departamentos dentro da abrangência do grupo — e o sistema confere isso de novo a cada gravação, então não adianta forçar.

Quem tem uma única filial e um único departamento não vê seletor nenhum: o contexto é o que ele tem, e pronto.

Serve para preencher: o bem cadastrado herda a filial e o departamento ativos. Não serve para esconder: as listas continuam mostrando tudo o que a abrangência alcança.

## Quando alguém não vê o que deveria

1. Confira o **grupo** da pessoa em Configurações › Usuários.
2. Na tela do grupo, veja se a **permissão** daquele recurso e daquela ação está marcada.
3. Veja as **áreas** do grupo: a filial, o departamento ou a categoria do registro está dentro de alguma delas?
4. Se a área existe mas nada pode ser alterado, confira se ela não está marcada como **somente leitura**.
5. Se tudo parece certo e ainda assim falta acesso, verifique se o registro tem filial e departamento preenchidos — registro sem área não é alcançado por recorte nenhum.

---

# 12. Administração

> Preferências, identidade visual, listas do sistema, termos, backups, rotinas e lixeira.

## Preferências

**Configurações › Preferências** define o comportamento geral: exibir ou esconder valores nas listas, confirmação em duas etapas, resumo de pendências por e-mail, módulo contábil e a **numeração dos bens**.

Em **Numeração dos bens** ficam três escolhas, que valem sempre que o sistema gera um tombo sozinho — no cadastro, no lote e na folha de etiquetas:

| Escolha | O que muda |
|---|---|
| Usar prefixo antes do número | Marcado, a etiqueta sai `SIGPAT-0001`. **Desmarcado, sai só o número: `0001`** — é como muita entidade tomba, e nada obriga a usar sigla. |
| Prefixo | A sigla da casa. Fica guardada mesmo com a opção desligada, para quem religar não precisar lembrar qual era. |
| Dígitos do número | Quantas casas, com zeros à esquerda. Quatro dígitos vão até 9999; acervo maior pede seis. |

> **Atenção —** Mudar a numeração vale para os **próximos** números. As etiquetas já emitidas continuam como estão — tombo não se reescreve, é ele que liga a plaqueta na parede ao registro no sistema.

> **Nota —** As duas séries convivem sem se misturar: `0001` e `CAD-0001` são bens diferentes, e cada faixa só enxerga a sua. Uma entidade que trocou de padrão no meio do caminho não perde a numeração antiga.

## Faixa de tombamento por unidade

Numa rede, a numeração é **uma só** para a entidade inteira e é o próprio número que diz de quem é o bem: a primeira filial tomba de 1 a 9.999, a segunda de 10.000 a 19.999, e assim por diante. Sem os blocos, duas unidades numerando ao mesmo tempo brigariam pelo mesmo número — e tombo repetido é o defeito que nenhum inventário perdoa.

A grade fica em **Configurações › Numeração dos bens**: uma linha por unidade, com **De** e **Até**. Cada linha mostra quantos números do bloco já foram gastos e qual é o próximo.

- Unidade **sem faixa** segue a sequência geral da entidade — e essa sequência **pula os blocos reservados**, para nunca entrar no número de quem tem bloco.
- O bloco de uma filial vale também para as **salas abaixo dela**: não é preciso configurar sala a sala.
- As faixas **não podem se cruzar**. Ao salvar, o sistema recusa nomeando as duas unidades que bateram.
- Quando o bloco de uma unidade acaba, o cadastro **para** e diz qual unidade ampliar — seguir numerando invadiria em silêncio a faixa da vizinha.
- No cadastro em lote, se não couberem todas as unidades no que resta do bloco, o sistema avisa quantos números ainda cabem antes de gravar.

> **Nota —** O gasto do bloco é contado pelo **número da etiqueta**, não pelo local de hoje: bem transferido de filial mantém o tombo de origem, e o número não volta para ninguém. O tombo conta de onde o bem entrou, não onde ele está.

> **Atenção —** Mudar a grade vale para os **próximos** números. Os bens já tombados ficam com o número que receberam.

## Identidade visual

**Configurações › Identidade visual** aceita o logotipo da entidade e a cor principal, aplicados nas telas, nos relatórios em PDF e nos termos de responsabilidade.

## Segurança da conta

**Configurações › Segurança da conta** é da sua própria conta, não das dos outros: é onde se liga a verificação em duas etapas e se geram os códigos de recuperação. O passo a passo está no capítulo de acessos.

## Nomes dos menus

Em **Configurações › Nomes dos menus** você troca o nome de qualquer item ou seção do menu lateral pelo vocabulário da sua entidade. A igreja chama de *Ministérios* o que a escola chama de *Departamentos*; *Bens móveis* pode virar *Acervo*, *Frota* pode virar *Veículos da Casa*.

1. Abra **Configurações › Nomes dos menus**.
2. Cada linha mostra o nome de fábrica à esquerda e um campo à direita. Escreva o nome que a sua entidade usa.
3. Clique em **Salvar nomes**. O menu muda na hora, para todos os usuários da organização.

- Campo em branco volta ao nome padrão — é como se desfaz uma troca sem precisar lembrar o texto original.
- **Restaurar todos os nomes padrão** desfaz tudo de uma vez.
- O limite é de 32 caracteres: o nome precisa caber na barra lateral e no menu do celular.

> **Nota —** Renomear muda **só o que aparece no menu**. Os endereços das telas continuam os mesmos, então links salvos nos favoritos seguem funcionando, e o manual continua se referindo aos nomes de fábrica.

## Listas do sistema

**Configurações › Listas do sistema** é onde toda classificação do SIGPAT é cadastrada. Não existe lista fixa no código: tipo de pessoa, tipo de local, tipo de movimentação, tipo de manutenção, combustível, categoria de veículo, situação do veículo, tipo de documento, posição de pneu e outras — todas se editam aqui.

- Cada item tem **rótulo** (o que aparece na tela, livre para mudar) e **código** (a chave interna, estável).
- Renomear é seguro: os registros antigos continuam ligados pelo código.
- Itens fora de uso são **desativados**, não apagados — os registros históricos continuam mostrando o nome certo.
- O sistema sugere listas iniciais conforme o tipo da entidade: a igreja recebe pastor, diácono e líder de célula; a escola recebe professor e aluno.

> **Atenção —** Algumas listas têm itens de sistema, que não podem ser removidos porque uma regra depende deles. Eles aparecem marcados e só aceitam mudança de rótulo.

## Termos de responsabilidade

**Configurações › Termos de responsabilidade** guarda os modelos de termo. Cada categoria pode exigir termo na entrega e ter texto próprio. O termo é gerado em PDF, enviado para aceite e arquivado com data, hora e IP do aceite.

## Backups

**Configurações › Backups** gera e lista as cópias do banco de dados. O arquivo fica na pasta de armazenamento do servidor.

> **Importante —** Backup guardado no mesmo servidor não protege contra perda do servidor. Leve as cópias para outro lugar — nuvem, disco externo, outra máquina.

## Rotinas e integrações

**Configurações › Rotinas & Integrações** dispara e acompanha as tarefas automáticas: envio de alertas por e-mail, backup programado e chamadas de webhook para outros sistemas.

## Desativados (lixeira)

**Administração › Desativados** reúne tudo o que saiu de circulação, de qualquer módulo. Dali se restaura o que foi desativado por engano. O registro nunca deixa o banco.

## RFID e SSO

- **RFID e portais** — cadastro dos leitores fixos e das antenas, para leitura em massa na entrada e na saída.
- **SSO e diretórios** — integração com login corporativo, para quem já tem um diretório de usuários.

---

# 13. Dados pessoais e LGPD

> Que dado pessoal o sistema guarda, quem vê, por quanto tempo e o que fica por conta da entidade.

## Que dados pessoais o sistema guarda

Controlar patrimônio exige saber **quem está com o quê**, e isso é dado pessoal. Esta é a lista completa do que o SIGPAT armazena:

| Onde | O que |
|---|---|
| Pessoas | Nome, CPF, RG, e-mail, telefone, matrícula, observações e — para quem dirige — número, categoria e validade da CNH. |
| Usuários | Nome, e-mail, nome de usuário, telefone, matrícula funcional e foto de perfil. |
| Viagens da frota | Número e categoria da CNH do condutor **no momento da viagem**, guardados junto da viagem. |
| Fornecedores | Nome, documento, telefone e e-mail do contato. |
| Termos de responsabilidade | Data, hora e **endereço IP** de quem aceitou o termo — é o que dá valor probatório ao aceite. |
| Trilha de auditoria | Quem fez, quando, de qual endereço IP, em qual registro e o que mudou de valor. |
| Fotos e anexos | Imagens de bens, avarias e documentos. Podem capturar pessoas sem intenção — vale conferir antes de anexar. |

> **Nota —** Campo em branco não é guardado. Se a entidade não precisa do CPF do membro para controlar o patrimônio, **não preencha** — o menor conjunto de dados é sempre o mais seguro, e a LGPD chama isso de necessidade.

## Quem consegue ver

- A ficha de uma pessoa só abre para quem tem a permissão de **ver pessoas** e cuja área de atuação alcança o departamento dela. As duas condições valem ao mesmo tempo.
- A trilha de auditoria fica em **Administração › Auditoria** e exige permissão própria. Ela **não** aparece no painel de ninguém.
- Senha, segredo da verificação em duas etapas, códigos de recuperação e assinaturas **nunca** são exibidos, nem na trilha — aparecem como `••••••••`.
- CPF, RG, e-mail, telefone, CNH, matrícula e endereço IP aparecem **mascarados** na trilha: as duas pontas visíveis bastam para conferir o registro sem expor o número.
- Quem consulta a trilha **também fica registrado**, com data, hora e endereço de origem. Exportação é sempre registrada.

> **Atenção —** O mascaramento vale para a **trilha**. Nas telas de cadastro, quem tem permissão de ver pessoas vê os dados por inteiro — é para isso que a permissão existe. Conceda-a com parcimônia.

## Excluir, desativar e o direito de eliminação

> **Atenção —** **Excluir, no sistema, significa desativar.** O registro sai de circulação e continua no banco de dados; ele pode ser restaurado em **Administração › Desativados**. Um gatilho no banco recusa a exclusão física.

A trilha de auditoria vai além: ela é **somente-inserção**. Não aceita alteração nem exclusão, nem pelo administrador. É o que dá valor a uma trilha — se dá para apagar, ela não prova nada.

A consequência prática precisa estar clara para quem responde pela entidade: **o pedido de eliminação de um titular (art. 18 da LGPD) não se cumpre por nenhuma tela do sistema.** Desativar a pessoa a tira das listas e das operações, mas os dados continuam gravados. A remoção definitiva exige uma purga feita direto no banco por quem administra o servidor, e ela não alcança a trilha de auditoria.

> **Nota —** Isso é uma escolha de projeto, não um esquecimento: a integridade do histórico patrimonial e a prestação de contas exigem que o registro do passado não mude. Conciliar essa guarda com o pedido do titular é decisão do encarregado da entidade — em geral apoiada na obrigação legal de guarda e no exercício regular de direitos.

## Backups e cópias

> **Atenção —** O arquivo de backup é uma cópia do banco **sem cifra**: contém CPF, RG, telefones, e-mails e a trilha inteira em texto legível. Trate-o com o mesmo cuidado do banco — e cifre o arquivo antes de levá-lo para nuvem, disco externo ou e-mail.

O mesmo vale para as planilhas exportadas dos relatórios: uma vez baixadas, saem do controle de permissões do sistema e passam a depender de quem as guarda.

## O que o sistema não faz

Para não haver surpresa numa auditoria, estes recursos **não existem** hoje:

- **Anonimização automática** — não há botão que substitua os dados de uma pessoa por valores neutros.
- **Prazo de guarda configurável** — nada é descartado por tempo; o que entra fica até alguém tirar.
- **Registro de base legal ou consentimento** — o sistema não pergunta nem guarda por que cada dado foi coletado.
- **Fila de pedidos do titular** — não há tela para receber e acompanhar solicitações de acesso, correção ou eliminação.
- **Relatório pronto de dados de um titular** — para atender um pedido de acesso, hoje se juntam a ficha da pessoa e os relatórios em que ela aparece.

## O que fica por conta da entidade

- Designar o **encarregado** pelo tratamento de dados e divulgar o canal de contato do titular.
- Definir **por quanto tempo** cada informação será guardada e revisar periodicamente o que já não é necessário.
- Revisar quem tem as permissões de **ver pessoas** e de **ver a auditoria** — são as duas que mais expõem.
- Decidir quais campos serão realmente preenchidos: coletar CPF e RG de todo mundo por hábito é o erro mais comum.
- Guardar e cifrar os backups fora do servidor, e controlar quem baixa planilha de relatório.

> **Nota —** Este capítulo descreve **o comportamento do sistema**, para apoiar as decisões de quem responde pela entidade. Ele não substitui orientação jurídica nem o programa de privacidade da organização.

---

# 14. Dúvidas frequentes

> As perguntas que aparecem toda semana, com a resposta curta.

## Perguntas e respostas

| Pergunta | Resposta |
|---|---|
| Apaguei um bem sem querer. E agora? | Ele não foi apagado, foi desativado. Vá em Administração › Desativados e restaure. |
| Cadastrei o bem na filial errada. | Edite o bem e mude a filial, ou use Operação › Movimentações para transferir — a transferência fica no histórico. |
| O menu não mostra a Contabilidade. | O módulo está desligado. Ligue em Configurações › Preferências. |
| Não consigo tirar o veículo. | Provavelmente há uma viagem aberta. Registre o retorno da anterior. |
| O hodômetro foi recusado. | O valor informado é menor que o último registrado. Confira o número no painel do veículo. |
| Não vejo os bens de outra filial. | A abrangência do seu grupo não alcança aquela filial. Ver o capítulo de acessos. |
| Preciso de um tipo de pessoa que não existe. | Cadastre em Configurações › Listas do sistema, domínio Tipo de pessoa. |
| A câmera não abre para escanear. | O leitor exige HTTPS. Em endereço sem certificado o navegador bloqueia a câmera. |
| O QR de "fotografar pelo celular" não funciona. | O celular precisa alcançar o mesmo endereço do computador. Em localhost não funciona: publique o sistema num endereço da rede ou num domínio. |
| Quero o histórico de quem mexeu em um registro. | Abra a ficha do registro e veja a trilha de auditoria, ou use Relatórios › Auditoria. |
| Como levo os dados da planilha antiga? | Administração › Importar. Teste com poucas linhas antes de subir tudo. |
| Perdi o celular da verificação em duas etapas. | Entre com um dos códigos de recuperação que você guardou. Depois, desligue e ligue a verificação de novo no aparelho novo. |
| O código de seis dígitos é sempre recusado. | A hora do celular está errada. Ative o ajuste automático de horário. |
| Sirvo em duas organizações com o mesmo e-mail. | Entre normalmente: o sistema pergunta em qual delas você quer trabalhar. |
| O webhook não salva o endereço. | Endereços da rede interna são recusados de propósito — o servidor só chama serviços externos. |
| O kit não sai e diz que falta saldo. | Algum acessório ou item de almoxarifado do conjunto está sem estoque. A tela mostra qual. |
| Aqui não chamamos de "Bens móveis". | Troque o nome em Configurações › Nomes dos menus. Vale para toda a organização. |
| Sumiu o menu Analytics. | Os gráficos viraram cartões do painel. Inclua-os em Painel › Personalizar. |
| Quero outro cartão no painel. | Painel › Personalizar. Só aparecem os cartões que o seu acesso alcança. |
| Não acho a auditoria em Relatórios. | Ela passou para Administração › Auditoria e exige permissão própria. |

## Suporte

O SIGPAT é desenvolvido pela **Lidera Tecnologia e Gestão**. Ao pedir ajuda, informe a tela em que estava, o que tentou fazer e o que apareceu na mensagem — isso encurta o atendimento pela metade.

---

*Gerado por `npm run docs:manual`. SIGPAT — Lidera Tecnologia e Gestão.*
