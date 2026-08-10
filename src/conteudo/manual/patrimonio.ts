import type { Capitulo } from "./tipos";

export const BENS_MOVEIS: Capitulo = {
  slug: "bens-moveis",
  titulo: "Bens móveis",
  resumo: "Cadastro, etiquetas, cadastro em lote, importação e a ficha do bem.",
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
  titulo: "Imóveis, licenças e kits",
  resumo: "Bens imóveis, softwares com assentos e conjuntos que saem juntos.",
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
