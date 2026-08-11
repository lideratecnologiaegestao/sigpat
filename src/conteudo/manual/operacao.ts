import type { Capitulo } from "./tipos";

export const ESTOQUE: Capitulo = {
  slug: "estoque",
  titulo: "Estoque",
  resumo: "Almoxarifado por quantidade, acessórios e componentes.",
  secoes: [
    {
      id: "almoxarifado",
      titulo: "Almoxarifado",
      blocos: [
        {
          t: "p",
          texto:
            "O almoxarifado controla o que se conta por quantidade e acaba: papel, café, material de limpeza, pilhas, cabos. Cada item tem unidade, saldo e **estoque mínimo**.",
        },
        {
          t: "p",
          texto:
            "As saídas dão baixa no saldo e ficam registradas com quem retirou e para quê. Quando o saldo chega ao mínimo, o item aparece no relatório de estoque baixo e na central de alertas.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A regra prática: se o item tem número de série e volta, é bem móvel; se some no uso e se conta em unidades, é almoxarifado.",
        },
        {
          t: "p",
          texto:
            "Itens de almoxarifado e acessórios que fazem parte de um **kit** saem do estoque junto com o conjunto: o consumível é baixado e o acessório fica registrado como entregue, voltando na devolução do kit. Sem saldo para todos os itens, o kit não sai — o conjunto sai inteiro ou não sai.",
        },
      ],
    },
    {
      id: "acessorios",
      titulo: "Acessórios",
      blocos: [
        {
          t: "p",
          texto:
            "Acessórios são itens que se entregam a pessoas mas não recebem etiqueta individual — mouses, teclados, fones, carregadores. Você controla a quantidade total e a quem cada unidade foi entregue.",
        },
      ],
    },
    {
      id: "componentes",
      titulo: "Componentes",
      blocos: [
        {
          t: "p",
          texto:
            "Componentes são peças que ficam **dentro** de um bem: memória, disco, placa de vídeo. Ao instalar um componente em um bem, ele passa a constar na ficha daquele bem; ao remover, volta ao estoque.",
        },
      ],
    },
  ],
};

