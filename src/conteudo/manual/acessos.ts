import type { Capitulo } from "./tipos";

export const ACESSOS: Capitulo = {
  slug: "acessos",
  titulo: "Usuários, grupos e acesso",
  resumo: "Quem entra, o que pode fazer e até onde enxerga — permissões, abrangência e contexto.",
  secoes: [
    {
      id: "tres-camadas",
      titulo: "As três perguntas do controle de acesso",
      blocos: [
        {
          t: "p",
          texto:
            "O acesso no SIGPAT responde a três perguntas independentes. Confundi-las é a causa mais comum de \"não estou vendo o que deveria\":",
        },
        {
          t: "tabela",
          colunas: ["Pergunta", "Quem responde", "Onde se configura"],
          linhas: [
            ["O que a pessoa pode fazer?", "As **permissões** do grupo", "Configurações › Papéis e permissões"],
            ["Sobre o que ela pode fazer isso?", "A **abrangência** do grupo", "Na tela do grupo, aba de áreas"],
            ["Onde ela está trabalhando agora?", "O **contexto**", "Seletor no cabeçalho"],
          ],
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Permissão sem abrangência não serve de nada, e abrangência sem permissão também não. As duas precisam concordar. O contexto é só conveniência — ele preenche formulários, não restringe nada.",
        },
      ],
    },
    {
      id: "usuarios",
      titulo: "Usuários",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Configurações › Usuários** cadastram-se quem entra no sistema: nome, e-mail, usuário, senha e os grupos a que pertence. Um usuário pode estar em mais de um grupo — nesse caso ele soma as permissões e soma as áreas de todos eles.",
        },
        {
          t: "p",
          texto:
            "Usuário que sai da entidade é **desativado**, nunca apagado: o histórico do que ele fez precisa continuar apontando para alguém.",
        },
      ],
    },
    {
      id: "duas-etapas",
      titulo: "Verificação em duas etapas",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Configurações › Segurança da conta** cada pessoa liga a verificação em duas etapas da sua própria conta. Ligada, a entrada passa a pedir um código de seis dígitos gerado no celular, além da senha.",
        },
        {
          t: "passos",
          itens: [
            "Clique em **Ativar verificação**.",
            "Leia o QR Code no aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy, 1Password e similares). Se a câmera não ajudar, digite a chave mostrada ao lado.",
            "Digite o código que apareceu no aplicativo para confirmar.",
            "**Guarde os dez códigos de recuperação** que aparecem em seguida, fora do celular. Eles não são mostrados outra vez.",
          ],
        },
        {
          t: "p",
          texto:
            "Perdeu o celular? Entre com um dos códigos de recuperação no lugar do código de seis dígitos. Cada código vale **uma única vez**; quando estiverem acabando, gere um lote novo na mesma tela.",
        },
        {
          t: "p",
          texto:
            "Para desligar, informe a senha atual — sem isso, quem sentasse na sua máquina com a sessão aberta desligaria a proteção.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Se o código for recusado repetidamente, confira a **hora do celular**: o código muda a cada 30 segundos e depende do relógio estar certo.",
        },
      ],
    },
    {
      id: "grupos",
      titulo: "Grupos e permissões",
      blocos: [
        {
          t: "p",
          texto:
            "Grupo (ou papel) é um conjunto de permissões. O sistema já vem com seis: **Super-Admin**, **Administrador**, **Gestor de Patrimônio**, **Operador**, **Colaborador** e **Auditor**. Você pode criar quantos quiser — Frota da Sede, Louvor Filial B, Secretaria Escolar.",
        },
        {
          t: "p",
          texto:
            "Cada permissão é um par **recurso : ação**. Os recursos vão de bens, veículos, imóveis, kits, licenças e pessoas até usuários, papéis, auditoria e contabilidade. As ações são ver, criar, alterar, desativar, restaurar, entregar, receber, exportar, conferir e administrar.",
        },
        {
          t: "p",
          texto:
            "Na tela do grupo, a matriz de permissões cruza recursos e ações; marque o que aquele grupo pode fazer.",
        },
      ],
    },
    {
      id: "abrangencia",
      titulo: "Abrangência: até onde o grupo enxerga",
      blocos: [
        {
          t: "p",
          texto:
            "Na mesma tela do grupo você cadastra as **áreas de atuação**. Cada área é um recorte com até quatro dimensões, todas opcionais:",
        },
        {
          t: "lista",
          itens: [
            "**Filial** — a unidade e tudo o que estiver abaixo dela na árvore.",
            "**Departamento** — o setor e os seus subordinados.",
            "**Empresa** — a pessoa jurídica proprietária, quando a entidade separa por CNPJ.",
            "**Categoria** — o tipo de bem (instrumentos, informática, veículos).",
            "**Somente leitura** — o grupo acompanha aquela área, mas não altera nada nela.",
          ],
        },
        {
          t: "p",
          texto:
            "Dentro de um recorte as dimensões **se somam**: filial B + departamento Louvor + categoria Instrumentos significa \"os instrumentos do louvor na filial B\". Entre recortes vale a **união**: acrescentar um segundo recorte amplia o alcance do grupo.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Grupo **sem nenhuma área cadastrada enxerga a organização inteira**. É o comportamento de acesso geral — e é o padrão de quem nunca mexeu nessa tela.",
        },
      ],
    },
    {
      id: "rede",
      titulo: "Um grupo para uma rede inteira",
      blocos: [
        {
          t: "p",
          texto:
            "Uma rede com dezenas de congregações não precisa de um grupo *Louvor* para cada uma. Crie **um** grupo por função — Ministério de Louvor, Mídia, Almoxarifado — e, ao cadastrar o usuário, informe a **unidade** dele.",
        },
        {
          t: "p",
          texto:
            "O grupo diz o **assunto** (o louvor responde pelos instrumentos do departamento de louvor); o vínculo do usuário diz a **igreja**. O líder de louvor de Manaus e o de Recife usam o mesmo grupo e não enxergam nada um do outro.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "A unidade do vínculo **estreita**, nunca alarga: se o grupo já é limitado a uma filial, apontar o usuário para outra não lhe dá acesso a ela — nesse caso ele não enxerga nada, que é a saída segura de um cadastro torto.",
        },
      ],
    },
    {
      id: "exemplos",
      titulo: "Exemplos práticos",
      blocos: [
        {
          t: "tabela",
          colunas: ["Precisa de", "Permissões", "Áreas"],
          linhas: [
            ["Grupo que só cuida dos veículos da Sede", "veículo: ver, criar, alterar, saída, retorno", "Uma área: filial **Sede**"],
            ["Ministério de Louvor da Filial B, responsável pelos instrumentos, cabos e microfones", "bem: ver, criar, alterar; empréstimo: entregar e receber", "Uma área: filial **Filial B** + departamento **Louvor** + categoria **Instrumentos**"],
            ["Coordenador que opera a Filial A e acompanha a Filial B", "as permissões de operação", "Duas áreas: **Filial A**; e **Filial B** marcada como somente leitura"],
            ["Responsável pela Filial A e por tudo abaixo dela (AA e AB)", "as permissões da função", "Uma área: filial **Filial A** — as filhas entram sozinhas"],
            ["Auditor da entidade inteira", "ver, exportar, conferir", "Nenhuma área (acesso geral)"],
            ["Rede com 90 congregações, um grupo de louvor para todas", "bem: ver, criar, alterar; empréstimo", "Uma área no grupo: departamento **Louvor** + categoria **Instrumentos**; a igreja vem do **vínculo de cada usuário**"],
          ],
        },
      ],
    },
    {
      id: "contexto",
      titulo: "Contexto de trabalho",
      blocos: [
        {
          t: "p",
          texto:
            "O seletor do cabeçalho diz **onde a pessoa está trabalhando agora**. Ele só oferece filiais e departamentos dentro da abrangência do grupo — e o sistema confere isso de novo a cada gravação, então não adianta forçar.",
        },
        {
          t: "p",
          texto:
            "Quem tem uma única filial e um único departamento não vê seletor nenhum: o contexto é o que ele tem, e pronto.",
        },
        {
          t: "p",
          texto:
            "Serve para preencher: o bem cadastrado herda a filial e o departamento ativos. Não serve para esconder: as listas continuam mostrando tudo o que a abrangência alcança.",
        },
      ],
    },
    {
      id: "diagnostico",
      titulo: "Quando alguém não vê o que deveria",
      blocos: [
        {
          t: "passos",
          itens: [
            "Confira o **grupo** da pessoa em Configurações › Usuários.",
            "Na tela do grupo, veja se a **permissão** daquele recurso e daquela ação está marcada.",
            "Veja as **áreas** do grupo: a filial, o departamento ou a categoria do registro está dentro de alguma delas?",
            "Se a área existe mas nada pode ser alterado, confira se ela não está marcada como **somente leitura**.",
            "Se tudo parece certo e ainda assim falta acesso, verifique se o registro tem filial e departamento preenchidos — registro sem área não é alcançado por recorte nenhum.",
          ],
        },
      ],
    },
  ],
};

