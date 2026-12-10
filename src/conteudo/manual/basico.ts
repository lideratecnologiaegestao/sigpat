import type { Capitulo } from "./tipos";

export const PRIMEIROS_PASSOS: Capitulo = {
  slug: "primeiros-passos",
  titulo: "Primeiros passos",
  resumo: "O que o SIGPAT faz, como entrar e como se orientar nas telas.",
  secoes: [
    {
      id: "o-que-e",
      titulo: "O que é o SIGPAT",
      blocos: [
        {
          t: "p",
          texto:
            "O SIGPAT é o sistema onde a entidade registra tudo o que possui e acompanha o que acontece com cada bem: quem está com ele, onde ele fica, quanto custou, quando foi consertado e quanto vale hoje. Serve a igrejas, escolas, empresas, institutos e associações — a mesma instalação atende várias organizações, cada uma enxergando apenas os próprios dados.",
        },
        {
          t: "p",
          texto:
            "O patrimônio vai muito além de computador: o sistema controla **bens móveis**, **veículos**, **bens imóveis**, **licenças de software**, **kits**, **acessórios**, **componentes** e o **almoxarifado** por quantidade.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Nada é apagado no SIGPAT. O que sai de circulação é **desativado**, continua na lixeira e pode voltar. Toda alteração fica registrada na trilha de auditoria com autor, data e valores antes e depois.",
        },
      ],
    },
    {
      id: "entrar",
      titulo: "Entrar no sistema",
      blocos: [
        {
          t: "passos",
          itens: [
            "Abra o endereço do SIGPAT no navegador.",
            "Informe o e-mail (ou usuário) e a senha que o administrador cadastrou.",
            "Esqueceu a senha? Use **Esqueci minha senha** — chega um link por e-mail, válido por tempo limitado.",
          ],
        },
        {
          t: "p",
          texto:
            "Se o seu usuário estiver desativado, o acesso é recusado mesmo com a senha certa. Nesse caso procure quem administra o sistema na sua organização.",
        },
      ],
    },
    {
      id: "cabecalho",
      titulo: "O cabeçalho: onde você está trabalhando",
      blocos: [
        {
          t: "p",
          texto:
            "No alto de toda tela aparece a **filial** e o **departamento** em que você está trabalhando. Não é enfeite: é o que o sistema usa para preencher sozinho os cadastros que você fizer.",
        },
        {
          t: "lista",
          itens: [
            "Quem atua em uma única filial e um único departamento vê apenas o nome escrito — não há o que escolher.",
            "Quem atende mais de uma área vê um seletor; basta clicar e trocar. A troca vale para as próximas telas e continua valendo no próximo acesso.",
            "Quem tem acesso geral vê a organização inteira nas opções.",
          ],
        },
        {
          t: "p",
          texto:
            "Cadastrou um bem sem informar a filial? Ele entra na filial ativa. O mesmo vale para o departamento. Se você preencher esses campos à mão, o que você escreveu prevalece — desde que esteja dentro da sua área de atuação.",
        },
        {
          t: "p",
          texto:
            "**As listas seguem a unidade do cabeçalho.** Bens móveis, frota, imóveis, almoxarifado, acessórios, componentes, empréstimos, devolução, saída de veículo e inventário mostram o que está na unidade ativa — é lá que a coisa está fisicamente.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "O filtro nunca é silencioso: cada tela mostra uma faixa dizendo **em qual unidade está procurando**, com o link **Ver toda a minha área** ao lado. Um clique, e você vê tudo o que o seu grupo alcança.",
        },
        {
          t: "p",
          texto:
            "Pessoas não seguem a unidade: elas pertencem a um departamento, não a um endereço. E o cabeçalho nunca amplia o que você vê — quem decide isso é a abrangência do seu grupo.",
        },
      ],
    },
    {
      id: "painel",
      titulo: "O painel",
      blocos: [
        {
          t: "p",
          texto:
            "A primeira tela depois de entrar é o **Painel**. Ele reúne os números, os gráficos e as pendências do seu dia — o que antes ficava dividido entre duas telas agora está em uma só.",
        },
        {
          t: "p",
          texto:
            "O painel já vem montado conforme o seu **perfil**: o Gestor de Patrimônio encontra movimentações, empréstimos atrasados, inventário e bens sem responsável; o Gestor de Frota, viagens atrasadas, documentos vencendo, consumo do mês e multas sem condutor; a Equipe de TI, licenças, garantias e a saúde do sistema; o Contador, a posição contábil e as baixas; a administração e o controle interno, o valor do patrimônio, as baixas e perdas e o ranking por setor. Quem está em mais de um perfil recebe a soma. Ninguém precisa configurar nada para começar a trabalhar.",
        },
        {
          t: "p",
          texto:
            "Para deixá-lo do seu jeito, clique em **Personalizar**, no alto à direita:",
        },
        {
          t: "lista",
          itens: [
            "**Incluir** um cartão da lista de disponíveis — só aparecem os que o seu acesso alcança.",
            "**Remover** o que não interessa.",
            "**Mover** para cima ou para baixo, definindo a ordem.",
            "**Criar atalhos** para as telas que você mais usa; eles aparecem no cartão *Meus atalhos*.",
            "**Usar o painel do meu perfil**, quando quiser recomeçar do conjunto pronto.",
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A personalização é **sua**: não muda o painel de mais ninguém. E os números respeitam a sua área de atuação — o painel nunca soma bens de uma filial que você não administra.",
        },
        {
          t: "p",
          texto:
            "O painel se atualiza **sozinho**: quando alguém registra uma entrega, uma viagem ou uma baixa, os cartões que dependem disso se refazem em poucos segundos, sem recarregar a página. O indicador **Ao vivo** fica abaixo do título; se a conexão cair, aparece **Atualiza a cada minuto** e o painel continua se atualizando nesse ritmo até a conexão voltar.",
        },
        {
          t: "p",
          texto:
            "**Modo TV:** o botão **Modo TV**, ao lado de Personalizar, abre o mesmo painel em tela cheia, sem menu, com letras grandes e os cartões trocando sozinhos a cada 20 segundos. As setas do teclado trocam a tela e a barra de espaço para o rodízio. Se a TV perder contato com o SIGPAT por mais de 3 minutos, aparece um aviso em vermelho dizendo desde quando os números podem estar desatualizados.",
        },
        {
          t: "p",
          texto:
            "Para a **TV da portaria**, crie um usuário só para a TV e dê a ele o papel **Tela de painel (TV)**. Essa conta abre direto no modo TV, não entra nas outras telas e, de início, mostra só contagens (bens, situação, categoria e frota), sem nome de pessoa, tombamento ou valor. Para mudar os cartões, use o botão **Cartões** na própria TV. Não dê esse papel a uma pessoa: ela ficaria presa à TV. A sessão da TV vence em 7 dias, como a de todos; quando vencer, entre de novo.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "O painel **não mostra a trilha de auditoria**. Ela contém dados pessoais e ferramenta de conferência, não informação de trabalho diário: fica em **Administração › Auditoria**, para quem tem permissão.",
        },
      ],
    },
    {
      id: "menu",
      titulo: "O menu",
      blocos: [
        {
          t: "p",
          texto:
            "No computador o menu fica à esquerda, dividido em seções que abrem e fecham (Patrimônio, Estoque, Operação, Pessoas, Contabilidade, Relatórios, Administração, Ajuda). O sistema lembra quais você deixou abertas. No celular o menu vira uma grade de atalhos.",
        },
        {
          t: "p",
          texto:
            "O menu mostra apenas o que você pode usar. Some dali o que o seu grupo não alcança e o que pertence a módulo desligado — e a seção que fica sem nenhum item também some.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Esconder não é só arrumação: digitar o endereço de uma tela que não é do seu acesso leva à mensagem **Esta tela não é do seu acesso**, com o nome da permissão que falta. Leve esse nome a quem administra — é uma marcação na tela de grupos.",
        },
        {
          t: "p",
          texto:
            "Painel, manual, notificações, alertas e a segurança da sua conta são de todos, sem exigir permissão.",
        },
      ],
    },
    {
      id: "listas",
      titulo: "Como as listas funcionam",
      blocos: [
        {
          t: "p",
          texto:
            "Quase toda tela de listagem segue o mesmo padrão: campo de busca, filtros, paginação e um botão de novo cadastro. Os filtros ficam gravados no endereço da página — dá para salvar nos favoritos ou mandar o link pronto para um colega.",
        },
        {
          t: "lista",
          itens: [
            "A busca procura por nome, etiqueta, número de série e afins, conforme a tela.",
            "As listas nunca mostram itens desativados; para vê-los, use **Desativados** em Administração.",
            "As colunas de valor (preço, custo) só aparecem para quem tem permissão de ver valores.",
          ],
        },
      ],
    },
  ],
};

export const ESTRUTURA: Capitulo = {
  slug: "estrutura",
  titulo: "Estrutura da organização",
  resumo: "Filiais em níveis, departamentos, locais, categorias e o catálogo padrão.",
  secoes: [
    {
      id: "organizacao",
      titulo: "A organização",
      blocos: [
        {
          t: "p",
          texto:
            "Toda informação do SIGPAT pertence a uma organização. No cadastro dela vão o nome, o CNPJ, o tipo (igreja, escola, empresa, instituto, associação) e a **natureza jurídica**, que define qual plano de contas será instalado se a contabilidade for usada.",
        },
        {
          t: "p",
          texto:
            "Em **Configurações › Organizações** o super-administrador cria e edita organizações. Uma instalação pode atender várias — os dados nunca se cruzam.",
        },
      ],
    },
    {
      id: "filiais",
      titulo: "Filiais em vários níveis",
      blocos: [
        {
          t: "p",
          texto:
            "As unidades ficam em **Configurações › Locais**, e formam uma árvore de profundidade livre. A Matriz tem filiais; uma filial pode ter as suas próprias:",
        },
        { t: "codigo", texto: "Matriz\n├── Filial A\n│   ├── Filial AA\n│   └── Filial AB\n└── Filial B" },
        {
          t: "p",
          texto:
            "O campo **Tipo** de cada local diz o que ele é. Locais do tipo *filial* (e a raiz da árvore) são unidades de trabalho e aparecem no seletor do cabeçalho. Os demais — prédio, andar, sala, prateleira — descrevem onde o bem está fisicamente e não viram opção de trabalho.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Quem responde por uma filial responde automaticamente pelas filiais abaixo dela. Dar acesso à Filial A alcança a AA e a AB sem precisar cadastrar cada uma.",
        },
      ],
    },
    {
      id: "departamentos",
      titulo: "Departamentos",
      blocos: [
        {
          t: "p",
          texto:
            "Departamentos são as áreas internas — Louvor, Mídia, Secretaria, TI, Manutenção, Ensino. Também aceitam hierarquia (um departamento pai). Ficam em **Configurações › Departamentos**.",
        },
        {
          t: "p",
          texto:
            "Filial e departamento são coisas diferentes e se cruzam: o Ministério de Louvor da Filial B é a filial *Filial B* mais o departamento *Louvor*. É esse cruzamento que a abrangência dos grupos usa.",
        },
      ],
    },
    {
      id: "categorias",
      titulo: "Categorias, modelos, fabricantes e fornecedores",
      blocos: [
        {
          t: "tabela",
          colunas: ["Cadastro", "Para que serve"],
          linhas: [
            ["Categorias", "Agrupam os itens (Informática, Instrumentos, Mobiliário). Definem se a entrega exige termo de responsabilidade e ligam o item à conta contábil e ao índice de correção."],
            ["Modelos", "O modelo de fábrica (Notebook Dell 3420). Diz se o item exige número de série e já traz categoria e fabricante."],
            ["Fabricantes", "Marca, site, telefone de suporte e página de garantia."],
            ["Fornecedores", "De quem se comprou: contato, CNPJ, telefone, endereço."],
            ["Status", "As situações que um bem pode ter (Disponível, Em uso, Manutenção, Baixado), com cor e comportamento."],
            ["Depreciações", "Tabelas de vida útil aplicadas aos modelos."],
            ["Campos personalizados", "Campos extras seus, específicos da entidade."],
          ],
        },
      ],
    },
    {
      id: "catalogo",
      titulo: "Catálogo padrão",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Configurações › Catálogo padrão** o sistema instala de uma vez um conjunto pronto de categorias, status, fabricantes e modelos coerente com o tipo da sua entidade. É o caminho mais rápido para sair do zero.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A instalação é idempotente: rodar de novo não duplica nada, apenas completa o que faltava.",
        },
      ],
    },
  ],
};