export const OPERACAO: Capitulo = {
  slug: "operacao",
  titulo: "Operação do dia a dia",
  resumo: "Empréstimos, agenda, movimentações, manutenção, solicitações, terminal e inventário.",
  secoes: [
    {
      id: "emprestimos",
      titulo: "Empréstimos (entrega e devolução)",
      blocos: [
        {
          t: "p",
          texto:
            "**Operação › Empréstimos** registra a entrega de um bem a uma pessoa e a devolução. Na entrega informa-se o responsável, a data prevista de devolução e observações; na devolução, o estado em que o bem voltou.",
        },
        {
          t: "p",
          texto:
            "A lista mostra o que está na **unidade do cabeçalho** — é dali que o bem sai. Para atender outra unidade, troque no cabeçalho ou clique em **Ver toda a minha área**.",
        },
        {
          t: "p",
          texto:
            "Se a categoria do bem exigir **termo de responsabilidade**, o sistema gera o termo em PDF e o envia para aceite. O termo aceito fica guardado com data, hora e IP de quem assinou.",
        },
        {
          t: "p",
          texto:
            "Empréstimos vencidos aparecem na central de alertas e podem gerar aviso por e-mail, se a rotina de alertas estiver configurada.",
        },
      ],
    },
    {
      id: "agenda",
      titulo: "Agenda e reservas",
      blocos: [
        {
          t: "p",
          texto:
            "**Operação › Agenda** reserva um bem, um kit, um acessório ou uma sala para um período. Serve ao caso clássico da igreja e da escola: o kit de som do culto de domingo, o projetor da aula de terça, o salão para o evento do mês.",
        },
        {
          t: "tabela",
          colunas: ["Situação", "O que significa"],
          linhas: [
            ["Solicitada", "Pedido feito, aguardando confirmação"],
            ["Fila", "O período já estava ocupado; a reserva espera a vaga"],
            ["Confirmada", "Aprovada — o período está garantido"],
            ["Em uso", "O item foi retirado"],
            ["Concluída", "Devolvido, período encerrado"],
            ["Cancelada / Recusada", "Não vai acontecer; o período volta a ficar livre"],
          ],
        },
        {
          t: "p",
          texto:
            "Ao cancelar ou concluir uma reserva, a primeira da fila daquele item é promovida automaticamente para solicitada.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Quem estava na fila **recebe um aviso** assim que a reserva é promovida — a notificação aparece no sino do topo, com o item e o horário.",
        },
      ],
    },
    {
      id: "movimentacoes",
      titulo: "Movimentações",
      blocos: [
        {
          t: "p",
          texto:
            "**Operação › Movimentações** é o livro de entradas, saídas, transferências e baixas. Toda transferência entre locais ou departamentos passa por aqui e fica registrada com origem, destino, data e responsável.",
        },
      ],
    },
    {
      id: "manutencao",
      titulo: "Manutenção",
      blocos: [
        {
          t: "p",
          texto:
            "Abra uma ordem em **Operação › Manutenção › Nova**: tipo (preventiva, corretiva, garantia), bem ou veículo, fornecedor/oficina, datas de início e conclusão, custo e descrição do serviço.",
        },
        {
          t: "p",
          texto:
            "Para escolher o bem, **digite o número de patrimônio** e tecle Enter. Sem o número em mãos, use o botão **Buscar**: abre uma janela com busca por nome, série, categoria, local e situação. A busca começa pela **unidade que está no cabeçalho** — há uma opção para ampliar a toda a sua área.",
        },
      ],
    },
    {
      id: "preventiva",
      titulo: "Manutenção periódica",
      blocos: [
        {
          t: "p",
          texto:
            "Alguns bens precisam de cuidado de tempos em tempos: limpeza dos filtros do ar-condicionado a cada seis meses, revisão do compressor todo ano, limpeza da mesa de som a cada três meses. Isso se cadastra **na ficha do bem**, na seção **Manutenção periódica**.",
        },
        {
          t: "p",
          texto:
            "Um mesmo bem pode ter **quantos planos precisar** — cada um com o seu tipo e o seu intervalo. É o que distingue a limpeza semestral da revisão anual do mesmo aparelho.",
        },
        {
          t: "passos",
          itens: [
            "Abra a ficha do bem e vá até **Manutenção periódica**.",
            "Escreva o que será feito (ex.: *Limpeza dos filtros*) e escolha o **tipo**.",
            "Informe o intervalo: a cada quantos **meses**, dias, quilômetros ou horas de uso. Os atalhos *Mensal*, *Trimestral*, *Semestral* e *Anual* preenchem de uma vez.",
            "Se quiser, informe a data da primeira vez; em branco, ela conta a partir de hoje.",
          ],
        },
        {
          t: "lista",
          itens: [
            "Quando a data chega, o plano aparece na **central de alertas** e no painel.",
            "Feita a manutenção, clique em **Feita**: o sistema registra uma ordem concluída e já agenda a próxima.",
            "Meses são somados como meses — de 31 de janeiro, seis meses depois é 31 de julho, e um mês depois é 28 de fevereiro.",
          ],
        },
        {
          t: "p",
          texto:
            "**Manutenção › Preventiva** reúne os planos de todos os bens em uma lista só, útil para conferir o que vence no mês.",
        },
      ],
    },
    {
      id: "solicitacoes",
      titulo: "Solicitações",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Operação › Solicitações** qualquer pessoa pede um item, informando quantidade e motivo. Quem tem permissão aprova ou recusa, e o pedido aprovado vira entrega ou compra.",
        },
      ],
    },
    {
      id: "terminal-scan",
      titulo: "Terminal e escanear",
      blocos: [
        {
          t: "lista",
          itens: [
            "**Terminal** — tela de balcão: digita-se ou lê-se a etiqueta e a entrega/devolução é feita em sequência, sem sair da tela. Feito para o almoxarife atendendo fila.",
            "**Escanear** — usa a câmera do celular para ler QR Code ou código de barras e abrir a ficha do bem. Requer HTTPS.",
          ],
        },
      ],
    },
    {
      id: "inventario",
      titulo: "Inventário",
      blocos: [
        {
          t: "p",
          texto:
            "O inventário é a conferência física do patrimônio. Em **Operação › Inventário** abre-se uma **sessão de contagem** delimitando o que será conferido (uma filial, um local, uma categoria).",
        },
        {
          t: "passos",
          itens: [
            "Crie a sessão e defina o recorte a conferir — a lista de locais traz os da **unidade que está no cabeçalho**; troque a unidade para contar outra.",
            "Em campo, pelo celular, leia as etiquetas — cada leitura marca o bem como encontrado.",
            "Acompanhe o andamento: encontrados, pendentes e itens achados fora do lugar.",
            "Ao encerrar, o sistema apresenta as divergências para conciliação.",
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Divergência não é erro de quem contou: é informação. O relatório final mostra o que não foi encontrado e o que apareceu em local diferente do cadastrado.",
        },
      ],
    },
  ],
};

export const PESSOAS: Capitulo = {
  slug: "pessoas",
  titulo: "Pessoas",
  resumo: "Cadastro de pessoas, tipos próprios da entidade e habilitação de condutor.",
  secoes: [
    {
      id: "cadastro",
      titulo: "Cadastrar pessoas",
      blocos: [
        {
          t: "p",
          texto:
            "**Pessoas** guarda quem se relaciona com o patrimônio: quem recebe bens, quem dirige, quem responde por um departamento. Nome e tipo são obrigatórios; CPF, RG, matrícula, e-mail, telefone, departamento e observações são opcionais.",
        },
        {
          t: "p",
          texto:
            "Pessoa não é o mesmo que usuário. Pessoa é quem aparece nos empréstimos e nas viagens; usuário é quem entra no sistema. A mesma pessoa pode ser as duas coisas, ou apenas uma.",
        },
      ],
    },
    {
      id: "tipos",
      titulo: "Tipos de pessoa",
      blocos: [
        {
          t: "p",
          texto:
            "O tipo de pessoa é **cadastrável**: cada entidade usa os seus. A igreja cadastra pastor, diácono, presbítero, líder de célula, líder de louvor, líder de mídia, obreiro, membro; a escola cadastra professor, coordenador, aluno, responsável; a empresa cadastra colaborador, terceirizado, estagiário.",
        },
        {
          t: "p",
          texto:
            "Os tipos ficam em **Configurações › Listas do sistema**, no domínio *Tipo de pessoa*. Ver o capítulo de administração.",
        },
      ],
    },
    {
      id: "cnh",
      titulo: "Habilitação (condutores)",
      blocos: [
        {
          t: "p",
          texto:
            "Quem dirige veículos da frota tem, no cadastro, o número da **CNH**, a categoria e a validade. Na saída do veículo esses dados são copiados para a viagem, e o sistema confere a categoria exigida pelo veículo.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto: "CNH vencida aparece na central de alertas. Mantenha a validade em dia no cadastro.",
        },
      ],
    },
  ],
};