export const ADMINISTRACAO: Capitulo = {
  slug: "administracao",
  titulo: "Administração",
  resumo: "Preferências, identidade visual, listas do sistema, termos, backups, rotinas e lixeira.",
  secoes: [
    {
      id: "preferencias",
      titulo: "Preferências",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Preferências** define o comportamento geral: exibir ou esconder valores nas listas, confirmação em duas etapas, resumo de pendências por e-mail, módulo contábil e a **numeração dos bens**.",
        },
        {
          t: "p",
          texto:
            "Em **Numeração dos bens** ficam três escolhas, que valem sempre que o sistema gera um tombo sozinho — no cadastro, no lote e na folha de etiquetas:",
        },
        {
          t: "tabela",
          colunas: ["Escolha", "O que muda"],
          linhas: [
            ["Usar prefixo antes do número", "Marcado, a etiqueta sai `SIGPAT-0001`. **Desmarcado, sai só o número: `0001`** — é como muita entidade tomba, e nada obriga a usar sigla."],
            ["Prefixo", "A sigla da casa. Fica guardada mesmo com a opção desligada, para quem religar não precisar lembrar qual era."],
            ["Dígitos do número", "Quantas casas, com zeros à esquerda. Quatro dígitos vão até 9999; acervo maior pede seis."],
          ],
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Mudar a numeração vale para os **próximos** números. As etiquetas já emitidas continuam como estão — tombo não se reescreve, é ele que liga a plaqueta na parede ao registro no sistema.",
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "As duas séries convivem sem se misturar: `0001` e `CAD-0001` são bens diferentes, e cada faixa só enxerga a sua. Uma entidade que trocou de padrão no meio do caminho não perde a numeração antiga.",
        },
      ],
    },
    {
      id: "numeracao-por-unidade",
      titulo: "Faixa de tombamento por unidade",
      blocos: [
        {
          t: "p",
          texto:
            "Numa rede, a numeração é **uma só** para a entidade inteira e é o próprio número que diz de quem é o bem: a primeira filial tomba de 1 a 9.999, a segunda de 10.000 a 19.999, e assim por diante. Sem os blocos, duas unidades numerando ao mesmo tempo brigariam pelo mesmo número — e tombo repetido é o defeito que nenhum inventário perdoa.",
        },
        {
          t: "p",
          texto:
            "A grade fica em **Configurações › Numeração dos bens**: uma linha por unidade, com **De** e **Até**. Cada linha mostra quantos números do bloco já foram gastos e qual é o próximo.",
        },
        {
          t: "lista",
          itens: [
            "Unidade **sem faixa** segue a sequência geral da entidade — e essa sequência **pula os blocos reservados**, para nunca entrar no número de quem tem bloco.",
            "O bloco de uma filial vale também para as **salas abaixo dela**: não é preciso configurar sala a sala.",
            "As faixas **não podem se cruzar**. Ao salvar, o sistema recusa nomeando as duas unidades que bateram.",
            "Quando o bloco de uma unidade acaba, o cadastro **para** e diz qual unidade ampliar — seguir numerando invadiria em silêncio a faixa da vizinha.",
            "No cadastro em lote, se não couberem todas as unidades no que resta do bloco, o sistema avisa quantos números ainda cabem antes de gravar.",
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "O gasto do bloco é contado pelo **número da etiqueta**, não pelo local de hoje: bem transferido de filial mantém o tombo de origem, e o número não volta para ninguém. O tombo conta de onde o bem entrou, não onde ele está.",
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Mudar a grade vale para os **próximos** números. Os bens já tombados ficam com o número que receberam.",
        },
      ],
    },
    {
      id: "identidade",
      titulo: "Identidade visual",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Identidade visual** aceita o logotipo da entidade e a cor principal, aplicados nas telas, nos relatórios em PDF e nos termos de responsabilidade.",
        },
      ],
    },
    {
      id: "seguranca",
      titulo: "Segurança da conta",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Segurança da conta** é da sua própria conta, não das dos outros: é onde se liga a verificação em duas etapas e se geram os códigos de recuperação. O passo a passo está no capítulo de acessos.",
        },
      ],
    },
    {
      id: "nomes-menus",
      titulo: "Nomes dos menus",
      blocos: [
        {
          t: "p",
          texto:
            "Em **Configurações › Nomes dos menus** você troca o nome de qualquer item ou seção do menu lateral pelo vocabulário da sua entidade. A igreja chama de *Ministérios* o que a escola chama de *Departamentos*; *Bens móveis* pode virar *Acervo*, *Frota* pode virar *Veículos da Casa*.",
        },
        {
          t: "passos",
          itens: [
            "Abra **Configurações › Nomes dos menus**.",
            "Cada linha mostra o nome de fábrica à esquerda e um campo à direita. Escreva o nome que a sua entidade usa.",
            "Clique em **Salvar nomes**. O menu muda na hora, para todos os usuários da organização.",
          ],
        },
        {
          t: "lista",
          itens: [
            "Campo em branco volta ao nome padrão — é como se desfaz uma troca sem precisar lembrar o texto original.",
            "**Restaurar todos os nomes padrão** desfaz tudo de uma vez.",
            "O limite é de 32 caracteres: o nome precisa caber na barra lateral e no menu do celular.",
          ],
        },
        {
          t: "nota",
          tom: "info",
          texto:
            "Renomear muda **só o que aparece no menu**. Os endereços das telas continuam os mesmos, então links salvos nos favoritos seguem funcionando, e o manual continua se referindo aos nomes de fábrica.",
        },
      ],
    },
    {
      id: "listas",
      titulo: "Listas do sistema",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Listas do sistema** é onde toda classificação do SIGPAT é cadastrada. Não existe lista fixa no código: tipo de pessoa, tipo de local, tipo de movimentação, tipo de manutenção, combustível, categoria de veículo, situação do veículo, tipo de documento, posição de pneu e outras — todas se editam aqui.",
        },
        {
          t: "lista",
          itens: [
            "Cada item tem **rótulo** (o que aparece na tela, livre para mudar) e **código** (a chave interna, estável).",
            "Renomear é seguro: os registros antigos continuam ligados pelo código.",
            "Itens fora de uso são **desativados**, não apagados — os registros históricos continuam mostrando o nome certo.",
            "O sistema sugere listas iniciais conforme o tipo da entidade: a igreja recebe pastor, diácono e líder de célula; a escola recebe professor e aluno.",
          ],
        },
        {
          t: "nota",
          tom: "atencao",
          texto:
            "Algumas listas têm itens de sistema, que não podem ser removidos porque uma regra depende deles. Eles aparecem marcados e só aceitam mudança de rótulo.",
        },
      ],
    },
    {
      id: "termos",
      titulo: "Termos de responsabilidade",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Termos de responsabilidade** guarda os modelos de termo. Cada categoria pode exigir termo na entrega e ter texto próprio. O termo é gerado em PDF, enviado para aceite e arquivado com data, hora e IP do aceite.",
        },
      ],
    },
    {
      id: "backups",
      titulo: "Backups",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Backups** gera e lista as cópias do banco de dados. O arquivo fica na pasta de armazenamento do servidor.",
        },
        {
          t: "nota",
          tom: "cuidado",
          texto:
            "Backup guardado no mesmo servidor não protege contra perda do servidor. Leve as cópias para outro lugar — nuvem, disco externo, outra máquina.",
        },
      ],
    },
    {
      id: "rotinas",
      titulo: "Rotinas e integrações",
      blocos: [
        {
          t: "p",
          texto:
            "**Configurações › Rotinas & Integrações** dispara e acompanha as tarefas automáticas: envio de alertas por e-mail, backup programado e chamadas de webhook para outros sistemas.",
        },
      ],
    },
    {
      id: "lixeira",
      titulo: "Desativados (lixeira)",
      blocos: [
        {
          t: "p",
          texto:
            "**Administração › Desativados** reúne tudo o que saiu de circulação, de qualquer módulo. Dali se restaura o que foi desativado por engano. O registro nunca deixa o banco.",
        },
      ],
    },
    {
      id: "rfid-sso",
      titulo: "RFID e SSO",
      blocos: [
        {
          t: "lista",
          itens: [
            "**RFID e portais** — cadastro dos leitores fixos e das antenas, para leitura em massa na entrada e na saída.",
            "**SSO e diretórios** — integração com login corporativo, para quem já tem um diretório de usuários.",
          ],
        },
      ],
    },
  ],
};

