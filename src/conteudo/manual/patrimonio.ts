import type { Capitulo } from "./tipos";

export const BENS_MOVEIS: Capitulo = {
  slug: "bens-moveis",
  titulo: "Bens móveis",
  resumo: "Cadastro, etiquetas, folha de etiquetas, cadastro em campo, lote, importação e a ficha do bem.",
  secoes: [
    {
      id: "cadastrar",
      titulo: "Cadastrar um bem",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Patrimônio › Bens móveis**, clique em **Novo**. Só dois campos são obrigatórios: a **etiqueta** (o número de patrimônio, único na organização) e o **nome**.",
        },
        {
          t: "tabela",
          colunas: ["Campo", "Para que serve"],
          linhas: [
            ["Etiqueta", "Número de patrimônio. É por ele que o bem é procurado, escaneado e conferido."],
            ["Nome", "Como as pessoas chamam o bem."],
            ["Modelo / Fabricante", "Puxam categoria e dados de fábrica; o modelo pode exigir número de série."],
            ["Número de série", "Identificador do fabricante."],
            ["Status", "Disponível, Em uso, Manutenção, Baixado — conforme os status cadastrados."],
            ["Local", "Onde o bem está fisicamente (sala, prateleira)."],
            ["Departamento", "A área responsável por ele."],
            ["Compra", "Fornecedor, nota fiscal, data e valor de aquisição, fim da garantia."],
            ["Contábeis", "Conta, vida útil, valor residual e início da depreciação — aparecem só com o módulo contábil ligado."],
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Deixando local e departamento em branco, o bem entra na filial e no departamento do cabeçalho. É o caso normal do dia a dia.",
        },
      ],
    },
    {
      id: "lote",
      titulo: "Cadastro em lote e importação",
      blocos: [
        {
          t: "lista",
          itens: [
            "**Bens móveis › Lote** — cadastra vários itens iguais de uma vez (dez cadeiras, vinte carteiras), gerando as etiquetas em sequência.",
            "**Administração › Importar** — sobe uma planilha (CSV ou XLSX), mostra a correspondência entre as colunas da planilha e os campos do sistema, exibe uma prévia e só grava depois da sua conferência.",
          ],
        },
        {
          t: "p",
          texto:
            "No lote, o **local** e o **departamento** escolhidos valem para todas as unidades criadas — não é preciso ajustar uma a uma depois.",
        },
        {
          t: "p",
          texto:
            "Quem já imprimiu as etiquetas pensa em **faixa**, não em quantidade. Marcando **Escolher a faixa**, preencha *Começar em* e *Terminar em*: a quantidade se ajusta sozinha e uma prévia mostra exatamente que números vão sair — por exemplo, `CAD-0001` até `CAD-0100`, 100 unidades — antes de gravar.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "O campo **Prefixo** pode ficar vazio: aí a etiqueta sai só com o número (`0001`). O padrão da entidade já vem preenchido — quem define qual é, e se existe, é **Configurações › Preferências › Numeração dos bens**.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Se a faixa pedida invadir uma série já usada, o cadastro é recusado dizendo quantos números estão ocupados e qual é o primeiro deles. Tombo nunca é reaproveitado, nem de bem desativado.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Antes de importar em massa, importe cinco linhas e confira o resultado. Corrigir a planilha é muito mais barato do que corrigir mil registros.",
        },
      ],
    },
    {
      id: "etiquetas",
      titulo: "Etiquetas, QR e código de barras",
      blocos: [
        {
          t: "p",
          texto:
            "A ficha de cada bem tem **Etiqueta**: uma folha pronta para impressão com QR Code e código de barras. Lida pelo celular em **Operação › Escanear**, ela abre a ficha do bem na hora.",
        },
        {
          t: "p",
          texto:
            "O uso do leitor de câmera exige que o sistema esteja publicado em HTTPS — os navegadores só liberam a câmera em conexão segura.",
        },
      ],
    },
    {
      id: "folha-etiquetas",
      titulo: "Folha de etiquetas para inventariar o acervo",
      blocos: [
        {
          t: "p",
          texto:
            "A etiqueta individual serve para repor uma que descolou. Para numerar um acervo inteiro ela é inviável — três mil bens seriam três mil impressões. Em **Bens móveis › Etiquetas** saem dezenas por folha A4, na ordem do tombo, prontas para destacar e colar numa passada só.",
        },
        {
          t: "p",
          texto:
            "A tela tem duas abas, para as duas situações reais:",
        },
        {
          t: "tabela",
          colunas: ["Aba", "Quando usar"],
          linhas: [
            ["De bens cadastrados", "Os bens já existem no sistema. Escolha a faixa de tombo, o local, a categoria e o formato. Serve para reetiquetar e para repor plaqueta que descolou."],
            ["Bloco em branco", "Os bens ainda **não** existem. Você informa prefixo (ou nenhum), de, até e dígitos, e sai uma folha só com a numeração — para colar em campo e cadastrar o bem ali mesmo. Números já em uso são pulados."],
          ],
        },
        {
          t: "lista",
          itens: [
            "Formatos disponíveis: 24, 33 e 40 por folha (etiquetas adesivas comuns) e 10 por folha para bens grandes.",
            "Cada etiqueta traz o nome da entidade, o número de tombamento e — quando o bem já existe — o nome dele, com o QR apontando para a consulta pública da ficha.",
          ],
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Imprima em blocos de algumas centenas. Acima de 500 etiquetas o navegador engasga e a folha sai torta — o sistema avisa quando o filtro passa disso.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Papel comum descola em área úmida. Para cozinha, banheiro e área externa, use etiqueta de vinil.",
        },
      ],
    },
    {
      id: "campo",
      titulo: "Cadastro em campo, pelo celular",
      blocos: [
        {
          t: "p",
          texto:
            "**Bens móveis › Cadastro em campo** é a tela de quem está de pé, no meio do salão, com o celular numa mão. Ela existe para a passada única: entra-se na sala uma vez, e sai de lá o bem numerado, descrito e fotografado.",
        },
        {
          t: "p",
          texto:
            "A primeira pergunta da tela é **como você está trabalhando**, porque as duas situações são opostas e não se misturam:",
        },
        {
          t: "tabela",
          colunas: ["Modo", "Quando", "De onde vem o tombo"],
          linhas: [
            ["As etiquetas já estão coladas", "Acervo etiquetado numa campanha anterior, reposição de plaqueta", "**Ler** abre a câmera e lê o QR — ou digite o número"],
            ["Estou colando agora", "Primeiro inventário, com um bloco de etiquetas impresso na mão", "Da faixa: a tela mostra em letra grande **qual etiqueta colar**. Não há o que ler — a etiqueta ainda não está no bem"],
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "O bloco em branco sai de **Bens móveis › Etiquetas**, na aba **Bloco em branco**. Use a mesma faixa nos dois lugares.",
        },
        {
          t: "lista",
          itens: [
            "**O que é** sugere os nomes que a entidade já usa, para o mesmo bem não entrar com cinco grafias diferentes.",
            "**Tirar foto** usa a câmera do aparelho; a imagem entra junto com o cadastro.",
            "Série, valor e observações ficam em **Mais detalhes** — em campo quase nunca são preenchidos.",
            "**Salvar e ir para o próximo** grava sem sair da tela e já deixa o cursor no primeiro campo que você realmente preenche. Categoria e modelo continuam escolhidos: numa sala inteira de cadeiras, repetir a escolha a cada item seria trabalho inventado.",
          ],
        },
        {
          t: "p",
          texto:
            "**Onde os bens entram** — filial e departamento — também se escolhe uma vez e vale para a sessão inteira. Em branco, cai na unidade do cabeçalho.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A faixa pula os números já usados e mostra quantos ainda restam no bloco. Quando acaba, diz para imprimir a próxima faixa em vez de repetir um tombo. Bem desativado continua ocupando o número dele.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A filial, o departamento e a faixa ficam guardados no aparelho: fechando e voltando, o trabalho continua na mesma sala e no mesmo bloco. Você só escolhe outra filial se quiser mudar — nunca é possível cadastrar para fora da sua área de atuação.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Depósito e salão costumam não ter sinal. Sem rede, os cadastros ficam guardados no próprio aparelho e um aviso mostra quantos esperam envio — ao voltar a conexão, clique em **Enviar agora**. Não feche o navegador antes disso.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Etiqueta repetida é recusada dizendo **qual** bem já usa aquele número — é o erro mais provável quando duas pessoas cadastram na mesma sala.",
        },
      ],
    },
    {
      id: "ficha",
      titulo: "A ficha do bem",
      blocos: [
        {
          t: "p",
          texto:
            "A ficha reúne, em um só lugar, tudo o que aconteceu com o bem: dados de cadastro, quem está com ele, histórico de empréstimos e devoluções, movimentações, ordens de manutenção, componentes instalados, acessórios entregues, arquivos anexados e a trilha de auditoria daquele registro.",
        },
        {
          t: "p",
          texto:
            "Nela também ficam as ações: editar, entregar, receber de volta, mandar para manutenção, transferir de local e desativar.",
        },
      ],
    },
    {
      id: "escolher-bem",
      titulo: "Escolher um bem nas telas de operação",
      blocos: [
        {
          t: "p",
          texto:
            "Onde é preciso apontar um bem — abrir manutenção, cadastrar um plano periódico, instalar um componente —, o campo funciona sempre do mesmo jeito:",
        },
        {
          t: "lista",
          itens: [
            "**Digite o número de patrimônio** e tecle Enter. É o caminho de quem está com o bem na mão.",
            "**Buscar** abre uma janela com busca por nome, número de série, categoria, local e situação.",
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A busca começa pelos bens da **unidade que aparece no cabeçalho** — quem trabalha em uma filial procura o bem dela. Marque *procurar em toda a minha área* para ampliar.",
        },
      ],
    },
    {
      id: "desativar",
      titulo: "Desativar e restaurar",
      blocos: [
        {
          t: "p",
          texto:
            "Bem quebrado, vendido ou doado não é apagado: é **desativado**. Ele sai das listas, continua em **Administração › Desativados** e pode ser restaurado a qualquer momento, com todo o histórico intacto.",
        },
        {
          t: "nota",
          tom: "cuidado",
          texto:
            "O banco de dados recusa exclusão física de registro. Nem o administrador consegue apagar o histórico — é assim de propósito.",
        },
      ],
    },
  ],
};

export const FROTA: Capitulo = {
  slug: "frota",
  titulo: "Frota",
  resumo: "Veículos, saída e retorno, avaliação do condutor, abastecimento, pneus, seguro, peças e multas.",
  secoes: [
    {
      id: "cadastro",
      titulo: "Cadastrar o veículo",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Patrimônio › Frota › Novo**. O veículo é um bem patrimonial como qualquer outro: tem **número de patrimônio**, entra na conta contábil, deprecia e é corrigido pelos índices — a tabela FIPE, quando escolhida.",
        },
        {
          t: "tabela",
          colunas: ["Grupo", "Campos"],
          linhas: [
            ["Identificação", "Placa, etiqueta de patrimônio, Renavam, chassi, marca, modelo, ano de fabricação e do modelo, cor"],
            ["Operação", "Combustível, categoria, hodômetro atual, situação, se pode ser emprestado, categoria de CNH exigida"],
            ["Consumo", "Capacidade do tanque e consumo de referência (km/l) — base para comparar o consumo real"],
            ["Documentos", "Vencimento do CRLV e do seguro"],
            ["Unidade", "A filial dona do veículo — é o que permite dar a um grupo o controle da frota de uma filial só"],
            ["Contábeis", "Conta, data e valor de compra, valor justo, vida útil, valor residual"],
          ],
        },
      ],
    },
    {
      id: "saida",
      titulo: "Saída do veículo",
      blocos: [
        {
          t: "p",
          texto:
            "**Operação › Saída de veículo** registra a retirada. O sistema copia a CNH do condutor no momento da saída, para que o registro continue verdadeiro mesmo que a habilitação mude depois.",
        },
        {
          t: "passos",
          itens: [
            "Escolha o veículo e o condutor.",
            "Informe o **hodômetro de saída** — o sistema não aceita valor menor que o último conhecido.",
            "Preencha origem, destino e o motivo da viagem.",
            "Se quiser, registre nível do tanque, número de passageiros, previsão de retorno, observações e foto do veículo.",
          ],
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Um veículo só pode ter **uma viagem aberta por vez**. Enquanto não houver retorno, ele não sai de novo — a regra é garantida pelo próprio banco, não só pela tela.",
        },
      ],
    },
    {
      id: "retorno",
      titulo: "Retorno e avaliação do condutor",
      blocos: [
        {
          t: "p",
          texto:
            "**Operação › Retorno de veículo** fecha a viagem. Informe o hodômetro de retorno, o destino realmente cumprido, o nível do tanque, avarias notadas e observações. A quilometragem rodada sai da diferença entre os dois hodômetros e o hodômetro do veículo é atualizado.",
        },
        {
          t: "p",
          texto:
            "No mesmo momento entra a **avaliação do condutor**: uma nota e um comentário sobre a condução, a devolução e o estado em que o veículo voltou. Em **Frota › Condutores** as notas viram um quadro de desempenho por pessoa — média, número de viagens, quilometragem rodada e ocorrências.",
        },
      ],
    },
    {
      id: "abastecimento",
      titulo: "Abastecimentos e consumo",
      blocos: [
        {
          t: "p",
          texto:
            "Cada abastecimento registra hodômetro, litros, preço por litro e posto; o total é calculado. Com dois abastecimentos o sistema já calcula o **consumo real em km/l** e compara com o consumo de referência do veículo.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Consumo muito abaixo do esperado costuma indicar problema mecânico, pneu murcho ou abastecimento não lançado. Vale investigar.",
        },
      ],
    },
    {
      id: "manutencao-veiculo",
      titulo: "Manutenção, peças, pneus, seguro, multas e documentos",
      blocos: [
        {
          t: "p",
          texto: "A ficha do veículo se divide em abas, cada uma com o seu histórico completo:",
        },
        {
          t: "tabela",
          colunas: ["Aba", "O que se registra"],
          linhas: [
            ["Viagens", "Todas as saídas e retornos, com quilometragem, motivo e avaliação"],
            ["Abastecimentos", "Litros, preço, posto e consumo apurado"],
            ["Manutenção", "Ordens preventivas e corretivas, oficina, custo e situação"],
            ["Peças e óleo", "Descrição, código, marca, quantidade, custo, fornecedor, garantia e **a próxima troca** (por data ou por quilometragem)"],
            ["Pneus", "Posição no veículo, marca, medida, série, sulco, custo, instalação e remoção, vida útil em km"],
            ["Seguro", "Seguradora, apólice, corretor, vigência, prêmio, franquia, coberturas e telefone da assistência"],
            ["Multas", "Auto de infração, data, local, valor, pontos, vencimento, pagamento e indicação do condutor"],
            ["Documentos", "CRLV, licenciamento, laudos — número, validade, valor e arquivo"],
          ],
        },
        {
          t: "p",
          texto:
            "Peças e pneus com próxima troca marcada aparecem como **trocas pendentes** no painel da frota assim que a data chega ou a quilometragem se aproxima.",
        },
      ],
    },
    {
      id: "custos",
      titulo: "Custo total do veículo",
      blocos: [
        {
          t: "p",
          texto:
            "O painel de cada veículo soma tudo o que ele consumiu — combustível, manutenção, peças, pneus, seguro e multas — e mostra o custo por quilômetro rodado. É o número que responde se vale a pena manter o veículo na frota.",
        },
      ],
    },
  ],
};

