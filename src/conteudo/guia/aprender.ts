/**
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 *
 * Guias de aprendizado do Manual de TI (FR-06): 57 textos — primeiros passos,
 * fundamentos de redes, tarefas nos switches, monitoramento (SNMP), Linux,
 * bancos de dados, resolver problemas e glossário. Traduzidos do russo e
 * adaptados ao Brasil e às plataformas do SIGPAT (os comandos de rede são os de
 * redes.ts). Ficaram fora os 6 de UserGate e os 4 que descrevem recursos do
 * programa de origem que o SIGPAT ainda não tem (divisão de tela, mapa de
 * monitoramento, alertas por e-mail, cofre de senhas).
 *
 * Marcação do corpo: src/lib/rede/marcacao.ts. Vai ao banco pelo `npm run db:guia`.
 * Gerado em 11/12/2026; daqui em diante, edite aqui mesmo.
 */
import type { GuiaDeAprendizado } from "./tipos";

export const GUIAS_DE_APRENDIZADO: readonly GuiaDeAprendizado[] = [
  {
    "id": "start-app",
    "secao": "inicio",
    "nivel": "iniciante",
    "titulo": "O Manual de TI em 5 minutos",
    "resumo": "O que existe no Manual de TI do SIGPAT e o caminho seguro: achar o comando, entender o risco, digitar no seu terminal e salvar.",
    "tags": [
      "início",
      "como usar",
      "manual de TI",
      "busca de comandos",
      "primeiros passos"
    ],
    "corpo": "O Manual de TI fica no menu **Rede → Manual de TI**. Ele **não conecta em nenhum equipamento e não executa comando**: ele mostra o comando certo, explica o que ele faz e avisa o risco. Quem digita é você, no seu programa de terminal.\n\n## O que tem no Manual de TI\n- **Busca de comandos**: escreva em português, do seu jeito — \"mac na porta\", \"reiniciar câmera\", \"espaço em disco\", \"reiniciar apache\", \"backup postgres\". A busca cobre Linux, bancos de dados (MySQL, PostgreSQL) e os equipamentos de rede (Cisco, HPE Aruba, Huawei, Intelbras, TP-Link, MikroTik, Fortinet e pfSense). Ela entende variações da palavra (\"reiniciar\", \"reiniciando\", \"reboot\"), apelidos (\"postgres\") e pequenos erros de digitação.\n- **Redes por plataforma**: a mesma tarefa (ver as VLANs, ligar o SSH, salvar a configuração…) lado a lado em cada fabricante. Útil quando a rede tem switches de marcas diferentes: escolha a coluna do seu equipamento.\n- **Guias** (este material): explicações curtas, do iniciante ao experiente, com links entre si.\n- **Roteiros**: uma tarefa inteira em passos, por plataforma (\"acabou o espaço em disco\", \"o serviço caiu\"…). Siga na ordem.\n\nFora do Manual, no mesmo menu **Rede**:\n- **Ferramentas**: calculadora de sub-rede ([[net-calc]]) e conversor de endereço MAC (escreve o mesmo MAC no formato de cada fabricante e acha os MACs numa saída colada).\n- **Rede**: o cadastro dos switches, roteadores e servidores da rede, com importação de lista.\n\nO caminho seguro tem sempre os mesmos 4 passos: achar o comando, entender o risco, digitar no seu terminal e salvar a configuração.\n\n## 1. Ache o comando\nBusque pelo que você quer fazer. Abra o item e leia a descrição: onde o comando é digitado, o que ele mostra e os exemplos. Se a rede tem mais de um fabricante, confira a plataforma do item — o comando de um Cisco não funciona num Huawei.\n\n## 2. Entenda o risco\nCada item traz um selo de risco:\n\n| Selo | O que quer dizer |\n|---|---|\n| Consulta | Só mostra informação. Pode usar à vontade. |\n| Alteração | Muda o estado ou a configuração. |\n| Perigoso | Pode derrubar um serviço ou uma porta, ou apagar dados. |\n| Crítico | Pode destruir dados ou deixar o equipamento fora de operação. |\n\nVeja também se o item já foi **conferido**: \"Conferido\" quer dizer que alguém da equipe testou num equipamento de verdade. \"Requer conferência\" quer dizer que ainda não — use com mais atenção, e de preferência num equipamento de teste primeiro.\n\n## 3. Digite no seu terminal\nCopie o comando e cole no seu programa de terminal (PuTTY, o Terminal do Windows ou o `ssh` do Linux) — veja [[start-ssh]] e [[start-cli]]. Valores entre chaves duplas, como `{{INTERFACE}}` ou `{{VLAN}}`, são para trocar pelos seus (a porta, o número da VLAN) **antes** de apertar Enter.\n\n## 4. Salve a configuração\nNa maioria dos switches a mudança vale na hora, mas fica só na memória de trabalho: se o equipamento reiniciar, ela some. Salve depois de conferir que deu certo (veja [[sw-save-backup]]). Antes de mexer num equipamento a distância, leia [[sw-safe-change]].\n\n> Enquanto aprende, fique nos comandos com o selo **Consulta** (show, display, print…): eles não mudam nada. Antes de um comando **Perigoso** ou **Crítico**, tenha um jeito de voltar atrás (cópia da configuração, acesso pelo cabo de console — [[start-console]])."
  },
  {
    "id": "start-ssh",
    "secao": "inicio",
    "nivel": "iniciante",
    "titulo": "SSH: o que é e como conectar com segurança",
    "resumo": "Porta 22, usuário e senha, a impressão digital do equipamento e por que nunca ignorar quando ela muda.",
    "tags": [
      "ssh",
      "conectar",
      "putty",
      "chave do host",
      "impressão digital",
      "fingerprint",
      "segurança",
      "known_hosts"
    ],
    "corpo": "SSH é o jeito seguro de administrar um equipamento pela rede: tudo o que você digita e vê vai criptografado. Normalmente usa a **porta TCP 22**.\n\n## Como conectar\nUse o seu programa de terminal. Os três mais comuns:\n\n- **PuTTY** (Windows): em \"Host Name\" ponha o IP, em \"Port\" `22`, marque **SSH** e clique em **Open**. Ele pergunta `login as:` e depois a senha (a senha não aparece enquanto você digita — é normal).\n- **Terminal do Windows** (Windows 10 e 11 já trazem o cliente `ssh`):\n\n```windows\nssh admin@192.168.1.10\n```\n\n- **Linux**:\n\n```linux\nssh admin@192.168.1.10\nssh -p 2222 admin@192.168.1.10\n```\n\nA segunda linha é para quando o SSH escuta em outra porta. Para sair, digite `exit` (ou `logout`; no Huawei, `quit`).\n\n## A impressão digital do equipamento (fingerprint)\nTodo servidor e todo switch com SSH tem uma chave própria, a **chave do host**. Quem confere essa chave é o **seu cliente SSH**: na primeira conexão ele mostra a impressão digital dela (`SHA256:…`) e pergunta se você confia. Se você aceitar, ele guarda e, nas próximas vezes, confere sozinho que você caiu no mesmo equipamento.\n\n- No `ssh` (Windows e Linux) aparece `The authenticity of host '192.168.1.10' can't be established` e a pergunta `Are you sure you want to continue connecting (yes/no/[fingerprint])?`. Responda `yes` só depois de conferir. A chave fica guardada no arquivo `known_hosts` (em `~/.ssh/` no Linux e em `C:\\Users\\<você>\\.ssh\\` no Windows).\n- No PuTTY abre o alerta de segurança dizendo que a chave do servidor não está guardada. **Accept** guarda a chave; **Connect Once** conecta sem guardar; **Cancel** desiste. (Versões antigas do PuTTY mostram Sim/Não/Cancelar.)\n\nNa primeira conexão, se puder, compare a impressão digital com a do próprio equipamento. Num servidor Linux, de um acesso que você já confia (console, outra sessão):\n\n```linux\nssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub\n```\n\nNum switch, o jeito de ver a chave muda conforme o fabricante e a versão. Se não der para conferir, faça a primeira conexão de dentro da rede de gerência, o mais perto possível do equipamento.\n\n## A chave mudou\nSe a chave guardada não bate com a que o equipamento apresentou, o cliente **bloqueia** a conexão:\n- `ssh`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!`\n- PuTTY: alerta de possível falha de segurança (`POTENTIAL SECURITY BREACH`).\n\nIsso é normal depois de reinstalar o sistema, trocar o switch ou regerar a chave dele. **Se nada disso aconteceu, não conecte** e descubra o motivo: é exatamente assim que aparece um equipamento falso no meio do caminho.\n\nQuando a troca foi legítima, apague a chave antiga e conecte de novo (vai aparecer a pergunta da primeira vez):\n\n```linux\nssh-keygen -R 192.168.1.10\n```\n\nO mesmo comando funciona no Terminal do Windows. No PuTTY, aceite a nova chave no próprio alerta — só quando souber por que ela mudou.\n\n## Senhas e chaves\n- O SIGPAT não guarda senha de equipamento. Guarde as senhas do jeito que o seu órgão define, nunca em planilha aberta ou papel colado no rack.\n- Nos servidores Linux é melhor entrar com chave em vez de senha: veja [[lx-ssh-key]].\n- Em servidor, o login direto como `root` com senha costuma ser proibido. Entre com o seu usuário e use `sudo`.\n\n## Switches antigos\nSwitch velho às vezes só conhece algoritmos antigos, e o `ssh` atual recusa na hora, com mensagens como `no matching key exchange method found` ou `no matching host key type found. Their offer: ssh-rsa`. A mensagem diz o que o equipamento oferece (`Their offer: …`): libere **só aquele** algoritmo e **só para aquele** equipamento.\n\nUma vez, na linha de comando:\n\n```linux\nssh -o KexAlgorithms=+diffie-hellman-group1-sha1 -o HostKeyAlgorithms=+ssh-rsa admin@192.168.1.20\n```\n\nOu fixo, no arquivo `~/.ssh/config` (no Windows, `C:\\Users\\<você>\\.ssh\\config`), valendo só para esse switch:\n\n```texto\nHost sw-antigo\n    HostName 192.168.1.20\n    User admin\n    KexAlgorithms +diffie-hellman-group1-sha1\n    HostKeyAlgorithms +ssh-rsa\n```\n\nDepois é só `ssh sw-antigo`. No PuTTY, os algoritmos ficam em Connection → SSH → Kex (e Host keys): suba o algoritmo pedido acima da linha de aviso e **salve a sessão com o nome do switch**, para não afrouxar as outras.\n\n> Algoritmo antigo é mais fraco. Use só na rede de gerência e planeje atualizar o firmware ou trocar o equipamento. Nas versões mais novas do OpenSSH alguns algoritmos velhos (como `ssh-dss`) foram removidos de vez e nem com essas opções funcionam — aí use o PuTTY ou um cliente mais antigo numa máquina isolada."
  },
  {
    "id": "start-cli",
    "secao": "inicio",
    "nivel": "iniciante",
    "titulo": "Como digitar comandos: prompt, ajuda e histórico",
    "resumo": "Os prompts do Linux e dos switches, Tab, ?, as setas, Ctrl+C, o --More-- e o cuidado ao colar várias linhas.",
    "tags": [
      "linha de comando",
      "cli",
      "prompt",
      "tab",
      "ajuda",
      "histórico",
      "more",
      "colar"
    ],
    "corpo": "## O prompt\nO texto antes do cursor diz onde você está:\n- `joao@srv01:~$` — Linux, usuário comum. Se termina em `#` (`root@srv01:~#`), você é o root: cuidado redobrado.\n- `SW1>` — switch (Cisco, Intelbras, TP-Link, Aruba) no modo de usuário, quase só consulta. `SW1#` — modo privilegiado (todos os show, salvar, entrar na configuração). `SW1(config)#` — configuração geral. `SW1(config-if)#` — configuração de uma porta.\n- `<HUAWEI>` — Huawei no modo usuário (só consulta); `[HUAWEI]` — dentro do `system-view` (configuração).\n- `[admin@MikroTik] >` — MikroTik. Não tem modo enable nem \"configure\": a configuração é uma árvore de menus (`/interface`, `/ip`, `/system`…).\n\nPara entrar e sair da configuração em cada fabricante, procure \"modo de configuração\" no Manual de TI ou veja a tela **Redes por plataforma**.\n\n## Os ajudantes\n- **Tab** completa o comando ou o nome do arquivo.\n- **?** (nos switches) mostra o que pode vir em seguida: `show ?`, `show interfaces ?`. No Huawei a consulta é `display`: `display ?`.\n- **↑ / ↓** trazem os comandos anteriores.\n- **Ctrl+C** interrompe um comando no Linux (um `ping` sem fim, por exemplo). No Cisco, um ping ou traceroute longo para com **Ctrl+Shift+6**.\n- Saída comprida para em `--More--`: **espaço** mostra a próxima tela, **Enter** a próxima linha, **q** para.\n\nPara tirar a paginação só nesta sessão (útil antes de copiar uma configuração inteira):\n\n```cisco-ios\nterminal length 0\n```\n\n```aruba-os\nno page\n```\n\n```huawei-vrp\nscreen-length 0 temporary\n```\n\n## Colar várias linhas\nAo colar várias linhas de uma vez, **cada linha é executada como um comando**, uma atrás da outra, e o equipamento não para no primeiro erro. O PuTTY cola na hora, com o botão direito do mouse, sem perguntar; o Terminal do Windows costuma pedir confirmação antes de colar texto com várias linhas.\n\n- Leia o bloco inteiro antes de colar.\n- Cole em partes pequenas e confira a resposta de cada uma.\n- Se aparecer erro (`% Invalid input`, `Error:`), pare e veja o que aconteceu antes de seguir.\n\n## Abreviações\nOs switches estilo Cisco aceitam palavras abreviadas, desde que não haja ambiguidade: `sh run` = `show running-config`, `conf t` = `configure terminal`. No Huawei, `dis cur` = `display current-configuration`. No Manual de TI os comandos estão sempre por extenso, para você entender o que cada um faz."
  },
  {
    "id": "start-console",
    "secao": "inicio",
    "nivel": "iniciante",
    "titulo": "Cabo de console (porta COM): a primeira conexão no switch",
    "resumo": "Como entrar num switch novo ou \"perdido\" sem rede: cabo, porta COM, velocidade e os primeiros comandos.",
    "tags": [
      "console",
      "porta com",
      "com3",
      "serial",
      "adaptador usb",
      "cabo rollover",
      "cabo de console",
      "switch novo",
      "sem acesso",
      "putty"
    ],
    "corpo": "A porta de console serve para quando não dá para chegar no switch pela rede: ele é novo e ainda não tem IP, alguém esqueceu o endereço, ou uma mudança na VLAN de gerência ou numa ACL cortou o acesso. O console funciona sempre, mesmo sem nenhuma configuração.\n\n## O que você precisa\n- **Cabo de console**: o azul da Cisco, RJ-45 ↔ DB9 (rollover), ou um cabo USB ↔ RJ-45. Alguns switches novos têm uma porta USB-C ou mini-USB marcada \"Console\".\n- **Adaptador USB ↔ serial**, se o computador não tem a porta DB9 (quase nenhum notebook tem). Ele precisa de driver — os chips mais comuns são CH340, PL2303 e FTDI.\n- O **número da porta** no Windows: Gerenciador de Dispositivos → \"Portas (COM e LPT)\" → por exemplo **COM3**. Ou, no PowerShell, `Get-PnpDevice -Class Ports -PresentOnly`.\n- O **nome da porta** no Linux: normalmente `/dev/ttyUSB0` (ou `/dev/ttyACM0`). Para descobrir: `ls /dev/ttyUSB* /dev/ttyACM*` ou `sudo dmesg | grep tty` logo depois de ligar o cabo.\n\n## Como conectar\n**Windows — PuTTY** (o Terminal do Windows não abre porta serial):\n1. Em \"Connection type\" marque **Serial**.\n2. Em \"Serial line\" ponha a porta (`COM3`) e em \"Speed\" a velocidade: **9600** na grande maioria dos switches. Alguns modelos novos usam **115200** — confira no manual do equipamento.\n3. Em Connection → Serial confira: 8 data bits, 1 stop bit, parity None, flow control **None**.\n4. Clique em **Open**. Se a tela ficar vazia, aperte **Enter**: o console costuma ficar calado até você apertar uma tecla.\n\n**Linux**:\n\n```linux\nsudo usermod -aG dialout $USER\nscreen /dev/ttyUSB0 9600\n```\n\nA primeira linha dá ao seu usuário permissão na porta serial (vale depois de sair e entrar de novo na sessão). Para sair do `screen`: **Ctrl+A** e depois **K**, confirmando com `y`. Quem prefere o `minicom`: `minicom -D /dev/ttyUSB0 -b 9600`.\n\n## Se não funcionar\n- Tela vazia mesmo com Enter → confira a velocidade (tente 115200), se o cabo é de console (cabo de rede comum não serve) e se ele está na porta **Console**, não numa porta de rede.\n- A porta COM não aparece → falta o driver do adaptador, ou você escolheu outro número.\n- \"Não foi possível abrir a porta\" / `Unable to open connection` → a porta está em uso por outro programa (outra janela do PuTTY, por exemplo). No Linux, confira se o usuário está no grupo `dialout`.\n- Aparecem caracteres estranhos → a velocidade está errada.\n\n## O que fazer em seguida\nQuase sempre o console é usado para dar ao switch um **IP de gerência** e, a partir daí, trabalhar por SSH. No Cisco IOS (os números são exemplo: VLAN 10, IP 192.168.1.10, gateway 192.168.1.1):\n\n```cisco-ios\nconfigure terminal\ninterface vlan 10\nip address 192.168.1.10 255.255.255.0\nno shutdown\nexit\nip default-gateway 192.168.1.1\nend\n```\n\nNo Huawei:\n\n```huawei-vrp\nsystem-view\ninterface Vlanif10\nip address 192.168.1.10 255.255.255.0\nquit\nip route-static 0.0.0.0 0.0.0.0 192.168.1.1\nreturn\n```\n\nNo Intelbras:\n\n```intelbras\nconfigure\ninterface vlan 1\nip address 192.168.1.10 255.255.255.0\nexit\nip route 0.0.0.0 0.0.0.0 192.168.1.1\nend\n```\n\nOs demais fabricantes estão na tela **Redes por plataforma** (procure \"IP de gerência\"). Depois **salve** — no Cisco IOS e no Intelbras `copy running-config startup-config`, no Huawei `save` (veja [[sw-save-backup]]). Para ligar o SSH, veja [[start-ssh]] e [[start-telnet]]; para escolher o IP e a máscara, [[net-calc]].\n\n> O console dá acesso total ao equipamento. Em muitos modelos é por ele que se faz a recuperação de senha — por isso switch fica em rack trancado."
  },
  {
    "id": "start-telnet",
    "secao": "inicio",
    "nivel": "iniciante",
    "titulo": "Telnet: quando não tem jeito e por que é perigoso",
    "resumo": "Switches antigos sem SSH, a porta 23, por que a senha aparece na rede e como diminuir o risco.",
    "tags": [
      "telnet",
      "porta 23",
      "switch antigo",
      "sem criptografia",
      "procurve",
      "putty",
      "ligar ssh"
    ],
    "corpo": "Telnet é o protocolo antigo de administração remota (**porta TCP 23**). Ele **não criptografa nada**: usuário, senha e configuração passam pela rede em texto aberto. Qualquer um que consiga capturar o tráfego — um notebook na mesma VLAN, um computador infectado — lê a senha.\n\n## Quando dá para aceitar\n- Equipamento antigo que não tem SSH ou em que ele não liga (alguns ProCurve antigos e switches de entrada).\n- Só a partir de uma **rede de gerência separada**, onde os usuários não chegam.\n- Como medida provisória, até ligar o SSH.\n\n## Como conectar\n- **PuTTY**: em \"Connection type\" marque **Telnet** (a porta vira 23 sozinha), ponha o IP e clique em **Open**.\n- **Linux**: `telnet 192.168.1.20`. Se o comando não existir, instale o pacote `telnet` (`sudo apt install telnet` no Debian/Ubuntu, `sudo dnf install telnet` no Rocky).\n- **Windows**: o cliente Telnet vem desligado. Ligue em \"Ativar ou desativar recursos do Windows\" → **Cliente Telnet** e use `telnet 192.168.1.20` no Terminal do Windows. Para sair de uma sessão travada: **Ctrl+]** e depois `quit`.\n\nO equipamento pede `Username:` e `Password:` como no SSH. A diferença é que tudo isso viajou aberto.\n\n## Como sair do Telnet\nSe o switch tem SSH, ligue o SSH e desligue o Telnet. Os comandos abaixo são do Manual de TI (procure \"ligar SSH\"); os de outros fabricantes estão em **Redes por plataforma**.\n\nCisco IOS (crie antes o usuário local — `username … secret …` —, porque o `login local` passa a exigir):\n\n```cisco-ios\nconfigure terminal\nip domain-name rede.local\ncrypto key generate rsa modulus 2048\nip ssh version 2\nline vty 0 15\ntransport input ssh\nlogin local\nend\n```\n\nHPE Aruba (ArubaOS-Switch, antigos ProCurve):\n\n```aruba-os\nconfigure\ncrypto key generate ssh\nip ssh\nno telnet-server\nexit\n```\n\nIntelbras:\n\n```intelbras\nconfigure\nip ssh server\nip ssh version v2\ntelnet disable\nend\n```\n\nTP-Link:\n\n```tplink\nconfigure\nip ssh server\ntelnet disable\nend\n```\n\nMikroTik:\n\n```mikrotik\n/ip service enable ssh\n/ip service disable telnet\n```\n\nTeste o SSH numa **nova janela** (veja [[start-ssh]]) e só então salve a configuração ([[sw-save-backup]]).\n\n> Antes de desligar o Telnet, confirme que o login por SSH já funciona — numa segunda sessão, sem fechar a primeira. Senão, o único caminho de volta é o cabo de console ([[start-console]])."
  },
  {
    "id": "net-calc",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "Calculadora de sub-rede: máscara, prefixo e wildcard",
    "resumo": "Com o endereço e a máscara, saber a rede, a faixa de IPs, o broadcast, a wildcard de ACL e o menor prefixo para N hosts.",
    "tags": [
      "calculadora",
      "sub-rede",
      "subnet",
      "máscara",
      "prefixo",
      "cidr",
      "wildcard",
      "máscara invertida",
      "faixa de endereços",
      "broadcast"
    ],
    "corpo": "A calculadora fica em **Rede → Ferramentas**, no quadro \"Sub-rede IPv4\". Nada do que você digita ali é gravado.\n\nNo campo **Endereço e máscara**, escreva do jeito que tiver em mãos:\n- com prefixo: `10.0.5.17/26`;\n- com máscara: `10.0.5.17 255.255.255.192`;\n- com a wildcard de uma ACL: `10.0.5.0 0.0.0.63`.\n\nSó o endereço, sem máscara, vale como `/32` (um único IP).\n\n## O que ela mostra\nPara `10.0.5.17/26`:\n\n| Campo | Resultado | O que é |\n|---|---|---|\n| Rede | 10.0.5.0/26 | O primeiro endereço: identifica a rede, não vai em equipamento |\n| Máscara | 255.255.255.192 | A mesma informação do /26, no formato antigo |\n| Wildcard (ACL) | 0.0.0.63 | A máscara \"invertida\" usada nas ACLs da Cisco |\n| Broadcast | 10.0.5.63 | O último endereço: também não vai em equipamento |\n| Primeiro host / Último host | 10.0.5.1 / 10.0.5.62 | A faixa que pode ir em computador, câmera, switch, impressora |\n| Hosts utilizáveis | 62 | Total menos a rede e o broadcast |\n| Total de endereços | 64 | |\n| Tipo do endereço | privado (RFC 1918) | Privado (10.x, 172.16–31.x, 192.168.x), público, CGNAT da operadora (100.64.x), APIPA (169.254.x, sinal de que o DHCP não respondeu)… |\n\nSe o IP que você digitou for justamente o de rede ou o de broadcast, a calculadora avisa: esse não se configura numa interface. O `/31` segue a regra dos enlaces ponto a ponto (RFC 3021): os dois endereços são usados.\n\n## Os campos opcionais\n- **Quantos hosts preciso?** — diz o menor prefixo que comporta. Precisa de 50 IPs? Ela responde `/26` (62 utilizáveis).\n- **Dividir em /** — divide a rede em partes iguais. Ex.: `192.168.10.0/24` dividido em `/26` dá quatro sub-redes: `.0`, `.64`, `.128` e `.192`, cada uma com 62 hosts, com a faixa e o broadcast de cada.\n- **Este IP está na rede?** — responde se um endereço cai dentro da rede calculada. É o teste de \"por que a câmera não fala com o servidor\": se o IP não está na mesma rede, o tráfego tem de passar por um gateway (roteador) — veja [[net-ip]].\n\n## Tabela rápida\n\n| Prefixo | Máscara | Wildcard | Hosts |\n|---|---|---|---|\n| /24 | 255.255.255.0 | 0.0.0.255 | 254 |\n| /25 | 255.255.255.128 | 0.0.0.127 | 126 |\n| /26 | 255.255.255.192 | 0.0.0.63 | 62 |\n| /27 | 255.255.255.224 | 0.0.0.31 | 30 |\n| /28 | 255.255.255.240 | 0.0.0.15 | 14 |\n| /29 | 255.255.255.248 | 0.0.0.7 | 6 |\n| /30 | 255.255.255.252 | 0.0.0.3 | 2 |\n\n## Levando para a configuração\nO mesmo dado aparece de jeitos diferentes conforme o lugar. Para a rede `10.0.5.0/26`, com o IP `10.0.5.17`:\n\n```cisco-ios\ninterface vlan 10\nip address 10.0.5.17 255.255.255.192\naccess-list 10 permit 10.0.5.0 0.0.0.63\n```\n\n```linux\nsudo ip addr add 10.0.5.17/26 dev eth0\n```\n\n(O `ip addr add` do Linux some no reinício; para ficar permanente, veja [[lx-network]]. ACL em detalhe: [[sw-acl]].)\n\nNa mesma tela de Ferramentas há o **conversor de MAC**, que escreve um endereço MAC no formato de cada fabricante — útil junto com [[net-mac-arp]]."
  },
  {
    "id": "net-ip",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "Endereço IP, máscara, gateway e DNS — em palavras simples",
    "resumo": "Como funciona um endereço como 192.168.1.10/24 e por que, sem gateway, não se chega a outras redes.",
    "tags": [
      "endereço ip",
      "ip",
      "máscara",
      "sub-rede",
      "gateway",
      "dns",
      "rede"
    ],
    "corpo": "## Endereço IP\nÉ o endereço do equipamento na rede, por exemplo **192.168.1.10**. Dentro da mesma rede, dois equipamentos não podem ter o mesmo endereço: se isso acontecer, os dois passam a falhar de forma intermitente (conflito de IP).\n\nNas redes internas usam-se as faixas privadas: `10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`. Elas não saem para a internet sem passar por um roteador ou firewall que faça a tradução (NAT).\n\n## Máscara (prefixo)\nMostra que parte do endereço é o número da rede. A forma `/24` é o mesmo que a máscara `255.255.255.0`: os equipamentos de 192.168.1.1 a 192.168.1.254 estão na mesma rede e conversam direto, sem passar por roteador.\n- /24 — 254 endereços (255.255.255.0)\n- /23 — 510 endereços (255.255.254.0)\n- /16 — 65 534 endereços (255.255.0.0)\n\nPara calcular faixa, primeiro e último endereço e broadcast de qualquer rede, use a calculadora de sub-rede em **Rede → Ferramentas** (veja também [[net-calc]]).\n\n## Gateway\nÉ o roteador (ou switch de camada 3) pelo qual o equipamento chega às **outras** redes. Se o gateway estiver errado, os equipamentos da mesma rede respondem, mas o resto (outras redes, internet) não.\n\nO switch também tem gateway: sem ele, você acessa o switch só de dentro da rede de gerência dele, e não de outra rede ou por VPN.\n\n## DNS\nTraduz nomes (`google.com`, `srv-app.exemplo.gov.br`) em endereços IP. Se pelo IP tudo funciona e pelo nome não, o problema está no DNS.\n\n## Conferir no Linux\n```linux\nip -br a\nip route | grep default\nresolvectl status | grep -i \"dns server\"\n```\nEm distribuições sem o `systemd-resolved`, os servidores DNS estão em `/etc/resolv.conf` (`cat /etc/resolv.conf`).\n\n## Conferir no Windows\n```windows\nipconfig /all\nnslookup google.com\n```\n\n## Conferir no switch Cisco\n```cisco-ios\nshow ip interface brief\nshow running-config | include default-gateway\n```\nNo Intelbras, a mesma consulta é:\n```intelbras\nshow ip interface brief\nshow ip route\n```\nPara ver e configurar o IP de gerência e o gateway nos outros fabricantes, abra o tópico **IP de gerência e gateway** em **Redes por plataforma** (Manual de TI)."
  },
  {
    "id": "net-mac-arp",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "Endereço MAC, tabela MAC e ARP",
    "resumo": "Como o switch descobre em que porta está cada equipamento e como ligar um IP ao seu MAC.",
    "tags": [
      "mac",
      "endereço mac",
      "arp",
      "fdb",
      "tabela mac",
      "achar porta"
    ],
    "corpo": "## Endereço MAC\nÉ o endereço físico da placa de rede: 12 dígitos hexadecimais. Cada fabricante escreve de um jeito, mas é o mesmo endereço:\n- Cisco IOS: `0011.2233.4455`\n- ArubaOS-Switch: `001122-334455`\n- Huawei: `0011-2233-4455`\n- Windows: `00-11-22-33-44-55`\n- Linux, Cisco SB, AOS-CX, Intelbras, TP-Link, MikroTik e a maioria dos outros: `00:11:22:33:44:55`\n\nPara passar de um formato para outro sem erro de digitação, use o conversor de MAC em **Rede → Ferramentas**.\n\n## Tabela MAC (FDB)\nO switch anota atrás de qual porta viu cada MAC. Por isso, pelo MAC você acha a porta. Se o equipamento ficar um tempo sem transmitir nada, a entrada é apagada (normalmente depois de 5 minutos). Nesse caso, primeiro \"acorde\" o equipamento com um `ping` e consulte de novo.\n\n## ARP\nLiga o IP ao MAC dentro da mesma rede. A tabela ARP existe nos roteadores, nos switches de camada 3, nos firewalls e nos computadores. O caminho para achar um equipamento é: **IP → (ARP) → MAC → (tabela MAC) → porta**. Passo a passo em [[sw-find-device]].\n\n## No Cisco IOS\n```cisco-ios\nshow ip arp 192.168.1.10\nshow mac address-table address 0011.2233.4455\n```\n\n## Em outros fabricantes\n```huawei-vrp\ndisplay arp\ndisplay mac-address 0011-2233-4455\n```\n```aruba-os\nshow arp\nshow mac-address 001122-334455\n```\n```mikrotik\n/ip arp print where mac-address=00:11:22:33:44:55\n/interface bridge host print where mac-address=00:11:22:33:44:55\n```\nOs demais (Cisco SB, AOS-CX, Intelbras, TP-Link, FortiSwitch, pfSense) estão nos tópicos **Tabela de endereços MAC** e **Em que porta está um MAC** de **Redes por plataforma**.\n\n## No computador\n```windows\narp -a\n```\n```linux\nip neigh\n```\n> Num switch só de camada 2, a tabela ARP mostra pouca coisa (só quem conversou com o próprio switch). Procure o IP no ARP do roteador, do firewall ou do switch núcleo, que é o gateway da rede."
  },
  {
    "id": "net-vlan",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "VLAN, acesso e tronco — como funciona",
    "resumo": "Por que dividir a rede em VLANs, a diferença entre porta de acesso e porta tronco e o que é a VLAN nativa.",
    "tags": [
      "vlan",
      "acesso",
      "access",
      "tronco",
      "trunk",
      "tagged",
      "untagged",
      "com tag",
      "vlan nativa",
      "pvid",
      "802.1q"
    ],
    "corpo": "**VLAN** é uma rede virtual dentro do switch. Portas em VLANs diferentes ficam isoladas, como se estivessem em switches diferentes. É assim que se separam, por exemplo, as câmeras, os computadores da secretaria e os telefones. A VLAN tem um número de 1 a 4094.\n\n## Porta de acesso (untagged, \"sem tag\")\nPertence a **uma** VLAN só. Nela se ligam computadores, câmeras, impressoras — eles não sabem nada de VLAN.\n\n## Porta tronco (trunk, tagged, \"com tag\")\nLeva **várias** VLANs ao mesmo tempo, pondo em cada quadro uma etiqueta com o número da VLAN (padrão 802.1Q). Usa-se entre switches, para o roteador ou firewall e para o servidor de virtualização.\n\n## VLAN nativa\nÉ a VLAN cujos quadros passam pelo tronco **sem** etiqueta. Precisa ser a mesma nas duas pontas; se não for, o tráfego de uma VLAN \"vaza\" para outra. Em alguns fabricantes ela aparece como **PVID** ou como a VLAN \"untagged\" da porta tronco.\n\n## Como cada fabricante chama\n- **Cisco IOS e Cisco SB:** `switchport mode access` + `switchport access vlan 10` (acesso) / `switchport mode trunk` + `switchport trunk allowed vlan 10,20,30` (tronco).\n- **ArubaOS-Switch:** `vlan 10 untagged 5` (acesso) / `tagged vlan 10,20,30` dentro de `interface 5` (tronco). A configuração é feita pela VLAN: \"untagged\" = acesso, \"tagged\" = tronco.\n- **AOS-CX:** `vlan access 10` (acesso) / `vlan trunk native 1` + `vlan trunk allowed 10,20,30` (tronco).\n- **Huawei:** `port link-type access` + `port default vlan 10` (acesso) / `port link-type trunk` + `port trunk allow-pass vlan 10 20 30` (tronco).\n- **Intelbras e TP-Link:** `switchport general allowed vlan 10 untagged` + `switchport pvid 10` (acesso) / `switchport general allowed vlan 10,20,30 tagged` (tronco).\n- **MikroTik:** a VLAN fica na bridge: `pvid=10` na porta (acesso) / `/interface bridge vlan add ... tagged=ether1,ether5` (tronco).\n\nOs comandos completos, com a entrada no modo de configuração, estão nos tópicos **Porta de acesso numa VLAN** e **Porta tronco com as VLANs permitidas** de **Redes por plataforma**.\n\n> No Cisco, `switchport trunk allowed vlan 10` **substitui** a lista inteira de VLANs do tronco: as outras param na hora. Para acrescentar uma VLAN use `switchport trunk allowed vlan add 10` — veja [[sw-trunk-add]].\n\n## A regra principal\nPara que um equipamento na VLAN 10 de um switch converse com outro na VLAN 10 de outro switch, a VLAN 10 precisa existir nos dois e estar **liberada em todas as portas tronco do caminho** entre eles. Veja [[sw-new-vlan]]."
  },
  {
    "id": "net-stp",
    "secao": "redes",
    "nivel": "basico",
    "titulo": "Laços na rede e Spanning Tree",
    "resumo": "Por que um cabo ligado \"no próprio switch\" derruba a rede e como se proteger.",
    "tags": [
      "laço",
      "loop",
      "stp",
      "rstp",
      "spanning tree",
      "bpdu guard",
      "tempestade de broadcast",
      "portfast"
    ],
    "corpo": "Se entre dois switches existem dois caminhos (ou alguém liga um cabo em duas portas do mesmo switch), os quadros de broadcast começam a dar voltas sem parar — é a **tempestade de broadcast**. A rede \"trava\", os LEDs piscam sem parar e o processador dos switches vai lá em cima.\n\n## Spanning Tree (STP, RSTP, MSTP)\nO protocolo acha os caminhos sobrando e bloqueia esses caminhos, deixando uma árvore sem laços. Se o caminho principal cair, o bloqueado assume. Deve estar ligado em todos os switches da rede, de preferência no mesmo modo (RSTP é o mais comum hoje).\n\n## Proteção das portas de usuário\n- **PortFast** — a porta do computador começa a funcionar na hora, sem esperar o STP. Em outros fabricantes o mesmo recurso se chama **porta de borda** (edge port).\n- **BPDU Guard** — se alguém ligar um switch nessa porta, ela é desligada (err-disabled) em vez de bagunçar a rede.\n- **Storm control** — limita o tráfego de broadcast que entra pela porta.\n- **Detecção de loop** — alguns switches de acesso (Intelbras, por exemplo) têm um recurso próprio que acha o laço mesmo sem STP.\n\n## Conferir o STP\n```cisco-ios\nshow spanning-tree\nshow interfaces status err-disabled\n```\n```aruba-os\nshow spanning-tree\n```\n```huawei-vrp\ndisplay stp brief\n```\n```intelbras\nshow spanning-tree active\n```\n```mikrotik\n/interface bridge monitor bridge1\n```\n\n## Proteger uma porta de usuário (Cisco IOS)\n```cisco-ios\nconfigure terminal\ninterface GigabitEthernet1/0/5\nspanning-tree portfast\nspanning-tree bpduguard enable\nend\n```\n> Não ligue PortFast nem BPDU Guard em porta que vai para outro switch (uplink): o uplink cai na primeira BPDU.\n\nOs comandos dos demais fabricantes estão em **Redes por plataforma** e na busca do Manual de TI (procure \"spanning tree\" ou \"loop\").\n\n> Se a rede \"caiu\" de repente: procure cabos ligados há pouco e portas com tráfego anormal (contador de broadcast muito alto). Desligar a porta suspeita costuma trazer a rede de volta na hora."
  },
  {
    "id": "net-poe",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "PoE: energia pelo cabo de rede",
    "resumo": "Orçamento de PoE, por que a câmera não liga e como reiniciar o equipamento a distância.",
    "tags": [
      "poe",
      "poe+",
      "energia",
      "câmera",
      "ponto de acesso",
      "orçamento poe",
      "802.3af",
      "802.3at"
    ],
    "corpo": "**PoE** é a energia levada pelo próprio cabo de rede até câmeras, telefones IP e pontos de acesso Wi-Fi. Dispensa a fonte e a tomada perto do equipamento.\n\n## Orçamento (budget)\nO switch tem um total de potência para dividir entre as portas (por exemplo, 370 W). Se a soma do consumo passar desse total, os equipamentos novos não recebem energia — mesmo que a porta tenha PoE.\n\n## Padrões\n- **PoE** (802.3af): até 15,4 W por porta.\n- **PoE+** (802.3at): até 30 W por porta.\n- **PoE++** (802.3bt): até 60 W ou 90 W por porta.\n\n> Cuidado com o **PoE passivo** (24 V ou 48 V fixos), comum em rádios e alguns equipamentos baratos: ele não conversa com o PoE padrão. Ligar um no outro pode não funcionar ou até queimar a porta.\n\n## Por que o equipamento não liga\n1. A porta não tem PoE ou o PoE está desligado nela.\n2. O orçamento do switch acabou.\n3. O equipamento precisa de um padrão mais forte (PoE+ ou PoE++).\n4. Cabo longo demais (o limite é 100 m) ou ruim: emenda, conector mal crimpado, cabo que não é de cobre puro.\n\n## Reiniciar uma câmera travada\nCorte a energia da porta por 10 a 15 segundos e religue — passo a passo em [[sw-poe-reboot]].\n\n## Ver o consumo\n```cisco-ios\nshow power inline\n```\n```aruba-os\nshow power-over-ethernet brief\n```\n```aruba-cx\nshow power-over-ethernet\n```\n```huawei-vrp\ndisplay poe information\ndisplay poe power slot 0\n```\n```intelbras\nshow power inline\nshow power inline information interface\n```\n```mikrotik\n/interface ethernet poe print\n/interface ethernet poe monitor [find] once\n```\nCisco SB, TP-Link e FortiSwitch estão no tópico **Estado e consumo do PoE** de **Redes por plataforma**."
  },
  {
    "id": "net-lacp",
    "secao": "redes",
    "nivel": "basico",
    "titulo": "Agregação de portas: Port-Channel, LACP e o \"trunk\" da Aruba",
    "resumo": "Como juntar vários cabos num só canal lógico — e por que \"trunk\" quer dizer coisas diferentes em cada fabricante.",
    "tags": [
      "agregação",
      "lacp",
      "port-channel",
      "etherchannel",
      "lag",
      "trunk",
      "trk",
      "eth-trunk",
      "bond",
      "bonding"
    ],
    "corpo": "Vários cabos entre os mesmos dois equipamentos são juntados num canal lógico só — para somar velocidade e ter redundância. Se um cabo romper, a ligação continua pelos outros.\n\n## A confusão do \"trunk\"\nNo Brasil, quase todo mundo aprende com a Cisco, onde **trunk** (tronco) é a porta 802.1Q que leva várias VLANs. Mas em outros fabricantes a mesma palavra quer dizer **agregação de portas**:\n- No **ArubaOS-Switch** (os antigos HP ProCurve), \"trunk\" é o grupo de portas agregadas: `trk1`, `trk2`… A porta que leva várias VLANs, lá, é simplesmente a porta **tagged** (com tag).\n- Na **Huawei**, a agregação se chama **Eth-Trunk**, enquanto o tronco de VLANs é `port link-type trunk`.\n- No **FortiSwitch**, a agregação também aparece como \"trunk\".\n\nEntão, quando um colega que trabalha com Aruba disser \"faz um trunk nas portas 23 e 24\", ele está pedindo uma **agregação**, não um tronco de VLANs. Na dúvida, pergunte: \"é para levar várias VLANs ou para juntar os cabos?\".\n\n| Fabricante | Tronco de VLANs (802.1Q) | Agregação de portas |\n|---|---|---|\n| Cisco IOS / Cisco SB | trunk (`switchport mode trunk`) | EtherChannel / Port-channel |\n| ArubaOS-Switch | porta tagged | trunk (`trk1`) |\n| AOS-CX | `vlan trunk` | LAG (`interface lag 1`) |\n| Huawei | trunk (`port link-type trunk`) | Eth-Trunk |\n| Intelbras | porta tagged | `channel-group` (port-channel) |\n| MikroTik | porta tagged na bridge | bonding (`bond1`) |\n| Linux | — | bond |\n| Windows Server | — | NIC Teaming (agrupamento) |\n\n## LACP\n**LACP** (802.3ad / 802.1AX) é o protocolo que negocia o canal entre os dois lados. Também existe a agregação estática (sem LACP), mas os dois lados precisam estar no mesmo modo: LACP com LACP, estático com estático.\n\n## Importante\n- Todas as portas do canal têm a mesma velocidade e a mesma configuração de VLAN.\n- As VLANs são configuradas no canal (Port-channel1, trk1, lag 1, Eth-Trunk1), não nas portas soltas.\n\n> Agregação mal feita pode criar um laço ou derrubar o uplink. Configure primeiro um lado com as portas desligadas, depois o outro lado, e só então ligue as portas.\n\n## Conferir\n```cisco-ios\nshow etherchannel summary\nshow lacp neighbor\n```\n```aruba-os\nshow trunks\nshow lacp\n```\n```aruba-cx\nshow lacp interfaces\n```\n```huawei-vrp\ndisplay eth-trunk 1\n```\n```intelbras\nshow etherchannel summary\n```\n\n## Exemplo: o \"trunk\" do ArubaOS-Switch\nJunta as portas 23 e 24 no grupo `trk1` com LACP:\n```aruba-os\nconfigure\ntrunk 23-24 trk1 lacp\nexit\n```\nDepois disso as portas 23 e 24 perdem a configuração de VLAN própria e passam a seguir a do `trk1`: as VLANs vão no grupo (por exemplo, `vlan 10 tagged trk1`). O outro lado também precisa estar em LACP.\n\nOs comandos para criar a agregação no AOS-CX, na Intelbras e no MikroTik estão na busca do Manual de TI (procure \"LACP\" ou \"agregação\")."
  },
  {
    "id": "net-lldp",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "CDP e LLDP: o que está ligado na porta",
    "resumo": "Como descobrir o switch vizinho, o telefone ou o ponto de acesso ligado numa porta.",
    "tags": [
      "cdp",
      "lldp",
      "vizinhos",
      "o que está ligado",
      "neighbors",
      "mapa da rede"
    ],
    "corpo": "Switches, telefones IP e pontos de acesso contam aos vizinhos quem são: nome, modelo, porta e IP de gerência.\n- **CDP** — protocolo da Cisco (só equipamentos Cisco falam).\n- **LLDP** — o padrão aberto; todos os fabricantes entendem.\n\nCom isso você monta o mapa da rede salto por salto: se atrás de uma porta aparece outro switch, conecte nele (no seu programa de terminal: PuTTY, o Terminal do Windows ou o `ssh` do Linux) e repita a consulta. É o mesmo caminho para seguir um MAC até a porta final.\n\n## Cisco IOS\n```cisco-ios\nshow cdp neighbors\nshow lldp neighbors detail\n```\n> Em muitos Catalyst o LLDP vem desligado de fábrica: ligue com `lldp run` no modo de configuração. O CDP costuma vir ligado.\n\n## Outros fabricantes\n```aruba-os\nshow lldp info remote-device\n```\n```aruba-cx\nshow lldp neighbor-info\n```\n```huawei-vrp\ndisplay lldp neighbor brief\n```\n```intelbras\nshow lldp neighbor-information interface\n```\n```mikrotik\n/ip neighbor print\n```\nNo MikroTik, `/ip neighbor print` mostra os vizinhos por LLDP, CDP e pelo protocolo próprio da MikroTik (MNDP). Cisco SB, TP-Link e Fortinet estão no tópico **Vizinhos por LLDP** de **Redes por plataforma**.\n\n> Computadores normalmente não enviam LLDP. Para achar um computador, use o MAC — veja [[sw-find-device]]."
  },
  {
    "id": "net-errors",
    "secao": "redes",
    "nivel": "basico",
    "titulo": "Erros na porta: CRC, colisões, descartes, err-disabled",
    "resumo": "O que significam os contadores de erro e quais são as causas mais comuns.",
    "tags": [
      "erros de porta",
      "crc",
      "fcs",
      "colisões",
      "drops",
      "descartes",
      "err-disabled",
      "cabo ruim",
      "duplex"
    ],
    "corpo": "## Como olhar do jeito certo\nOs contadores somam tudo desde a última vez que foram zerados. Um número grande não quer dizer que o problema está acontecendo agora. Zere os contadores e olhe de novo depois de 10 a 30 minutos: o que importa é se **continuam subindo**.\n\n## O que cada um quer dizer\n- **CRC / FCS / input errors** — quadros que chegaram estragados. Quase sempre é físico: cabo, conector, tomada, patch cord, fibra suja ou SFP com defeito.\n- **Collisions / late collisions** — duplex diferente nas duas pontas (um lado em full, o outro em half). Confira velocidade e duplex dos dois lados; o melhor é auto/auto.\n- **Output drops / discards** — a porta não dá conta de enviar o tráfego (congestionamento, buffer pequeno). Não é defeito: é falta de banda.\n- **Runts / giants** — quadros curtos ou longos demais: duplex, MTU diferente ou placa de rede com defeito.\n- **err-disabled** — a porta foi desligada por uma proteção (BPDU Guard, port-security, tempestade de broadcast). O motivo aparece no log.\n\n## O que fazer, nesta ordem\n1. Zerar os contadores e ver se os erros voltam a subir.\n2. Trocar o patch cord e testar outra porta.\n3. Cobre: teste de cabo (TDR). Fibra: níveis de sinal do SFP.\n\n## Cisco IOS\n```cisco-ios\nshow interfaces counters errors\nclear counters GigabitEthernet1/0/5\nshow interfaces status err-disabled\nshow interfaces transceiver detail\ntest cable-diagnostics tdr interface GigabitEthernet1/0/5\n```\n> Durante o teste de cabo (TDR) o link da porta pode cair. O teste não existe em todos os modelos nem em porta de fibra. O resultado sai em `show cable-diagnostics tdr interface GigabitEthernet1/0/5`.\n\n## Outros fabricantes\n```huawei-vrp\ndisplay interface GigabitEthernet0/0/5 | include CRC\nreset counters interface GigabitEthernet0/0/5\ndisplay transceiver interface XGigabitEthernet0/0/1 verbose\n```\n```aruba-os\nshow interfaces 5\nclear statistics 5\n```\n```intelbras\nshow interface counters gigabitEthernet 1/0/5\nclear counters\nshow cable-diagnostics interface gigabitEthernet 1/0/5\n```\n```mikrotik\n/interface ethernet print stats where name=ether5\n/interface ethernet cable-test ether5\n```\n> No MikroTik, o `cable-test` também pode derrubar o link durante a medição. Evite testar cabo de uplink em horário de uso.\n\nOs comandos de Cisco SB, AOS-CX, TP-Link, FortiSwitch e pfSense estão no tópico **Detalhes e erros de uma porta** de **Redes por plataforma**."
  },
  {
    "id": "net-port-names",
    "secao": "redes",
    "nivel": "iniciante",
    "titulo": "Como se chamam as portas em cada fabricante",
    "resumo": "Gi1/0/5, gi1/0/5, 5, 1/1/5, GigabitEthernet0/0/5, ether5, port5, igb0 — o que pôr no lugar de {{INTERFACE}}.",
    "tags": [
      "nome da porta",
      "interface",
      "número da porta",
      "porta"
    ],
    "corpo": "Nos modelos dos comandos do Manual de TI, `{{INTERFACE}}` é o nome da porta **no formato do seu equipamento**. Troque pelo nome certo antes de digitar: o mesmo \"porta 5\" se escreve de um jeito diferente em cada fabricante.\n\n| Plataforma | Porta 5 | Observações |\n|---|---|---|\n| Cisco IOS | `GigabitEthernet1/0/5` (abreviado `Gi1/0/5`) | Fast Ethernet: `FastEthernet0/5`; 10 Gb: `TenGigabitEthernet1/1/1`; agregação: `Port-channel1` |\n| Cisco SB | `gi1/0/5` | No SG300 costuma ser `gi1/1/5` (`fa1/1/5` nas portas Fast Ethernet); alguns modelos mostram só `gi5` |\n| ArubaOS-Switch | `5` | Em pilha: `1/5` (membro/porta); nos modulares, a letra do slot: `A5`; agregação: `trk1` |\n| AOS-CX | `1/1/5` | Membro/slot/porta; em pilha VSF, `2/1/5` é o segundo membro; agregação: `lag 1` |\n| Huawei | `GigabitEthernet0/0/5` | Aceita abreviado (`GE0/0/5`); 10 Gb: `XGigabitEthernet0/0/1`; agregação: `Eth-Trunk1` |\n| Intelbras | `gigabitEthernet 1/0/5` | Com espaço antes do número; algumas unidades usam `GigabitEthernet 0/5` |\n| TP-Link | `gigabitEthernet 1/0/5` | Unidade/slot/porta; portas SFP+: `ten-gigabitEthernet` |\n| MikroTik | `ether5` | Portas SFP têm nome próprio (ex.: `sfp1`); a bridge é `bridge1`; agregação: `bond1` |\n| FortiSwitch / FortiGate | `port5` | No FortiSwitch gerenciado, o comando vai no FortiGate com o número de série do switch e a porta (`port5`); no FortiGate há também nomes como `wan1` e `internal1` |\n| pfSense | `igb0`, `em0`, `vtnet0` | Nome do driver da placa + número (`igb1`, `ix0`…); `vtnet0` é placa virtual; VLAN: `igb1.10`; WAN/LAN/OPT são apelidos dados no menu |\n\n## Como descobrir o nome exato\nListe as portas do equipamento e copie o nome de lá — ou use a ajuda `?` depois de `interface`.\n```cisco-ios\nshow interfaces status\n```\n```aruba-os\nshow interfaces brief\n```\n```aruba-cx\nshow interface brief\n```\n```huawei-vrp\ndisplay interface brief\n```\n```intelbras\nshow interface status\n```\n```mikrotik\n/interface print\n```\n```fortinet\nget system interface physical\n```\n```pfsense\nifconfig -l\n```\nO comando de cada uma das 10 plataformas está no tópico **Estado de todas as portas** de **Redes por plataforma**."
  },
  {
    "id": "sw-first-connect",
    "secao": "switch",
    "nivel": "iniciante",
    "titulo": "Primeiro acesso a um switch",
    "resumo": "Conectar, descobrir o modelo, entrar no modo privilegiado e não quebrar nada.",
    "tags": [
      "conectar no switch",
      "primeiro acesso",
      "enable",
      "modelo do switch",
      "versão do firmware",
      "prompt"
    ],
    "corpo": "1. **Conecte.** Abra o seu programa de terminal (PuTTY, o Terminal do Windows ou o `ssh` do Linux) e entre por SSH no IP do switch — veja [[start-ssh]]. Switch novo, sem IP, entra pelo cabo de console: [[start-console]]. Aproveite e cadastre o equipamento em **Rede**, com a plataforma certa: é ela que diz qual coluna do Manual de TI vale para ele.\n2. **Olhe o prompt.** Se ele termina em `>`, digite `enable` (pode pedir a senha de enable). Terminando em `#`, você já está no modo privilegiado. No Huawei o prompt é `<HUAWEI>` e a configuração começa com `system-view`; no MikroTik não há modos, o comando vale assim que é digitado.\n3. **Descubra o modelo e a versão do firmware.**\n4. **Veja as portas** (quais estão ligadas, velocidade, VLAN).\n5. **Veja as VLANs** que existem no switch.\n\n| Plataforma | Modelo e versão | Estado das portas | VLANs |\n|---|---|---|---|\n| Cisco IOS | `show version` | `show interfaces status` | `show vlan brief` |\n| Cisco Small Business | `show version` | `show interfaces status` | `show vlan` |\n| ArubaOS-Switch (antigo ProCurve) | `show system` | `show interfaces brief` | `show vlans` |\n| Aruba AOS-CX | `show system` | `show interface brief` | `show vlan` |\n| Huawei VRP | `display version` | `display interface brief` | `display vlan` |\n| Intelbras | `show system-info` | `show interface status` | `show vlan brief` |\n| TP-Link | `show system-info` | `show interface status` | `show vlan` |\n| MikroTik | `/system resource print` | `/interface print` | `/interface bridge vlan print` |\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópicos \"Modelo, versão e tempo ligado\", \"Estado de todas as portas\" e \"Listar as VLANs\").\n\n> Não mude nada antes de copiar a configuração para fora do switch — veja [[sw-save-backup]]. Se algo der errado, é ela que traz o switch de volta.\n\n```cisco-ios\nenable\nshow version\nshow interfaces status\nshow vlan brief\n```\n\n```huawei-vrp\ndisplay version\ndisplay interface brief\ndisplay vlan\n```\n\nSaída comprida para na tela esperando uma tecla. Para ver tudo de uma vez: `terminal length 0` (Cisco IOS) ou `no page` (ArubaOS-Switch). Isso vale só para a sessão aberta.\n\nSe você não sabe o nome exato das portas desse modelo, veja [[net-port-names]]."
  },
  {
    "id": "sw-find-device",
    "secao": "switch",
    "nivel": "iniciante",
    "titulo": "Achar em que porta está um aparelho",
    "resumo": "Pelo IP ou pelo MAC, achar o switch e a porta onde o computador, a câmera ou a impressora está ligado.",
    "tags": [
      "achar aparelho",
      "em que porta",
      "achar porta",
      "procurar mac",
      "onde está o computador",
      "onde está a câmera",
      "tabela mac"
    ],
    "corpo": "## Atalhos no SIGPAT\n- No SIGPAT, **Manual de TI → Roteiros** tem esta tarefa passo a passo, separada por plataforma.\n- Cada fabricante escreve o MAC de um jeito (`0011.2233.4455`, `0011-2233-4455`, `001122-334455`, `00:11:22:33:44:55`). Use o **conversor de MAC** em **Rede → Ferramentas** para não errar o formato.\n\n## Passo a passo\n1. **Descubra o MAC.** No computador com Windows: `ipconfig /all` (linha \"Endereço Físico\"). Se você só sabe o IP, olhe a tabela ARP no roteador ou no switch de núcleo (o que faz o roteamento): no Cisco IOS, `show ip arp 192.168.1.10`; no Huawei, `display arp | include 192.168.1.10`. Se o aparelho não aparece, \"acorde\" ele com `ping 192.168.1.10` e olhe de novo.\n2. **Procure o MAC no switch de núcleo ou no mais próximo:**\n```cisco-ios\nshow mac address-table address 0011.2233.4455\n```\n3. **A porta encontrada vai para outro switch?** Veja os vizinhos (`show cdp neighbors`, `show lldp neighbors`) ou a descrição da porta. Se a porta for um tronco ou uma agregação (Po), o aparelho está atrás de outro switch: conecte nesse switch e repita o passo 2.\n4. Quando a porta mostra um MAC só e nenhum vizinho, achou: é a porta do aparelho. Para ver todos os MACs de uma porta: `show mac address-table interface GigabitEthernet1/0/5`.\n\n## Outros fabricantes\nProcurar o MAC (repare no formato de cada um):\n```aruba-os\nshow mac-address 001122-334455\n```\n```aruba-cx\nshow mac-address-table address 00:11:22:33:44:55\n```\n```huawei-vrp\ndisplay mac-address 0011-2233-4455\n```\n```intelbras\nshow mac address-table address 00:11:22:33:44:55\n```\n```tplink\nshow mac address-table address 00:11:22:33:44:55\n```\n```mikrotik\n/interface bridge host print where mac-address=00:11:22:33:44:55\n```\n\nVer os vizinhos (para saber se a porta leva a outro switch):\n\n| Plataforma | Vizinhos por LLDP |\n|---|---|\n| Cisco IOS | `show lldp neighbors detail` (ou `show cdp neighbors`, só Cisco) |\n| ArubaOS-Switch | `show lldp info remote-device` |\n| Aruba AOS-CX | `show lldp neighbor-info` |\n| Huawei VRP | `display lldp neighbor brief` |\n| Intelbras / TP-Link | `show lldp neighbor-information interface` |\n| MikroTik | `/ip neighbor print` |\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópicos \"Em que porta está um MAC\" e \"Vizinhos por LLDP\"). Mais sobre MAC e ARP em [[net-mac-arp]]; sobre LLDP em [[net-lldp]].\n\n> Se o MAC não aparece, o aparelho ficou calado tempo demais e a entrada saiu da tabela (ela expira em alguns minutos). Faça um `ping` para o aparelho e procure de novo."
  },
  {
    "id": "sw-access-vlan",
    "secao": "switch",
    "nivel": "iniciante",
    "titulo": "Mudar uma porta de VLAN",
    "resumo": "Passo a passo para pôr uma porta de acesso em outra VLAN: olhar, mudar, conferir e salvar, em cada fabricante.",
    "tags": [
      "mudar porta de vlan",
      "trocar vlan",
      "porta de acesso",
      "access vlan",
      "vlan da porta",
      "pvid"
    ],
    "corpo": "## Antes de mudar\n1. **Anote como a porta está hoje**, para saber voltar. No Cisco IOS: `show running-config interface GigabitEthernet1/0/5`.\n2. **Confira se a VLAN existe** no switch (`show vlan brief` no Cisco IOS; [[sw-first-connect]] tem a tabela por fabricante) e se ela passa pelo uplink até aqui ([[sw-trunk-add]]). Se não existe, veja [[sw-new-vlan]].\n3. **Confira que esta NÃO é a porta por onde você está conectado** nem o uplink do switch.\n\nNo SIGPAT, **Manual de TI → Roteiros** tem esta tarefa passo a passo, separada por plataforma.\n\nNos exemplos: porta 5, VLAN 10. Troque pelos seus números.\n\n## Cisco IOS\n```cisco-ios\nconfigure terminal\ninterface GigabitEthernet1/0/5\ndescription PC-RECEPCAO\nswitchport mode access\nswitchport access vlan 10\nspanning-tree portfast\nend\n```\nConferir: `show interfaces GigabitEthernet1/0/5 switchport`. Salvar: `copy running-config startup-config`. No Cisco Small Business é parecido, mas a configuração começa com `configure` e a porta se chama `gi1/0/5`.\n\n## ArubaOS-Switch (antigo HP ProCurve)\n```aruba-os\nconfigure\nvlan 10 untagged 5\nexit\n```\nA porta sai sozinha da VLAN sem tag anterior (cada porta só tem uma). Conferir: `show vlans ports 5 detail`. Salvar: `write memory`.\n\n## Aruba AOS-CX\n```aruba-cx\nconfigure terminal\ninterface 1/1/5\nvlan access 10\nend\n```\nConferir: `show vlan port 1/1/5`. Salvar: `write memory`.\n\n## Huawei VRP\n```huawei-vrp\nsystem-view\ninterface GigabitEthernet0/0/5\nport link-type access\nport default vlan 10\nreturn\n```\nConferir: `display port vlan`. Salvar: `save`.\n\n## Intelbras\n```intelbras\nconfigure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 untagged\nswitchport pvid 10\nno switchport general allowed vlan 1\nend\n```\nAqui não existe `switchport mode access`: a porta de acesso é a VLAN sem tag (untagged) + o PVID (a VLAN em que cai o que chega sem tag) + a porta fora da VLAN 1. Conferir: `show interface switchport gigabitEthernet 1/0/5`. Salvar: `copy running-config startup-config`.\n\n## TP-Link\n```tplink\nconfigure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 untagged\nswitchport pvid 10\nend\n```\nMesma ideia da Intelbras (porta \"general\"). Confira se a porta não ficou também na VLAN 1 sem tag: `show interface switchport gigabitEthernet 1/0/5`. Salvar: `copy running-config startup-config`.\n\n## MikroTik\n```mikrotik\n/interface bridge port set [find interface=ether5] pvid=10 frame-types=admit-only-untagged-and-priority-tagged ingress-filtering=yes\n```\nVale na hora e já fica gravado (o RouterOS não tem \"salvar\"). Só tem efeito com a filtragem de VLAN ligada na bridge. Conferir: `/interface bridge port print`.\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópico \"Porta de acesso numa VLAN\").\n\n> O aparelho da porta só pega endereço da rede nova depois de reconectar o cabo ou renovar o DHCP (no Windows: `ipconfig /renew`)."
  },
  {
    "id": "sw-trunk-add",
    "secao": "switch",
    "nivel": "basico",
    "titulo": "Acrescentar uma VLAN ao tronco (uplink) sem derrubar as outras",
    "resumo": "Por que o 'allowed vlan' sem 'add' do Cisco é perigoso, como cada fabricante acrescenta uma VLAN e como conferir a lista do tronco.",
    "tags": [
      "trunk",
      "tronco",
      "acrescentar vlan no tronco",
      "allowed vlan add",
      "uplink",
      "vlan tagged"
    ],
    "corpo": "> No Cisco, `switchport trunk allowed vlan 30` **troca** a lista inteira de VLANs permitidas por uma só, a 30: todas as outras VLANs desse uplink param na hora. Sempre use **add**.\n\nNo SIGPAT, **Manual de TI → Roteiros** tem esta tarefa passo a passo, separada por plataforma.\n\n## Cada fabricante faz de um jeito\n| Plataforma | Comando (dentro da porta) | Acrescenta ou troca a lista? |\n|---|---|---|\n| Cisco IOS e Cisco SB | `switchport trunk allowed vlan add 10` | Acrescenta. **Sem o add, troca.** |\n| ArubaOS-Switch | `vlan 10 tagged 5` (na configuração geral) | Acrescenta. |\n| Aruba AOS-CX | `vlan trunk allowed 10` | Acrescenta, mas veja o aviso do `allowed all` abaixo. |\n| Huawei VRP | `port trunk allow-pass vlan 10` | Acrescenta. Lista separada por **espaço** (`10 20 30`), faixa com `to`. |\n| Intelbras e TP-Link | `switchport general allowed vlan 10 tagged` | Acrescenta. |\n| MikroTik | `/interface bridge vlan set [find vlan-ids=10] tagged=...` | **Troca** a lista de portas daquela VLAN. |\n\nNos exemplos: VLAN 10, uplink na porta 5. Troque pela porta do seu uplink.\n\n## Cisco IOS\n```cisco-ios\nshow interfaces trunk\nconfigure terminal\ninterface GigabitEthernet1/0/5\nswitchport trunk allowed vlan add 10\nend\nshow interfaces trunk\n```\nNo Cisco Small Business o comando é o mesmo, com `configure` e a porta `gi1/0/5`.\n\n## ArubaOS-Switch (antigo HP ProCurve)\n```aruba-os\nconfigure\nvlan 10 tagged 5\nexit\n```\nAqui não existe \"lista de permitidas\": o tronco leva cada VLAN em que a porta é membro com tag. Conferir: `show vlans ports 5 detail`.\n\n## Aruba AOS-CX\n> Antes, olhe `show running-config interface 1/1/5`. Se o tronco estiver em `allowed all` (todas), o comando abaixo pode trocar \"todas\" por só a VLAN 10 e as outras param. Nesse caso a VLAN já passa e não precisa acrescentar nada.\n\n```aruba-cx\nconfigure terminal\ninterface 1/1/5\nvlan trunk allowed 10\nend\n```\nConferir: `show vlan port 1/1/5`. Numa porta de acesso, esse comando a transforma em tronco e ela perde a VLAN de acesso.\n\n## Huawei VRP\n```huawei-vrp\nsystem-view\ninterface GigabitEthernet0/0/5\nport trunk allow-pass vlan 10\nreturn\n```\nNão existe a palavra `add`: o comando já acrescenta. Para várias VLANs, separe por espaço (`port trunk allow-pass vlan 10 20 30`), nunca por vírgula. Conferir: `display port vlan`, ou `display this` dentro da porta.\n\n## Intelbras e TP-Link\n```intelbras\nconfigure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 tagged\nend\n```\nNa TP-Link o comando é igual. Conferir: `show interface switchport gigabitEthernet 1/0/5`.\n\n## MikroTik\n> No MikroTik cada VLAN é uma linha da tabela da bridge, e o `set tagged=` **troca a lista inteira** de portas daquela linha. Primeiro veja quem já está em tagged e repita todos, acrescentando a porta nova.\n\n```mikrotik\n/interface bridge vlan print where vlan-ids=10\n/interface bridge vlan set [find vlan-ids=10] tagged=ether1,ether5\n```\nNo exemplo, ether1 já estava na VLAN 10 e a porta nova é a ether5. Se a VLAN ainda não existe na tabela, crie a linha já com o tronco: `/interface bridge vlan add bridge=bridge1 vlan-ids=40 tagged=ether1,ether5`.\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópico \"Acrescentar VLAN ao tronco sem tirar as outras\").\n\n## Não esqueça\n- A VLAN tem de ser liberada nas **duas pontas** do cabo e em **todos os troncos** do caminho até o gateway da rede.\n- Salve a configuração em cada switch que você mudou (`copy running-config startup-config`, `write memory` ou `save`, conforme o fabricante — veja [[sw-save-backup]]).\n- Mudança em uplink pode derrubar o switch inteiro. Se estiver trabalhando à distância, leia antes [[sw-safe-change]]."
  },
  {
    "id": "sw-new-vlan",
    "secao": "switch",
    "nivel": "basico",
    "titulo": "Criar uma VLAN nova na rede",
    "resumo": "Criar a VLAN, levar pelos troncos, pôr as portas e dar um gateway para a rede nova.",
    "tags": [
      "vlan nova",
      "criar vlan",
      "configurar vlan",
      "gateway da vlan",
      "interface vlan",
      "vlanif"
    ],
    "corpo": "No SIGPAT, **Manual de TI → Roteiros** tem esta tarefa passo a passo, separada por plataforma.\n\n1. **Escolha o número e o nome** e confira que o número está livre (listar as VLANs no switch de núcleo: `show vlan brief` no Cisco IOS, `display vlan` no Huawei). Nome sem espaços.\n2. **Crie a VLAN** em cada switch onde ela vai ser usada **e nos que ficam no caminho**. Nos exemplos: VLAN 10, nome PC-RECEPCAO.\n\n```cisco-ios\nconfigure terminal\nvlan 10\nname PC-RECEPCAO\nend\n```\n\nNo Cisco Small Business é diferente: a VLAN nasce dentro de `vlan database` e o nome vai na `interface vlan`.\n```cisco-sb\nconfigure\nvlan database\nvlan 10\nexit\ninterface vlan 10\nname PC-RECEPCAO\nend\n```\n\n```aruba-os\nconfigure\nvlan 10 name \"PC-RECEPCAO\"\nexit\n```\n\nNo Huawei o texto vai em `description` (o switch não tem porta nenhuma na VLAN ainda). Para criar várias de uma vez: `vlan batch 10 20 30`.\n```huawei-vrp\nsystem-view\nvlan 10\ndescription PC-RECEPCAO\nreturn\n```\n\nIntelbras e TP-Link usam o mesmo comando (e o Aruba AOS-CX também, começando com `configure terminal`):\n```intelbras\nconfigure\nvlan 10\nname PC-RECEPCAO\nend\n```\n\nNo MikroTik a VLAN é uma linha da tabela da bridge, já criada passando com tag pelo uplink (aqui ether1). Não há \"nome\": o comentário faz esse papel.\n```mikrotik\n/interface bridge vlan add bridge=bridge1 vlan-ids=10 tagged=ether1 comment=PC-RECEPCAO\n```\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópico \"Criar uma VLAN\").\n\n3. **Libere a VLAN em todos os troncos do caminho**, do núcleo até o switch de acesso — [[sw-trunk-add]].\n4. **Coloque as portas na VLAN** — [[sw-access-vlan]].\n5. **Gateway da rede nova**, no switch de núcleo (camada 3) ou no roteador/firewall. No Cisco IOS:\n```cisco-ios\nconfigure terminal\ninterface vlan 10\nip address 192.168.10.1 255.255.255.0\nno shutdown\nend\n```\nPara o switch Cisco rotear entre as VLANs, o roteamento precisa estar ligado (`ip routing`, uma vez só, na configuração geral). No Huawei a interface da VLAN se chama `Vlanif10`:\n```huawei-vrp\nsystem-view\ninterface Vlanif10\nip address 192.168.10.1 255.255.255.0\nreturn\n```\nA Vlanif só sobe se a VLAN tiver ao menos uma porta ligada. No FortiGate, criar a VLAN já cria a interface com o IP do gateway (tópico \"Criar uma VLAN\" da plataforma Fortinet).\n6. **DHCP em outra rede?** Se quem distribui os endereços é um servidor em outra VLAN, a interface da VLAN nova precisa repassar os pedidos (DHCP relay). No Cisco IOS: `ip helper-address 192.168.1.10` dentro da `interface vlan 10`. Nos outros fabricantes o recurso também se chama DHCP relay; veja o manual do equipamento.\n7. **Salve a configuração** em todos os switches que você mudou ([[sw-save-backup]]) e teste com `ping` a partir de um aparelho da rede nova até o gateway.\n\nPara planejar a faixa de IP da rede nova, use a calculadora de sub-rede em **Rede → Ferramentas** (veja [[net-calc]])."
  },
  {
    "id": "sw-port-down",
    "secao": "switch",
    "nivel": "iniciante",
    "titulo": "Porta não funciona: diagnóstico passo a passo",
    "resumo": "Sem link, err-disabled, VLAN errada, erros, cabo, PoE: o que olhar e em que ordem.",
    "tags": [
      "porta não funciona",
      "sem link",
      "computador sem internet",
      "diagnóstico de porta",
      "err-disabled",
      "teste de cabo"
    ],
    "corpo": "No SIGPAT, **Manual de TI → Roteiros** tem esta tarefa passo a passo, separada por plataforma.\n\nPasso a passo, com os comandos do Cisco IOS (porta de exemplo GigabitEthernet1/0/5). A tabela no fim tem os equivalentes dos outros fabricantes.\n\n1. **Tem link?** `show interfaces status`: connected/up — tem link; notconnect/down — não tem (cabo, aparelho desligado, placa de rede com defeito ou de outro padrão).\n2. **A porta foi desligada por comando?** disabled ou administratively down — alguém deu `shutdown`. Religue com `no shutdown` dentro da porta.\n3. **Está em err-disabled?** A porta foi derrubada por uma proteção do switch. Veja quais estão assim com `show interfaces status err-disabled` e a causa em `show logging`. Resolva a causa e só então desligue e religue a porta:\n```cisco-ios\nconfigure terminal\ninterface GigabitEthernet1/0/5\nshutdown\nno shutdown\nend\n```\n4. **A VLAN está certa?** `show interfaces GigabitEthernet1/0/5 switchport` — linha Access Mode VLAN. Se estiver errada: [[sw-access-vlan]].\n5. **O switch enxerga o aparelho?** `show mac address-table interface GigabitEthernet1/0/5` — se o MAC aparece, o switch vê o aparelho e o problema está acima (IP, gateway, DHCP): veja [[ts-no-ping]].\n6. **Tem erros na porta?** `show interfaces GigabitEthernet1/0/5` — CRC e input errors subindo. Como ler: [[net-errors]].\n7. **O aparelho é PoE** (câmera, AP, telefone IP)? `show power inline GigabitEthernet1/0/5 detail` — está recebendo energia? Veja [[net-poe]].\n8. **Cabo:** `test cable-diagnostics tdr interface GigabitEthernet1/0/5`, espere alguns segundos e veja o resultado com `show cable-diagnostics tdr interface GigabitEthernet1/0/5` (não existe em todos os modelos).\n\n> Nunca desligue a porta por onde você está conectado nem o uplink do switch: você perde o acesso e, às vezes, derruba o andar inteiro.\n\n## Nos outros fabricantes\n| Plataforma | Estado das portas | Detalhe e erros da porta | MACs da porta |\n|---|---|---|---|\n| ArubaOS-Switch | `show interfaces brief` | `show interfaces 5` | `show mac-address 5` |\n| Aruba AOS-CX | `show interface brief` | `show interface 1/1/5` | `show mac-address-table port 1/1/5` |\n| Huawei VRP | `display interface brief` | `display interface GigabitEthernet0/0/5` | `display mac-address GigabitEthernet0/0/5` |\n| Intelbras | `show interface status` | `show interface counters gigabitEthernet 1/0/5` | `show mac address-table interface gigabitEthernet 1/0/5` |\n| TP-Link | `show interface status` | `show interface counters gigabitEthernet 1/0/5` | `show mac address-table` |\n| MikroTik | `/interface print` | `/interface ethernet print stats where name=ether5` | `/interface bridge host print where on-interface=ether5` |\n\nReligar uma porta: `interface 5 enable` (ArubaOS-Switch), `no shutdown` (AOS-CX, Intelbras, TP-Link), `undo shutdown` (Huawei, que também tira a porta do estado ERROR DOWN depois de resolvida a causa), `/interface ethernet enable ether5` (MikroTik).\n\nTeste de cabo: `show cable-diagnostics interface gigabitEthernet 1/0/5` (Intelbras) e `/interface ethernet cable-test ether5` (MikroTik).\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópicos \"Estado de todas as portas\", \"Detalhes e erros de uma porta\", \"Religar uma porta\" e \"Estado e consumo do PoE\")."
  },
  {
    "id": "sw-poe-reboot",
    "secao": "switch",
    "nivel": "iniciante",
    "titulo": "Reiniciar à distância uma câmera ou um AP (PoE)",
    "resumo": "Cortar e devolver a energia PoE da porta em cada fabricante, sem ir até o aparelho.",
    "tags": [
      "reiniciar câmera",
      "PoE",
      "câmera travada",
      "reiniciar AP",
      "reiniciar ponto de acesso",
      "power inline"
    ],
    "corpo": "Corte a energia da porta por 10 a 15 segundos e devolva. É como tirar o cabo da câmera ou do AP e ligar de novo, sem subir no poste. O aparelho fica fora do ar até terminar de ligar (1 a 3 minutos numa câmera).\n\nNo SIGPAT, **Manual de TI → Roteiros** tem esta tarefa passo a passo, separada por plataforma.\n\n## Antes\n1. **Confirme a porta.** Veja a descrição da porta e o MAC que está nela ([[sw-find-device]]).\n2. **Confirme que a porta está dando energia:** `show power inline GigabitEthernet1/0/5 detail` (Cisco IOS), `display poe power-state interface GigabitEthernet0/0/5` (Huawei), `/interface ethernet poe monitor ether5 once` (MikroTik). Sobre PoE: [[net-poe]].\n\n## Cisco IOS\n```cisco-ios\nconfigure terminal\ninterface GigabitEthernet1/0/5\npower inline never\nend\n```\nDepois de 10 a 15 segundos:\n```cisco-ios\nconfigure terminal\ninterface GigabitEthernet1/0/5\npower inline auto\nend\n```\nNo Cisco Small Business é igual, com `configure` e a porta `gi1/0/5`. Não esqueça o `power inline auto`: sem ele a porta fica sem energia.\n\n## ArubaOS-Switch (antigo HP ProCurve)\n```aruba-os\nconfigure\nno interface 5 power-over-ethernet\ninterface 5 power-over-ethernet\nexit\n```\nDigite uma linha de cada vez e espere alguns segundos entre o `no interface` e o `interface`.\n\n## Aruba AOS-CX\n```aruba-cx\nconfigure terminal\ninterface 1/1/5\nno power-over-ethernet\npower-over-ethernet\nend\n```\nTambém espere alguns segundos entre as duas linhas do meio.\n\n## Huawei VRP\n```huawei-vrp\nsystem-view\ninterface GigabitEthernet0/0/5\nundo poe enable\npoe enable\nreturn\n```\n\n## Intelbras e TP-Link\n```intelbras\nconfigure\ninterface gigabitEthernet 1/0/5\npower inline supply disable\npower inline supply enable\nend\n```\nNa TP-Link o comando é igual. Espere uns segundos entre `disable` e `enable`.\n\n## MikroTik\n```mikrotik\n/interface ethernet poe power-cycle ether5 duration=5s\n```\nAqui um comando só corta a energia pelo tempo indicado e religa sozinho.\n\nAs demais plataformas estão em **Manual de TI → Redes por plataforma** (tópico \"Reiniciar o PoE de uma porta (câmera, AP)\"), inclusive o FortiSwitch gerenciado pelo FortiGate.\n\n> Confira que escolheu a porta certa: a porta do lado pode ser o AP de um andar inteiro, ou um switch alimentado por PoE com outros aparelhos atrás dele. Olhe a descrição da porta e o MAC antes."
  },
  {
    "id": "sw-save-backup",
    "secao": "switch",
    "nivel": "iniciante",
    "titulo": "Salvar a configuração e fazer cópia de segurança",
    "resumo": "running-config e startup-config, como salvar em cada fabricante e como tirar uma cópia da configuração para fora do switch.",
    "tags": [
      "salvar configuração",
      "running-config",
      "startup-config",
      "write memory",
      "backup da configuração",
      "tftp",
      "cópia de segurança"
    ],
    "corpo": "## Duas configurações\n- **running-config**: a configuração em uso, na memória. Toda mudança cai aqui na hora.\n- **startup-config**: a configuração salva, carregada quando o equipamento liga.\n\nO que não foi salvo **some** no próximo reinício ou numa queda de energia.\n\n## Como salvar\n| Plataforma | Comando |\n|---|---|\n| Cisco IOS, Cisco SB, Intelbras, TP-Link | `copy running-config startup-config` |\n| Cisco IOS (forma curta) | `write memory` |\n| Aruba (ArubaOS-Switch e AOS-CX) | `write memory` |\n| Huawei | `save` (responda `y`) |\n| MikroTik | não há: toda mudança já fica gravada |\n| FortiGate | no padrão grava sozinho a cada `next`/`end` |\n\n- O Cisco IOS pergunta o nome do destino: aperte Enter.\n- O Cisco SB pergunta se pode sobrescrever: responda Y.\n\n> No MikroTik e no FortiGate (no padrão) não existe \"desfazer reiniciando\": o que você digitou já está gravado. Antes de mudanças arriscadas, veja [[sw-safe-change]].\n\n## Ver se há algo sem salvar\n- Cisco, Intelbras, TP-Link: compare `show running-config` com `show startup-config`.\n- ArubaOS-Switch: `show running-config status` diz se há alteração não salva.\n- Huawei: compare `display current-configuration` com `display saved-configuration`.\n\n## Cópia de segurança (backup)\nSalvar no próprio switch não é backup: se o equipamento queimar, a configuração vai junto. Tire uma cópia para fora dele, para um servidor TFTP (no Windows, o Tftpd64; no Linux, o `tftpd-hpa`) ou por SCP/SFTP. Nos exemplos, o servidor está em 192.168.1.10 ou 192.168.1.1.\n\nCisco IOS:\n```cisco-ios\ncopy running-config tftp://192.168.1.10/sw-andar2.cfg\n```\nPor SCP, com senha: `copy running-config scp://admin2@192.168.1.10/sw-andar2.cfg`.\n\nArubaOS-Switch:\n```aruba-os\ncopy running-config tftp 192.168.1.10 sw-andar2.cfg\n```\nAruba AOS-CX:\n```aruba-cx\ncopy running-config tftp://192.168.1.10/sw-andar2.cfg cli vrf default\n```\nSe o servidor é alcançado pela porta de gerência, troque `vrf default` por `vrf mgmt`.\n\nHuawei (o nome do arquivo local aparece em `display startup`):\n```huawei-vrp\nsave\ntftp 192.168.1.1 put vrpcfg.zip sw-andar2.cfg\n```\nTP-Link (no Intelbras SG 2404 PoE L2+ o comando é o mesmo). Estes enviam a configuração **salva**: salve antes.\n```tplink\ncopy startup-config tftp ip-address 192.168.1.10 filename sw-andar2.cfg\n```\nMikroTik (gera a configuração em texto e envia por SFTP):\n```mikrotik\n/export file=SW-ANDAR2\n/tool fetch url=\"sftp://192.168.1.1/SW-ANDAR2.rsc\" upload=yes src-path=SW-ANDAR2.rsc user=admin2 password=SENHA_FORTE\n```\nOu, do seu computador: `scp admin2@192.168.1.10:SW-ANDAR2.rsc .`\n\n- FortiGate: `execute backup config tftp sw-andar2.cfg 192.168.1.1`.\n- pfSense (rode no seu computador): `scp root@192.168.1.1:/cf/conf/config.xml pfsense-backup.xml`.\n\nAs outras plataformas estão no Manual de TI, na tela **Redes por plataforma** (itens \"Salvar\" e \"Backup\").\n\n> O TFTP não tem senha nem criptografia: o arquivo passa aberto pela rede e o servidor aceita qualquer um. Ligue o servidor TFTP só na hora da cópia, ou prefira SCP/SFTP onde houver.\n\n> O arquivo de configuração traz senhas (às vezes com proteção fraca) e a community do SNMP. Guarde as cópias numa pasta com acesso restrito.\n\n## Organizar e comparar versões\n- Ponha o equipamento e a data no nome: `sw-andar2-2026-12-11.cfg`.\n- Tire uma cópia **antes** e outra **depois** de toda mudança.\n- Para ver o que mudou entre duas cópias: no Linux, `diff -u antes.cfg depois.cfg`; no Windows, `fc antes.cfg depois.cfg` no Prompt de Comando (cmd) ou um comparador como o WinMerge.\n- Guarde as cópias fora do seu computador também (um servidor de arquivos que tenha backup)."
  },
  {
    "id": "sw-safe-change",
    "secao": "switch",
    "nivel": "basico",
    "titulo": "Mudar a configuração pela rede sem perder o acesso",
    "resumo": "A rede de segurança de cada fabricante (reload in, Safe Mode, checkpoint, modo revert), a ordem das mudanças e o que não tocar.",
    "tags": [
      "mudança segura",
      "acesso remoto",
      "reload in",
      "safe mode",
      "checkpoint",
      "não perder acesso",
      "rollback"
    ],
    "corpo": "Quando você mexe num switch pela rede, um erro pode cortar o seu próprio acesso. Aí a única saída é ir até o equipamento com o cabo de console. Siga esta ordem.\n\n## Antes de começar\n1. **Cópia de segurança** da configuração ([[sw-save-backup]]).\n2. Anote o que vai mudar e **como desfazer** cada passo.\n3. Saiba onde o equipamento fica e quem pode chegar até ele com o cabo de console se der errado. Mudança grande, só fora do expediente.\n4. Abra uma **segunda sessão** no seu programa de terminal (PuTTY, o Terminal do Windows ou o `ssh` do Linux) e deixe-a parada. Se a primeira travar, a segunda ainda pode desfazer.\n\n## Não serre o galho em que você está sentado\nNão mexa na porta, na VLAN de gerência nem no uplink pelos quais você está conectado. Se for preciso mexer neles, deixe para o último passo, com a rede de segurança ligada.\n\n## A rede de segurança de cada fabricante\n**Cisco IOS e Cisco SB: reload in.** Agenda um reinício. Se a mudança cortar o seu acesso, o switch reinicia sozinho em 10 minutos e volta com a configuração **salva** (a antiga). Se deu tudo certo, cancele.\n```cisco-ios\nreload in 10\n```\nDepois de conferir: `reload cancel`. Para ver se há reinício agendado: `show reload`.\n\n> Não salve a configuração antes de conferir. Se salvar, o reinício volta com a configuração nova e não desfaz nada. E não esqueça o `reload cancel`: sem ele o switch reinicia e derruba a rede de todo mundo.\n\n**MikroTik: Safe Mode.** Aperte **Ctrl+X** no terminal: o prompt passa a mostrar `<SAFE>`. Se a sessão cair, o RouterOS desfaz tudo o que foi feito nela. Deu certo? Ctrl+X de novo confirma as mudanças e sai do modo.\n\n> Fechar a sessão sem sair do Safe Mode também desfaz as mudanças. Há limite de mudanças guardadas: numa alteração muito grande o Safe Mode pode ser desligado no meio do caminho.\n\n**Aruba AOS-CX: checkpoint automático.** Liga um prazo para você confirmar as mudanças.\n```aruba-cx\ncheckpoint auto 10\n```\nFaça as mudanças, confira e confirme com `checkpoint auto confirm`. Sem a confirmação dentro dos 10 minutos, o switch volta sozinho à configuração de antes.\n\n**FortiGate: modo revert.** Normalmente o FortiGate grava cada mudança na hora. No modo revert, ele só guarda se você mandar.\n```fortinet\nconfig system global\nset cfg-save revert\nset cfg-revert-timeout 600\nend\n```\nFaça as mudanças e, depois de conferir, grave com `execute cfg save` dentro do prazo (600 segundos). Sem isso, ele reinicia e volta à última configuração gravada. Ao terminar, volte ao normal com `set cfg-save automatic` (dentro de `config system global`).\n\n**Huawei: reinício agendado.** A mesma ideia do `reload in`: agende antes de mexer e cancele depois de conferir, sem salvar antes. Use uma hora 10 a 15 minutos à frente:\n```huawei-vrp\nschedule reboot at 22:00\n```\nCancelar: `undo schedule reboot`.\n\n**ArubaOS-Switch:** o reinício agendado é `reload after 10`; para cancelar, `no reload`.\n\n**Intelbras e TP-Link:** confira no manual do seu modelo se há reinício agendado **sem salvar**. O exemplo do Intelbras no Manual de TI (`reboot-schedule ... save_before_reboot`) salva antes de reiniciar e, por isso, não serve de rede de segurança.\n\n**Confirmação de commit.** Alguns equipamentos mais novos trabalham em duas etapas: você prepara a mudança e ela só vale depois de um `commit`; há um commit \"de teste\" que se desfaz sozinho se você não confirmar (nos Huawei CloudEngine, `commit trial`). Os switches Huawei série S deste manual não têm isso: use o reinício agendado.\n\n**pfSense:** não há rede de segurança automática, mas ele guarda uma cópia da configuração a cada mudança (em `/cf/conf/backup`, ou pela interface web em Diagnostics → Backup & Restore → Config History). Mexendo pela rede, prefira fazer pela interface web e tenha o acesso ao console garantido.\n\n## Durante a mudança\n1. **Uma mudança por vez**, conferindo depois de cada uma: ping, estado das portas, acesso pela segunda sessão.\n2. Deu tudo certo: desligue a rede de segurança (`reload cancel`, Ctrl+X, `checkpoint auto confirm`, `execute cfg save`).\n3. **Salve** a configuração ([[sw-save-backup]]).\n4. Tire uma **cópia nova** da configuração.\n5. Registre o que mudou (data, quem, o quê). Se mudou algo do equipamento (IP de gerência, local), atualize o cadastro dele em **Rede** no SIGPAT.\n\nOs comandos de reiniciar e salvar de todas as plataformas estão no Manual de TI, em **Redes por plataforma**."
  },
  {
    "id": "sw-time-logs",
    "secao": "switch",
    "nivel": "basico",
    "titulo": "Hora certa e log no switch",
    "resumo": "Por que a hora certa importa, como ligar NTP com o fuso de Brasília ou de Mato Grosso e onde ver o log de cada fabricante.",
    "tags": [
      "hora",
      "relógio",
      "ntp",
      "sntp",
      "fuso horário",
      "ntp.br",
      "log",
      "syslog",
      "log do switch"
    ],
    "corpo": "Sem a hora certa o log não serve: você não consegue cruzar o que aconteceu no switch com o que aconteceu no servidor ou no firewall (\"a porta caiu às 14h03; o sistema parou às 14h03?\").\n\n## Fuso e servidor de hora\n- O Brasil não tem horário de verão desde 2019.\n- Brasília e a maior parte do país: UTC−3 (`America/Sao_Paulo`).\n- Mato Grosso, Mato Grosso do Sul, Rondônia e quase todo o Amazonas: UTC−4 (`America/Cuiaba`).\n- Servidores públicos e gratuitos do NTP.br: `a.ntp.br`, `b.ntp.br`, `pool.ntp.br`.\n- O ideal é ter um servidor de hora **interno** (o controlador de domínio ou o firewall) que acerta pelo NTP.br, e apontar os switches para ele. Nos exemplos abaixo, 192.168.1.1 e 192.168.1.10 são esse servidor.\n- Usar nome (`a.ntp.br`) exige DNS configurado no equipamento. Sem DNS, use o IP.\n\nDepois de configurar, salve ([[sw-save-backup]]).\n\n## Cisco IOS\n```cisco-ios\nconfigure terminal\nclock timezone BRT -3 0\nntp server 192.168.1.1\nend\n```\n- Em Mato Grosso, troque a linha do fuso por `clock timezone AMT -4 0`.\n- Com DNS no switch, pode apontar direto para o NTP.br: `ntp server a.ntp.br`.\n- Conferir: `show clock detail` e `show ntp status`.\n\n## Cisco SB\n```cisco-sb\nconfigure\nclock timezone BRT -3\nsntp unicast client enable\nsntp server 192.168.1.1 poll\nclock source sntp\nend\n```\nPelo nome: `sntp server a.ntp.br poll`. Em Mato Grosso, use `-4` no fuso.\n\n## ArubaOS-Switch\n```aruba-os\nconfigure\nsntp server priority 1 192.168.1.10\ntimesync sntp\nsntp unicast\ntime timezone -180\nexit\n```\nO fuso vai em minutos: `-180` é Brasília; `-240` é Mato Grosso.\n\n## Aruba AOS-CX\n```aruba-cx\nconfigure terminal\nntp server 192.168.1.10 iburst\nntp enable\nclock timezone america/sao_paulo\nend\n```\nEm Mato Grosso, `clock timezone america/cuiaba` (a lista sai com `clock timezone ?`). Se o servidor de hora é alcançado pela porta de gerência, acrescente `ntp vrf mgmt`.\n\n## Huawei\n```huawei-vrp\nclock timezone BRT minus 03:00:00\nsystem-view\nntp-service unicast-server 192.168.1.1\nreturn\n```\nEm Mato Grosso, `minus 04:00:00`. Conferir: `display ntp-service status` (deve mostrar `synchronized`) e `display clock`.\n\n## TP-Link e Intelbras\n```tplink\nconfigure\nsystem-time ntp UTC-03:00 192.168.1.1 192.168.1.1 12\nend\n```\nO mesmo comando vale no Intelbras SG 2404 PoE L2+. Na ordem: fuso, servidor principal, servidor reserva e de quantas em quantas horas consultar. Em Mato Grosso, `UTC-04:00`.\n\n## MikroTik\n```mikrotik\n/system ntp client set enabled=yes servers=a.ntp.br,b.ntp.br\n/system clock set time-zone-name=America/Cuiaba\n```\nEm Brasília, `time-zone-name=America/Sao_Paulo`. Conferir: `/system ntp client print` (deve mostrar `synchronized`).\n\n## FortiGate\n```fortinet\nconfig system ntp\nset ntpsync enable\nset type custom\nconfig ntpserver\nedit 1\nset server \"pool.ntp.br\"\nnext\nend\nend\n```\nConferir: `diagnose sys ntp status`. O fuso do FortiGate é mais fácil de acertar pela interface web (System → Settings), porque o valor na linha de comando muda conforme a versão.\n\n## Onde ver o log\n| Plataforma | Comando |\n|---|---|\n| Cisco IOS e Cisco SB | `show logging` |\n| ArubaOS-Switch | `show logging -r` (mais novos primeiro) |\n| Aruba AOS-CX | `show events -r` |\n| Huawei | `display logbuffer` |\n| TP-Link e Intelbras | `show logging buffer` |\n| MikroTik | `/log print` |\n| pfSense | `tail -n 50 /var/log/system.log` |\n\n- No Cisco IOS, para ver os eventos aparecerem ao vivo na sua sessão SSH: `terminal monitor`.\n- O log fica na **memória** e some no reinício. Alguns guardam uma parte na flash: `show logging file` no Cisco SB, `show logging flash` no TP-Link e no Intelbras, `show logging -a -r` no ArubaOS-Switch (inclui o que veio antes do último reinício).\n\n## Mandar o log para um servidor syslog\nPara não perder nada, mande o log para um servidor syslog da sua equipe (no exemplo, 192.168.1.10).\n\nCisco IOS:\n```cisco-ios\nconfigure terminal\nlogging host 192.168.1.10\nlogging trap informational\nend\n```\nIntelbras (até 4 servidores; o `6` é a severidade máxima enviada):\n```intelbras\nconfigure\nlogging host index 1 192.168.1.1 6\nend\n```\nHuawei: `info-center loghost 192.168.1.10` (dentro do `system-view`).\n\nAs demais plataformas estão no Manual de TI, em **Redes por plataforma** (itens \"Hora (NTP)\" e \"Log\")."
  },
  {
    "id": "sw-acl",
    "secao": "switch",
    "nivel": "experiente",
    "titulo": "ACL sem mistério",
    "resumo": "Como as regras são lidas, a negação invisível no fim e como mudar uma ACL sem derrubar a rede.",
    "tags": [
      "acl",
      "access-list",
      "lista de acesso",
      "lista de controle de acesso",
      "object-group",
      "filtro"
    ],
    "corpo": "**ACL** (lista de controle de acesso) é uma lista de regras \"permitir\" (`permit`) e \"negar\" (`deny`) para o tráfego. As regras são lidas **de cima para baixo, até a primeira que casar**; o que vem depois é ignorado. No fim de toda ACL existe uma regra invisível: **negar todo o resto**.\n\nConsequência: uma ACL só com linhas `deny` bloqueia tudo, porque o que não casou com nenhuma linha cai na negação final.\n\n## Aplicação\nA ACL é ligada a uma interface (normalmente a interface da VLAN) num sentido: **in** (o tráfego que entra) ou **out** (o que sai). No Cisco IOS: `ip access-group NOME in`, dentro da interface.\n\n## Mudar sem derrubar (Cisco IOS)\n1. Veja os números das linhas: `show access-lists NOME`.\n2. Para inserir uma linha entre duas que já existem, renumere antes: `ip access-list resequence NOME 10 10` (começa em 10, de 10 em 10).\n3. Entre na ACL com `ip access-list extended NOME` e inclua a linha **com número**: `15 permit tcp host 10.0.0.5 any eq 443`.\n4. Para apagar uma linha só, dentro da ACL: `no 15`.\n\nExemplo completo, com uma ACL chamada GERENCIA:\n```cisco-ios\nshow access-lists GERENCIA\nconfigure terminal\nip access-list resequence GERENCIA 10 10\nip access-list extended GERENCIA\n15 permit tcp host 10.0.0.5 any eq 443\nend\nshow access-lists GERENCIA\n```\n> Apagar uma ACL ligada a uma interface, ou errar uma regra, pode cortar uma rede inteira, inclusive você. Deixe uma segunda sessão aberta e use o `reload in` ([[sw-safe-change]]). Cuidado: `no ip access-list extended NOME` apaga a lista **inteira**, não uma linha.\n\n## Object-group\nÉ um grupo de endereços (ou de portas) com nome, usado dentro da ACL. Fica mais fácil de ler e de manter do que repetir os mesmos endereços em várias linhas. Para ver um grupo: `show object-group name NOME`.\n\n## Nos outros fabricantes\nA lógica (ordem, primeira regra que casa) é a mesma, mas a sintaxe muda bastante:\n- Huawei: ACL numerada (`acl 3000`) com linhas `rule`, aplicada na interface com `traffic-filter`.\n- MikroTik: são as regras de firewall (`/ip firewall filter`). **Atenção:** no MikroTik, o que não casa com nenhuma regra é **aceito**, não negado. Quem quer bloquear precisa de uma regra `drop` no fim.\n- FortiGate: são as políticas de firewall; no fim há uma política implícita que nega tudo.\n- pfSense: as regras ficam por interface; o que não casa é bloqueado.\n\nEste guia usa o Cisco IOS. Antes de mexer em ACL de outro fabricante, leia o manual do modelo e tenha a rede de segurança ligada."
  },
  {
    "id": "sw-replace",
    "secao": "switch",
    "nivel": "basico",
    "titulo": "Trocar um switch",
    "resumo": "Preparar, passar a configuração para o novo, fazer a troca e conferir se tudo voltou.",
    "tags": [
      "troca de switch",
      "substituir switch",
      "migrar configuração",
      "switch novo"
    ],
    "corpo": "## Preparação\n1. Tire uma cópia da configuração do switch antigo ([[sw-save-backup]]).\n2. Fotografe e etiquete: qual cabo está em qual porta.\n3. Guarde a tabela de MAC, os vizinhos e o estado das portas, para comparar depois da troca se tudo voltou.\n\nCisco IOS:\n```cisco-ios\nshow mac address-table\nshow cdp neighbors\nshow interfaces status\n```\nArubaOS-Switch:\n```aruba-os\nshow mac-address\nshow lldp info remote-device\nshow interfaces brief\n```\nHuawei:\n```huawei-vrp\ndisplay mac-address\ndisplay lldp neighbor brief\ndisplay interface brief\n```\nMikroTik:\n```mikrotik\n/interface bridge host print\n/ip neighbor print\n/interface print\n```\nNo TP-Link e no Intelbras: `show mac address-table`, `show lldp neighbor-information interface` e `show interface status`. As demais plataformas estão no Manual de TI, em **Redes por plataforma**.\n\nSalve a saída num arquivo junto com a cópia da configuração.\n\n## Configurar o novo\n- **Mesmo modelo:** carregue a configuração do antigo.\n- **Modelo ou fabricante diferente:** passe à mão o nome, o IP de gerência, os usuários, as VLANs, a configuração das portas e dos uplinks, a hora (NTP) e o SNMP. Os nomes das portas mudam de um fabricante para outro ([[net-port-names]]).\n- Atualize o firmware **antes** de levar o switch para o lugar.\n\n## Depois da troca\n- Rode de novo os comandos da preparação e compare com o que você guardou: todos os MACs e vizinhos voltaram?\n- A chave SSH do switch novo é diferente. O seu programa de terminal (PuTTY, o Terminal do Windows ou o `ssh` do Linux) vai avisar que a chave mudou. Aqui isso é esperado: aceite a chave nova. No `ssh` do Linux ou do Windows, apague a antiga com `ssh-keygen -R 192.168.1.2` (o IP do switch).\n- Salve a configuração e tire uma cópia nova.\n- Atualize o cadastro do equipamento em **Rede** no SIGPAT: modelo, número de série, patrimônio e local.\n\n> Só aceite o aviso de chave SSH mudada quando **você** acabou de trocar o equipamento. Fora disso, o aviso pode indicar alguém no meio da conexão: investigue antes de aceitar."
  },
  {
    "id": "mon-devices",
    "secao": "monitoramento",
    "nivel": "basico",
    "titulo": "Ligar SNMP e traps nos equipamentos",
    "resumo": "O que configurar em switches, firewalls e servidores para o sistema de monitoramento da sua equipe consultar por SNMP e receber traps.",
    "tags": [
      "snmp",
      "trap",
      "traps",
      "community",
      "snmpv3",
      "snmp-server",
      "snmpd",
      "monitoramento",
      "linkdown",
      "udp 161",
      "udp 162"
    ],
    "corpo": "Para o sistema de monitoramento da sua equipe acompanhar um equipamento, há três níveis:\n- **Ping**: não precisa configurar nada no equipamento. Só diz se ele está vivo.\n- **Consulta SNMP** (UDP 161): o servidor de monitoramento pergunta e o equipamento responde (nome, tempo ligado, tráfego, estado das portas). O equipamento precisa de uma community **só de leitura** liberada para o endereço do servidor.\n- **Traps** (UDP 162): o equipamento avisa sozinho quando algo acontece (porta caiu, porta voltou, reiniciou). Ele precisa saber o endereço do servidor de monitoramento.\n\n> O SIGPAT não faz consulta SNMP nem recebe traps. Tudo aqui aponta para o servidor de monitoramento da sua equipe. No SIGPAT fica o cadastro dos equipamentos (menu **Rede**).\n\nNos exemplos, o servidor de monitoramento é **192.168.1.50** e a community é **MONITOR-RO**. Troque pelos seus. Depois de configurar, salve a configuração ([[sw-save-backup]]).\n\n> A community é a senha do SNMP v1/v2c e passa **aberta** pela rede. Não use as padrões `public` e `private` (apague ou troque), dê só leitura (RO) e limite ao endereço do servidor. Onde der, prefira o **SNMPv3**: ele tem usuário, senha e criptografia.\n\n## Cisco IOS / IOS-XE (v2c)\n```cisco-ios\nconfigure terminal\naccess-list 10 permit host 192.168.1.50\nsnmp-server community MONITOR-RO RO 10\nsnmp-server host 192.168.1.50 version 2c MONITOR-RO\nsnmp-server enable traps snmp linkdown linkup coldstart warmstart\nend\nwrite memory\n```\n- `access-list 10` com `RO 10`: só o servidor de monitoramento pode consultar.\n- `snmp-server host`: para onde mandar os traps. `enable traps snmp ...`: quais (porta caiu, porta voltou, reinício).\n- Conferir: `show snmp` e `show snmp host`.\n\n## Cisco IOS / IOS-XE (v3)\n```cisco-ios\nconfigure terminal\naccess-list 10 permit host 192.168.1.50\nsnmp-server view LEITURA iso included\nsnmp-server group MONITOR v3 priv read LEITURA access 10\nsnmp-server user monitor MONITOR v3 auth sha SENHA-AUTENTICACAO priv aes 128 SENHA-CIFRA\nsnmp-server host 192.168.1.50 version 3 priv monitor\nsnmp-server enable traps snmp linkdown linkup coldstart warmstart\nend\nwrite memory\n```\n- `priv`: exige senha **e** criptografia (authPriv). Use senhas de pelo menos 8 caracteres.\n- A linha `snmp-server user` não aparece no `show running-config` (é assim mesmo). Confira com `show snmp user`.\n- Imagens do IOS sem criptografia (sem \"k9\" no nome) não têm `priv aes`. Nesse caso, atualize a imagem ou fique no v2c com a ACL.\n\n## ArubaOS-Switch\n```aruba-os\nconfigure\nno snmp-server community public\nsnmp-server community \"MONITOR-RO\" operator restricted\nsnmp-server host 192.168.1.50 community \"MONITOR-RO\"\nsnmp-server enable traps link-change all\nexit\nwrite memory\n```\n- `operator`: só leitura. `link-change`: trap quando uma porta cai ou volta.\n- Conferir: `show snmp-server`.\n\n## Aruba AOS-CX\n```aruba-cx\nconfigure terminal\nsnmp-server vrf default\nno snmp-server community public\nsnmp-server community MONITOR-RO\naccess-level ro\nexit\nsnmp-server host 192.168.1.50 trap version v2c community MONITOR-RO vrf default\nend\nwrite memory\n```\n- No AOS-CX o SNMP vem **desligado**: o `snmp-server vrf` liga o SNMP na VRF por onde o servidor chega (`default` ou `mgmt`, a da porta de gerência).\n- Para v3 o destino dos traps fica `snmp-server host 192.168.1.50 trap version v3 user monitor vrf default`, com o usuário criado antes.\n- Conferir: `show snmp community`, `show snmp trap` e `show snmp vrf`.\n\n## Huawei\n```huawei-vrp\nsystem-view\nsnmp-agent\nsnmp-agent sys-info version v2c v3\nacl 2001\nrule 5 permit source 192.168.1.50 0\nquit\nsnmp-agent community read cipher MONITOR-RO acl 2001\nsnmp-agent target-host trap address udp-domain 192.168.1.50 params securityname MONITOR-RO v2c\nsnmp-agent trap enable\nreturn\nsave\n```\n- A `acl 2001` limita a consulta ao servidor de monitoramento.\n- `snmp-agent trap enable` liga todos os tipos de trap; porta caiu/voltou e reinício vêm junto.\n- Versões recentes exigem community \"complexa\" (8 caracteres ou mais, com letras e outro tipo de caractere).\n- O SNMPv3 existe no Huawei, mas os comandos de usuário e grupo mudam de uma versão para outra: siga o guia de configuração da sua versão.\n- Conferir: `display snmp-agent community` e `display snmp-agent target-host`.\n\n## MikroTik\n```mikrotik\n/snmp community set [find default=yes] name=MONITOR-RO addresses=192.168.1.50/32\n/snmp set enabled=yes trap-community=MONITOR-RO trap-version=2 trap-target=192.168.1.50 trap-generators=interfaces,start-trap\n```\n- A community padrão (`public`) responde a **qualquer** endereço. A primeira linha a renomeia e limita ao servidor de monitoramento.\n- `trap-generators=interfaces`: trap quando uma porta cai ou volta; `start-trap`: quando o SNMP liga (reinício).\n- `trap-version=2`: o padrão é 1, e muitos receptores esperam v2c.\n\nSNMPv3 no MikroTik (senhas com 8 caracteres ou mais):\n```mikrotik\n/snmp community add name=monitor security=private authentication-protocol=SHA1 authentication-password=SENHA-AUTENTICACAO encryption-protocol=AES encryption-password=SENHA-CIFRA addresses=192.168.1.50/32\n```\nConferir: `/snmp print` e `/snmp community print`.\n\n## FortiGate\n```fortinet\nconfig system snmp sysinfo\nset status enable\nend\nconfig system snmp community\nedit 1\nset name \"MONITOR-RO\"\nconfig hosts\nedit 1\nset ip 192.168.1.50 255.255.255.255\nnext\nend\nset query-v1-status disable\nset trap-v1-status disable\nset trap-v2c-status enable\nnext\nend\nconfig system interface\nedit \"port1\"\nappend allowaccess snmp\nnext\nend\n```\n- O host com máscara `255.255.255.255` serve para consulta **e** traps. Com máscara de rede inteira, o FortiGate não manda traps.\n- Troque `port1` pela interface por onde o servidor de monitoramento chega. Sem o `allowaccess snmp`, a consulta não é respondida.\n- Os eventos que geram trap ficam em `set events` dentro da community (vários já vêm ligados).\n\n## pfSense (pela interface web)\nServices → SNMP:\n1. Marque **Enable the SNMP Daemon** e troque a **Read Community String** (o padrão é `public`).\n2. Em **Interface Binding**, escolha só a interface por onde o servidor de monitoramento chega.\n3. Marque **Enable the SNMP Trap**, informe o servidor 192.168.1.50, a porta 162 e a community.\n4. Salve e crie uma regra de firewall nessa interface liberando UDP 161 só a partir de 192.168.1.50.\n\nO SNMP nativo do pfSense não tem v3.\n\n## Cisco SB, Intelbras, TP-Link e switches com interface web\nNa interface web, procure o menu **SNMP**:\n1. Ligue o SNMP, versão v2c (ou v3, se houver).\n2. Crie uma community **só de leitura** (Read Only) e, se houver campo, limite ao IP do servidor de monitoramento. Apague ou desative `public` e `private`.\n3. Em destinos de trap (Trap Receiver, Notification Recipient, Trap Host), informe o servidor, a porta 162 e a versão.\n4. Salve a configuração (no Cisco SB e no TP-Link, a configuração em uso some no reinício se não for salva).\n\nOs nomes dos menus mudam com o modelo e o firmware. Se o modelo não tem SNMP, fique no ping.\n\n## Linux (inclusive o servidor de câmeras)\nDebian/Ubuntu (no Rocky: `sudo dnf install net-snmp` e `sudo systemctl enable --now snmpd`):\n```linux\nsudo apt install snmpd\nsudo nano /etc/snmp/snmpd.conf\n```\nNo `snmpd.conf`, troque a linha `agentaddress 127.0.0.1,[::1]` (que só atende o próprio servidor), apague ou comente (`#`) as linhas `rocommunity public` e acrescente:\n```linux\nagentAddress udp:161\nrocommunity MONITOR-RO 192.168.1.50\ntrap2sink 192.168.1.50 MONITOR-RO\n```\nReinicie e libere a porta só para o servidor de monitoramento:\n```linux\nsudo systemctl restart snmpd\nsudo ufw allow from 192.168.1.50 to any port 161 proto udp\n```\nNo Rocky, com firewalld:\n```linux\nsudo firewall-cmd --permanent --add-rich-rule='rule family=\"ipv4\" source address=\"192.168.1.50\" port port=\"161\" protocol=\"udp\" accept'\nsudo firewall-cmd --reload\n```\nO `trap2sink` manda um trap quando o snmpd liga e desliga: o monitoramento fica sabendo que o servidor reiniciou.\n\nSNMPv3 no Linux (no Debian/Ubuntu o comando vem no pacote `libsnmp-dev`):\n```linux\nsudo systemctl stop snmpd\nsudo net-snmp-create-v3-user -ro -a SHA -A SENHA-AUTENTICACAO -x AES -X SENHA-CIFRA monitor\nsudo systemctl start snmpd\n```\n\n## Windows Server (por exemplo, o servidor de câmeras)\nO mais simples é o monitoramento testar a **porta TCP** do serviço (por exemplo, 554 do RTSP ou a porta da interface web). O SNMP do Windows é um componente antigo, em fim de vida. Se ele estiver instalado, a community e os endereços aceitos ficam em services.msc → **Serviço SNMP** → aba **Segurança**, e o destino dos traps na aba **Interceptações**.\n\n## Câmeras\nNormalmente bastam **ping** ou **TCP 554**. Nem toda câmera tem SNMP, e cada fabricante configura de um jeito.\n\n## Conferir\nNo servidor de monitoramento (Linux com o pacote `snmp` no Debian/Ubuntu ou `net-snmp-utils` no Rocky), troque 192.168.1.2 pelo IP do equipamento:\n```linux\nsnmpwalk -v2c -c MONITOR-RO 192.168.1.2 system\nsnmpwalk -v3 -l authPriv -u monitor -a SHA -A SENHA-AUTENTICACAO -x AES -X SENHA-CIFRA 192.168.1.2 system\n```\n- Voltou o nome (sysName) e o tempo ligado (sysUpTime): a consulta funciona.\n- `Timeout`: community errada, SNMP desligado ou consulta não liberada para o endereço de onde você perguntou (o teste tem de sair do próprio servidor de monitoramento).\n- Traps: tire o cabo de uma porta **livre** e veja se o evento chega ao monitoramento. Não chegou: [[mon-traps]]."
  },
  {
    "id": "mon-traps",
    "secao": "monitoramento",
    "nivel": "basico",
    "titulo": "Os traps não chegam: firewall, porta 162, endereços",
    "resumo": "Passo a passo para quando o equipamento foi configurado e o servidor de monitoramento não recebe os traps.",
    "tags": [
      "traps não chegam",
      "udp 162",
      "firewall",
      "snmptrap",
      "trap-source",
      "community",
      "tcpdump",
      "snmp"
    ],
    "corpo": "Trap é um pacote UDP que o equipamento manda para o servidor de monitoramento da sua equipe, na porta 162. Ninguém confirma o recebimento: se ele se perde no caminho, ninguém fica sabendo. Se os eventos não aparecem, siga os passos.\n\nNos exemplos, o servidor de monitoramento é **192.168.1.50** e a community é **MONITOR-RO**.\n\n## 1. O receptor está escutando?\nNo servidor de monitoramento, veja se algum programa está com a porta 162 aberta.\n\nLinux:\n```linux\nsudo ss -ulnp | grep ':162'\n```\nWindows (PowerShell):\n```windows\nGet-NetUDPEndpoint -LocalPort 162\n```\n- Ninguém na porta: o receptor de traps do seu sistema de monitoramento está parado ou desligado na configuração dele.\n- **Windows, porta ocupada pelo serviço errado:** o \"Serviço de Interceptação SNMP\" (SNMPTRAP) do próprio Windows pode segurar a porta 162 e impedir o receptor do seu monitoramento de abri-la. Se o seu monitoramento tem receptor próprio, pare e desative esse serviço (PowerShell como administrador):\n```windows\nStop-Service SNMPTRAP\nSet-Service SNMPTRAP -StartupType Disabled\n```\n- **Linux, sem permissão:** portas abaixo de 1024 exigem administrador. Se o receptor não roda com essa permissão, ele não consegue abrir a 162. Ou ele recebe a permissão, ou passa a escutar outra porta (por exemplo, 1162) e você configura a mesma porta no equipamento, onde ele permitir escolher.\n\n## 2. O pacote chega ao servidor?\nEste é o teste que separa \"problema no caminho\" de \"problema no receptor\". Deixe a captura rodando e derrube uma porta livre do switch:\n```linux\nsudo tcpdump -ni any udp port 162\n```\nNo Windows, use o Wireshark com o filtro `udp.port == 162`.\n- **O pacote aparece** na captura, mas o evento não aparece no monitoramento: o problema está no servidor (firewall local, passo 3) ou no receptor (passos 5 e 6).\n- **Nada aparece:** o problema está no equipamento ou no caminho (passos 4 e 7).\n\nPara testar só o receptor, mande um trap de teste de outra máquina Linux (pacote `snmp`):\n```linux\nsnmptrap -v 2c -c MONITOR-RO 192.168.1.50 '' 1.3.6.1.6.3.1.1.5.1\n```\nÉ um trap de \"equipamento ligou\" (coldStart). Se ele aparece no monitoramento, o receptor está bom.\n\n## 3. Firewall do servidor de monitoramento\nO Windows bloqueia UDP de entrada por padrão. Libere a porta 162 (PowerShell como administrador):\n```windows\nNew-NetFirewallRule -DisplayName \"SNMP traps\" -Direction Inbound -Protocol UDP -LocalPort 162 -Action Allow\n```\nOu: Firewall do Windows Defender → Configurações avançadas → Regras de Entrada → Nova Regra → Porta → UDP 162.\n\nLinux com ufw (no exemplo, os equipamentos estão na rede 192.168.10.0/24):\n```linux\nsudo ufw allow from 192.168.10.0/24 to any port 162 proto udp\n```\nLinux com firewalld (Rocky):\n```linux\nsudo firewall-cmd --permanent --add-port=162/udp\nsudo firewall-cmd --reload\n```\n\n## 4. O destino configurado no equipamento\n- O equipamento precisa ter o endereço **deste** servidor como destino dos traps. Se o servidor tem mais de uma placa de rede, use o endereço da rede que o equipamento alcança.\n- Os tipos de trap precisam estar ligados (no Cisco, `snmp-server enable traps ...`; no Huawei, `snmp-agent trap enable`; no MikroTik, `trap-generators`). Veja [[mon-devices]].\n- A configuração foi **salva**? Se o switch reiniciou depois, o que não foi salvo sumiu ([[sw-save-backup]]).\n\n> O servidor de monitoramento precisa de **IP fixo**. Se o endereço vem do DHCP e muda, os traps passam a ir para o vazio.\n\n## 5. O trap chega, mas de outro endereço\nO equipamento manda o trap pelo endereço da interface por onde sai, que pode não ser o IP de gerência cadastrado no monitoramento (por exemplo, o IP de outra VLAN). Muitos receptores descartam traps de endereços que não conhecem. Veja na captura do passo 2 qual é o endereço de origem. Então:\n- cadastre esse endereço no monitoramento; ou\n- fixe no equipamento o endereço de origem dos traps. No Cisco IOS: `snmp-server trap-source Vlan10` (troque pela interface de gerência). No Huawei: `snmp-agent trap source Vlanif 10`.\n\nVeja também se o receptor tem um registro de traps descartados ou \"de origem desconhecida\".\n\n## 6. Community e versão\n- A community do trap precisa ser a que o receptor aceita. Maiúsculas e minúsculas contam.\n- A versão também precisa bater: o MikroTik manda v1 por padrão (`trap-version=1`), e muitos receptores esperam v2c.\n- No SNMPv3, o receptor precisa conhecer o usuário, as senhas e, em muitos casos, o \"engine ID\" de cada equipamento que manda trap.\n\n## 7. Firewall ou roteador no meio do caminho\nSe o equipamento e o servidor estão em redes diferentes, o firewall ou o roteador entre elas precisa deixar passar:\n- UDP 162 da rede dos equipamentos para o servidor de monitoramento (traps);\n- UDP 161 do servidor de monitoramento para os equipamentos (consulta).\n\nNo FortiGate é uma política de firewall; no pfSense, uma regra na interface da rede dos equipamentos. Se houver NAT no caminho, o endereço de origem muda (volte ao passo 5)."
  },
  {
    "id": "lx-ssh-key",
    "secao": "linux",
    "nivel": "basico",
    "titulo": "Entrar por chave SSH em vez de senha",
    "resumo": "Criar a chave no seu computador, colocar a parte pública no servidor e testar o acesso. E por que é mais seguro.",
    "tags": [
      "chave ssh",
      "chave",
      "ed25519",
      "authorized_keys",
      "login sem senha",
      "ssh-keygen",
      "ssh-copy-id",
      "puttygen"
    ],
    "corpo": "A chave SSH é um par de arquivos: a **chave privada** (fica só com você, como a chave da porta) e a **chave pública** (`.pub`, pode ir para o servidor, como a fechadura). No login por chave a senha não passa pela rede, e uma chave não dá para adivinhar como se adivinha senha.\n\n## 1. Crie a chave\nNo seu computador — o comando é o mesmo no Terminal do Windows e no Linux:\n\n```linux\nssh-keygen -t ed25519 -C \"joao@notebook-ti\"\n```\n\n- O tipo **ed25519** é moderno e curto. O `-C` é só um comentário para você saber de quem é a chave.\n- Aperte Enter para aceitar o lugar padrão: `~/.ssh/id_ed25519` no Linux, `C:\\Users\\<você>\\.ssh\\id_ed25519` no Windows. A pública fica ao lado, com `.pub`.\n- A **frase-senha** (passphrase) é opcional, mas protege o arquivo da chave se o notebook for roubado. Recomendado.\n\nNo **PuTTY**, a chave é feita no **PuTTYgen**: escolha EdDSA (Ed25519), clique em Generate, salve a privada (`.ppk`) e copie o texto da pública que aparece na janela. Uma chave criada pelo `ssh-keygen` pode ser aberta no PuTTYgen (Conversions → Import key) e salva como `.ppk`.\n\n## 2. Ponha a chave pública no servidor\nNo Linux, o jeito mais fácil (pede a sua senha uma última vez):\n\n```linux\nssh-copy-id joao@192.168.1.20\n```\n\nNo Windows não existe `ssh-copy-id`; use no PowerShell:\n\n```windows\ntype $env:USERPROFILE\\.ssh\\id_ed25519.pub | ssh joao@192.168.1.20 \"mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys\"\n```\n\nOu faça à mão, já conectado no servidor com senha (troque a linha `ssh-ed25519 AAAA…` pelo conteúdo do seu arquivo `.pub`, inteiro, numa linha só):\n\n```linux\nmkdir -p ~/.ssh && chmod 700 ~/.ssh\necho 'ssh-ed25519 AAAA… joao@notebook-ti' >> ~/.ssh/authorized_keys\nchmod 600 ~/.ssh/authorized_keys\n```\n\nAs permissões importam: se a pasta `~/.ssh` ou o `authorized_keys` estiverem abertos para outros usuários, o servidor ignora a chave e volta a pedir senha.\n\n## 3. Teste\nAbra **uma nova janela** e conecte:\n\n```linux\nssh joao@192.168.1.20\n```\n\nSe entrou sem pedir a senha do servidor (só a frase-senha da chave, se você pôs uma), funcionou. No PuTTY, indique o arquivo `.ppk` em Connection → SSH → Auth → Credentials → \"Private key file\" (nas versões antigas, Connection → SSH → Auth) e salve a sessão.\n\n## 4. (Opcional) Proíba o login por senha\nSó **depois** de testar o login por chave. No servidor, em `/etc/ssh/sshd_config`, deixe:\n\n```texto\nPasswordAuthentication no\n```\n\nNo Debian e no Ubuntu, confira também os arquivos em `/etc/ssh/sshd_config.d/`: um deles pode ter `PasswordAuthentication yes` e valer antes do seu. Depois teste a configuração e recarregue o serviço:\n\n```linux\nsudo sshd -t\nsudo systemctl reload ssh\n```\n\n(No Rocky o serviço se chama `sshd`: `sudo systemctl reload sshd`.)\n\n> Não feche a sessão atual até confirmar, numa janela nova, que o login por chave funciona — senão você pode ficar trancado do lado de fora. E nunca copie a chave **privada** para servidor, e-mail ou pasta compartilhada: só a pública sai do seu computador."
  },
  {
    "id": "lx-filesystem",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Arquivos e pastas no Linux",
    "resumo": "Caminhos, as pastas principais, como andar entre elas e como mexer em arquivos.",
    "tags": [
      "arquivos",
      "pastas",
      "diretórios",
      "caminho",
      "cd",
      "ls"
    ],
    "corpo": "## Caminhos\nTudo começa na raiz `/`. Caminho completo (absoluto): `/etc/nginx/nginx.conf`. Caminho relativo parte da pasta em que você está: `nginx.conf`, `../log`. `~` é a sua pasta pessoal, `.` é a pasta atual e `..` é a pasta de cima.\n\nMaiúscula e minúscula fazem diferença: `Arquivo.txt` e `arquivo.txt` são dois arquivos diferentes.\n\n## Onde fica cada coisa\n- `/etc` — configurações dos programas\n- `/var/log` — logs (registros)\n- `/home/nome` — arquivos dos usuários; `/root` — do administrador\n- `/var/www`, `/srv` — sites e dados dos serviços\n- `/tmp` — arquivos temporários (é limpa de tempos em tempos)\n- `/mnt`, `/media` — discos montados (pendrive, disco extra, compartilhamento de rede)\n\n## O básico do dia a dia\n```linux\npwd\nls -lah\ncd /var/log\ncat arquivo\nless arquivo_grande\nmkdir nova_pasta\ncp arquivo copia\nmv arquivo novo_nome\nrm -i arquivo\n```\n- `pwd` — mostra em que pasta você está;\n- `ls -lah` — lista tudo, inclusive ocultos, com tamanho legível;\n- `cat` mostra o arquivo inteiro; `less` mostra aos poucos (setas para andar, `q` para sair);\n- `cp` copia, `mv` move ou renomeia, `rm -i` apaga perguntando antes.\n\n> Não existe lixeira: o que o `rm` apagou não volta. Antes de apagar, confira o caminho com `ls`."
  },
  {
    "id": "lx-perms",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Permissões: rwx, dono e sudo",
    "resumo": "Como ler -rw-r--r--, o que querem dizer 755 e 644 e quando usar sudo.",
    "tags": [
      "permissões",
      "chmod",
      "chown",
      "sudo",
      "permission denied",
      "rwx"
    ],
    "corpo": "## Como ler as permissões\nO `ls -l` mostra algo assim: `-rw-r--r-- 1 www-data www-data 1200 nov 17 index.html`\n- o primeiro caractere: `-` arquivo, `d` pasta, `l` atalho (link);\n- depois vêm três trios: **dono**, **grupo** e **todos os outros**;\n- r — ler (vale 4), w — gravar (vale 2), x — executar, ou entrar na pasta (vale 1).\n\n## Os números\nSome os valores de cada trio: rw- = 4+2 = 6; r-x = 4+1 = 5.\n- **644** = rw-r--r-- — arquivo comum (o dono grava, os outros só leem);\n- **755** = rwxr-xr-x — pastas e programas;\n- **600** = rw------- — segredos: chaves, senhas;\n- **777** — todo mundo grava. Não use.\n\n```linux\nchmod 644 arquivo\nchmod +x script.sh\nsudo chown -R www-data:www-data /var/www/site\n```\n- `chmod` muda as permissões; `chown` muda o dono e o grupo (`-R` vale para a pasta e tudo dentro dela).\n\n## sudo\nUsuário comum não altera arquivos do sistema. `sudo comando` roda o comando como root (administrador) e pede a **sua** senha, não a do root.\n\nSe aparecer \"Permission denied\" (permissão negada): ou falta o `sudo`, ou as permissões e o dono do arquivo não deixam.\n\n> `www-data` é o usuário do servidor web no Debian/Ubuntu. No Rocky/RHEL ele se chama `apache` (Apache) ou `nginx` (Nginx)."
  },
  {
    "id": "lx-edit",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Como editar um arquivo de configuração sem susto",
    "resumo": "Cópia antes, edição no nano, conferência da sintaxe e aplicação.",
    "tags": [
      "editar",
      "nano",
      "mudar configuração",
      "config",
      "salvar arquivo"
    ],
    "corpo": "1. **Cópia antes de mexer:**\n```linux\nsudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak-$(date +%F)\n```\nO `$(date +%F)` põe a data no nome (por exemplo `nginx.conf.bak-2026-12-11`).\n\n2. **Editar no nano:** `sudo nano /etc/nginx/nginx.conf`. Ctrl+W procura, Ctrl+O e Enter salvam, Ctrl+X sai.\n\n3. **Conferir a sintaxe** (muitos programas têm esse teste):\n- Nginx — `sudo nginx -t`\n- Apache — `sudo apache2ctl configtest` (no Rocky/RHEL: `sudo apachectl configtest`)\n- SSH — `sudo sshd -t`\n- Samba — `testparm`\n- sudoers — só pelo `sudo visudo`, nunca edite direto\n\n4. **Aplicar:** `sudo systemctl reload nome` (relê a configuração sem derrubar as conexões) ou `restart` (para e sobe de novo).\n\n5. **Se quebrou**, volte a cópia: `sudo cp arquivo.bak-DATA arquivo` e reinicie o serviço.\n\n> Arquivos YAML (netplan, docker-compose) são sensíveis à indentação: use só espaços, nunca Tab."
  },
  {
    "id": "lx-packages",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Instalar e atualizar programas",
    "resumo": "apt no Debian/Ubuntu, dnf no Rocky/RHEL: procurar, instalar, atualizar e remover pacotes.",
    "tags": [
      "instalar programa",
      "apt",
      "atualização",
      "pacotes",
      "dnf",
      "yum"
    ],
    "corpo": "## Debian e Ubuntu\n```linux\nsudo apt update\napt search palavra\nsudo apt install nome\nsudo apt remove nome\nsudo apt upgrade\n```\nO `apt update` só atualiza a lista de versões disponíveis; quem instala as atualizações é o `apt upgrade`.\n\n## Rocky, AlmaLinux, RHEL (e CentOS antigo)\n```linux\nsudo dnf check-update\ndnf search palavra\nsudo dnf install nome\nsudo dnf remove nome\nsudo dnf upgrade\n```\nNo CentOS 7 e mais antigos o comando é `yum`, com as mesmas opções.\n\n## Depois de atualizar\nSe o kernel ou bibliotecas do sistema foram atualizados, é preciso reiniciar:\n- Ubuntu/Debian: se existir o arquivo `/var/run/reboot-required`, reinicie;\n- Rocky/RHEL: `sudo dnf needs-restarting -r` diz se precisa.\n\nPlaneje o reinício dos servidores com antecedência e avise quem usa.\n\n> Antes de atualizar um servidor importante, tire um snapshot da VM ou faça um backup."
  },
  {
    "id": "lx-services",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Serviços (systemd): iniciar, reiniciar e subir sozinho",
    "resumo": "systemctl status/restart/enable e onde ver por que o serviço caiu.",
    "tags": [
      "serviço",
      "daemon",
      "systemctl",
      "reiniciar",
      "iniciar com o sistema",
      "não inicia"
    ],
    "corpo": "Serviço (ou daemon) é um programa que roda em segundo plano: servidor web, banco de dados, SSH.\n\n```linux\nsystemctl status nginx\nsudo systemctl restart nginx\nsudo systemctl reload nginx\nsudo systemctl stop nginx\nsudo systemctl enable --now nginx\nsystemctl --failed\n```\n- `status` — como está; `restart` — reinicia; `reload` — relê a configuração sem derrubar conexões; `stop` — para;\n- `enable --now` — liga agora e também a cada vez que o servidor ligar;\n- `--failed` — lista os serviços que caíram.\n\nO que o `status` mostra:\n- **active (running)** — rodando;\n- **inactive (dead)** — parado;\n- **failed** — caiu com erro.\n\n## Por que não sobe\n```linux\njournalctl -u nginx -n 50 --no-pager\n```\nO mais comum no log: erro no arquivo de configuração (confira a sintaxe — [[lx-edit]]), porta já em uso (\"Address already in use\"), falta de permissão num arquivo ou pasta. Passo a passo completo em [[ts-service-down]].\n\n## Nomes dos serviços\nO nome muda conforme a distribuição:\n\n| Debian/Ubuntu | Rocky/RHEL |\n|---|---|\n| apache2 | httpd |\n| ssh | sshd |\n| cron | crond |\n\nPara achar o nome: `systemctl list-units --type=service | grep palavra`."
  },
  {
    "id": "lx-logs",
    "secao": "linux",
    "nivel": "basico",
    "titulo": "Onde procurar erros: os logs",
    "resumo": "journalctl, /var/log e dmesg: o que fica onde e como filtrar.",
    "tags": [
      "logs",
      "registros",
      "erros",
      "journalctl",
      "var log",
      "dmesg"
    ],
    "corpo": "```linux\njournalctl -p err -b --no-pager\njournalctl -u ssh --since \"1 hour ago\"\njournalctl -f\nsudo tail -f /var/log/syslog\nsudo dmesg -T | tail -50\n```\n- **journalctl** — o log do systemd, de todos os serviços. `-u` filtra um serviço, `-p err` mostra só erros, `-b` desde o último boot, `--since` a partir de um momento (aceita `\"1 hour ago\"`, `\"today\"` ou `\"2026-12-11 08:00\"`), `-f` acompanha ao vivo (Ctrl+C sai).\n- **/var/log/** — logs em texto: `syslog` (geral), `auth.log` (logins e sudo), e as pastas `nginx/`, `apache2/`, `mysql/`, `postgresql/`.\n- **dmesg** — mensagens do kernel: erro de disco, de placa de rede, falta de memória (OOM).\n\n## Debian 12 e Rocky/RHEL\n- No **Debian 12** o `rsyslog` não vem instalado: não existe `/var/log/syslog` nem `auth.log`. Use o `journalctl` (ou instale com `sudo apt install rsyslog`).\n- No **Rocky/RHEL** o log geral é `/var/log/messages` e os logins ficam em `/var/log/secure`; o serviço do SSH é `sshd` (`journalctl -u sshd`).\n\n## Como ler\nProcure linhas com error, failed, denied, refused, timeout perto do horário do problema. Normalmente o último erro antes de o serviço parar é a causa.\n\n> Confira o fuso do servidor (`timedatectl`) antes de comparar horários: um servidor em UTC mostra 3 horas a mais que Brasília."
  },
  {
    "id": "lx-network",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Rede no Linux: endereço, rota, DNS e portas",
    "resumo": "Conferir a configuração de rede e o alcance, passo a passo.",
    "tags": [
      "rede linux",
      "endereço ip",
      "sem rede",
      "dns",
      "portas",
      "ip fixo"
    ],
    "corpo": "```linux\nip -br a\nip route\nresolvectl status\nping -c 3 192.168.1.1\nping -c 3 8.8.8.8\nping -c 3 google.com\nsudo ss -tlnp\n```\n- `ip -br a` — interfaces e endereços, em resumo;\n- `ip route` — rotas (a linha `default via` é o gateway);\n- `resolvectl status` — servidores DNS em uso (se o comando não existir, veja `cat /etc/resolv.conf`);\n- `ss -tlnp` — portas TCP abertas e o programa que escuta em cada uma.\n\nOrdem para investigar \"sem rede\":\n1. A interface tem endereço (`ip a`)? Está UP?\n2. O gateway responde ao ping? Se não: cabo, VLAN na porta do switch, endereço ou máscara errados.\n3. Um endereço de fora (8.8.8.8) responde? Se não: rota padrão, firewall no gateway.\n4. Um nome (google.com) responde? Se não: DNS.\n\nO roteiro completo está em [[ts-no-ping]].\n\n## IP fixo\n- **Ubuntu** — netplan (arquivos em `/etc/netplan/`);\n- **Debian** — `/etc/network/interfaces`;\n- **Rocky/RHEL** — NetworkManager (`nmcli` ou `nmtui`, que tem menus).\n\nOs comandos com exemplo estão no Manual de TI (busca de comandos, Linux).\n\n> Ao mexer na rede de um servidor remoto, garanta outro caminho até ele: o console do hipervisor (Proxmox, VMware) ou a placa de gerência (IPMI, iDRAC, iLO). No Ubuntu use `sudo netplan try`: se a conexão cair, a mudança é desfeita sozinha em 120 segundos."
  },
  {
    "id": "lx-disk",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Discos e espaço",
    "resumo": "Quanto sobra, quem ocupou o espaço, como limpar e ver um disco novo.",
    "tags": [
      "espaço em disco",
      "df",
      "du",
      "disco cheio",
      "adicionar disco"
    ],
    "corpo": "```linux\ndf -h\nsudo du -xh / --max-depth=1 | sort -h\nlsblk\n```\n- `df -h` — espaço livre por partição (coluna Use%, o quanto está ocupado).\n- `du` — quanto uma pasta ocupa; vá descendo pela maior (troque o `/` pela pasta da vez).\n- `lsblk` — discos e partições, inclusive os que ainda não estão montados (um disco novo aparece aqui).\n\n## Limpeza segura\n```linux\nsudo journalctl --vacuum-size=200M\nsudo apt clean\nsudo apt autoremove\ndocker system df\n```\n- `journalctl --vacuum-size=200M` — deixa o log do systemd com no máximo 200 MB;\n- `apt clean` apaga os pacotes já baixados; `apt autoremove` tira pacotes que ninguém usa mais (no Rocky/RHEL: `sudo dnf clean all` e `sudo dnf autoremove`);\n- `docker system df` só mostra quanto o Docker ocupa; não apaga nada.\n\nLogs antigos de aplicações, backups e exportações: apague com consciência, só depois de ter certeza de que não fazem falta.\n\nDetalhes para a situação \"acabou o espaço\": [[ts-disk-full]]."
  },
  {
    "id": "lx-users",
    "secao": "linux",
    "nivel": "iniciante",
    "titulo": "Usuários e login por chave SSH",
    "resumo": "Criar usuário, dar sudo e configurar o login por chave.",
    "tags": [
      "usuário",
      "criar usuário",
      "sudo",
      "chave ssh",
      "login sem senha"
    ],
    "corpo": "```linux\nsudo adduser joao\nsudo usermod -aG sudo joao\nsudo passwd joao\n```\n- `adduser` cria o usuário (no Debian/Ubuntu ele pergunta a senha e os dados);\n- `usermod -aG sudo` põe o usuário no grupo que pode usar sudo;\n- `passwd` troca a senha.\n\n> No **Rocky/RHEL** o grupo de administradores é `wheel`, não `sudo`: `sudo usermod -aG wheel joao`. Lá o `adduser` não pergunta a senha: defina depois com `sudo passwd joao`.\n\nO usuário precisa sair e entrar de novo para o grupo novo valer.\n\n## Login por chave (a partir do seu computador)\n1. Crie a chave (uma vez só): `ssh-keygen -t ed25519`. No Windows 10/11 o comando roda no PowerShell.\n2. Copie a chave pública para o servidor: `ssh-copy-id joao@servidor`. O Windows não tem `ssh-copy-id`: copie à mão o conteúdo de `id_ed25519.pub` para o fim do arquivo `~/.ssh/authorized_keys` no servidor.\n3. Teste: `ssh joao@servidor`.\n4. No seu programa de terminal (PuTTY, o Terminal do Windows ou o `ssh` do Linux), aponte para o arquivo da chave privada. O PuTTY usa o formato `.ppk`: converta a chave no PuTTYgen (Conversions → Import key → Save private key).\n\nNo servidor, as permissões precisam ser rígidas, senão o SSH ignora a chave:\n```linux\nchmod 700 ~/.ssh\nchmod 600 ~/.ssh/authorized_keys\n```\n> A chave privada (`id_ed25519`, sem `.pub`) é como uma senha: nunca mande por e-mail ou WhatsApp e não deixe em pasta compartilhada.\n\nMais detalhes em [[lx-ssh-key]]."
  },
  {
    "id": "lx-backup",
    "secao": "linux",
    "nivel": "basico",
    "titulo": "Backup no Linux",
    "resumo": "tar para arquivar, rsync para copiar para outro servidor e o teste de restauração.",
    "tags": [
      "backup",
      "cópia de segurança",
      "tar",
      "rsync",
      "restauração"
    ],
    "corpo": "## Arquivar uma pasta\n```linux\nsudo tar -czpf /backup/etc-$(date +%F).tar.gz /etc\ntar -tzf /backup/etc-2026-11-17.tar.gz | head\n```\nO primeiro cria o arquivo compactado com a data no nome; o segundo lista o que tem dentro, para conferir.\n\n## Cópia para outro servidor\n```linux\nrsync -avh --delete --dry-run /srv/data/ backup@10.0.0.20:/backup/data/\nrsync -avh --delete /srv/data/ backup@10.0.0.20:/backup/data/\n```\nO `--delete` apaga no destino os arquivos que não existem mais na origem. Rode antes com `--dry-run` (a primeira linha): ele só mostra o que faria, sem fazer.\n\n> A barra no fim de `/srv/data/` importa: com a barra, copia o conteúdo da pasta; sem ela, copia a pasta inteira para dentro do destino.\n\n## Bancos de dados\nBanco se copia por dump (`mysqldump`, `pg_dump`), não copiando os arquivos de um banco em funcionamento. Veja [[db-backup]].\n\n## Automatizar\nPonha o comando no cron ([[lx-cron]]) e teste com frequência se as cópias **restauram**: uma cópia que nunca foi restaurada pode estar vazia.\n\n> Guarde ao menos uma cópia fora do servidor e fora do prédio. Backup no mesmo disco não salva de disco queimado nem de vírus de sequestro (ransomware)."
  },
  {
    "id": "lx-cron",
    "secao": "linux",
    "nivel": "basico",
    "titulo": "Tarefas agendadas (cron)",
    "resumo": "Como ler e escrever uma linha do cron, com exemplos.",
    "tags": [
      "cron",
      "agendamento",
      "crontab",
      "automático",
      "agendar tarefa"
    ],
    "corpo": "O `crontab -e` abre a agenda do usuário atual (`sudo crontab -e` abre a do root). Cada linha é assim:\n\n`minuto hora dia_do_mês mês dia_da_semana comando`\n\n- `30 2 * * * /usr/local/bin/backup.sh` — todo dia às 02:30\n- `*/10 * * * * comando` — a cada 10 minutos\n- `0 9 * * 1-5 comando` — de segunda a sexta às 9:00\n- `0 3 1 * * comando` — dia 1 de todo mês às 3:00\n- `@reboot comando` — quando o servidor liga\n\nO `*` quer dizer \"qualquer\". Dia da semana: 0 ou 7 é domingo, 1 é segunda.\n\n## Dicas\n- Escreva o caminho completo dos programas e arquivos: o cron roda com um PATH diferente do seu.\n- Guarde a saída para investigar erro: `>> /var/log/backup.log 2>&1`.\n- Ver se rodou: `grep CRON /var/log/syslog` (Debian/Ubuntu), `sudo grep CROND /var/log/cron` (Rocky/RHEL) ou, se não houver esses arquivos, `journalctl -u cron` (no Rocky: `-u crond`).\n\n## O horário é o do servidor\nO cron segue o fuso do sistema. Confira e ajuste:\n```linux\ntimedatectl\nsudo timedatectl set-timezone America/Sao_Paulo\n```\nEm Mato Grosso, use `America/Cuiaba` (uma hora a menos que Brasília). Depois de trocar o fuso, reinicie o cron (`sudo systemctl restart cron`; no Rocky, `crond`)."
  },
  {
    "id": "lx-firewall",
    "secao": "linux",
    "nivel": "basico",
    "titulo": "Firewall no Linux (UFW e firewalld) sem perder o acesso",
    "resumo": "Ligar o firewall, abrir e fechar portas sem cortar o seu próprio SSH.",
    "tags": [
      "firewall",
      "ufw",
      "firewalld",
      "abrir porta",
      "fechar porta"
    ],
    "corpo": "> Regra de ouro: **primeiro libere o SSH, depois ligue o firewall**. Na ordem inversa, você perde o acesso remoto.\n\n## Debian e Ubuntu: UFW\n```linux\nsudo ufw allow OpenSSH\nsudo ufw enable\nsudo ufw status verbose\nsudo ufw allow 443/tcp\nsudo ufw allow from 192.168.1.0/24 to any port 3306\nsudo ufw status numbered\n```\n- `allow OpenSSH` libera a porta do SSH (22); `enable` liga o firewall;\n- `allow 443/tcp` abre o HTTPS para todos;\n- `allow from 192.168.1.0/24 to any port 3306` libera o MySQL só para a rede interna (PostgreSQL usa a 5432);\n- `status numbered` lista as regras com número.\n\nPara apagar uma regra: `sudo ufw delete NÚMERO`. No Ubuntu o UFW vem instalado, mas desligado; no Debian instale com `sudo apt install ufw`.\n\n## Rocky e RHEL: firewalld\nAqui o firewall é o firewalld, que já vem ligado e já libera o SSH.\n```linux\nsudo firewall-cmd --state\nsudo firewall-cmd --list-all\nsudo firewall-cmd --permanent --add-service=https\nsudo firewall-cmd --permanent --add-port=8080/tcp\nsudo firewall-cmd --permanent --add-rich-rule='rule family=\"ipv4\" source address=\"192.168.1.0/24\" port port=\"3306\" protocol=\"tcp\" accept'\nsudo firewall-cmd --reload\n```\nSem `--permanent` a regra vale só até o próximo reinício; com `--permanent` ela só passa a valer depois do `--reload`. Para tirar, troque `--add-` por `--remove-` e dê `--reload`.\n\n## Se o servidor \"não deixa entrar\"\nConfira também o fail2ban: ele bloqueia o IP depois de várias tentativas de login erradas.\n```linux\nsudo fail2ban-client status sshd\nsudo fail2ban-client set sshd unbanip 192.168.1.50\n```"
  },
  {
    "id": "db-intro",
    "secao": "banco",
    "nivel": "iniciante",
    "titulo": "Banco de dados do zero: MySQL, MariaDB e PostgreSQL",
    "resumo": "O que é servidor de banco, banco, tabela e usuário; como entrar no cliente sem estragar os dados.",
    "tags": [
      "banco de dados",
      "bd",
      "sql",
      "mysql",
      "mariadb",
      "postgresql",
      "postgres",
      "por onde começar",
      "entrar no banco",
      "psql"
    ],
    "corpo": "**Servidor de banco de dados** (SGBD) é o programa que guarda os dados dos sistemas: o site, o sistema de gestão, o de monitoramento. Os gratuitos mais usados são **MySQL**, **MariaDB** e **PostgreSQL**.\n\n## Do que é feito\n- **Servidor** — um serviço no Linux (`mariadb`, `mysql` ou `postgresql`) que escuta numa porta: 3306 no MySQL/MariaDB, 5432 no PostgreSQL.\n- **Banco** (database) — o conjunto de tabelas de um sistema, por exemplo `patrimonio`.\n- **Tabela** — como uma planilha do Excel: colunas (campos) e linhas (registros).\n- **Usuário** (no PostgreSQL, \"role\", papel) — o login com que o sistema ou uma pessoa entra no banco. As permissões são dadas por banco e por tabela.\n- **Cliente** — o programa onde você digita os comandos: `mysql` (ou `mariadb`) e `psql`.\n\n## Como entrar como administrador\nNo Debian e no Ubuntu, o administrador entra sem senha, pelo usuário do sistema:\n\n```linux\nsudo mysql\n```\n\n```linux\nsudo -u postgres psql\n```\n\nO prompt muda: `MariaDB [(none)]>` ou `mysql>` no MySQL/MariaDB, `postgres=#` no PostgreSQL. Para sair: `exit` ou `\\q`.\n\n> No Rocky (e em instalações feitas pelo pacote oficial do MySQL), o `root` do MySQL pode ter senha definida na instalação: aí use `mysql -u root -p`. No PostgreSQL do Rocky, rode antes `sudo postgresql-setup --initdb` se o serviço ainda não foi iniciado nenhuma vez.\n\n## Três regras de segurança\n1. **Primeiro olhe, depois mude.** SELECT, SHOW e os comandos de consulta do psql (`\\l`, `\\dt`) não mudam nada. UPDATE, DELETE, DROP, TRUNCATE e ALTER mudam, e muitas vezes sem volta.\n2. **UPDATE e DELETE só com WHERE.** Sem condição, o comando altera ou apaga **todas as linhas da tabela**. Antes, rode um SELECT com o mesmo WHERE e veja o que vai ser atingido.\n3. **Antes de mudar, faça cópia de segurança** ([[db-backup]]).\n\n> Todo comando SQL termina com ponto e vírgula (`;`). Se o cliente mostra o prompt `->` (MySQL) ou `patrimonio-#` (PostgreSQL), ele está esperando o resto do comando: digite `;` e Enter. Para desistir do que digitou, Ctrl+C.\n\n## No SIGPAT\n- Manual de TI (menu Rede → Manual de TI): busque o comando em português; os comandos de banco dizem para qual SGBD valem, o risco e se já foram conferidos por alguém da equipe.\n- Manual de TI → **Roteiros**: passos prontos para Linux, inclusive de verificação de banco.\n- Diferenças de sintaxe entre os três: [[db-syntax]]. Quando não conecta: [[ts-db-connect]]."
  },
  {
    "id": "db-syntax",
    "secao": "banco",
    "nivel": "iniciante",
    "titulo": "Diferenças de sintaxe: MySQL, MariaDB e PostgreSQL",
    "resumo": "MySQL e MariaDB são quase iguais; o PostgreSQL muda bastante. Tabela com os comandos mais usados lado a lado.",
    "tags": [
      "diferenças de sintaxe",
      "mysql x postgresql",
      "mariadb ou mysql",
      "sintaxe",
      "cola sql",
      "show databases no postgres",
      "equivalente do use",
      "show tables postgres",
      "pt_BR.UTF-8",
      "acentos"
    ],
    "corpo": "Resumo: **MySQL e MariaDB são quase a mesma coisa** (o MariaDB é uma ramificação do MySQL feita pelos próprios criadores dele). O cliente, os utilitários, os arquivos de configuração e o SQL do dia a dia são iguais; um comando marcado \"MySQL / MariaDB\" no Manual de TI funciona nos dois. **O PostgreSQL é outro SGBD:** SELECT, INSERT, UPDATE e DELETE comuns se escrevem igual, mas os comandos administrativos, usuários, permissões e configuração são diferentes.\n\n## Os comandos mais usados\n| Tarefa | MySQL / MariaDB | PostgreSQL |\n|---|---|---|\n| Entrar como administrador | `sudo mysql` | `sudo -u postgres psql` |\n| Listar bancos | `SHOW DATABASES;` | `\\l` |\n| Entrar num banco | `USE patrimonio;` | `\\c patrimonio` |\n| Listar tabelas | `SHOW TABLES;` | `\\dt` |\n| Estrutura da tabela | `DESCRIBE bens;` | `\\d bens` |\n| Listar usuários | `SELECT user, host FROM mysql.user;` | `\\du` |\n| Criar usuário | `CREATE USER 'joao'@'localhost' IDENTIFIED BY 'SenhaForte';` | `CREATE ROLE joao LOGIN PASSWORD 'SenhaForte';` |\n| Todas as permissões no banco | `GRANT ALL PRIVILEGES ON patrimonio.* TO 'joao'@'localhost';` | `GRANT ALL ON DATABASE patrimonio TO joao;` + permissão no schema (abaixo) |\n| Trocar a senha | `ALTER USER 'joao'@'localhost' IDENTIFIED BY 'SenhaForte';` | `\\password joao` |\n| O que está rodando agora | `SHOW FULL PROCESSLIST;` | `SELECT pid, state, query FROM pg_stat_activity;` |\n| Cancelar uma consulta | `KILL QUERY 123;` | `SELECT pg_cancel_backend(123);` |\n| Derrubar a conexão | `KILL 123;` | `SELECT pg_terminate_backend(123);` |\n| Resultado na vertical | terminar com `\\G` em vez de `;` | comando `\\x` |\n| Cópia de segurança do banco | `mysqldump --single-transaction patrimonio > patrimonio.sql` | `pg_dump -Fc patrimonio > patrimonio.dump` |\n| Restaurar | `mysql patrimonio < patrimonio.sql` | `pg_restore -d patrimonio patrimonio.dump` |\n| Porta | 3306 | 5432 |\n| Arquivo de configuração (Debian/Ubuntu) | `/etc/mysql/mariadb.conf.d/50-server.cnf` ou `/etc/mysql/mysql.conf.d/mysqld.cnf` | `/etc/postgresql/VERSAO/main/postgresql.conf` |\n| Quem pode entrar e de onde | o host faz parte do nome do usuário: `'joao'@'192.168.1.%'` | arquivo `pg_hba.conf` + o role |\n| Escutar na rede | `bind-address` | `listen_addresses` |\n\nNo Rocky, os arquivos ficam em outros lugares: `/etc/my.cnf.d/` (MySQL/MariaDB) e `/var/lib/pgsql/data/` (PostgreSQL do pacote da distribuição). Mais sobre cópia e restauração em [[db-backup]].\n\n## Diferenças no próprio SQL\n- **Aspas em nomes** (quando o nome é uma palavra reservada ou tem hífen): o MySQL põe o nome entre crases; o PostgreSQL, entre aspas duplas (veja os exemplos abaixo). Textos (strings) usam aspas simples nos dois: `'texto'`. No teclado ABNT2, a crase é a tecla do acento grave: aperte-a e depois espaço.\n\n```mysql\nSELECT `order` FROM `my-table`;\n```\n\n```postgresql\nSELECT \"order\" FROM \"my-table\";\n```\n\n- **Numeração automática:** MySQL — `id INT AUTO_INCREMENT PRIMARY KEY`; PostgreSQL — `id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY` (ou o antigo `serial`).\n- **Intervalo de tempo:** MySQL — `INTERVAL 1 DAY`; PostgreSQL — `INTERVAL '1 day'`. A forma padrão `INTERVAL '1' DAY` funciona nos dois.\n- **Busca sem diferenciar maiúsculas:** no MySQL, o `LIKE` comum já ignora maiúsculas ou não conforme a ordenação (collation) da coluna; no PostgreSQL use `ILIKE`. Para ignorar também os acentos no PostgreSQL existe a extensão `unaccent`.\n- **\"Insere ou atualiza\":** MySQL — `INSERT … ON DUPLICATE KEY UPDATE …`; PostgreSQL — `INSERT … ON CONFLICT (id) DO UPDATE SET …`.\n- **Juntar textos:** `CONCAT(a, b)` funciona nos dois; `a || b` só no PostgreSQL (no MySQL, `||` por padrão quer dizer \"OU\").\n- **LIMIT:** `LIMIT 10 OFFSET 20` funciona nos dois; a forma curta `LIMIT 20, 10` só no MySQL.\n- **Desfazer mudança de estrutura:** no PostgreSQL, CREATE, ALTER e DROP dentro de um `BEGIN` podem ser desfeitos com `ROLLBACK`. No MySQL esses comandos gravam a transação na hora: não dá para desfazer.\n\n## Acentos: UTF-8 e pt_BR.UTF-8\nPara o português ficar certo (acentos, cedilha e ordem alfabética), crie o banco em UTF-8 desde o início. No MySQL/MariaDB, use `utf8mb4` (o `utf8` antigo não guarda todos os caracteres):\n\n```mysql\nCREATE DATABASE patrimonio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n```\n\nNo PostgreSQL, informe a codificação e o locale brasileiro:\n\n```postgresql\nCREATE DATABASE patrimonio OWNER joao ENCODING 'UTF8' LC_COLLATE 'pt_BR.UTF-8' LC_CTYPE 'pt_BR.UTF-8' TEMPLATE template0;\n```\n\nO locale `pt_BR.UTF-8` precisa existir no sistema operacional. Confira com `locale -a | grep -i pt_br`; se não aparecer, no Ubuntu rode `sudo locale-gen pt_BR.UTF-8`, no Debian `sudo dpkg-reconfigure locales` e no Rocky `sudo dnf install glibc-langpack-pt`. Depois reinicie o PostgreSQL.\n\n> Arquivos vindos de sistemas antigos do Windows às vezes estão em Windows-1252 (CP1252) ou ISO-8859-1, e os acentos aparecem quebrados. Converta para UTF-8 antes de importar, por exemplo `iconv -f CP1252 -t UTF-8 antigo.sql > novo.sql`.\n\n## Permissões no PostgreSQL 15 e mais novos\nPermissão no banco não dá direito de criar tabelas. Depois do `GRANT ALL ON DATABASE`, rode dentro do banco:\n\n```postgresql\n\\c patrimonio\nGRANT ALL ON SCHEMA public TO joao;\n```\n\nOu já crie o banco com o usuário como dono: `CREATE DATABASE patrimonio OWNER joao;`.\n\n## Onde MySQL e MariaDB são diferentes\n- **Nome dos comandos:** nos MariaDB novos os principais são `mariadb`, `mariadb-dump` e `mariadb-admin`; os antigos `mysql` e `mysqldump` em geral continuam como atalho. O serviço se chama `mariadb` (no MySQL, `mysql`; no Rocky, `mysqld`).\n- **Senhas:** o MySQL 8 usa por padrão `caching_sha2_password`. Clientes e bibliotecas antigos dão o erro `Authentication plugin 'caching_sha2_password' cannot be loaded`: atualize o cliente ou crie o usuário com `mysql_native_password` (no MySQL 8.4 esse plugin vem desligado e no 9 foi removido).\n- **Replicação:** `SHOW REPLICA STATUS` — MySQL 8.0.22+ e MariaDB 10.5.1+; nas versões antigas, `SHOW SLAVE STATUS`. Para apontar a origem: MySQL 8.0.23+ — `CHANGE REPLICATION SOURCE TO`; MariaDB — `CHANGE MASTER TO`. As formas antigas com SLAVE/MASTER estão obsoletas nas versões novas do MySQL ([[ts-db-replication]]).\n- **Tempo de guarda do binlog:** MySQL 8 — `binlog_expire_logs_seconds`; MariaDB — `expire_logs_days` (a partir do 10.6 também aceita `binlog_expire_logs_seconds`).\n- **JSON:** no MySQL é um tipo próprio, com validação; no MariaDB, JSON é sinônimo de LONGTEXT com checagem do formato.\n- **Migrar de um para o outro:** os arquivos de dados do MySQL 8 e do MariaDB 10.x/11.x **não são compatíveis**. Migre por dump (mysqldump e importação), nunca copiando a pasta /var/lib/mysql.\n\nPara saber o que está instalado: `SELECT VERSION();` — no MariaDB a resposta tem a palavra \"MariaDB\"."
  },
  {
    "id": "db-backup",
    "secao": "banco",
    "nivel": "iniciante",
    "titulo": "Cópia de segurança e restauração do banco",
    "resumo": "mysqldump e pg_dump passo a passo: fazer a cópia, conferir e restaurar numa base nova.",
    "tags": [
      "backup do banco",
      "cópia de segurança",
      "mysqldump",
      "pg_dump",
      "pg_restore",
      "restaurar banco",
      "dump",
      "exportar banco"
    ],
    "corpo": "A cópia lógica (dump) é um arquivo com comandos SQL, ou um arquivo compactado, a partir do qual dá para criar a base de novo. Ela é feita sem parar o servidor.\n\nNos exemplos, a base se chama `patrimonio` e as cópias ficam em `/backup`.\n\n## MySQL / MariaDB\n```linux\nsudo mysqldump --single-transaction --routines --triggers patrimonio | gzip > /backup/patrimonio-$(date +%F).sql.gz\n```\n\n- `--single-transaction`: cópia consistente das tabelas InnoDB sem travar o trabalho de quem está usando.\n- `--routines --triggers`: leva junto as procedures e os triggers.\n- Todas as bases de uma vez: `sudo mysqldump --single-transaction --all-databases | gzip > /backup/todas-$(date +%F).sql.gz`.\n\nRestaure numa base nova (é mais seguro do que por cima da base em uso):\n\n```linux\nsudo mysql -e \"CREATE DATABASE patrimonio_restore;\"\nzcat /backup/patrimonio-2026-01-15.sql.gz | sudo mysql patrimonio_restore\n```\n\n## PostgreSQL\n```linux\nsudo -u postgres pg_dump -Fc patrimonio > /backup/patrimonio-$(date +%F).dump\n```\n\n- `-Fc`: formato compactado próprio do PostgreSQL. Com ele dá para restaurar só uma tabela e ver o que tem dentro (`pg_restore -l arquivo`).\n- Usuários e papéis (roles) **não** entram no `pg_dump`. Guarde-os à parte com `sudo -u postgres pg_dumpall --roles-only > /backup/papeis.sql`.\n\nRestaure numa base nova:\n\n```linux\nsudo -u postgres createdb patrimonio_restore\nsudo -u postgres pg_restore -d patrimonio_restore /backup/patrimonio-2026-01-15.dump\n```\n\nSe a base original usa outro idioma ou codificação, crie a nova igual a ela, por exemplo: `sudo -u postgres createdb -T template0 -E UTF8 --locale=pt_BR.UTF-8 patrimonio_restore`. O locale precisa existir no servidor (confira com `locale -a`).\n\n> Se o arquivo da cópia pertence ao root e o comando roda como postgres, aparece \"Permission denied\". Repare: o redirecionamento `> arquivo` é feito pelo **seu** usuário, não pelo postgres. Por isso a pasta /backup precisa aceitar gravação pelo seu usuário.\n\n## Conferir a cópia\nUma cópia que nunca foi restaurada pode estar vazia ou corrompida. Uma vez por mês, restaure numa base separada e confira a quantidade de linhas nas tabelas principais (`SELECT COUNT(*) FROM bens;`). Para rodar a cópia sozinha, num horário marcado, veja [[lx-cron]]."
  },
  {
    "id": "ts-db-connect",
    "secao": "banco",
    "nivel": "basico",
    "titulo": "Não conecta no banco: Access denied, pg_hba, Connection refused",
    "resumo": "Os erros de acesso mais comuns no MySQL / MariaDB e no PostgreSQL: o que cada um quer dizer e o que fazer.",
    "tags": [
      "access denied",
      "não conecta no banco",
      "erro 1045",
      "pg_hba.conf",
      "peer authentication failed",
      "password authentication failed",
      "connection refused",
      "can't connect",
      "sem acesso ao banco",
      "erro 2002",
      "too many connections"
    ],
    "corpo": "Primeiro leia a mensagem de erro com calma: ela quase sempre diz onde está o problema. Os comandos abaixo também estão na busca do Manual de TI (menu Rede → Manual de TI).\n\nNos exemplos, a base é `patrimonio`, o usuário da aplicação é `joao` e o servidor do banco é `192.168.1.20`.\n\n## MySQL / MariaDB\n**ERROR 1045 (28000): Access denied for user 'joao'@'localhost'**: senha errada ou não existe esse usuário **para esse endereço**. No MySQL, o usuário é o par \"nome + de onde vem\": `'joao'@'localhost'` e `'joao'@'192.168.1.%'` são contas diferentes.\n\n```mysql\nSELECT user, host, plugin FROM mysql.user WHERE user = 'joao';\n```\n\nNão tem linha para o endereço de onde a aplicação conecta? Crie o usuário para esse endereço e dê as permissões. Esqueceu a senha? Defina uma nova: `ALTER USER 'joao'@'localhost' IDENTIFIED BY 'nova_senha';`.\n\n**Access denied for user 'root'@'localhost'** ao entrar com `mysql -u root -p` no Debian/Ubuntu: o root não entra por senha, e sim pelo usuário do sistema. Use `sudo mysql`.\n\n**ERROR 2002: Can't connect to local server through socket**: o servidor não está rodando. Veja com `systemctl status mariadb` (ou `mysql`; no Rocky, `mysqld`) e procure a causa no log ([[ts-db-start]]).\n\n**ERROR 2003: Can't connect to MySQL server on '192.168.1.20'**: não alcança pela rede. Causas comuns: o servidor só escuta em 127.0.0.1 (`bind-address` na configuração), a porta 3306 está fechada no firewall ou o endereço está errado. Teste a porta a partir da máquina cliente: no Linux, `nc -zv 192.168.1.20 3306`; no Windows (PowerShell), `Test-NetConnection 192.168.1.20 -Port 3306`.\n\n## PostgreSQL\n**Peer authentication failed for user \"joao\"**: você entrou pelo socket, sem `-h`, e o PostgreSQL confere se o nome do usuário do Linux é igual ao nome do papel (role). Conecte com senha: `psql -h localhost -U joao -d patrimonio`.\n\n**password authentication failed for user \"joao\"**: senha errada. Para trocar: `sudo -u postgres psql` e depois `\\password joao`.\n\n**no pg_hba.conf entry for host \"192.168.1.30\", user \"joao\", database \"patrimonio\"**: o `pg_hba.conf` não tem permissão para esse endereço. Acrescente uma linha e mande o servidor reler a configuração:\n\n```linux\nsudo nano /etc/postgresql/16/main/pg_hba.conf\n```\n\nO `16` é a versão: troque pela sua (veja com `pg_lsclusters`). No Rocky o arquivo fica em `/var/lib/pgsql/16/data/pg_hba.conf`.\n\nLinha para a rede 192.168.1.0/24: `host  patrimonio  joao  192.168.1.0/24  scram-sha-256`. Depois: `sudo -u postgres psql -c \"SELECT pg_reload_conf();\"`.\n\n**Connection refused** / **could not connect to server**: o servidor não está rodando ou só escuta em localhost (`listen_addresses` no postgresql.conf; depois de mudar esse parâmetro é preciso **reiniciar** o serviço, não basta recarregar).\n\n## Too many connections / too many clients\nTodas as conexões estão ocupadas, e o servidor não aceita clientes novos. O administrador ainda consegue entrar: o MySQL reserva uma conexão para usuário com privilégio SUPER / CONNECTION_ADMIN, e o PostgreSQL reserva `superuser_reserved_connections`.\n\n```mysql\nSHOW FULL PROCESSLIST;\n```\n\n```postgresql\nSELECT usename, client_addr, state, count(*) FROM pg_stat_activity GROUP BY 1, 2, 3 ORDER BY 4 DESC;\n```\n\nNa maioria das vezes, quem segura as conexões é uma única aplicação: sem pool de conexões ou com consultas travadas. Ache e corrija essa aplicação primeiro. Aumentar `max_connections` é remédio provisório (cada conexão consome memória)."
  },
  {
    "id": "ts-db-slow",
    "secao": "banco",
    "nivel": "basico",
    "titulo": "Banco de dados lento: consultas demoradas e bloqueios",
    "resumo": "Como achar a consulta que está segurando tudo, entender a causa e interromper com cuidado.",
    "tags": [
      "banco lento",
      "consulta lenta",
      "consulta travada",
      "bloqueio",
      "lock",
      "deadlock",
      "processlist",
      "pg_stat_activity",
      "kill query",
      "idle in transaction"
    ],
    "corpo": "Os passos abaixo mostram, à mão, as consultas demoradas e os bloqueios. Se o problema parecer ser do servidor inteiro (processador, memória, disco), veja também [[ts-slow-server]].\n\n## 1. O que está rodando há mais tempo\n```mysql\nSELECT id, user, db, time, state, LEFT(info, 100) FROM information_schema.processlist WHERE command <> 'Sleep' ORDER BY time DESC LIMIT 10;\n```\n\n```postgresql\nSELECT pid, usename, state, now() - query_start AS dur, left(query, 100) FROM pg_stat_activity WHERE state <> 'idle' ORDER BY dur DESC LIMIT 10;\n```\n\n## 2. Quem está bloqueando quem\n- PostgreSQL: `SELECT pid, pg_blocking_pids(pid), left(query, 80) FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;`. A segunda coluna traz os números (pid) de quem segura o bloqueio.\n- MySQL: consultas no estado \"Waiting for table metadata lock\". Em geral é um ALTER TABLE esperando terminar a transação aberta de alguém.\n- **idle in transaction** (PostgreSQL) ou transação longa em `information_schema.innodb_trx` (MySQL): a aplicação abriu uma transação e \"esqueceu\" dela. Ela segura bloqueios por horas.\n\n## 3. Interromper a consulta\nComece pelo jeito suave: interrompe só a consulta, a conexão continua.\n\n```mysql\nKILL QUERY 123;\n```\n\n```postgresql\nSELECT pg_cancel_backend(12345);\n```\n\nNão resolveu? Feche a conexão: `KILL 123;` / `SELECT pg_terminate_backend(12345);`. As alterações não confirmadas dessa transação serão desfeitas (rollback).\n\n> Não interrompa cópias de segurança, migrações e UPDATE demorados sem entender o que estão fazendo: desfazer uma alteração grande pode levar o mesmo tempo que a própria alteração.\n\n## 4. Por que a consulta é lenta\n- `EXPLAIN` antes da consulta mostra o plano: \"Seq Scan\" (PostgreSQL) ou type=ALL (MySQL) numa tabela grande indica que falta um índice adequado.\n- Pouca memória para cache: `innodb_buffer_pool_size` (MySQL) ou `shared_buffers` (PostgreSQL) ainda no valor padrão. Ajuste conforme a memória do servidor.\n- PostgreSQL: tabela inchada de linhas \"mortas\". Precisa de limpeza (VACUUM); veja a parte de inchaço em [[ts-db-space]].\n- Disco sobrecarregado: `iostat -x 1 5` (coluna %util perto de 100). O `iostat` vem no pacote `sysstat`."
  },
  {
    "id": "ts-db-space",
    "secao": "banco",
    "nivel": "basico",
    "titulo": "Banco ocupando muito espaço: binlog, pg_wal, slots de replicação",
    "resumo": "Por que a pasta do banco cresce, o que pode ser limpo e o que nunca se apaga à mão.",
    "tags": [
      "espaço em disco banco",
      "binlog",
      "pg_wal",
      "logs wal",
      "slot de replicação",
      "acabou o espaço mysql",
      "no space left on device",
      "tamanho do banco",
      "inchaço",
      "bloat"
    ],
    "corpo": "Quando o disco do banco enche, o MySQL/MariaDB para de gravar dados (e pode não subir mais depois de reiniciado), e o PostgreSQL para. Se o disco inteiro estiver cheio, veja também [[ts-disk-full]].\n\n> **Nunca apague à mão arquivos em /var/lib/mysql e /var/lib/postgresql**: nem binlog, nem pg_wal, nem \"arquivos grandes estranhos\". Isso quase certamente estraga o banco. Limpe **só** com os comandos abaixo.\n\n## Quanto cada base ocupa\n```mysql\nSELECT table_schema, ROUND(SUM(data_length + index_length) / 1024 / 1024) AS mb FROM information_schema.tables GROUP BY table_schema ORDER BY mb DESC;\n```\n\n```postgresql\nSELECT datname, pg_size_pretty(pg_database_size(datname)) FROM pg_database ORDER BY pg_database_size(datname) DESC;\n```\n\n## MySQL / MariaDB: logs binários (binlog)\nSão os registros de alterações usados pela replicação e pela restauração. Se ninguém definiu por quanto tempo guardar, eles se acumulam por anos.\n\n```mysql\nSHOW BINARY LOGS;\n```\n\nApagar os logs com mais de 7 dias, **só se as réplicas já os receberam** (confira na réplica com SHOW REPLICA STATUS):\n\n```mysql\nPURGE BINARY LOGS BEFORE NOW() - INTERVAL 7 DAY;\n```\n\nPara não acumular de novo: na configuração do servidor, `binlog_expire_logs_seconds = 604800` (7 dias; nas versões antigas do MariaDB, `expire_logs_days = 7`).\n\n## PostgreSQL: pasta pg_wal\nNormalmente a pg_wal ocupa centenas de megabytes. Se estiver com gigabytes, a causa quase sempre é uma destas duas:\n1. **Slot de replicação inativo**: a réplica foi desligada ou removida, e o slot continua guardando os logs para ela.\n\n```postgresql\nSELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) FROM pg_replication_slots;\n```\n\n   Se a réplica não é mais necessária: `SELECT pg_drop_replication_slot('nome_do_slot');`. O espaço é liberado depois do próximo checkpoint.\n2. **Arquivamento quebrado** (o `archive_command` está dando erro): veja `SELECT * FROM pg_stat_archiver;` (campos failed_count e last_failed_wal) e o log do PostgreSQL.\n\n## Inchaço de tabelas (PostgreSQL)\nDepois de muitos UPDATE e DELETE, as linhas antigas não somem na hora: quem as remove é a limpeza automática (autovacuum). `VACUUM (ANALYZE) bens;` libera espaço para dados novos dentro da tabela, mas não diminui o arquivo. Quem diminui o arquivo é `VACUUM FULL bens;`, que **trava a tabela inteira** enquanto roda. Use só numa janela de manutenção.\n\n## Se o espaço já acabou\n1. Libere espaço fora do banco: logs antigos em /var/log, cópias de segurança antigas, `journalctl --vacuum-size=200M`.\n2. Suba o banco e, aí sim, limpe binlog e slots com os comandos acima.\n3. Não reinicie o servidor \"para ver se resolve\": sem espaço, o banco pode não voltar."
  },
  {
    "id": "ts-db-start",
    "secao": "banco",
    "nivel": "basico",
    "titulo": "Servidor de banco não sobe ou cai",
    "resumo": "Onde ver a causa, as mensagens mais comuns no log e a ordem do que fazer.",
    "tags": [
      "banco não sobe",
      "mysql não inicia",
      "mariadb failed",
      "postgresql não inicia",
      "banco caiu",
      "oom",
      "innodb corruption",
      "log de erro mysql",
      "job for mariadb.service failed"
    ],
    "corpo": "A causa quase sempre está escrita no log. Comece por ele.\n\n## 1. Situação e log\n```linux\nsystemctl status mariadb\njournalctl -u mariadb -n 80 --no-pager\n```\n\nNo MySQL o serviço se chama `mysql` (no Rocky, `mysqld`). O log de erros detalhado do MySQL/MariaDB costuma ficar em `/var/log/mysql/error.log` (no Rocky, `/var/log/mysqld.log` ou `/var/log/mariadb/mariadb.log`).\n\n```linux\npg_lsclusters\nsudo tail -n 100 /var/log/postgresql/postgresql-16-main.log\n```\n\nO `pg_lsclusters` e esse caminho de log são do Debian/Ubuntu (o `16` é a versão). No Rocky use `systemctl status postgresql-16` e `journalctl -u postgresql-16`; o log fica em `/var/lib/pgsql/16/data/log/`.\n\n## 2. O que querem dizer as mensagens comuns\n| Mensagem | Causa | O que fazer |\n|---|---|---|\n| No space left on device / Disk is full | acabou o espaço | [[ts-db-space]] |\n| Out of memory, \"Killed process … mysqld\" no dmesg | faltou memória RAM, o processo foi morto | diminuir innodb_buffer_pool_size / shared_buffers, aumentar a memória |\n| Can't start server: Bind on TCP/IP port: Address already in use | porta 3306 ocupada (outra instância) | `ss -tlnp | grep 3306` |\n| could not bind IPv4 address … Address already in use | porta 5432 ocupada | `ss -tlnp | grep 5432` |\n| unknown variable / invalid value for parameter | erro no arquivo de configuração | desfazer a última alteração na configuração |\n| InnoDB: Database page corruption, Assertion failure | arquivos de dados corrompidos | **não fique testando**: primeiro copie a pasta de dados, depois restaure da cópia de segurança |\n| could not open file … Permission denied | dono errado dos arquivos | o dono da pasta de dados é mysql ou postgres |\n| database system was interrupted; last known up at … | o PostgreSQL está se recuperando de uma queda | aguarde: é a recuperação normal |\n\n## 3. Depois que subir\n- Descubra por que caiu (as mensagens **antes** da parada no log).\n- MySQL/MariaDB com tabelas MyISAM: `sudo mysqlcheck --all-databases --check` só confere, não altera nada.\n- Confira as cópias de segurança ([[db-backup]]): depois de uma pane elas fazem ainda mais falta.\n\n> O modo de recuperação forçada do InnoDB (`innodb_force_recovery`) é último recurso, só para conseguir exportar os dados. Valores 4 ou mais podem estragar os dados de vez. Use só seguindo a documentação e depois de copiar a pasta de dados."
  },
  {
    "id": "ts-db-replication",
    "secao": "banco",
    "nivel": "experiente",
    "titulo": "Replicação quebrou ou está atrasada",
    "resumo": "Como conferir a réplica no MySQL / MariaDB e no PostgreSQL, os erros comuns e o que fazer com segurança.",
    "tags": [
      "replicação",
      "réplica atrasada",
      "slave",
      "replica",
      "seconds_behind_master",
      "replication lag",
      "standby",
      "pg_stat_replication",
      "last_sql_error"
    ],
    "corpo": "Confira sempre os dois lados: o servidor principal e a réplica.\n\n## MySQL / MariaDB (na réplica)\n```mysql\nSHOW REPLICA STATUS\\G\n```\n\nNas versões antigas é `SHOW SLAVE STATUS\\G`. Olhe estes campos:\n- `Replica_IO_Running` (`Slave_IO_Running`): Yes quer dizer que a réplica está recebendo os logs. No: problema de rede, senha do usuário de replicação, ou o principal já apagou o binlog necessário (erro \"Could not find first log file name\").\n- `Replica_SQL_Running` (`Slave_SQL_Running`): Yes quer dizer que as alterações estão sendo aplicadas. No: veja `Last_SQL_Error`. O mais comum é \"Duplicate entry\" ou \"Can't find record\": os dados da réplica ficaram diferentes dos do principal.\n- `Seconds_Behind_Source` (`Seconds_Behind_Master`): o atraso, em segundos.\n\n> Pular o erro (sql_slave_skip_counter) deixa os dados da réplica **inexatos**. A solução confiável quando os dados divergem é recriar a réplica a partir de uma cópia nova do servidor principal.\n\n## PostgreSQL\nNo servidor principal:\n\n```postgresql\nSELECT client_addr, state, replay_lag FROM pg_stat_replication;\n```\n\nNenhuma linha: a réplica não está conectada. Na réplica: `SELECT pg_is_in_recovery();` (t = é réplica) e `SELECT now() - pg_last_xact_replay_timestamp();` mostra o atraso. Se ninguém está gravando no principal, esse número cresce sozinho, e isso é normal.\n\nProblemas comuns:\n- No log da réplica, \"requested WAL segment … has already been removed\": o principal já apagou os logs de que ela precisava. Vai ser preciso recriar a réplica (pg_basebackup). Para não repetir: use um slot de replicação ou aumente o `wal_keep_size`.\n- Um slot inativo no principal acumula logs e enche o disco: [[ts-db-space]].\n- A réplica não conecta: confira a linha `host replication …` no pg_hba.conf do principal e a senha do usuário de replicação ([[ts-db-connect]])."
  },
  {
    "id": "ts-local-check",
    "secao": "problemas",
    "nivel": "iniciante",
    "titulo": "O equipamento não responde: ping, rota e teste de porta",
    "resumo": "Do seu próprio computador, descobrir onde a comunicação para: o equipamento, o caminho ou a porta fechada.",
    "tags": [
      "ping",
      "tracert",
      "traceroute",
      "tracepath",
      "test-netconnection",
      "nc",
      "porta fechada",
      "não responde",
      "inacessível",
      "teste de porta"
    ],
    "corpo": "O SIGPAT não faz ping pelo navegador: os testes são feitos **no seu computador**, no Terminal do Windows ou no terminal do Linux. E é isso mesmo que interessa — saber se o equipamento é alcançável **a partir da sua rede**.\n\n## Passo a passo\n**1. Ping — o equipamento responde?**\n\n```windows\nping 192.168.1.10\nping -n 20 192.168.1.10\n```\n\n```linux\nping -c 4 192.168.1.10\n```\n\n(No Windows o ping manda 4 pacotes e para; `-n 20` manda 20. No Linux ele não para sozinho: use `-c 4` ou **Ctrl+C**.)\n\n- Respostas chegando → o equipamento está ligado e existe caminho até ele.\n- \"Esgotado o tempo limite do pedido\" (`Request timed out`) ou `100% packet loss` → nenhuma resposta: desligado, IP errado, sem rota, **ou o ping está bloqueado** num firewall. Servidor Windows e muitas câmeras vêm com o ping bloqueado de fábrica — sem resposta ao ping não quer dizer, sozinho, que o equipamento está fora.\n- \"Host de destino inacessível\" (`Destination Host Unreachable`) → a sua rede ou o gateway nem acharam o destino: confira o IP, a máscara e o gateway ([[net-ip]], [[net-calc]]).\n- Respostas com perda de alguns pacotes → cabo, porta ou enlace ruim: veja [[net-errors]].\n\n**2. Rota — onde o caminho para?**\n\n```windows\ntracert -d 192.168.1.10\n```\n\n```linux\ntracepath -n 192.168.1.10\ntraceroute -n 192.168.1.10\n```\n\nO `-d` / `-n` pula a consulta de nomes e deixa tudo bem mais rápido. O **último endereço que respondeu** é o ponto depois do qual a comunicação se perde — muitas vezes o gateway ou um firewall. Linhas com `*` são saltos que não respondem; isso só é problema se, dali para frente, **nada** mais responder. (O `traceroute` pode precisar ser instalado: `sudo apt install traceroute`; o `tracepath` costuma já vir.)\n\n**3. Porta — o serviço está aberto?**\nPortas comuns: 22 (SSH), 23 (Telnet), 80/443 (web), 3389 (área de trabalho remota), 554 (RTSP das câmeras), 3306 (MySQL), 5432 (PostgreSQL).\n\nNo Windows (PowerShell / Terminal do Windows):\n\n```windows\nTest-NetConnection 192.168.1.10 -Port 22\n```\n\n`TcpTestSucceeded : True` → a porta está aberta. `False` → não abriu, mas o Windows não diz por quê.\n\nNo Linux:\n\n```linux\nnc -zv -w 3 192.168.1.10 22\n```\n\nO `nc` separa os três casos:\n- `succeeded` / `open` → **aberta**: o serviço está escutando.\n- `Connection refused` → **fechada**: o equipamento respondeu \"não\" — o serviço está parado ou escuta em outra porta.\n- Sem resposta até o tempo acabar (`timed out`) → **filtrada**: os pacotes se perdem no caminho — ACL, firewall ou IP errado.\n\n(Se o `nc` não existir: `sudo apt install netcat-openbsd` no Debian/Ubuntu, `sudo dnf install nmap-ncat` no Rocky.)\n\n## A porta 22 está aberta, mas o SSH não entra\nRode o `ssh` com detalhes — funciona igual no Windows e no Linux — e veja em que etapa ele para:\n\n```linux\nssh -v admin@192.168.1.10\n```\n\nSe a conexão cai logo depois de abrir (`Connection closed by …`, `Connection reset`), é comum o seu IP ter sido bloqueado no servidor (fail2ban, por exemplo, depois de várias senhas erradas). Veja [[ts-ssh-fail]] e, se o equipamento continua sem responder a nada, [[ts-no-ping]]."
  },
  {
    "id": "ts-no-ping",
    "secao": "problemas",
    "nivel": "iniciante",
    "titulo": "O equipamento não responde ao ping: passo a passo",
    "resumo": "Do cabo à rota: o que conferir, em ordem, quando um equipamento some da rede.",
    "tags": [
      "não pinga",
      "sem ping",
      "sem conexão",
      "não responde",
      "sem rede",
      "ping",
      "tracert",
      "traceroute",
      "arp"
    ],
    "corpo": "Antes de tudo, confira se o problema não está no seu próprio computador ([[ts-local-check]]). Depois siga a ordem abaixo: ela vai do físico (cabo, porta) até a rota.\n\n## Primeiro teste\nNo Windows (Prompt de Comando ou PowerShell):\n\n```windows\nping 192.168.1.10\nping -t 192.168.1.10\n```\n\nNo Linux:\n\n```linux\nping -c 4 192.168.1.10\n```\n\nO `ping -t` do Windows fica repetindo até você apertar Ctrl+C: bom para ver se a resposta volta enquanto você mexe no cabo ou na porta.\n\n## Passo a passo\n1. **O equipamento está ligado e o link da porta acende?** No switch, veja o estado da porta ([[sw-port-down]]).\n2. **O switch enxerga o MAC do equipamento nessa porta?** Se não enxerga: cabo, placa de rede ou porta desligada ([[sw-find-device]]).\n3. **A VLAN da porta está certa** e liberada em todos os troncos até o gateway ([[net-vlan]], [[sw-trunk-add]])?\n4. **IP, máscara e gateway** do equipamento estão certos? De outro equipamento da mesma rede ele responde? Para conferir a faixa, use a calculadora de sub-rede em Rede → Ferramentas ([[net-calc]], [[net-ip]]).\n5. **Firewall do próprio equipamento** pode bloquear o ping (o Windows bloqueia por padrão). Então teste a porta do serviço em vez do ping (exemplos abaixo).\n6. **Rota:** `tracert` (Windows) ou `traceroute` (Linux) mostra até onde o caminho vai e onde para.\n7. **ARP:** no gateway existe entrada ARP do equipamento? Se aparece `Incomplete` (ou não aparece nada), o equipamento não está respondendo na rede ([[net-mac-arp]]).\n\n## Comandos do seu computador\nTestar a porta de um serviço (aqui, 443) quando o ping está bloqueado:\n\n```windows\nTest-NetConnection 192.168.1.10 -Port 443\n```\n\n```linux\nnc -zv 192.168.1.10 443\n```\n\nO `Test-NetConnection` é do PowerShell: ele mostra `TcpTestSucceeded : True` para porta aberta. No Linux, o `nc` responde `succeeded` ou `open`; se não estiver instalado, use `sudo apt install netcat-openbsd` (Debian/Ubuntu) ou `sudo dnf install nmap-ncat` (Rocky).\n\nVer o caminho e a tabela ARP do seu próprio computador:\n\n```windows\ntracert 192.168.1.10\narp -a\nipconfig /all\n```\n\n```linux\ntraceroute 192.168.1.10\nip neigh\nip -br addr\nip route\n```\n\n## Comandos no switch e no gateway\nOs mesmos três testes nas plataformas mais comuns:\n\n| Plataforma | Estado das portas | Achar o MAC | Tabela ARP |\n|---|---|---|---|\n| Cisco IOS | `show interfaces status` | `show mac address-table address 0011.2233.4455` | `show ip arp 192.168.1.10` |\n| Aruba (ProCurve) | `show interfaces brief` | `show mac-address 001122-334455` | `show arp` |\n| Huawei | `display interface brief` | `display mac-address 0011-2233-4455` | `display arp` |\n| Intelbras | `show interface status` | `show mac address-table address 00:11:22:33:44:55` | `show arp` |\n| TP-Link | `show interface status` | `show mac address-table address 00:11:22:33:44:55` | (no roteador/gateway) |\n| MikroTik | `/interface print` | `/interface bridge host print where mac-address=00:11:22:33:44:55` | `/ip arp print where mac-address=00:11:22:33:44:55` |\n\nAs demais plataformas estão em Manual de TI → **Redes por plataforma**. Repare que cada fabricante escreve o MAC de um jeito (`0011.2233.4455`, `001122-334455`, `0011-2233-4455`, `00:11:22:33:44:55`): o conversor de MAC em Rede → Ferramentas faz a troca.\n\n> A tabela ARP fica no equipamento que faz o roteamento (o gateway da rede: roteador, firewall ou switch de camada 3). Num switch só de camada 2 ela mostra apenas quem conversou com o IP de gerência do próprio switch."
  },
  {
    "id": "ts-ssh-fail",
    "secao": "problemas",
    "nivel": "iniciante",
    "titulo": "Não consigo conectar por SSH: o que cada erro quer dizer",
    "resumo": "Teste em três camadas (nome, porta, SSH) e a tradução das mensagens do ssh e do PuTTY.",
    "tags": [
      "não conecta",
      "erro de conexão",
      "ssh erro",
      "connection refused",
      "connection timed out",
      "connection reset",
      "permission denied",
      "putty",
      "no matching key exchange"
    ],
    "corpo": "## Teste em três camadas\nAntes de olhar a mensagem, descubra em que camada o problema está. Faça os testes do seu computador, no seu programa de terminal (PuTTY, o Terminal do Windows ou o `ssh` do Linux).\n\n1. **Nome (DNS):** o nome vira IP? Se você usa IP direto, pule.\n2. **Porta TCP:** a porta 22 (ou a porta que o equipamento usa) responde?\n3. **Saudação do SSH:** o servidor manda a linha de apresentação (`SSH-2.0-...`)?\n\nNo Windows (PowerShell):\n\n```windows\nnslookup servidor.exemplo.gov.br\nTest-NetConnection servidor.exemplo.gov.br -Port 22\nssh -v joao@servidor.exemplo.gov.br\n```\n\nNo Linux:\n\n```linux\ngetent hosts servidor.exemplo.gov.br\nnc -zv servidor.exemplo.gov.br 22\nssh -v joao@servidor.exemplo.gov.br\n```\n\nO `ssh -v` mostra cada etapa. Se aparece `Remote protocol version 2.0, remote software version ...`, a rede e a porta estão boas: o problema está daí para a frente (algoritmos, usuário, senha ou chave). Se o `nc` ou o `Test-NetConnection` falham, o problema é de rede ou do serviço parado.\n\n## O que cada mensagem quer dizer\n- **Conexão recusada** — no `ssh`: `connect to host ... port 22: Connection refused`; no PuTTY: `Network error: Connection refused`. A rede chegou até o equipamento, mas a porta está fechada: o SSH não está rodando, usa outra porta ou está desligado no switch. Para ligar o SSH no switch, veja o bloco do seu fabricante em Manual de TI → **Redes por plataforma** (linha SSH) e o guia [[start-ssh]]. No Cisco IOS, por exemplo:\n\n```cisco-ios\nconfigure terminal\nip domain-name rede.local\ncrypto key generate rsa modulus 2048\nip ssh version 2\nline vty 0 15\ntransport input ssh\nlogin local\nend\n```\n\n- **Tempo esgotado** — no `ssh`: `Connection timed out`; no PuTTY: `Network error: Connection timed out`. Não veio resposta nenhuma: equipamento desligado, endereço errado, sem rota, firewall cortando a porta ou falta ligar a VPN. Siga [[ts-no-ping]].\n- **O servidor derrubou a conexão** — no `ssh`: `kex_exchange_identification: read: Connection reset by peer`, `Connection reset by peer` ou `Connection closed by remote host`; no PuTTY: `Server unexpectedly closed network connection` ou `Software caused connection abort`. A conexão TCP abriu, mas o servidor fechou na hora. Causas comuns: seu IP foi bloqueado (fail2ban, `hosts.deny`, firewall depois de várias senhas erradas), limite de conexões simultâneas (`MaxStartups`) ou um firewall/provedor no meio do caminho cortando. Tente de outro endereço ou pelo console do servidor (console da máquina virtual ou do provedor) e veja:\n\n```linux\nsudo fail2ban-client status sshd\njournalctl -u ssh -n 50 --no-pager\n```\n\nNo Rocky a unidade se chama `sshd` (`journalctl -u sshd`).\n\n- **Algoritmos não combinam** — no `ssh`: `Unable to negotiate with ... no matching key exchange method found. Their offer: diffie-hellman-group1-sha1` (ou `no matching host key type found. Their offer: ssh-rsa`, ou `no matching cipher found`); no PuTTY: `Couldn't agree a key exchange algorithm` ou um aviso de algoritmo abaixo do limite. É equipamento antigo. No `ssh`, libere o algoritmo que o equipamento ofereceu (o nome vem depois de `Their offer:`), só para essa conexão:\n\n```linux\nssh -oKexAlgorithms=+diffie-hellman-group1-sha1 -oHostKeyAlgorithms=+ssh-rsa joao@192.168.1.2\nssh -c aes128-cbc joao@192.168.1.2\n```\n\nNo PuTTY: em Connection → SSH → Kex (e Host keys / Cipher), suba o algoritmo para cima da linha de aviso. O melhor remédio, quando existe, é atualizar o firmware do equipamento.\n\n> Versões muito novas do OpenSSH já removeram de vez alguns algoritmos antigos (por exemplo, `ssh-dss`). Se nem com as opções acima funcionar, use o PuTTY ou outro cliente que ainda aceite o algoritmo, e programe a troca ou atualização do equipamento.\n\n- **Autenticação falhou** — no `ssh`: `Permission denied (publickey,password).`; no PuTTY: `Access denied`. Usuário, senha ou chave errados. No Linux, o login do `root` por senha costuma vir proibido: entre com seu usuário e use `sudo`. Para entrar por chave, veja [[lx-ssh-key]].\n- **A chave do servidor mudou** — no `ssh`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!`; no PuTTY: `WARNING - POTENTIAL SECURITY BREACH!`. Veja [[start-ssh]]. Só apague a chave antiga se você souber por que ela mudou (equipamento trocado, sistema reinstalado):\n\n```linux\nssh-keygen -R 192.168.1.2\n```\n\nO mesmo comando funciona no Terminal do Windows (OpenSSH).\n- **Nome não encontrado** — no `ssh`: `Could not resolve hostname`; no PuTTY: `Host does not exist`. O DNS não conhece o nome: teste com o IP e confira o `nslookup`."
  },
  {
    "id": "ts-slow-server",
    "secao": "problemas",
    "nivel": "basico",
    "titulo": "O servidor está lento",
    "resumo": "Processador, memória, disco ou rede: como descobrir rápido qual é o gargalo.",
    "tags": [
      "lento",
      "lentidão",
      "travando",
      "carga",
      "load average",
      "cpu",
      "memória",
      "swap",
      "iowait"
    ],
    "corpo": "Em Manual de TI → **Roteiros** (plataforma Linux) há passos prontos de diagnóstico. À mão, rode:\n\n```linux\nuptime\nnproc\ntop\nfree -h\ndf -h\nsudo iotop -o\n```\n\nO `iotop` às vezes não vem instalado: `sudo apt install iotop` (Debian/Ubuntu) ou `sudo dnf install iotop` (Rocky). No `top`, `q` sai.\n\n## Como ler\n- **Load average maior que o número de núcleos** (`nproc`) e um processo com `%CPU` alto: é o **processador**. Para ver quem é, no `top` aperte `P` (ordena por CPU).\n- **Pouca memória em `available` no `free -h` e o swap crescendo:** é a **memória**. Para ver quem consome, no `top` aperte `M`. Procure também se o sistema matou algum processo por falta de memória:\n\n```linux\nsudo dmesg -T | grep -i \"out of memory\"\nsudo journalctl -k | grep -i \"killed process\"\n```\n\n- **Valor `wa` alto no `top` e o `iotop` mostrando atividade:** o **disco** não está dando conta. Muitas vezes é o backup rodando, o banco de dados ou um disco morrendo. Confira o SMART (pacote `smartmontools`):\n\n```linux\nsudo smartctl -H /dev/sda\nsudo smartctl -a /dev/sda\n```\n\n- **Disco 100% cheio:** muitos serviços começam a falhar ([[ts-disk-full]]).\n- **Tudo normal e mesmo assim lento:** olhe a rede e o que o sistema depende de fora (banco de dados, DNS). Se o banco for o suspeito, veja [[ts-db-slow]].\n\n> Antes de matar um processo ou reiniciar o servidor, anote o que viu (print do `top`, saída do `free -h`): sem isso, a causa some junto com o problema e ele volta."
  },
  {
    "id": "ts-disk-full",
    "secao": "problemas",
    "nivel": "iniciante",
    "titulo": "Acabou o espaço em disco",
    "resumo": "Achar o que ocupou o espaço e liberar com segurança.",
    "tags": [
      "sem espaço",
      "disco cheio",
      "no space left on device",
      "acabou o espaço",
      "df",
      "du",
      "inode"
    ],
    "corpo": "```linux\ndf -h\nsudo du -xh / --max-depth=1 2>/dev/null | sort -h | tail\n```\n\nO `df -h` mostra qual partição encheu. O `du` lista as pastas maiores dentro dela (a maior fica no fim). Entre na pasta maior e repita o `du` nela (por exemplo, `sudo du -xh /var --max-depth=1 2>/dev/null | sort -h | tail`) até achar o culpado.\n\n## Casos comuns\n- **Diário (journal) do systemd:** veja o tamanho com `sudo journalctl --disk-usage` e reduza com `sudo journalctl --vacuum-size=200M`.\n- **Cache de pacotes:** `sudo apt clean` (Debian/Ubuntu) ou `sudo dnf clean all` (Rocky).\n- **Arquivo de log enorme de um sistema:** não apague um arquivo que o serviço está usando; esvazie o arquivo: `sudo truncate -s 0 /var/log/sistema/grande.log`. Depois confira se a rotação de logs (logrotate) está funcionando.\n- **Docker:** veja o uso com `docker system df`. Depois, com cuidado, `docker system prune` (apaga contêineres parados, redes sem uso e imagens soltas; leia a pergunta antes de confirmar e **nunca** acrescente `--volumes` sem saber o que tem nos volumes).\n- **Arquivos apagados, mas ainda abertos:** `sudo lsof +L1`. O espaço só volta quando o serviço que segura o arquivo for reiniciado.\n- **Tem espaço, mas aparece `No space left on device`:** acabaram os inodes (quantidade de arquivos). Confira com `df -i`; normalmente é uma pasta com milhões de arquivos pequenos (sessões, cache, fila de e-mail).\n\n> Não apague à mão arquivos de /var/lib (bancos de dados, pacotes) nem de /boot. Para banco de dados cheio, veja [[ts-db-space]].\n\nMais comandos de disco em [[lx-disk]]."
  },
  {
    "id": "ts-service-down",
    "secao": "problemas",
    "nivel": "iniciante",
    "titulo": "O serviço não sobe",
    "resumo": "Estado, log, teste da configuração, porta ocupada e permissões.",
    "tags": [
      "serviço não sobe",
      "serviço parado",
      "failed",
      "não inicia",
      "caiu o serviço",
      "systemctl",
      "journalctl"
    ],
    "corpo": "Troque `nome-do-servico` pelo nome real (por exemplo `nginx`, `apache2`, `mariadb`, `postgresql`):\n\n```linux\nsystemctl status nome-do-servico --no-pager\njournalctl -u nome-do-servico -n 50 --no-pager\n```\n\nA linha `Active:` do `status` diz se está `active (running)` ou `failed`. As últimas linhas do `journalctl` quase sempre dizem o motivo.\n\n## Causas mais comuns\n1. **Erro na configuração.** Teste a sintaxe antes de reiniciar: `sudo nginx -t`, `sudo apache2ctl configtest` (no Rocky, `sudo apachectl configtest`), `sudo sshd -t`, `testparm` (Samba). Se não achar o erro, volte a última cópia que funcionava do arquivo ([[lx-edit]]).\n2. **`Address already in use`:** a porta já está ocupada por outro processo. Veja quem é: `sudo ss -tlnp | grep :PORTA` (troque PORTA pelo número, por exemplo `:80`).\n3. **`Permission denied`:** permissão errada em arquivos ou pastas do serviço ([[lx-perms]]), ou bloqueio do SELinux (Rocky) ou do AppArmor (Debian/Ubuntu). No Rocky, veja os bloqueios recentes com `sudo ausearch -m avc -ts recent`.\n4. **Disco cheio:** `df -h` ([[ts-disk-full]]).\n5. **Depende de outro serviço** (banco de dados, rede): `systemctl list-dependencies nome-do-servico`.\n6. **Depois de corrigir:** `sudo systemctl restart nome-do-servico` e rode o `status` de novo.\n\n> Se o serviço só sobe depois de vários `restart` seguidos e o systemd passa a recusar com `start request repeated too quickly`, rode `sudo systemctl reset-failed nome-do-servico` antes de tentar de novo — mas só depois de corrigir a causa.\n\nMais sobre serviços e logs: [[lx-services]] e [[lx-logs]]. Para banco de dados que não sobe: [[ts-db-start]]."
  },
  {
    "id": "glossary",
    "secao": "glossario",
    "nivel": "iniciante",
    "titulo": "Glossário",
    "resumo": "Explicações curtas dos termos de rede e de Linux usados nos guias.",
    "tags": [
      "glossário",
      "termos",
      "o que é",
      "dicionário",
      "significado"
    ],
    "corpo": "## Redes\n- **Acesso (porta de acesso, access)** — porta do switch que fica em uma VLAN só e manda os quadros sem marca (tag). É a porta do computador, da impressora, do relógio de ponto. Veja [[net-vlan]].\n- **ACL (lista de acesso)** — lista de regras \"permitir/negar\" que filtra o tráfego. Veja [[sw-acl]].\n- **Agregação de links (LACP, Port-Channel, EtherChannel)** — juntar vários cabos entre dois equipamentos para funcionarem como um só: mais velocidade e, se um cabo cair, os outros seguram. O LACP é o protocolo que combina isso entre as duas pontas. Veja [[net-lacp]].\n- **ARP** — protocolo que descobre o MAC que corresponde a um IP na rede local. Veja [[net-mac-arp]].\n- **CDP** — protocolo da Cisco para um equipamento anunciar quem é aos vizinhos. Só funciona entre Cisco; entre fabricantes diferentes use o LLDP.\n- **Console (porta de console)** — porta de gerência física do equipamento (RJ45 azul ou USB), usada com cabo próprio quando não há acesso pela rede. Veja [[start-console]].\n- **CRC (FCS)** — conta de conferência de cada quadro; erro de CRC quer dizer quadro estragado no caminho, quase sempre cabo, conector ou SFP. Veja [[net-errors]].\n- **DHCP** — entrega automática de endereço IP aos equipamentos.\n- **DNS** — traduz nomes (google.com) em endereços IP.\n- **Duplex** — envio nos dois sentidos ao mesmo tempo (full) ou um de cada vez (half). Pontas diferentes (uma full, outra half) causam lentidão e erros.\n- **err-disabled** — porta desligada por um mecanismo de proteção do switch (laço, segurança de porta, BPDU Guard).\n- **FDB (tabela MAC)** — tabela do switch que diz em qual porta está cada MAC. Veja [[sw-find-device]].\n- **Gateway (gateway padrão)** — o roteador que leva para outras redes e para a internet.\n- **Gerência (IP de gerência)** — o endereço IP pelo qual você acessa o próprio switch ou roteador para configurá-lo.\n- **L2 / L3** — switch L2 só repassa quadros dentro da mesma rede; switch L3 também roteia entre redes (VLANs).\n- **LACP** — veja **Agregação de links**.\n- **LLDP** — protocolo padrão (de qualquer fabricante) para o equipamento anunciar nome, porta e IP de gerência aos vizinhos. Serve para descobrir \"o que está ligado nesta porta\". Veja [[net-lldp]].\n- **MAC (endereço MAC)** — endereço físico da placa de rede, gravado de fábrica.\n- **Máscara / prefixo (/24)** — diz qual parte do IP é o número da rede. Calcule em Rede → Ferramentas ([[net-calc]]).\n- **NTP / SNTP** — sincronização do relógio. No Brasil use `a.ntp.br` ou `pool.ntp.br`.\n- **PoE** — energia pelo próprio cabo de rede: alimenta telefone IP, câmera, ponto de acesso Wi-Fi. Veja [[net-poe]].\n- **running-config / startup-config** — a configuração em uso e a configuração salva. O que não foi salvo some quando o equipamento reinicia. Veja [[sw-save-backup]].\n- **Safe Mode (modo seguro)** — no MikroTik, modo em que as mudanças feitas no terminal se desfazem sozinhas se a conexão cair. Liga com Ctrl+X (ou o botão Safe Mode no WinBox); Ctrl+X de novo confirma as mudanças. Nos outros fabricantes a proteção parecida é agendar um reinício antes de mexer. Veja [[sw-safe-change]].\n- **SFP** — módulo de encaixe para fibra óptica ou cabo de cobre.\n- **SNMP** — protocolo para o sistema de monitoramento ler dados dos equipamentos. Veja [[mon-devices]].\n- **SSH** — acesso remoto criptografado à linha de comando. Veja [[start-ssh]].\n- **STP** — proteção contra laço (loop) de rede. Veja [[net-stp]].\n- **SVI (interface vlan)** — interface com IP do switch dentro de uma VLAN; é por ela que se gerencia o switch ou se roteia entre VLANs.\n- **Syslog** — envio dos logs do equipamento para um servidor. Veja [[sw-time-logs]].\n- **Tag (marca 802.1Q)** — o número da VLAN que vai dentro do quadro quando ele passa por um tronco.\n- **Telnet** — acesso remoto antigo, sem criptografia: a senha passa aberta pela rede. Prefira SSH. Veja [[start-telnet]].\n- **TFTP** — protocolo simples de transferência de arquivos (backup de configuração, firmware).\n- **Tronco (trunk)** — porta que leva várias VLANs ao mesmo tempo, cada quadro com a sua marca (tag). Liga switch com switch, switch com roteador ou com servidor de VM. Veja [[sw-trunk-add]].\n\n> Cuidado com a palavra \"trunk\": no HP/Aruba (aruba-os) \"trunk\" quer dizer **agregação de links**, não tronco de VLANs. No Huawei a agregação se chama Eth-Trunk, e o tronco de VLANs é `port link-type trunk`.\n\n- **Uplink** — a porta (ou o cabo) que liga o switch ao equipamento acima dele, em direção ao núcleo da rede ou à internet.\n- **VLAN** — rede virtual separada dentro do mesmo switch: os setores ficam isolados mesmo usando o mesmo equipamento. Veja [[net-vlan]].\n- **VLAN nativa** — a VLAN que passa pelo tronco sem marca. Precisa ser a mesma nas duas pontas, senão as redes se misturam.\n\n## Linux\n- **apt / dnf** — gerenciadores de pacotes (instalam programas): apt no Debian/Ubuntu, dnf no Rocky/RHEL. Veja [[lx-packages]].\n- **Chave SSH** — par de arquivos (pública e privada) para entrar sem digitar senha. Veja [[lx-ssh-key]].\n- **cron** — roda tarefas em horários marcados. Veja [[lx-cron]].\n- **/etc** — pasta das configurações.\n- **Firewall (UFW, firewalld, iptables, nftables)** — filtra quais conexões entram e saem. Veja [[lx-firewall]].\n- **Fuso horário** — o horário que o servidor usa (`timedatectl`); no Brasil, `America/Sao_Paulo` ou, em Mato Grosso, `America/Cuiaba`.\n- **inode** — o registro de cada arquivo no sistema de arquivos. Dá para acabar os inodes com espaço sobrando (muitos arquivos pequenos): veja com `df -i`.\n- **journalctl** — mostra o log do systemd. Veja [[lx-logs]].\n- **load average (carga média)** — quantos processos querem a CPU, em média; compare com o número de núcleos (`nproc`).\n- **mount (montar)** — ligar um disco ou compartilhamento a uma pasta.\n- **OOM (falta de memória)** — quando a memória acaba, o kernel encerra processos para o sistema não travar.\n- **Pacote** — um programa empacotado para instalar pelo apt ou dnf.\n- **Permissões (rwx)** — quem pode ler, gravar e executar cada arquivo. Veja [[lx-perms]].\n- **PID** — o número de um processo.\n- **root** — o usuário administrador.\n- **Serviço (daemon)** — programa que roda em segundo plano. Veja [[lx-services]].\n- **sudo** — roda um comando com o poder do root.\n- **swap** — área no disco usada como memória extra quando a RAM acaba (bem mais lenta).\n- **systemd / systemctl** — o gerenciador dos serviços e o comando para controlá-los."
  }
];