export const DUVIDAS: Capitulo = {
  slug: "duvidas",
  titulo: "Dúvidas frequentes",
  resumo: "As perguntas que aparecem toda semana, com a resposta curta.",
  secoes: [
    {
      id: "faq",
      titulo: "Perguntas e respostas",
      blocos: [
        {
          t: "tabela",
          colunas: ["Pergunta", "Resposta"],
          linhas: [
            ["Apaguei um bem sem querer. E agora?", "Ele não foi apagado, foi desativado. Vá em Administração › Desativados e restaure."],
            ["Cadastrei o bem na filial errada.", "Edite o bem e mude a filial, ou use Operação › Movimentações para transferir — a transferência fica no histórico."],
            ["O menu não mostra a Contabilidade.", "O módulo está desligado. Ligue em Configurações › Preferências."],
            ["Não consigo tirar o veículo.", "Provavelmente há uma viagem aberta. Registre o retorno da anterior."],
            ["O hodômetro foi recusado.", "O valor informado é menor que o último registrado. Confira o número no painel do veículo."],
            ["Não vejo os bens de outra filial.", "A abrangência do seu grupo não alcança aquela filial. Ver o capítulo de acessos."],
            ["Preciso de um tipo de pessoa que não existe.", "Cadastre em Configurações › Listas do sistema, domínio Tipo de pessoa."],
            ["A câmera não abre para escanear.", "O leitor exige HTTPS. Em endereço sem certificado o navegador bloqueia a câmera."],
            ["O QR de \"fotografar pelo celular\" não funciona.", "O celular precisa alcançar o mesmo endereço do computador. Em localhost não funciona: publique o sistema num endereço da rede ou num domínio."],
            ["Quero o histórico de quem mexeu em um registro.", "Abra a ficha do registro e veja a trilha de auditoria, ou use Relatórios › Auditoria."],
            ["Como levo os dados da planilha antiga?", "Administração › Importar. Teste com poucas linhas antes de subir tudo."],
            ["Perdi o celular da verificação em duas etapas.", "Entre com um dos códigos de recuperação que você guardou. Depois, desligue e ligue a verificação de novo no aparelho novo."],
            ["O código de seis dígitos é sempre recusado.", "A hora do celular está errada. Ative o ajuste automático de horário."],
            ["Sirvo em duas organizações com o mesmo e-mail.", "Entre normalmente: o sistema pergunta em qual delas você quer trabalhar."],
            ["O webhook não salva o endereço.", "Endereços da rede interna são recusados de propósito — o servidor só chama serviços externos."],
            ["O kit não sai e diz que falta saldo.", "Algum acessório ou item de almoxarifado do conjunto está sem estoque. A tela mostra qual."],
            ["Aqui não chamamos de \"Bens móveis\".", "Troque o nome em Configurações › Nomes dos menus. Vale para toda a organização."],
            ["Sumiu o menu Analytics.", "Os gráficos viraram cartões do painel. Inclua-os em Painel › Personalizar."],
            ["Quero outro cartão no painel.", "Painel › Personalizar. Só aparecem os cartões que o seu acesso alcança."],
            ["Não acho a auditoria em Relatórios.", "Ela passou para Administração › Auditoria e exige permissão própria."],
          ],
        },
      ],
    },
    {
      id: "suporte",
      titulo: "Suporte",
      blocos: [
        {
          t: "p",
          texto:
            "O SIGPAT é desenvolvido pela **Lidera Tecnologia e Gestão**. Ao pedir ajuda, informe a tela em que estava, o que tentou fazer e o que apareceu na mensagem — isso encurta o atendimento pela metade.",
        },
      ],
    },
  ],
};