export const OUTROS_BENS: Capitulo = {
  slug: "imoveis-licencas-kits",
  titulo: "Imóveis, licenças, rede e kits",
  resumo: "Bens imóveis, softwares com assentos, o acesso de rede aos equipamentos e conjuntos que saem juntos.",
  secoes: [
    {
      id: "imoveis",
      titulo: "Bens imóveis",
      blocos: [
        {
          t: "p",
          texto:
            "**Patrimônio › Bens imóveis** guarda terrenos, templos, salões e prédios: matrícula, cartório, área do terreno e construída, endereço, IPTU, valor venal, data e valor de aquisição, benfeitorias e documentos digitalizados.",
        },
        {
          t: "p",
          texto:
            "Imóveis também entram na contabilidade. Terreno não deprecia; edificação deprecia — o plano de contas já separa os dois.",
        },
        {
          t: "p",
          texto:
            "Quando o imóvel é **alugado ou cedido**, o cadastro guarda o contrato: locador e contato, início e fim, valor do aluguel, dia do vencimento e índice de reajuste.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "O fim do contrato vira **alerta 60 dias antes** — prazo com que se renegocia um aluguel sem pressa. Contrato já vencido aparece em vermelho na central de alertas e no painel.",
        },
      ],
    },
    {
      id: "licencas",
      titulo: "Licenças de software",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Patrimônio › Licenças** cada licença tem um número de **assentos**. Ao atribuir a licença a uma pessoa ou a um computador, um assento é consumido; ao liberar, ele volta.",
        },
        {
          t: "p",
          texto:
            "O relatório de conformidade mostra assentos usados contra o total e o vencimento de cada licença — é a resposta rápida para \"estamos usando mais do que compramos?\".",
        },
      ],
    },
    {
      id: "rede",
      titulo: "Rede: como chegar a cada equipamento",
      blocos: [
        {
          t: "p",
          texto:
            "Switch, roteador, firewall e servidor são bens como os outros, com uma ficha a mais: o **perfil de rede**. Ele diz como o técnico chega ao equipamento — plataforma, endereço de gerência, protocolo (SSH, Telnet ou cabo serial) e porta, usuário de login, host intermediário quando só se alcança passando por outro, e a impressão digital da chave do host.",
        },
        {
          t: "nota",
          tom: "cuidado",
          texto:
            "**A senha não fica no SIGPAT.** Ela mora no cofre do computador do técnico (o app SIGPAT Rede). O perfil guarda só o **nome da entrada no cofre**, quem responde por ela e quando foi trocada. Credencial sem troca há mais de 180 dias aparece marcada em **Patrimônio › Rede**.",
        },
        {
          t: "passos",
          itens: [
            "Abra a ficha do bem e, no quadro **Rede**, use **Cadastrar perfil de rede**.",
            "Escolha a plataforma e o protocolo e informe o endereço. A porta em branco vira 22 no SSH e 23 no Telnet; na serial, o endereço é a porta do computador (COM3).",
            "Marque **Só consulta** nos equipamentos em que o terminal não deve enviar alteração.",
          ],
        },
        {
          t: "p",
          texto:
            "Para muitos de uma vez, use **Patrimônio › Rede › Importar**. Entram planilha CSV, lista em texto (um endereço por linha, com o tombamento ao lado), JSON, o arquivo de configuração do SSH e o arquivo de dispositivos do NetAdminDesk exportado sem senhas. Cada linha precisa achar um bem já cadastrado — pelo tombamento, pelo endereço ou pelo nome exato — e a prévia mostra, antes de gravar, o que acontece com cada uma.",
        },
        {
          t: "lista",
          itens: [
            "Endereço que já é de outro bem não entra: o mesmo IP em dois bens é sempre erro de cadastro.",
            "Bem que já tem perfil só é alterado se você marcar **Atualizar**; e o que o arquivo não traz (a credencial, por exemplo) fica como estava.",
            "Coluna de senha, chave ou comunidade SNMP é descartada sem ser lida, e a prévia diz qual foi.",
            "Como em todo o sistema, você só cadastra perfil em bem da sua área; bem de outra área aparece como **Bem de outra área** e fica de fora.",
          ],
        },
        {
          t: "p",
          texto:
            "Na tela **Rede**, o botão **Ferramentas** abre a **calculadora de sub-rede** — aceita 10.0.5.17/26, a máscara (255.255.255.192) ou o wildcard de ACL (0.0.0.63); mostra rede, broadcast, faixa de hosts e o tipo do endereço; divide a rede em sub-redes e diz o menor prefixo para uma quantidade de hosts — e o **conversor de MAC**, que escreve o endereço no formato de cada fabricante e acha os MACs no texto colado de uma tabela MAC ou ARP. Nada ali é gravado; o endereço da página pode ser enviado a um colega com o cálculo pronto.",
        },
        {
          t: "p",
          texto:
            "O botão **Guia de consulta** reúne centenas de comandos de Linux e de bancos de dados (MySQL, MariaDB e PostgreSQL): o comando, para que serve, as opções, exemplos, onde digitar e quem pode. Escreva o que você quer fazer, do seu jeito — a busca entende \"reiniciar\", \"reiniciando\" e \"reboot\", apelidos como \"postgres\" e pequenos erros de digitação. Cada comando traz o **risco**: Consulta (só mostra), Alteração, Perigoso (pode parar um serviço ou apagar dados) e Crítico (pode destruir dados ou derrubar o equipamento).",
        },
        {
          t: "p",
          texto:
            "O guia também traz os equipamentos de rede: **Cisco** (IOS e linha Small Business), **HPE Aruba** (ArubaOS-Switch e AOS-CX), **Huawei**, **Intelbras**, **TP-Link**, **MikroTik**, **Fortinet** e **pfSense**. Todas têm o mesmo núcleo — ver as portas, criar VLAN, porta de acesso e tronco, PoE, achar um MAC, salvar e fazer backup —, e o botão **Redes por plataforma** mostra esse núcleo numa tabela, com o comando de cada fabricante lado a lado. Onde aparece um traço, a plataforma não faz aquilo pela linha de comando: passe o mouse para ver o motivo e onde se faz pela tela web. Cada comando diz **a base** dele (o manual do fabricante, ou a versão que pede cuidado); antes de usar num equipamento, confira o modelo e a versão.",
        },
        {
          t: "p",
          texto:
            "O guia de consulta é a parte de busca do **Manual de TI**, que tem mais duas: os **Guias**, textos curtos para aprender um assunto (primeiros passos com SSH e console, VLAN e tronco, PoE, Linux, bancos de dados, o que fazer quando um equipamento não responde, glossário), e os **Roteiros**, o passo a passo de uma tarefa na sintaxe de cada equipamento — passar uma porta para outra VLAN, reiniciar uma câmera pelo PoE, salvar e copiar a configuração, checar um servidor Linux. Cada tarefa aparece uma vez, com as plataformas que a têm. O roteiro de **mudança** (que altera o equipamento) vem marcado: leia os passos antes, tenha um caminho de volta pelo console e salve só depois de conferir. Guias e roteiros também se marcam como conferidos pela equipe.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Todo comando nasce **Requer conferência**: o conteúdo foi traduzido e ninguém da sua equipe o testou ainda. Quem testou num equipamento abre o comando e clica em **Marcar como conferido** — fica registrado quem conferiu, quando e onde. Se o comando mudar numa atualização do sistema, ele volta a pedir conferência sozinho.",
        },
        {
          t: "p",
          texto:
            "O terminal fica no app **SIGPAT Rede**, instalado no computador do técnico. Ele entra com o login do SIGPAT e o **código do aplicativo autenticador** — sem o autenticador ativo em **Configurações › Segurança da conta**, o app não entra. Cada computador recebe um acesso próprio e vê só os equipamentos da área da pessoa; o que está fora da área de alteração vem como somente leitura. O app devolve ao SIGPAT os comandos executados (com as senhas mascaradas e sem a saída), as cópias de configuração e os diagnósticos.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Perdeu o notebook ou trocou de computador? Em **Configurações › Segurança da conta**, no quadro **Computadores com o SIGPAT Rede**, clique em **Desconectar**: o acesso daquele computador deixa de funcionar na hora. Quem gere a rede vê e desconecta os computadores de toda a equipe em **Patrimônio › Rede › Computadores**.",
        },
      ],
    },
    {
      id: "kits",
      titulo: "Kits",
      blocos: [
        {
          t: "p",
          texto:
            "Kit é um conjunto que anda junto: o kit de som (mesa, dois microfones, cabos), o kit de transmissão (câmera, tripé, cartão). Monte o kit uma vez e empreste o conjunto inteiro em uma operação só.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "O kit não substitui o cadastro dos itens: cada peça continua com a sua etiqueta e o seu histórico próprio.",
        },
      ],
    },
  ],
};
