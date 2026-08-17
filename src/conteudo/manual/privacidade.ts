import type { Capitulo } from "./tipos";

/**
 * O capítulo de dados pessoais.
 *
 * Descreve o que o sistema **faz**, incluindo o que ele não faz. Um manual que
 * promete conformidade que o código não entrega é pior que um manual omisso:
 * a entidade responde pelo que prometeu ao titular, e descobrir na auditoria
 * que "excluir" era "desativar" é tarde demais.
 */
export const DADOS_PESSOAIS: Capitulo = {
  slug: "dados-pessoais",
  titulo: "Dados pessoais e LGPD",
  resumo: "Que dado pessoal o sistema guarda, quem vê, por quanto tempo e o que fica por conta da entidade.",
  secoes: [
    {
      id: "o-que-guarda",
      titulo: "Que dados pessoais o sistema guarda",
      blocos: [
        {
          t: "p",
          texto:
            "Controlar patrimônio exige saber **quem está com o quê**, e isso é dado pessoal. Esta é a lista completa do que o SIGPAT armazena:",
        },
        {
          t: "tabela",
          colunas: ["Onde", "O que"],
          linhas: [
            ["Pessoas", "Nome, CPF, RG, e-mail, telefone, matrícula, observações e — para quem dirige — número, categoria e validade da CNH."],
            ["Usuários", "Nome, e-mail, nome de usuário, telefone, matrícula funcional e foto de perfil."],
            ["Viagens da frota", "Número e categoria da CNH do condutor **no momento da viagem**, guardados junto da viagem."],
            ["Fornecedores", "Nome, documento, telefone e e-mail do contato."],
            ["Termos de responsabilidade", "Data, hora e **endereço IP** de quem aceitou o termo — é o que dá valor probatório ao aceite."],
            ["Trilha de auditoria", "Quem fez, quando, de qual endereço IP, em qual registro e o que mudou de valor."],
            ["Fotos e anexos", "Imagens de bens, avarias e documentos. Podem capturar pessoas sem intenção — vale conferir antes de anexar."],
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Campo em branco não é guardado. Se a entidade não precisa do CPF do membro para controlar o patrimônio, **não preencha** — o menor conjunto de dados é sempre o mais seguro, e a LGPD chama isso de necessidade.",
        },
      ],
    },
    {
      id: "quem-ve",
      titulo: "Quem consegue ver",
      blocos: [
        {
          t: "lista",
          itens: [
            "A ficha de uma pessoa só abre para quem tem a permissão de **ver pessoas** e cuja área de atuação alcança o departamento dela. As duas condições valem ao mesmo tempo.",
            "A trilha de auditoria fica em **Administração › Auditoria** e exige permissão própria. Ela **não** aparece no painel de ninguém.",
            "Senha, segredo da verificação em duas etapas, códigos de recuperação e assinaturas **nunca** são exibidos, nem na trilha — aparecem como `••••••••`.",
            "CPF, RG, e-mail, telefone, CNH, matrícula e endereço IP aparecem **mascarados** na trilha: as duas pontas visíveis bastam para conferir o registro sem expor o número.",
            "Quem consulta a trilha **também fica registrado**, com data, hora e endereço de origem. Exportação é sempre registrada.",
          ],
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "O mascaramento vale para a **trilha**. Nas telas de cadastro, quem tem permissão de ver pessoas vê os dados por inteiro — é para isso que a permissão existe. Conceda-a com parcimônia.",
        },
      ],
    },
    {
      id: "apagar",
      titulo: "Excluir, desativar e o direito de eliminação",
      blocos: [
        {
          t: "nota",
          tom: "atencao",
          texto:
            "**Excluir, no sistema, significa desativar.** O registro sai de circulação e continua no banco de dados; ele pode ser restaurado em **Administração › Desativados**. Um gatilho no banco recusa a exclusão física.",
        },
        {
          t: "p",
          texto:
            "A trilha de auditoria vai além: ela é **somente-inserção**. Não aceita alteração nem exclusão, nem pelo administrador. É o que dá valor a uma trilha — se dá para apagar, ela não prova nada.",
        },
        {
          t: "p",
          texto:
            "A consequência prática precisa estar clara para quem responde pela entidade: **o pedido de eliminação de um titular (art. 18 da LGPD) não se cumpre por nenhuma tela do sistema.** Desativar a pessoa a tira das listas e das operações, mas os dados continuam gravados. A remoção definitiva exige uma purga feita direto no banco por quem administra o servidor, e ela não alcança a trilha de auditoria.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Isso é uma escolha de projeto, não um esquecimento: a integridade do histórico patrimonial e a prestação de contas exigem que o registro do passado não mude. Conciliar essa guarda com o pedido do titular é decisão do encarregado da entidade — em geral apoiada na obrigação legal de guarda e no exercício regular de direitos.",
        },
      ],
    },
    {
      id: "backups",
      titulo: "Backups e cópias",
      blocos: [
        {
          t: "nota",
          tom: "atencao",
          texto:
            "O arquivo de backup é uma cópia do banco **sem cifra**: contém CPF, RG, telefones, e-mails e a trilha inteira em texto legível. Trate-o com o mesmo cuidado do banco — e cifre o arquivo antes de levá-lo para nuvem, disco externo ou e-mail.",
        },
        {
          t: "p",
          texto:
            "O mesmo vale para as planilhas exportadas dos relatórios: uma vez baixadas, saem do controle de permissões do sistema e passam a depender de quem as guarda.",
        },
      ],
    },
    {
      id: "limites",
      titulo: "O que o sistema não faz",
      blocos: [
        {
          t: "p",
          texto:
            "Para não haver surpresa numa auditoria, estes recursos **não existem** hoje:",
        },
        {
          t: "lista",
          itens: [
            "**Anonimização automática** — não há botão que substitua os dados de uma pessoa por valores neutros.",
            "**Prazo de guarda configurável** — nada é descartado por tempo; o que entra fica até alguém tirar.",
            "**Registro de base legal ou consentimento** — o sistema não pergunta nem guarda por que cada dado foi coletado.",
            "**Fila de pedidos do titular** — não há tela para receber e acompanhar solicitações de acesso, correção ou eliminação.",
            "**Relatório pronto de dados de um titular** — para atender um pedido de acesso, hoje se juntam a ficha da pessoa e os relatórios em que ela aparece.",
          ],
        },
      ],
    },
    {
      id: "responsabilidade",
      titulo: "O que fica por conta da entidade",
      blocos: [
        {
          t: "lista",
          itens: [
            "Designar o **encarregado** pelo tratamento de dados e divulgar o canal de contato do titular.",
            "Definir **por quanto tempo** cada informação será guardada e revisar periodicamente o que já não é necessário.",
            "Revisar quem tem as permissões de **ver pessoas** e de **ver a auditoria** — são as duas que mais expõem.",
            "Decidir quais campos serão realmente preenchidos: coletar CPF e RG de todo mundo por hábito é o erro mais comum.",
            "Guardar e cifrar os backups fora do servidor, e controlar quem baixa planilha de relatório.",
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Este capítulo descreve **o comportamento do sistema**, para apoiar as decisões de quem responde pela entidade. Ele não substitui orientação jurídica nem o programa de privacidade da organização.",
        },
      ],
    },
  ],
};
