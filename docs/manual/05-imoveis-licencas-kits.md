# 5. Imóveis, licenças, rede e kits

> Bens imóveis, softwares com assentos, o acesso de rede aos equipamentos e conjuntos que saem juntos.

- [Bens imóveis](#imoveis)
- [Licenças de software](#licencas)
- [Rede: como chegar a cada equipamento](#rede)
- [Kits](#kits)

---

<a id="imoveis"></a>

## Bens imóveis

**Patrimônio › Bens imóveis** guarda terrenos, templos, salões e prédios: matrícula, cartório, área do terreno e construída, endereço, IPTU, valor venal, data e valor de aquisição, benfeitorias e documentos digitalizados.

Imóveis também entram na contabilidade. Terreno não deprecia; edificação deprecia — o plano de contas já separa os dois.

Quando o imóvel é **alugado ou cedido**, o cadastro guarda o contrato: locador e contato, início e fim, valor do aluguel, dia do vencimento e índice de reajuste.

> **Atenção —** O fim do contrato vira **alerta 60 dias antes** — prazo com que se renegocia um aluguel sem pressa. Contrato já vencido aparece em vermelho na central de alertas e no painel.

<a id="licencas"></a>

## Licenças de software

Em **Patrimônio › Licenças** cada licença tem um número de **assentos**. Ao atribuir a licença a uma pessoa ou a um computador, um assento é consumido; ao liberar, ele volta.

O relatório de conformidade mostra assentos usados contra o total e o vencimento de cada licença — é a resposta rápida para "estamos usando mais do que compramos?".

<a id="rede"></a>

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

<a id="kits"></a>

## Kits

Kit é um conjunto que anda junto: o kit de som (mesa, dois microfones, cabos), o kit de transmissão (câmera, tripé, cartão). Monte o kit uma vez e empreste o conjunto inteiro em uma operação só.

> **Nota —** O kit não substitui o cadastro dos itens: cada peça continua com a sua etiqueta e o seu histórico próprio.

---

← [Frota](04-frota.md) · [Índice](README.md) · [Estoque](06-estoque.md) →

*Capítulo 5 de 14 — Manual do SIGPAT*
