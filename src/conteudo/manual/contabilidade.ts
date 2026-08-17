import type { Capitulo } from "./tipos";

export const CONTABILIDADE: Capitulo = {
  slug: "contabilidade",
  titulo: "Contabilidade do patrimônio",
  resumo: "Plano de contas, índices, depreciação, fechamento mensal e prestação de contas.",
  requer: "contabil",
  secoes: [
    {
      id: "ligar",
      titulo: "Ligar o módulo",
      blocos: [
        {
          t: "p",
          texto:
            "A contabilidade é **opcional**. Quem só quer saber onde estão as coisas não precisa dela. Para ligar, vá em **Configurações › Preferências** e marque o módulo contábil; a seção Contabilidade passa a aparecer no menu e os campos contábeis surgem nos cadastros de bens.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Desligar o módulo depois não apaga nada: os lançamentos ficam guardados e voltam a aparecer quando o módulo for religado.",
        },
      ],
    },
    {
      id: "plano",
      titulo: "Plano de contas",
      blocos: [
        {
          t: "p",
          texto:
            "O plano de contas é instalado conforme a **natureza jurídica** da organização, escolhida no cadastro da entidade. Há dois modelos prontos: um para **empresas** e outro para **entidades sem fins lucrativos** (igrejas, institutos, associações), que seguem convenções contábeis diferentes.",
        },
        {
          t: "p",
          texto:
            "Cada conta traz código, nome, grupo, natureza, se é analítica, a taxa anual de depreciação, se deprecia e qual índice a corrige. Exemplo de contas do imobilizado: terrenos, edificações, móveis e utensílios, máquinas e equipamentos, equipamentos de informática, veículos, instrumentos musicais.",
        },
        {
          t: "p",
          texto:
            "Em **Contabilidade › Plano de contas** você revisa e ajusta as contas. Mudar a natureza jurídica da entidade realinha os nomes padrão sem mexer no que você personalizou.",
        },
      ],
    },
    {
      id: "vinculo",
      titulo: "Ligar os bens às contas",
      blocos: [
        {
          t: "p",
          texto:
            "Um bem chega à conta contábil por dois caminhos: pela **categoria** (todo instrumento musical vai para a conta de instrumentos) ou diretamente no cadastro do bem. A categoria é o caminho recomendado — configura-se uma vez e vale para todos.",
        },
        {
          t: "p",
          texto:
            "O painel contábil lista as **pendências**: bens sem conta, sem valor de aquisição ou sem início de depreciação. É a lista de trabalho antes do primeiro fechamento.",
        },
      ],
    },
    {
      id: "indices",
      titulo: "Índices econômicos",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Contabilidade › Índices** ficam os índices usados para atualizar valores: IPCA, IGP-M, INCC, INPC e FIPE. Cada um recebe o percentual de cada mês (competência), lançado manualmente ou importado.",
        },
        {
          t: "p",
          texto:
            "O índice aplicado a um bem vem da categoria; se ela não tiver índice, vem da conta contábil. Assim é possível corrigir veículo pela FIPE, imóvel pelo INCC e o restante pelo IPCA — cada tipo de bem pelo índice que faz sentido para ele.",
        },
      ],
    },
    {
      id: "fechamento",
      titulo: "Fechamento de competência",
      blocos: [
        {
          t: "p",
          texto:
            "**Contabilidade › Fechamento** apura um mês. Para cada bem o sistema calcula a **depreciação linear** do período — a partir do valor de aquisição, da vida útil, do valor residual e da data de início — e a **correção pelo índice**, composta mês a mês.",
        },
        {
          t: "p",
          texto: "O resultado guarda dois valores diferentes para o mesmo bem, e a distinção é importante:",
        },
        {
          t: "tabela",
          colunas: ["Valor", "O que é", "Onde usar"],
          linhas: [
            ["Valor contábil", "Custo de aquisição menos a depreciação acumulada", "Balanço, prestação de contas, obrigações legais"],
            ["Valor atualizado", "O mesmo valor corrigido pelos índices", "Gestão, seguro, decisão de renovação, valor de reposição"],
          ],
        },
        {
          t: "nota",
          tom: "cuidado",
          texto:
            "A Lei 11.638/07 proíbe reavaliação espontânea de ativos na escrituração. Por isso a correção pelos índices é **gerencial** e fica separada: ela informa a gestão, não substitui o valor contábil nos livros.",
        },
        {
          t: "p",
          texto:
            "Refazer o fechamento de um mês já apurado é permitido e recalcula os valores — útil quando um índice é publicado depois ou um bem entra com atraso.",
        },
      ],
    },
    {
      id: "relatorios-contabeis",
      titulo: "Relatórios e prestação de contas",
      blocos: [
        {
          t: "p",
          texto:
            "**Contabilidade › Relatório de valores** apresenta a posição do imobilizado por conta, grupo, filial ou departamento, no período que você escolher: **mensal, bimestral, semestral ou anual**.",
        },
        {
          t: "p",
          texto:
            "**Contabilidade › Prestação de contas** monta o documento para a assembleia, o conselho fiscal ou a diretoria: saldo inicial, aquisições, baixas, depreciação do período e saldo final, com o detalhamento por conta.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Para entidades sem fins lucrativos, é esse relatório que acompanha a prestação de contas anual aos associados e aos órgãos que exigem comprovação do patrimônio.",
        },
      ],
    },
  ],
};

export const RELATORIOS: Capitulo = {
  slug: "relatorios",
  titulo: "Relatórios e auditoria",
  resumo: "Catálogo de relatórios, construtor, analytics, trilha de auditoria e alertas.",
  secoes: [
    {
      id: "catalogo",
      titulo: "Catálogo de relatórios",
      blocos: [
        {
          t: "p",
          texto:
            "**Relatórios** traz relatórios prontos, todos exportáveis em **CSV**, **XLSX** e **PDF** (impressão):",
        },
        {
          t: "tabela",
          colunas: ["Relatório", "Responde"],
          linhas: [
            ["Inventário geral", "Todos os bens com status e localização"],
            ["Ativos por pessoa", "O que cada pessoa tem sob guarda"],
            ["Empréstimos por pessoa", "O que está emprestado, desde quando e até quando"],
            ["Almoxarifado — estoque baixo", "O que está no mínimo ou abaixo dele"],
            ["Licenças — conformidade", "Assentos usados contra comprados e vencimentos"],
            ["Manutenções", "Ordens, situação e custos"],
            ["Auditoria", "Os últimos eventos da trilha"],
          ],
        },
        {
          t: "p",
          texto:
            "Precisa de um recorte que não está na lista? **Relatórios › Construtor** monta o seu: escolha as colunas, os filtros e a ordenação, e exporte.",
        },
      ],
    },
    {
      id: "painel-indicadores",
      titulo: "Indicadores no painel",
      blocos: [
        {
          t: "p",
          texto:
            "Os gráficos deixaram de ter tela própria: viraram **cartões do painel**, onde cada pessoa escolhe se quer vê-los. Bens por categoria, bens por situação, movimentações por mês e valores estão em **Painel › Personalizar**.",
        },
      ],
    },
    {
      id: "auditoria",
      titulo: "Trilha de auditoria",
      blocos: [
        {
          t: "p",
          texto:
            "Toda criação, alteração e desativação é registrada por gatilhos no banco de dados — não pelo programa. O registro guarda a tabela, o registro afetado, a ação, o autor, a data, o IP e os valores **antes e depois**.",
        },
        {
          t: "p",
          texto:
            "A trilha fica em **Administração › Auditoria**, e exige permissão própria — enxergar um bem não dá direito de ver quem mexeu nele, de qual endereço e a que horas. Ela respeita a sua área de atuação: você vê os eventos dos registros que alcança, e não os das outras filiais.",
        },
        {
          t: "p",
          texto:
            "A tela filtra por ação, assunto, pessoa e período, e cada evento tem um **detalhe** que mostra o valor antes e depois de cada campo alterado.",
        },
        {
          t: "nota",
          tom: "cuidado",
          texto:
            "A trilha guarda **dados pessoais**. Documento, RG, e-mail, telefone e habilitação aparecem mascarados; senhas, segredos de duas etapas e assinaturas nunca são exibidos. E **a sua consulta é registrada**, com data, hora e endereço de origem — quem olha também fica olhado. É o que a LGPD pede de quem guarda dado de terceiro.",
        },
        {
          t: "nota",
          tom: "cuidado",
          texto:
            "A trilha é somente-inclusão: não existe tela, permissão ou comando que altere ou apague um evento já gravado.",
        },
      ],
    },
    {
      id: "alertas",
      titulo: "Alertas e notificações",
      blocos: [
        {
          t: "p",
          texto:
            "A **central de alertas** reúne o que precisa de atenção: garantia vencendo, empréstimo atrasado, estoque no mínimo, manutenção preventiva na data, CRLV e seguro vencendo, CNH vencida, trocas de peça e pneu pendentes.",
        },
        {
          t: "p",
          texto:
            "Com o envio de e-mail configurado, a rotina diária manda esses avisos para os responsáveis. Ver **Configurações › Rotinas & Integrações**.",
        },
      ],
    },
  ],
};
