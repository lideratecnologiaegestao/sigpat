/**
 * Guia de consulta: 473 comandos de equipamentos de rede, por plataforma (FR-05):
 * Cisco, HPE Aruba, Huawei, Intelbras, TP-Link, MikroTik, Fortinet e pfSense, cada
 * uma com o mesmo núcleo (nucleo.ts). Cisco IOS, Cisco SB, ArubaOS-Switch e TP-Link
 * partem do NetAdminDesk, traduzido do russo; o resto foi escrito a partir da
 * documentação dos fabricantes (a base de cada um está em `detalhes.premissa`).
 * Tudo nasce "requer conferência". Vai ao banco pelo `npm run db:guia`.
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Gerado em 11/12/2026; daqui em diante, edite aqui mesmo.
 */
import type { EntradaDoGuia } from "./tipos";

export const GUIA_REDES: readonly EntradaDoGuia[] = [
  {
    "id": "modos",
    "plataforma": "cisco-ios",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "enable\nconfigure terminal\nend",
    "descricao": "Os modos do Cisco IOS: SW> é o modo de usuário (quase só consulta); SW# é o privilegiado (todos os show, salvar, entrar na configuração); SW(config)# é a configuração global (configure terminal); SW(config-if)# é a configuração de uma porta. exit sobe um nível; end ou Ctrl+Z volta direto ao SW#; disable volta de # para >; exit no SW# encerra a sessão.",
    "detalhes": {
      "onde": "Em qualquer modo EXEC (SW> ou SW#).",
      "exemplos": [
        {
          "comando": "configure terminal",
          "descricao": "entra no modo de configuração global (pode abreviar: conf t)"
        },
        {
          "comando": "exit",
          "descricao": "sobe um nível (de SW(config-if)# para SW(config)#)"
        },
        {
          "comando": "end",
          "descricao": "volta direto ao SW# de qualquer nível de configuração"
        },
        {
          "comando": "disable",
          "descricao": "volta do modo privilegiado (#) para o de usuário (>)"
        }
      ],
      "saida": "O prompt mostra o modo: SW>, SW#, SW(config)#, SW(config-if)#, SW(config-vlan)#, SW(config-line)#.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "entrar na configuração",
      "configure terminal",
      "conf t",
      "sair da configuração",
      "end",
      "exit",
      "prompt",
      "modo privilegiado"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "cisco-ios",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos (?)",
    "comando": "show ?",
    "descricao": "O ? depois de um comando mostra as continuações possíveis; ? colado numa palavra mostra os comandos que começam assim. Tab completa a palavra. Os comandos podem ser abreviados quando não há ambiguidade (sh run = show running-config; conf t = configure terminal).",
    "detalhes": {
      "onde": "Em qualquer modo EXEC (SW> ou SW#).",
      "exemplos": [
        {
          "comando": "show int?",
          "descricao": "lista os comandos que começam com int"
        },
        {
          "comando": "show interfaces ?",
          "descricao": "lista o que pode vir depois de show interfaces"
        },
        {
          "comando": "sh run",
          "descricao": "abreviação de show running-config"
        }
      ],
      "saida": "Lista de palavras possíveis com uma linha de explicação cada; <cr> indica que o comando já pode ser executado.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "interrogação",
      "completar comando",
      "tab",
      "abreviar comando",
      "lista de comandos"
    ]
  },
  {
    "id": "versao",
    "plataforma": "cisco-ios",
    "categoria": "hardware",
    "titulo": "Modelo, versão do sistema e tempo ligado",
    "comando": "show version",
    "descricao": "Mostra a versão do IOS/IOS-XE, o modelo, o número de série, o tempo ligado (uptime), o motivo do último reinício e o registrador de configuração.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show version | include uptime|Model|Version",
          "descricao": "só as linhas de versão, modelo e tempo ligado"
        }
      ],
      "saida": "'SW uptime is 12 weeks, 3 days' é o tempo ligado; 'System returned to ROM by power-on' indica que reiniciou por falta de energia; 'Model number' é o modelo.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "modelo",
      "firmware",
      "uptime",
      "tempo ligado",
      "número de série",
      "serial",
      "último reinício",
      "show version"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "cisco-ios",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show running-config",
    "descricao": "Mostra a configuração que está valendo agora (na memória). Pode ser filtrada com | section ou | include.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show running-config | section interface",
          "descricao": "só os blocos das interfaces"
        },
        {
          "comando": "show running-config | include hostname|snmp",
          "descricao": "só as linhas que contêm hostname ou snmp"
        }
      ],
      "avisos": [
        "A configuração em uso pode ser diferente da salva; compare com show startup-config."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "configuração atual",
      "ver configuração",
      "running-config",
      "show run",
      "config em uso"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "show interfaces status",
    "descricao": "Tabela com todas as portas: descrição, estado (connected/notconnect/disabled/err-disabled), VLAN (ou trunk), duplex, velocidade e tipo.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "saida": "connected = ligada com cabo; notconnect = sem link; disabled = desligada por shutdown; err-disabled = desligada por proteção (veja show interfaces status err-disabled). Na coluna Vlan, 'trunk' indica porta tronco; a-full/a-1000 = negociado automaticamente.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "portas ligadas",
      "status porta",
      "velocidade",
      "duplex",
      "vlan da porta",
      "show interfaces status",
      "porta conectada"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "show interfaces GigabitEthernet1/0/5",
    "modelo": "show interfaces {{INTERFACE}}",
    "descricao": "Estado do link, velocidade, contadores de entrada e saída, CRC, input errors, colisões e quando os contadores foram zerados pela última vez.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "saida": "CRC e input errors subindo costumam indicar cabo, patch cord ou SFP com defeito; late collisions indicam duplex diferente nas duas pontas. 'Last clearing of show interface counters' mostra desde quando os números contam.",
      "conferir": "clear counters GigabitEthernet1/0/5 e repetir o comando depois de alguns minutos para ver se os erros continuam subindo",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhe da porta",
      "erros da porta",
      "crc",
      "input errors",
      "colisões",
      "contadores",
      "porta com problema",
      "show interfaces"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\ndescription PC-RECEPCAO\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\ndescription {{VALUE}}\nend",
    "descricao": "Grava uma descrição na porta; ela aparece em show interfaces status e show interfaces description. Use para registrar o que está ligado (câmera, AP, sala).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        },
        {
          "nome": "VALUE",
          "descricao": "Texto livre (ex.: PC-RECEPCAO). Evite acentos."
        }
      ],
      "exemplos": [
        {
          "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nno description\nend",
          "descricao": "apaga a descrição"
        }
      ],
      "avisos": [
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config)."
      ],
      "conferir": "show interfaces description",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "descrição da porta",
      "nome da porta",
      "etiquetar porta",
      "description",
      "identificar porta"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nshutdown\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nshutdown\nend",
    "descricao": "Desliga a porta administrativamente (shutdown). O equipamento ligado nela perde a rede e, se for PoE, também a energia.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "Não desligue a porta pela qual você está conectado ao switch (uplink), ou perde o acesso.",
        "Em portas PoE, o shutdown também corta a energia do aparelho."
      ],
      "conferir": "show interfaces status (a porta aparece como disabled)",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "bloquear porta",
      "shutdown",
      "desativar porta",
      "derrubar porta"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nno shutdown\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nno shutdown\nend",
    "descricao": "Religa uma porta desligada com shutdown (no shutdown). Também é o segundo passo para tirar uma porta de err-disabled, depois de resolver a causa.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "exemplos": [
        {
          "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nshutdown\nno shutdown\nend",
          "descricao": "para porta em err-disabled: desligar e religar"
        }
      ],
      "avisos": [
        "Se a porta estava em err-disabled por laço (BPDU Guard) e a causa não foi resolvida, ela cai de novo.",
        "Religar uma porta ligada a outro switch pode criar laço se o STP estiver desligado."
      ],
      "conferir": "show interfaces status (a porta deve aparecer como connected)",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Documentação oficial: Cisco Catalyst 2960-X / 9300 Interface Configuration Guide (comando no shutdown)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ligar porta",
      "ativar porta",
      "no shutdown",
      "habilitar porta",
      "err-disabled"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "cisco-ios",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e as portas de cada uma",
    "comando": "show vlan brief",
    "descricao": "Lista as VLANs, os nomes, o estado e as portas de acesso de cada uma. Portas tronco não aparecem aqui: veja show interfaces trunk.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show vlan id 10",
          "descricao": "só a VLAN 10"
        },
        {
          "comando": "show interfaces trunk",
          "descricao": "VLANs que passam pelos troncos"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "vlans do switch",
      "portas da vlan",
      "show vlan"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "cisco-ios",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "configure terminal\nvlan 10\nname PC-RECEPCAO\nend",
    "modelo": "configure terminal\nvlan {{VLAN}}\nname {{VALUE}}\nend",
    "descricao": "Cria a VLAN e dá um nome a ela. O nome não pode ter espaços.",
    "detalhes": {
      "onde": "Começa no SW#: configure terminal, vlan N entra no SW(config-vlan)#, end volta ao SW#.",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        },
        {
          "nome": "VALUE",
          "descricao": "Texto livre (ex.: PC-RECEPCAO). Evite acentos."
        }
      ],
      "avisos": [
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config).",
        "Com VTP em modo client o switch não deixa criar VLAN; em modo server a VLAN nova é propagada aos outros switches do domínio (veja show vtp status)."
      ],
      "conferir": "show vlan brief",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "adicionar vlan",
      "vlan"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\ndescription PC-RECEPCAO\nswitchport mode access\nswitchport access vlan 10\nspanning-tree portfast\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\ndescription {{VALUE}}\nswitchport mode access\nswitchport access vlan {{VLAN}}\nspanning-tree portfast\nend",
    "descricao": "Configuração típica de porta para computador, câmera ou impressora: descrição, modo acesso, VLAN e portfast (a porta sobe rápido, sem esperar o STP).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        },
        {
          "nome": "VALUE",
          "descricao": "Texto livre (ex.: PC-RECEPCAO). Evite acentos."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "avisos": [
        "O aparelho ligado na porta muda de rede na hora: perde o IP antigo e precisa renovar.",
        "Não use portfast em porta ligada a outro switch.",
        "Se a VLAN não existir, o IOS cria a VLAN sozinho, sem nome.",
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config)."
      ],
      "conferir": "show running-config interface GigabitEthernet1/0/5",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "colocar porta na vlan",
      "mudar vlan da porta",
      "porta sem tag",
      "untagged",
      "portfast"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com a lista de VLANs permitidas",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nswitchport mode trunk\nswitchport trunk allowed vlan 10,20,30\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nswitchport mode trunk\nswitchport trunk allowed vlan {{VLAN_LIST}}\nend",
    "descricao": "O tronco leva várias VLANs com marca 802.1Q; é usado entre switches, para APs com várias redes e para servidores de virtualização.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        },
        {
          "nome": "VLAN_LIST",
          "descricao": "Lista de VLANs separadas por vírgula, sem espaço (ex.: 10,20,30); aceita faixas (10-20)."
        }
      ],
      "avisos": [
        "switchport trunk allowed vlan SEM a palavra add SUBSTITUI a lista inteira: as VLANs que não estiverem na lista param de passar. Para acrescentar uma VLAN, use switchport trunk allowed vlan add N.",
        "Em Catalyst 3560/3750 e outros que aceitam ISL, antes do switchport mode trunk é preciso switchport trunk encapsulation dot1q (o comando dá erro sem isso).",
        "Se for a porta da sua gerência, confira que a VLAN de gerência está na lista."
      ],
      "conferir": "show interfaces trunk",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "tronco",
      "uplink",
      "várias vlans",
      "tagged",
      "802.1q",
      "vlans permitidas"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nswitchport trunk allowed vlan add 10\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nswitchport trunk allowed vlan add {{VLAN}}\nend",
    "descricao": "Põe mais uma VLAN na lista de permitidas do tronco, mantendo as que já estão lá.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "avisos": [
        "Sem a palavra add o comando troca a lista inteira e derruba as outras VLANs do tronco.",
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config)."
      ],
      "conferir": "show interfaces trunk",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "allowed vlan add",
      "liberar vlan no uplink",
      "tronco"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "cisco-ios",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "show power inline",
    "descricao": "Orçamento de PoE do switch e, por porta, se está fornecendo energia, quanto consome e a classe do aparelho.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show power inline GigabitEthernet1/0/5 detail",
          "descricao": "detalhes de uma porta"
        }
      ],
      "saida": "Admin auto = PoE habilitado; Oper on = fornecendo energia; off = nada ligado ou não pede PoE; faulty = problema. Available/Used/Remaining = orçamento em watts.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x); só nos modelos PoE (sufixo P, LP, FPD, PS etc.)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "energia na porta",
      "câmera sem energia",
      "power inline",
      "orçamento poe",
      "watts"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "cisco-ios",
    "categoria": "poe",
    "titulo": "Desligar e religar o PoE de uma porta (reiniciar câmera ou AP)",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\npower inline never\nend\nconfigure terminal\ninterface GigabitEthernet1/0/5\npower inline auto\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\npower inline never\nend\nconfigure terminal\ninterface {{INTERFACE}}\npower inline auto\nend",
    "descricao": "Corta a energia da porta e devolve em seguida: é como tirar o cabo da câmera ou do AP e ligar de novo, sem ir até o local.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "exemplos": [
        {
          "comando": "configure terminal\ninterface GigabitEthernet1/0/5\npower inline never\nend",
          "descricao": "1º passo: corta a energia (espere 10 a 15 segundos)"
        },
        {
          "comando": "configure terminal\ninterface GigabitEthernet1/0/5\npower inline auto\nend",
          "descricao": "2º passo: devolve a energia"
        }
      ],
      "avisos": [
        "O aparelho da porta desliga.",
        "Colando os dois blocos de uma vez a energia volta quase na hora; se o aparelho não reiniciar, rode os dois passos separados, esperando 10 a 15 segundos entre eles.",
        "Não esqueça o segundo passo: com power inline never a porta fica sem PoE de vez (e isso vai para a configuração salva se você salvar)."
      ],
      "conferir": "show power inline GigabitEthernet1/0/5",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x); só nos modelos PoE",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar câmera",
      "resetar poe",
      "religar ap",
      "reiniciar poe",
      "cortar energia da porta",
      "power inline never",
      "câmera travada"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "cisco-ios",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "show mac address-table",
    "descricao": "Mostra a tabela de MACs aprendidos: VLAN, endereço, tipo (dinâmico/estático) e porta.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show mac address-table dynamic",
          "descricao": "só os aprendidos dinamicamente"
        },
        {
          "comando": "show mac address-table vlan 10",
          "descricao": "só a VLAN 10"
        },
        {
          "comando": "show mac address-table interface GigabitEthernet1/0/5",
          "descricao": "só uma porta"
        }
      ],
      "avisos": [
        "Em IOS muito antigo (12.1, Catalyst 2950) o comando é show mac-address-table, com hífen."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Documentação oficial: Cisco Catalyst 2960-X / 9300 Command Reference (show mac address-table)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "endereços mac",
      "mac address",
      "quem está na porta",
      "show mac"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "cisco-ios",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "show mac address-table address 0011.2233.4455",
    "modelo": "show mac address-table address {{MAC}}",
    "descricao": "Mostra a VLAN e a porta onde o MAC foi visto. O MAC vai no formato Cisco xxxx.xxxx.xxxx.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "MAC",
          "descricao": "Endereço MAC no formato Cisco xxxx.xxxx.xxxx (ex.: 0011.2233.4455)."
        }
      ],
      "saida": "Se a porta mostrada for um uplink (tronco ou Po), o aparelho está atrás de outro switch: repita o comando naquele switch.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar equipamento",
      "em que porta está",
      "procurar mac",
      "rastrear mac",
      "onde está o computador"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "cisco-ios",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "show lldp neighbors detail",
    "descricao": "Lista os vizinhos que falam LLDP (switches, APs, telefones de qualquer fabricante): nome, IP de gerência, porta local e porta do vizinho.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show lldp neighbors",
          "descricao": "versão resumida, uma linha por vizinho"
        }
      ],
      "avisos": [
        "Em muitos Catalyst o LLDP vem desligado: ligue com lldp run no modo de configuração. Para vizinhos Cisco o CDP costuma estar ligado (show cdp neighbors)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "lldp",
      "vizinhos",
      "o que está ligado na porta",
      "descobrir switch vizinho",
      "topologia"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "cisco-ios",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "configure terminal\ninterface vlan 10\nip address 192.168.1.10 255.255.255.0\nno shutdown\nexit\nip default-gateway 192.168.1.1\nend",
    "modelo": "configure terminal\ninterface vlan {{VLAN}}\nip address {{IP}} 255.255.255.0\nno shutdown\nexit\nip default-gateway {{HOST}}\nend",
    "descricao": "Define o IP pelo qual o switch é acessado por SSH e web, na interface da VLAN de gerência, e o gateway. ip default-gateway vale para switch que não roteia (L2).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        },
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        },
        {
          "nome": "HOST",
          "descricao": "Endereço IP do gateway ou servidor (ex.: 192.168.1.1)."
        }
      ],
      "avisos": [
        "IP ou VLAN de gerência errados cortam seu acesso remoto. Antes, rode reload in 10 como seguro (e reload cancel depois de conferir).",
        "A VLAN de gerência precisa passar pelo tronco de uplink.",
        "Com ip routing ligado (switch L3) o ip default-gateway é ignorado: use ip route 0.0.0.0 0.0.0.0 <gateway>."
      ],
      "conferir": "show ip interface brief",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do switch",
      "gateway",
      "interface vlan",
      "svi",
      "endereço de gerência",
      "default-gateway"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "cisco-ios",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "configure terminal\nhostname SW-ANDAR2\nend",
    "modelo": "configure terminal\nhostname {{DEVICE}}\nend",
    "descricao": "Muda o nome do switch; ele aparece no prompt e nos logs.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "DEVICE",
          "descricao": "Nome do equipamento, sem espaços (ex.: SW-ANDAR2)."
        }
      ],
      "avisos": [
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config)."
      ],
      "conferir": "o prompt muda para SW-ANDAR2#",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "renomear switch",
      "mudar nome"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "cisco-ios",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "configure terminal\nusername admin2 privilege 15 secret SENHA_FORTE\nend",
    "modelo": "configure terminal\nusername {{USERNAME}} privilege 15 secret {{PASSWORD}}\nend",
    "descricao": "Cria um usuário local com privilégio 15 (acesso total). secret guarda a senha como hash. Para apagar: no username <nome>.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "USERNAME",
          "descricao": "Nome do usuário."
        },
        {
          "nome": "PASSWORD",
          "descricao": "Senha forte (sem espaços e sem o caractere ?)."
        }
      ],
      "avisos": [
        "Use secret, não password: password fica em texto puro (ou com cifra fraca).",
        "O usuário só é usado no login se a linha vty tiver login local (ou AAA).",
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config)."
      ],
      "conferir": "show running-config | include username",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "usuário admin",
      "username",
      "senha",
      "administrador",
      "privilege 15"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "configure terminal\nip domain-name rede.local\ncrypto key generate rsa modulus 2048\nip ssh version 2\nline vty 0 15\ntransport input ssh\nlogin local\nend",
    "descricao": "Define o domínio, gera a chave RSA, liga o SSH versão 2 e deixa o acesso remoto só por SSH com usuários locais. Crie o usuário (username … secret …) antes.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "avisos": [
        "Se você está conectado por Telnet, depois de transport input ssh nenhuma sessão Telnet nova abre: teste o SSH numa segunda janela antes de sair.",
        "Sem usuário local criado, login local tranca todo mundo para fora.",
        "A chave RSA exige hostname diferente do padrão (Switch) e domínio definidos.",
        "Só funciona em imagem com criptografia (k9). Em alguns modelos as linhas são vty 0 4; se vty 0 15 der erro, use 0 4.",
        "Em IOS-XE recente o comando aparece na configuração como ip domain name (com espaço); as duas formas são aceitas."
      ],
      "conferir": "show ip ssh",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). Dúvida: em algumas imagens a forma aceita é ip domain name (com espaço) e o número de linhas vty varia por modelo.",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ssh",
    "tags": [
      "ligar ssh",
      "ativar ssh",
      "desligar telnet",
      "acesso remoto seguro",
      "crypto key",
      "chave rsa",
      "ssh"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "cisco-ios",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "copy running-config startup-config",
    "descricao": "Grava a configuração em uso na configuração de inicialização, para sobreviver ao reinício. O switch pergunta o nome do destino: aperte Enter.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "write memory",
          "descricao": "forma curta equivalente (wr)"
        }
      ],
      "avisos": [
        "Se você usou reload in como seguro, confira tudo antes de salvar: depois de salvar, o reinício não desfaz mais nada."
      ],
      "conferir": "show startup-config",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar configuração",
      "write memory",
      "wr",
      "copy run start",
      "salvar"
    ]
  },
  {
    "id": "backup",
    "plataforma": "cisco-ios",
    "categoria": "backup",
    "titulo": "Copiar a configuração para fora (TFTP, SCP ou arquivo)",
    "comando": "copy running-config tftp://192.168.1.10/sw-andar2.cfg",
    "modelo": "copy running-config tftp://{{IP}}/{{FILE}}",
    "descricao": "Envia a configuração em uso para um servidor TFTP. O switch pede confirmação do endereço e do nome: aperte Enter.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        },
        {
          "nome": "FILE",
          "descricao": "Nome do arquivo (ex.: sw-andar2.cfg)."
        }
      ],
      "exemplos": [
        {
          "comando": "copy running-config scp://admin2@192.168.1.10/sw-andar2.cfg",
          "descricao": "por SCP (pede a senha do usuário no servidor)"
        },
        {
          "comando": "copy running-config flash:sw-andar2.cfg",
          "descricao": "cópia de segurança dentro da própria flash"
        }
      ],
      "avisos": [
        "O TFTP não tem senha nem criptografia: use só em rede de gerência confiável. O arquivo leva senhas e hashes.",
        "Alguns servidores TFTP exigem que o arquivo já exista e tenha permissão de escrita."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "cópia da configuração",
      "tftp",
      "scp",
      "exportar configuração",
      "salvar config fora"
    ]
  },
  {
    "id": "log",
    "plataforma": "cisco-ios",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "show logging",
    "descricao": "Mostra o buffer de log (eventos de porta, erros, logins) e as configurações de log.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show logging | include GigabitEthernet1/0/5",
          "descricao": "só os eventos de uma porta"
        }
      ],
      "avisos": [
        "O buffer é em memória e se perde no reinício; para guardar, mande para um servidor syslog (logging host)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "logs",
      "registro de eventos",
      "histórico",
      "show logging",
      "porta caiu",
      "eventos"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "cisco-ios",
    "categoria": "reboot",
    "titulo": "Reiniciar o equipamento",
    "comando": "reload",
    "descricao": "Reinicia o switch. Se houver mudança não salva, ele pergunta se quer salvar. A rede que passa pelo switch para por 2 a 10 minutos.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "avisos": [
        "Todos os aparelhos ligados no switch ficam sem rede (e sem PoE) até ele voltar.",
        "Responda à pergunta 'System configuration has been modified. Save?' com atenção: yes grava as mudanças atuais."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar switch",
      "reload",
      "reboot",
      "religar switch"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "cisco-ios",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP",
    "comando": "configure terminal\nclock timezone BRT -3 0\nntp server 192.168.1.1\nend",
    "modelo": "configure terminal\nclock timezone BRT -3 0\nntp server {{HOST}}\nend",
    "descricao": "Define o fuso horário e o servidor NTP. Hora certa é essencial para ler os logs. Horário de Brasília: UTC-3 (sem horário de verão desde 2019).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "HOST",
          "descricao": "Endereço IP do gateway ou servidor (ex.: 192.168.1.1)."
        }
      ],
      "exemplos": [
        {
          "comando": "configure terminal\nclock timezone AMT -4 0\nend",
          "descricao": "fuso de Mato Grosso, Mato Grosso do Sul, Rondônia e Amazonas (UTC-4)"
        },
        {
          "comando": "configure terminal\nip name-server 192.168.1.1\nntp server a.st1.ntp.br\nend",
          "descricao": "servidor do NTP.br pelo nome (exige DNS configurado)"
        }
      ],
      "avisos": [
        "A mudança vale na hora, mas some no reinício se não for salva (copy running-config startup-config).",
        "Sem NTP sincronizado a hora dos logs não serve como prova de quando algo aconteceu."
      ],
      "conferir": "show ntp status e show clock detail",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). O fuso do exemplo original (Moscou) foi trocado pelo de Brasília.",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "relógio",
      "hora errada",
      "acertar hora",
      "fuso horário",
      "timezone",
      "ntp.br",
      "horário de brasília"
    ]
  },
  {
    "id": "paginacao-desligar",
    "plataforma": "cisco-ios",
    "categoria": "general",
    "titulo": "Desligar a paginação na sessão atual",
    "comando": "terminal length 0",
    "descricao": "Faz a saída dos comandos sair inteira, sem parar em --More--. Vale até o fim da sessão. Útil para copiar a saída inteira.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "terminal length 24",
          "descricao": "volta a paginar a cada 24 linhas"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "more",
      "paginação",
      "saída inteira",
      "terminal length",
      "parar de pausar"
    ]
  },
  {
    "id": "inventario",
    "plataforma": "cisco-ios",
    "categoria": "hardware",
    "titulo": "Módulos, transceptores e números de série",
    "comando": "show inventory",
    "descricao": "PID, VID e número de série do chassi, módulos, fontes e SFPs. Útil para patrimônio e garantia.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "inventário",
      "número de série",
      "serial",
      "sfp",
      "módulos",
      "patrimônio",
      "pid"
    ]
  },
  {
    "id": "ambiente",
    "plataforma": "cisco-ios",
    "categoria": "hardware",
    "titulo": "Ventiladores, temperatura e fontes",
    "comando": "show environment all",
    "descricao": "Estado dos sensores de ventilação, temperatura e fontes de alimentação.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show env all",
          "descricao": "forma usada em Catalyst 2960/3750"
        },
        {
          "comando": "show environment",
          "descricao": "forma curta em algumas plataformas"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). Dúvida: o comando varia por plataforma (show env all, show environment all ou show environment).",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "temperatura",
      "ventilador",
      "fonte",
      "cooler",
      "superaquecimento",
      "sensores",
      "environment"
    ]
  },
  {
    "id": "cpu",
    "plataforma": "cisco-ios",
    "categoria": "hardware",
    "titulo": "Uso do processador",
    "comando": "show processes cpu sorted",
    "descricao": "Uso de CPU nos últimos 5 segundos, 1 minuto e 5 minutos, e os processos que mais consomem.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show processes cpu history",
          "descricao": "gráfico de uso dos últimos 60 minutos e 72 horas"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "processador",
      "switch lento",
      "uso de cpu",
      "processos"
    ]
  },
  {
    "id": "memoria",
    "plataforma": "cisco-ios",
    "categoria": "hardware",
    "titulo": "Uso de memória",
    "comando": "show memory statistics",
    "descricao": "Total, usado e livre da memória do processador e de entrada/saída.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show processes memory sorted",
          "descricao": "processos que mais usam memória"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). Dúvida: em IOS-XE (Catalyst 9000) a saída é diferente; show processes memory sorted também serve.",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "memória",
      "ram",
      "uso de memória",
      "memória livre"
    ]
  },
  {
    "id": "config-salva",
    "plataforma": "cisco-ios",
    "categoria": "general",
    "titulo": "Ver a configuração salva",
    "comando": "show startup-config",
    "descricao": "Mostra a configuração que será carregada no próximo reinício.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "configuração salva",
      "startup-config",
      "show start",
      "config de inicialização"
    ]
  },
  {
    "id": "relogio",
    "plataforma": "cisco-ios",
    "categoria": "ntp",
    "titulo": "Hora do switch",
    "comando": "show clock detail",
    "descricao": "Mostra a hora atual e a origem da hora (NTP, manual ou nenhuma).",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "saida": "Um asterisco (*) antes da hora indica que ela não é confiável (sem NTP).",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "hora",
      "relógio",
      "data",
      "show clock"
    ]
  },
  {
    "id": "ntp-estado",
    "plataforma": "cisco-ios",
    "categoria": "ntp",
    "titulo": "Estado da sincronização NTP",
    "comando": "show ntp status",
    "descricao": "Se o switch está sincronizado e com qual stratum.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show ntp associations",
          "descricao": "servidores NTP e o estado de cada um (* = o escolhido)"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ntp sincronizado",
      "estado ntp",
      "stratum",
      "ntp associations"
    ]
  },
  {
    "id": "portas-errdisabled",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Portas em err-disabled",
    "comando": "show interfaces status err-disabled",
    "descricao": "Portas desligadas por mecanismos de proteção (BPDU Guard, port-security, laço etc.) e o motivo.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show errdisable recovery",
          "descricao": "configuração da religação automática e tempo restante"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "err-disabled",
      "porta bloqueada",
      "porta desligada sozinha",
      "errdisable",
      "porta laranja"
    ]
  },
  {
    "id": "portas-erros",
    "plataforma": "cisco-ios",
    "categoria": "errors",
    "titulo": "Erros em todas as portas",
    "comando": "show interfaces counters errors",
    "descricao": "Contadores Align-Err, FCS-Err, Xmit-Err, Rcv-Err, UnderSize e OutDiscards de todas as portas.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "saida": "FCS-Err e Align-Err subindo = problema físico (cabo, conector, SFP). OutDiscards = porta congestionada.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "erros nas portas",
      "fcs",
      "crc",
      "descartes",
      "cabo ruim",
      "contadores de erro"
    ]
  },
  {
    "id": "porta-config",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Configuração de uma porta",
    "comando": "show running-config interface GigabitEthernet1/0/5",
    "modelo": "show running-config interface {{INTERFACE}}",
    "descricao": "Mostra só a configuração de uma interface.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "configuração da porta",
      "config da porta",
      "show run interface"
    ]
  },
  {
    "id": "porta-modo",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Modo da porta: acesso/tronco e VLAN",
    "comando": "show interfaces GigabitEthernet1/0/5 switchport",
    "modelo": "show interfaces {{INTERFACE}} switchport",
    "descricao": "Modo administrativo e real da porta, VLAN de acesso, VLAN nativa e VLANs permitidas no tronco.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "modo da porta",
      "access ou trunk",
      "switchport",
      "vlan da porta",
      "vlan nativa"
    ]
  },
  {
    "id": "troncos",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Portas tronco",
    "comando": "show interfaces trunk",
    "descricao": "Portas em modo tronco, encapsulamento, VLAN nativa, VLANs permitidas e ativas.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "troncos",
      "trunk",
      "uplinks",
      "vlans no tronco",
      "show interfaces trunk"
    ]
  },
  {
    "id": "sfp-sinal",
    "plataforma": "cisco-ios",
    "categoria": "hardware",
    "titulo": "Níveis de sinal do SFP (DOM)",
    "comando": "show interfaces transceiver detail",
    "descricao": "Temperatura, tensão e potência de transmissão e recepção dos módulos ópticos que têm DOM.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "avisos": [
        "Só funciona com SFP que suporta DOM (diagnóstico digital)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). Dúvida: em parte das versões IOS-XE a saída e as opções do comando mudam.",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "sfp",
      "fibra",
      "sinal óptico",
      "potência",
      "dom",
      "transceiver",
      "gbic",
      "atenuação"
    ]
  },
  {
    "id": "cabo-teste",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Teste do cabo de cobre (TDR)",
    "comando": "test cable-diagnostics tdr interface GigabitEthernet1/0/5",
    "modelo": "test cable-diagnostics tdr interface {{INTERFACE}}",
    "descricao": "Inicia o teste TDR no cabo da porta; o resultado sai em show cable-diagnostics tdr interface. Indica par aberto, curto e a distância aproximada do defeito.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "exemplos": [
        {
          "comando": "show cable-diagnostics tdr interface GigabitEthernet1/0/5",
          "descricao": "resultado do teste"
        }
      ],
      "avisos": [
        "Durante o teste o link da porta pode cair.",
        "Não é suportado em todos os modelos nem em portas de fibra."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). A própria origem marcou como não confirmado: o suporte varia por modelo.",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "testar cabo",
      "tdr",
      "cabo rompido",
      "diagnóstico de cabo",
      "par aberto",
      "distância do defeito"
    ]
  },
  {
    "id": "mac-porta",
    "plataforma": "cisco-ios",
    "categoria": "mac",
    "titulo": "MACs aprendidos numa porta",
    "comando": "show mac address-table interface GigabitEthernet1/0/5",
    "modelo": "show mac address-table interface {{INTERFACE}}",
    "descricao": "Quais MACs o switch aprendeu numa porta.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "mac da porta",
      "quem está na porta",
      "mac address-table interface"
    ]
  },
  {
    "id": "mac-contagem",
    "plataforma": "cisco-ios",
    "categoria": "mac",
    "titulo": "Quantidade de MACs",
    "comando": "show mac address-table count",
    "descricao": "Número de entradas na tabela de MAC, por VLAN.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "quantidade de mac",
      "contar mac",
      "tabela mac cheia"
    ]
  },
  {
    "id": "mac-limpar",
    "plataforma": "cisco-ios",
    "categoria": "mac",
    "titulo": "Limpar os MACs dinâmicos de uma porta",
    "comando": "clear mac address-table dynamic interface GigabitEthernet1/0/5",
    "modelo": "clear mac address-table dynamic interface {{INTERFACE}}",
    "descricao": "Apaga os endereços aprendidos na porta; eles são aprendidos de novo com o próximo tráfego.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "limpar mac",
      "apagar tabela mac",
      "clear mac",
      "mac preso"
    ]
  },
  {
    "id": "arp-ip",
    "plataforma": "cisco-ios",
    "categoria": "arp",
    "titulo": "Entrada ARP de um IP",
    "comando": "show ip arp 192.168.1.10",
    "modelo": "show ip arp {{IP}}",
    "descricao": "MAC e interface de um IP (em switch L3, ou para endereços que o switch conhece).",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        }
      ],
      "exemplos": [
        {
          "comando": "show ip arp",
          "descricao": "tabela ARP inteira"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "arp",
      "ip para mac",
      "achar mac pelo ip",
      "tabela arp"
    ]
  },
  {
    "id": "ip-interfaces",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Tabela resumida de portas com IP",
    "comando": "show ip interface brief",
    "descricao": "Todas as interfaces, o IP de cada uma e o estado. Status é o link físico; Protocol é a camada de enlace. administratively down = desligada com shutdown.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "ip das interfaces",
      "interfaces com ip",
      "show ip interface brief",
      "sh ip int br",
      "estado das interfaces"
    ]
  },
  {
    "id": "rotas",
    "plataforma": "cisco-ios",
    "categoria": "routing",
    "titulo": "Tabela de rotas",
    "comando": "show ip route",
    "descricao": "Rotas do switch L3.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show ip route 192.168.1.10",
          "descricao": "rota usada para chegar a um endereço"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "rotas",
      "tabela de rotas",
      "roteamento",
      "show ip route"
    ]
  },
  {
    "id": "cdp-detalhe",
    "plataforma": "cisco-ios",
    "categoria": "cdp",
    "titulo": "Vizinhos CDP em detalhe",
    "comando": "show cdp neighbors detail",
    "descricao": "Nome, IP de gerência, plataforma, porta local e porta remota dos equipamentos Cisco vizinhos.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cdp",
      "vizinhos cisco",
      "ip do vizinho",
      "descobrir switch",
      "telefone ip"
    ]
  },
  {
    "id": "stp",
    "plataforma": "cisco-ios",
    "categoria": "stp",
    "titulo": "Spanning Tree",
    "comando": "show spanning-tree",
    "descricao": "Ponte raiz, papel e estado de cada porta, por VLAN.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show spanning-tree vlan 10",
          "descricao": "só a VLAN 10"
        },
        {
          "comando": "show spanning-tree summary",
          "descricao": "resumo e modo do STP"
        },
        {
          "comando": "show spanning-tree detail | include ieee|occur|from|is exec",
          "descricao": "onde e quando a topologia mudou (procura de laço)"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "spanning tree",
      "stp",
      "laço",
      "loop",
      "ponte raiz",
      "root bridge",
      "porta bloqueada"
    ]
  },
  {
    "id": "etherchannel",
    "plataforma": "cisco-ios",
    "categoria": "lacp",
    "titulo": "Agregação de portas (EtherChannel)",
    "comando": "show etherchannel summary",
    "descricao": "Port-channels e as portas de cada um. Indicadores: P = na agregação; s = suspensa; D = desligada.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "etherchannel",
      "port-channel",
      "agregação",
      "lacp",
      "link agregado"
    ]
  },
  {
    "id": "lacp-vizinhos",
    "plataforma": "cisco-ios",
    "categoria": "lacp",
    "titulo": "Vizinhos LACP",
    "comando": "show lacp neighbor",
    "descricao": "Os parceiros LACP nas portas agregadas.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "lacp",
      "vizinho lacp",
      "agregação",
      "port-channel"
    ]
  },
  {
    "id": "sessoes",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Quem está conectado ao switch",
    "comando": "show users",
    "descricao": "Sessões abertas (console e VTY/SSH).",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "quem está conectado",
      "sessões",
      "usuários logados",
      "show users"
    ]
  },
  {
    "id": "ssh-estado",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Estado do SSH",
    "comando": "show ip ssh",
    "descricao": "Versão do SSH, tempo limite e algoritmos em uso.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show ssh",
          "descricao": "sessões SSH abertas"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ssh",
      "versão ssh",
      "estado ssh"
    ]
  },
  {
    "id": "port-security-estado",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Port Security",
    "comando": "show port-security",
    "descricao": "Portas com port-security, quantidade de endereços e violações.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "port security",
      "segurança de porta",
      "violação",
      "mac bloqueado"
    ]
  },
  {
    "id": "ping",
    "plataforma": "cisco-ios",
    "categoria": "general",
    "titulo": "Ping a partir do switch",
    "comando": "ping 192.168.1.10",
    "modelo": "ping {{IP}}",
    "descricao": "Testa se um endereço responde, a partir do switch (em L3 dá para escolher a origem).",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        }
      ],
      "saida": "! = resposta; . = sem resposta. Success rate is 100 percent = tudo respondeu.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ping",
      "testar conexão",
      "responde",
      "conectividade"
    ]
  },
  {
    "id": "traceroute",
    "plataforma": "cisco-ios",
    "categoria": "routing",
    "titulo": "Traceroute a partir do switch",
    "comando": "traceroute 192.168.1.10",
    "modelo": "traceroute {{IP}}",
    "descricao": "Mostra o caminho até um endereço.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "traceroute",
      "tracert",
      "caminho",
      "rota até"
    ]
  },
  {
    "id": "porta-reiniciar",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Reiniciar uma porta (shutdown / no shutdown)",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nshutdown\nno shutdown\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nshutdown\nno shutdown\nend",
    "descricao": "Desliga e religa a porta em seguida. Serve para tirar a porta de err-disabled (depois de resolver a causa) ou forçar o aparelho a renegociar o link.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "Não faça na porta pela qual você está conectado.",
        "Em porta PoE, o aparelho também perde a energia por um instante."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "reiniciar porta",
      "resetar porta",
      "bounce",
      "shut no shut",
      "tirar de err-disabled"
    ]
  },
  {
    "id": "reload-agendado",
    "plataforma": "cisco-ios",
    "categoria": "reboot",
    "titulo": "Reinício agendado (seguro para mudanças arriscadas)",
    "comando": "reload in 10",
    "descricao": "Agenda um reinício em 10 minutos. Se a mudança cortar seu acesso, o switch reinicia sozinho e volta à configuração salva. Se deu tudo certo, cancele com reload cancel.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "10",
          "descricao": "Minutos até o reinício."
        }
      ],
      "exemplos": [
        {
          "comando": "reload cancel",
          "descricao": "cancela o reinício agendado"
        },
        {
          "comando": "show reload",
          "descricao": "mostra se há reinício agendado"
        }
      ],
      "avisos": [
        "Não salve a configuração antes de conferir a mudança, senão o reinício não desfaz nada.",
        "Não esqueça o reload cancel: sem ele o switch reinicia e derruba a rede."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "reload in",
      "reinício agendado",
      "seguro",
      "rollback",
      "não perder acesso",
      "reload cancel"
    ]
  },
  {
    "id": "contadores-zerar",
    "plataforma": "cisco-ios",
    "categoria": "counters",
    "titulo": "Zerar os contadores de uma porta",
    "comando": "clear counters GigabitEthernet1/0/5",
    "modelo": "clear counters {{INTERFACE}}",
    "descricao": "Zera os contadores da porta para ver se os erros continuam subindo agora. Pede confirmação.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "zerar contadores",
      "limpar contadores",
      "clear counters",
      "resetar erros"
    ]
  },
  {
    "id": "enable",
    "plataforma": "cisco-ios",
    "categoria": "cli-basics",
    "titulo": "Entrar no modo privilegiado (enable)",
    "comando": "enable",
    "descricao": "Ao entrar, o prompt termina em > (modo de usuário, quase só consulta). enable passa para o modo privilegiado (#), onde estão todos os show, salvar e a configuração. Pode pedir a senha de enable.",
    "detalhes": {
      "onde": "No modo de usuário (SW>).",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "enable",
      "modo privilegiado",
      "senha enable",
      "virar admin",
      "prompt #"
    ]
  },
  {
    "id": "desfazer-no",
    "plataforma": "cisco-ios",
    "categoria": "cli-basics",
    "titulo": "Desfazer uma configuração (no …)",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nno description\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nno description\nend",
    "descricao": "Quase toda configuração é desfeita com o mesmo comando precedido de no: no shutdown liga a porta, no description apaga a descrição, no vlan 10 apaga a VLAN.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "tags": [
      "desfazer",
      "remover configuração",
      "comando no",
      "apagar configuração",
      "voltar atrás"
    ]
  },
  {
    "id": "filtrar-saida",
    "plataforma": "cisco-ios",
    "categoria": "cli-basics",
    "titulo": "Filtrar a saída (| include, | section, | begin)",
    "comando": "show running-config | include hostname",
    "descricao": "| include texto mostra só as linhas com o texto; | exclude mostra as sem ele; | section interface mostra os blocos inteiros; | begin texto começa na primeira linha com o texto. Diferencia maiúsculas de minúsculas.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show interfaces status | include notconnect",
          "descricao": "só as portas sem link"
        },
        {
          "comando": "show running-config | begin line vty",
          "descricao": "a configuração a partir das linhas vty"
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "filtrar",
      "include",
      "grep",
      "procurar na saída",
      "section",
      "begin",
      "exclude"
    ]
  },
  {
    "id": "portas-descricoes",
    "plataforma": "cisco-ios",
    "categoria": "port-check",
    "titulo": "Descrições de todas as portas",
    "comando": "show interfaces description",
    "descricao": "Porta, estado e descrição: bom para achar onde está ligada a câmera ou o caixa.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "descrição das portas",
      "nomes das portas",
      "onde está ligado",
      "show interfaces description"
    ]
  },
  {
    "id": "portas-faixa",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Configurar várias portas de uma vez (interface range)",
    "comando": "configure terminal\ninterface range GigabitEthernet1/0/1 - 12\nswitchport mode access\nswitchport access vlan 10\nend",
    "modelo": "configure terminal\ninterface range GigabitEthernet1/0/1 - 12\nswitchport mode access\nswitchport access vlan {{VLAN}}\nend",
    "descricao": "Aplica a mesma configuração a uma faixa de portas. Os espaços em volta do hífen são obrigatórios. Dá para misturar faixas com vírgula: Gi1/0/1 - 4 , Gi1/0/10.",
    "detalhes": {
      "onde": "Começa no SW#: configure terminal, interface range entra no SW(config-if-range)#, end volta ao SW#.",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "avisos": [
        "Todos os aparelhos da faixa mudam de VLAN de uma vez. Confira que a faixa não inclui o uplink."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "várias portas",
      "interface range",
      "faixa de portas",
      "configurar em massa",
      "range"
    ]
  },
  {
    "id": "porta-padrao",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Voltar a porta ao padrão de fábrica",
    "comando": "configure terminal\ndefault interface GigabitEthernet1/0/5\nend",
    "modelo": "configure terminal\ndefault interface {{INTERFACE}}\nend",
    "descricao": "Apaga toda a configuração da porta (VLAN, descrição, modo). Útil antes de configurar a porta do zero.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "A porta perde VLAN e modo: o aparelho ligado nela pode sair da rede."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "resetar porta",
      "limpar configuração da porta",
      "default interface",
      "porta padrão"
    ]
  },
  {
    "id": "velocidade-duplex",
    "plataforma": "cisco-ios",
    "categoria": "port-config",
    "titulo": "Velocidade e duplex da porta",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nspeed 100\nduplex full\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nspeed 100\nduplex full\nend",
    "descricao": "Fixa velocidade e duplex (o normal é deixar em auto). Se fixar, fixe nas duas pontas do cabo, senão aparecem erros e lentidão. Para voltar: speed auto e duplex auto.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "O link cai e renegocia; com valores diferentes nas pontas, a porta fica lenta ou com colisões."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "velocidade",
      "duplex",
      "100 mega",
      "forçar velocidade",
      "half duplex",
      "full duplex",
      "speed"
    ]
  },
  {
    "id": "enable-secret",
    "plataforma": "cisco-ios",
    "categoria": "users",
    "titulo": "Definir a senha de enable",
    "comando": "configure terminal\nenable secret SENHA_FORTE\nend",
    "modelo": "configure terminal\nenable secret {{PASSWORD}}\nend",
    "descricao": "Senha pedida pelo comando enable para entrar no modo privilegiado. Guardada como hash.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "PASSWORD",
          "descricao": "Senha forte (sem espaços e sem o caractere ?)."
        }
      ],
      "avisos": [
        "Guarde a senha: sem ela, só com recuperação de senha pelo console."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "senha enable",
      "enable secret",
      "senha do modo privilegiado"
    ]
  },
  {
    "id": "tempo-ocioso",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Tempo limite de sessão ociosa",
    "comando": "configure terminal\nline vty 0 15\nexec-timeout 15 0\nend",
    "descricao": "Fecha as sessões SSH/Telnet paradas há 15 minutos.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "timeout",
      "sessão ociosa",
      "exec-timeout",
      "desconectar automático"
    ]
  },
  {
    "id": "senhas-cifrar",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Não mostrar senhas em texto puro na configuração",
    "comando": "configure terminal\nservice password-encryption\nend",
    "descricao": "Esconde as senhas do tipo password no show running-config (cifra fraca, mas evita leitura por cima do ombro).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "avisos": [
        "A cifra (tipo 7) é reversível; para senhas de verdade use secret."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "cifrar senhas",
      "esconder senha",
      "password-encryption",
      "senha em texto"
    ]
  },
  {
    "id": "banner",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Aviso na entrada (banner)",
    "comando": "configure terminal\nbanner motd # Acesso restrito a pessoal autorizado #\nend",
    "descricao": "Texto mostrado ao conectar. O caractere # delimita o texto.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "avisos": [
        "Evite acentos no texto do banner; o terminal pode mostrar caracteres estranhos."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "banner",
      "aviso de acesso",
      "mensagem de login",
      "motd"
    ]
  },
  {
    "id": "vlan-apagar",
    "plataforma": "cisco-ios",
    "categoria": "vlan",
    "titulo": "Apagar uma VLAN",
    "comando": "configure terminal\nno vlan 10\nend",
    "modelo": "configure terminal\nno vlan {{VLAN}}\nend",
    "descricao": "Apaga a VLAN. As portas de acesso que estavam nela param de passar tráfego até irem para outra VLAN.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "avisos": [
        "Os aparelhos dessa VLAN perdem a rede.",
        "Com VTP em modo server, a VLAN é apagada também nos outros switches do domínio."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "apagar vlan",
      "remover vlan",
      "excluir vlan",
      "no vlan"
    ]
  },
  {
    "id": "vlan-portas",
    "plataforma": "cisco-ios",
    "categoria": "vlan",
    "titulo": "Quais portas estão numa VLAN",
    "comando": "show vlan id 10",
    "modelo": "show vlan id {{VLAN}}",
    "descricao": "Estado da VLAN e as portas de acesso dela. Portas tronco não aparecem aqui: veja show interfaces trunk.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "portas da vlan",
      "show vlan id",
      "quem está na vlan"
    ]
  },
  {
    "id": "trunk-retirar",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Tirar uma VLAN do tronco",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nswitchport trunk allowed vlan remove 10\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nswitchport trunk allowed vlan remove {{VLAN}}\nend",
    "descricao": "Retira uma VLAN da lista de permitidas no tronco; as outras continuam.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "avisos": [
        "Os aparelhos dessa VLAN do outro lado do tronco perdem a rede. Cuidado com a VLAN de gerência."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan do tronco",
      "remover vlan trunk",
      "allowed vlan remove"
    ]
  },
  {
    "id": "vlan-nativa",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "VLAN nativa (sem tag) no tronco",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nswitchport trunk native vlan 10\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nswitchport trunk native vlan {{VLAN}}\nend",
    "descricao": "O tráfego dessa VLAN passa no tronco sem marca. Tem que ser a mesma nas duas pontas, senão o CDP avisa native VLAN mismatch.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN (1 a 4094)."
        }
      ],
      "avisos": [
        "VLAN nativa diferente nas pontas mistura redes e pode derrubar a gerência."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "vlan nativa",
      "native vlan",
      "untagged no tronco",
      "native vlan mismatch"
    ]
  },
  {
    "id": "acesso-vlan1",
    "plataforma": "cisco-ios",
    "categoria": "access-trunk",
    "titulo": "Devolver a porta à VLAN 1",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nno switchport access vlan\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nno switchport access vlan\nend",
    "descricao": "Tira a VLAN de acesso configurada; a porta volta à VLAN padrão (1).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "O aparelho da porta muda de rede."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "vlan 1",
      "vlan padrão",
      "tirar vlan da porta",
      "no switchport access vlan"
    ]
  },
  {
    "id": "bpduguard",
    "plataforma": "cisco-ios",
    "categoria": "stp",
    "titulo": "Proteção contra laço nas portas de usuário (BPDU Guard)",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nspanning-tree portfast\nspanning-tree bpduguard enable\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nspanning-tree portfast\nspanning-tree bpduguard enable\nend",
    "descricao": "Se alguém ligar um switch na porta ou fizer um laço, a porta vai para err-disabled em vez de derrubar a rede.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "Não use em portas ligadas a outros switches (uplinks)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "bpdu guard",
      "laço",
      "loop",
      "proteção",
      "portfast",
      "switch na tomada"
    ]
  },
  {
    "id": "errdisable-recuperar",
    "plataforma": "cisco-ios",
    "categoria": "errors",
    "titulo": "Religar sozinho as portas em err-disabled",
    "comando": "configure terminal\nerrdisable recovery cause all\nerrdisable recovery interval 300\nend",
    "descricao": "A porta desligada por proteção (BPDU Guard, port-security etc.) volta sozinha depois de 5 minutos. Os motivos ficam em show errdisable recovery.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "avisos": [
        "Se a causa (ex.: laço) continuar, a porta cai e volta a cada 5 minutos."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "errdisable recovery",
      "religar automático",
      "err-disabled",
      "recuperar porta"
    ]
  },
  {
    "id": "port-security",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Limitar a quantidade de MACs numa porta",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nswitchport mode access\nswitchport port-security\nswitchport port-security maximum 2\nswitchport port-security violation restrict\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nswitchport mode access\nswitchport port-security\nswitchport port-security maximum 2\nswitchport port-security violation restrict\nend",
    "descricao": "No máximo dois aparelhos na porta (ex.: telefone e computador). restrict descarta o tráfego excedente e a porta continua funcionando; shutdown desliga a porta.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "avisos": [
        "Aparelhos além do limite ficam sem rede.",
        "Só funciona em porta de acesso (ou tronco configurado explicitamente)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "port security",
      "limitar mac",
      "segurança de porta",
      "bloquear switch na tomada",
      "maximum"
    ]
  },
  {
    "id": "storm-control",
    "plataforma": "cisco-ios",
    "categoria": "security",
    "titulo": "Limitar tempestade de broadcast",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\nstorm-control broadcast level 5.00\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nstorm-control broadcast level 5.00\nend",
    "descricao": "Se o broadcast passar de 5% da banda da porta, o excesso é descartado.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "storm control",
      "tempestade de broadcast",
      "broadcast",
      "laço",
      "rede lenta"
    ]
  },
  {
    "id": "poe-ligar",
    "plataforma": "cisco-ios",
    "categoria": "poe",
    "titulo": "Ligar o PoE numa porta",
    "comando": "configure terminal\ninterface GigabitEthernet1/0/5\npower inline auto\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\npower inline auto\nend",
    "descricao": "Volta a fornecer energia automaticamente na porta.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração (SW(config)#), interface entra na porta (SW(config-if)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Cisco: GigabitEthernet1/0/5 (pode abreviar Gi1/0/5). Em switch empilhado o primeiro número é o membro da pilha."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x); só nos modelos PoE",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": true,
    "tags": [
      "ligar poe",
      "ativar poe",
      "power inline auto",
      "energia na porta"
    ]
  },
  {
    "id": "syslog",
    "plataforma": "cisco-ios",
    "categoria": "logs",
    "titulo": "Mandar o log para um servidor syslog",
    "comando": "configure terminal\nlogging host 192.168.1.10\nlogging trap informational\nend",
    "modelo": "configure terminal\nlogging host {{IP}}\nlogging trap informational\nend",
    "descricao": "O log fica guardado no servidor e não se perde no reinício do switch.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        }
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "syslog",
      "servidor de log",
      "logging host",
      "guardar log"
    ]
  },
  {
    "id": "log-na-sessao",
    "plataforma": "cisco-ios",
    "categoria": "logs",
    "titulo": "Ver as mensagens de log na sessão SSH",
    "comando": "terminal monitor",
    "descricao": "Por SSH, as mensagens (porta subiu/caiu) não aparecem por padrão. terminal monitor liga até o fim da sessão; para desligar: terminal no monitor.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "terminal monitor",
      "ver log ao vivo",
      "mensagens no ssh",
      "log em tempo real"
    ]
  },
  {
    "id": "log-limpar",
    "plataforma": "cisco-ios",
    "categoria": "logs",
    "titulo": "Limpar o log",
    "comando": "clear logging",
    "descricao": "Apaga o buffer de log do switch (pede confirmação).",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "avisos": [
        "Os eventos apagados não voltam; se precisar, copie antes (show logging)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "limpar log",
      "apagar log",
      "clear logging"
    ]
  },
  {
    "id": "cdp-vizinhos",
    "plataforma": "cisco-ios",
    "categoria": "cdp",
    "titulo": "Equipamentos Cisco vizinhos (resumo)",
    "comando": "show cdp neighbors",
    "descricao": "Quais equipamentos Cisco estão ligados e em que porta (Local Intrfce = sua porta; Port ID = porta do vizinho).",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "cdp",
      "vizinhos",
      "o que está ligado",
      "switch vizinho",
      "telefone cisco"
    ]
  },
  {
    "id": "lldp-ligar",
    "plataforma": "cisco-ios",
    "categoria": "lldp",
    "titulo": "Ligar o LLDP",
    "comando": "configure terminal\nlldp run\nend",
    "descricao": "LLDP é o protocolo padrão de descoberta de vizinhos (diferente do CDP, todos os fabricantes entendem).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "ligar lldp",
      "ativar lldp",
      "lldp run"
    ]
  },
  {
    "id": "flash",
    "plataforma": "cisco-ios",
    "categoria": "firmware",
    "titulo": "Arquivos na flash (firmware e configurações)",
    "comando": "dir flash:",
    "descricao": "Lista os arquivos e o espaço livre na flash.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "flash",
      "arquivos",
      "espaço livre",
      "firmware",
      "imagem",
      "dir"
    ]
  },
  {
    "id": "firmware-copiar",
    "plataforma": "cisco-ios",
    "categoria": "firmware",
    "titulo": "Copiar firmware de um servidor TFTP",
    "comando": "copy tftp://192.168.1.10/sw-andar2.cfg flash:",
    "modelo": "copy tftp://{{IP}}/{{FILE}} flash:",
    "descricao": "Copia o arquivo de firmware para a flash. Depois, em IOS clássico: boot system flash:<arquivo>, salvar e reiniciar.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        },
        {
          "nome": "FILE",
          "descricao": "Nome do arquivo (ex.: sw-andar2.cfg)."
        }
      ],
      "avisos": [
        "Confira que o firmware é do modelo certo e que há espaço na flash.",
        "Em Catalyst 9000 (IOS-XE em modo install) a troca de firmware é feita com install add file … activate commit, não com boot system.",
        "Firmware errado ou interrompido pode deixar o switch sem subir."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300). Dúvida: o procedimento de troca muda entre IOS clássico (bundle) e IOS-XE em modo install; siga as Release Notes do modelo.",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "atualizar firmware",
      "firmware",
      "upgrade",
      "tftp",
      "imagem ios",
      "copiar firmware"
    ]
  },
  {
    "id": "config-restaurar",
    "plataforma": "cisco-ios",
    "categoria": "backup",
    "titulo": "Carregar configuração de um servidor TFTP",
    "comando": "copy tftp://192.168.1.10/sw-andar2.cfg running-config",
    "modelo": "copy tftp://{{IP}}/{{FILE}} running-config",
    "descricao": "Junta os comandos do arquivo à configuração em uso (aplica por cima). Para troca completa existe configure replace, nas plataformas que suportam.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "Endereço IP (ex.: 192.168.1.10)."
        },
        {
          "nome": "FILE",
          "descricao": "Nome do arquivo (ex.: sw-andar2.cfg)."
        }
      ],
      "avisos": [
        "Os comandos do arquivo valem na hora no switch em funcionamento.",
        "O que existe no switch e não está no arquivo continua lá (é uma junção, não uma troca)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "restaurar configuração",
      "importar configuração",
      "restore",
      "tftp",
      "carregar backup"
    ]
  },
  {
    "id": "fabrica",
    "plataforma": "cisco-ios",
    "categoria": "reboot",
    "titulo": "Voltar ao padrão de fábrica",
    "comando": "write erase\nreload",
    "descricao": "Apaga a configuração salva e reinicia. O switch volta sem configuração (sem IP, usuários e VLANs). Responda 'no' quando perguntar se quer salvar.",
    "detalhes": {
      "onde": "No modo privilegiado (SW#). Se o prompt terminar em >, digite enable antes.",
      "avisos": [
        "Perde toda a configuração e o acesso remoto. Faça backup antes.",
        "Em Catalyst as VLANs ficam no arquivo flash:vlan.dat e sobrevivem ao write erase; para apagar também: delete flash:vlan.dat antes do reload."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "padrão de fábrica",
      "resetar switch",
      "factory reset",
      "write erase",
      "zerar configuração"
    ]
  },
  {
    "id": "roteamento-ligar",
    "plataforma": "cisco-ios",
    "categoria": "routing",
    "titulo": "Ligar o roteamento entre VLANs (L3)",
    "comando": "configure terminal\nip routing\nend",
    "descricao": "Em switch L3, liga o roteamento entre as interfaces de VLAN (SVI).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "avisos": [
        "Com ip routing ligado, o ip default-gateway deixa de valer: crie a rota padrão (ip route 0.0.0.0 0.0.0.0 …) ou perde o acesso vindo de outras redes.",
        "Só em modelos e licenças com roteamento (ex.: 3560, 3750, 9300; em 2960 depende do modelo e do SDM)."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "roteamento",
      "ip routing",
      "rotear vlans",
      "switch l3",
      "inter-vlan"
    ]
  },
  {
    "id": "rota-padrao",
    "plataforma": "cisco-ios",
    "categoria": "routing",
    "titulo": "Rota padrão (L3)",
    "comando": "configure terminal\nip route 0.0.0.0 0.0.0.0 192.168.1.1\nend",
    "modelo": "configure terminal\nip route 0.0.0.0 0.0.0.0 {{HOST}}\nend",
    "descricao": "Manda o tráfego para redes desconhecidas para o roteador indicado.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW#): configure terminal entra no modo de configuração global (SW(config)#) e end volta ao SW#.",
      "parametros": [
        {
          "nome": "HOST",
          "descricao": "Endereço IP do gateway ou servidor (ex.: 192.168.1.1)."
        }
      ],
      "avisos": [
        "Gateway errado corta o acesso vindo de outras redes."
      ],
      "compatibilidade": "Catalyst 2960/2960-X/3560/3750 (IOS 12.2 e 15.x) e Catalyst 9200/9300 (IOS-XE 16.x/17.x)",
      "premissa": "Traduzido do NetAdminDesk; sintaxe confere com a documentação oficial Cisco (Command Reference do Catalyst 2960-X e do Catalyst 9300)",
      "documentacao": "Cisco Catalyst 9300 Series Command Reference (IOS XE 17.x) e Catalyst 2960-X Command Reference (IOS 15.2), em cisco.com"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "rota padrão",
      "default route",
      "gateway",
      "ip route"
    ]
  },
  {
    "id": "modos",
    "plataforma": "cisco-sb",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "configure\ninterface gi1/0/5\nexit\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nexit\nend",
    "descricao": "Depois do login com usuário de nível 15 o switch já fica no modo privilegiado (#). configure (ou configure terminal) entra no modo de configuração; interface … entra na configuração de uma porta; exit sobe um nível; end volta direto ao #.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "sintaxe": "configure [terminal] | interface <porta> | exit | end",
      "exemplos": [
        {
          "comando": "enable",
          "descricao": "Se o prompt terminar em > (usuário de nível baixo), sobe para o modo privilegiado #."
        },
        {
          "comando": "configure terminal",
          "descricao": "Forma longa, igual ao Cisco IOS."
        },
        {
          "comando": "interface range gi1/0/1-8",
          "descricao": "Configura várias portas de uma vez."
        }
      ],
      "avisos": [
        "O que se digita no modo de configuração vale na hora, mas some no reinício se não for salvo (copy running-config startup-config)."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (modes) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "entrar na configuração",
      "sair da configuração",
      "configure terminal",
      "exit",
      "end",
      "prompt"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "cisco-sb",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos",
    "comando": "show ?",
    "descricao": "Digite ? para ver o que pode vir em seguida (show ? lista tudo o que dá para consultar). Tab completa a palavra. Comandos podem ser abreviados quando não há ambiguidade: sh run = show running-config.",
    "detalhes": {
      "onde": "Em qualquer modo (switch# ou switch(config)#).",
      "exemplos": [
        {
          "comando": "show interfaces ?",
          "descricao": "Mostra o que pode vir depois de show interfaces."
        },
        {
          "comando": "sh run",
          "descricao": "Abreviação de show running-config."
        },
        {
          "comando": "terminal datadump",
          "descricao": "Tira a pausa '--More--' das listagens longas nesta sessão."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (modes) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "interrogação",
      "completar comando",
      "tab",
      "abreviar comando"
    ]
  },
  {
    "id": "versao",
    "plataforma": "cisco-sb",
    "categoria": "general",
    "titulo": "Modelo, versão do firmware e tempo ligado",
    "comando": "show version\nshow system",
    "descricao": "show version mostra a versão do firmware (e do boot); show system mostra modelo, nome, MAC, tempo ligado (uptime) e, nos modelos que têm sensor, ventiladores e temperatura.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show inventory",
          "descricao": "Número de série e PID do equipamento."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-ver, sg-system) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "firmware",
      "modelo",
      "uptime",
      "tempo ligado",
      "show version",
      "show system"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "cisco-sb",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show running-config",
    "descricao": "Mostra a configuração que está valendo agora (inclusive o que ainda não foi salvo).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show running-config interface gi1/0/5",
          "descricao": "Só o trecho de uma porta."
        },
        {
          "comando": "show startup-config",
          "descricao": "A configuração salva, que volta no próximo reinício."
        }
      ],
      "avisos": [
        "Se a listagem parar em '--More--', use terminal datadump antes."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-run) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "ver configuração",
      "configuração atual",
      "running-config",
      "sh run"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "cisco-sb",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "show interfaces status",
    "descricao": "Tabela com todas as portas: tipo, duplex, velocidade, negociação e estado do link (Up/Down). A VLAN não aparece aqui: veja show vlan ou show interfaces switchport.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show interfaces description",
          "descricao": "Lista as portas com o nome (descrição) de cada uma."
        }
      ],
      "saida": "Porta marcada com * foi suspensa pelo próprio switch (por exemplo, por segurança de porta ou loop).",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-int-status) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "porta ligada",
      "porta caiu",
      "link",
      "velocidade",
      "duplex",
      "show interfaces status"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "cisco-sb",
    "categoria": "port-check",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "show interfaces status gi1/0/5\nshow interfaces counters gi1/0/5",
    "modelo": "show interfaces status {{INTERFACE}}\nshow interfaces counters {{INTERFACE}}",
    "descricao": "O primeiro comando mostra link, velocidade e duplex da porta; o segundo mostra os contadores de pacotes e de erros (FCS Errors, colisões, pacotes grandes demais). Erro FCS subindo costuma ser cabo, conector ou duplex errado.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        }
      ],
      "exemplos": [
        {
          "comando": "clear counters gi1/0/5",
          "descricao": "Zera os contadores da porta para ver se os erros continuam subindo."
        }
      ],
      "conferir": "show interfaces counters gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (int-status) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhe da porta",
      "erros na porta",
      "crc",
      "fcs",
      "contadores da porta",
      "porta com erro"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "cisco-sb",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "configure\ninterface gi1/0/5\ndescription PC-RECEPCAO\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\ndescription {{VALUE}}\nend",
    "descricao": "Grava um nome na porta (ex.: o que está ligado nela). Aparece na configuração e em show interfaces description.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Texto da descrição; com espaço, use aspas."
        }
      ],
      "exemplos": [
        {
          "comando": "no description",
          "descricao": "Dentro da porta, apaga a descrição."
        }
      ],
      "conferir": "show interfaces description gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (desc) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "nome da porta",
      "descrição da porta",
      "identificar porta",
      "description"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "cisco-sb",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "configure\ninterface gi1/0/5\nshutdown\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nshutdown\nend",
    "descricao": "Desliga a porta administrativamente: o link cai e fica caído até no shutdown.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        }
      ],
      "avisos": [
        "O equipamento ligado na porta perde a rede.",
        "Não desligue a porta por onde você está conectado (uplink): perde o acesso ao switch."
      ],
      "conferir": "show interfaces status gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (shut) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "desativar porta",
      "bloquear porta",
      "shutdown"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "cisco-sb",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "configure\ninterface gi1/0/5\nno shutdown\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nno shutdown\nend",
    "descricao": "Religa a porta que foi desligada com shutdown.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        }
      ],
      "exemplos": [
        {
          "comando": "set interface active gi1/0/5",
          "descricao": "No modo privilegiado (#): reativa uma porta que o próprio switch suspendeu (aparece com * em show interfaces status)."
        }
      ],
      "avisos": [
        "Se a porta foi suspensa por loop ou segurança, ela volta a cair enquanto a causa continuar."
      ],
      "conferir": "show interfaces status gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (shut) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ativar porta",
      "ligar porta",
      "no shutdown"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "cisco-sb",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e as portas de cada uma",
    "comando": "show vlan",
    "descricao": "Lista as VLANs com nome, portas com tag (tagged) e sem tag (untagged).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show vlan tag 10",
          "descricao": "Só a VLAN 10."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-vlan) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "portas da vlan",
      "show vlan",
      "tagged",
      "untagged"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "cisco-sb",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "configure\nvlan database\nvlan 10\nexit\ninterface vlan 10\nname PC-RECEPCAO\nend",
    "modelo": "configure\nvlan database\nvlan {{VLAN}}\nexit\ninterface vlan {{VLAN}}\nname {{VALUE}}\nend",
    "descricao": "Nos Cisco Small Business a VLAN é criada dentro de vlan database e o nome é dado em interface vlan.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; vlan database entra em switch(config-vlan)#; interface vlan entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "Número da VLAN (2 a 4094)."
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Nome da VLAN (até 32 caracteres, único)."
        }
      ],
      "exemplos": [
        {
          "comando": "vlan 10 name PC-RECEPCAO",
          "descricao": "Dentro de vlan database, nos Sx350/CBS350: cria e dá nome numa linha só."
        }
      ],
      "avisos": [
        "Criar a VLAN não coloca porta nenhuma nela: use os tópicos de porta de acesso e tronco."
      ],
      "conferir": "show vlan tag 10",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (vlan-create) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "vlan database"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "cisco-sb",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "configure\ninterface gi1/0/5\nswitchport mode access\nswitchport access vlan 10\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nswitchport mode access\nswitchport access vlan {{VLAN}}\nend",
    "descricao": "Porta para computador, câmera ou impressora: uma VLAN só, sem tag.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN da porta; precisa existir."
        }
      ],
      "avisos": [
        "O equipamento na porta muda de rede na hora (perde o IP atual).",
        "Se a VLAN não existir, a porta fica sem VLAN nenhuma.",
        "Trocar um tronco (uplink) para acesso derruba todas as outras VLANs que passavam por ele."
      ],
      "conferir": "show interfaces switchport gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (access) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "colocar porta na vlan",
      "mudar vlan da porta",
      "switchport access"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "cisco-sb",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com a lista de VLANs permitidas",
    "comando": "configure\ninterface gi1/0/5\nswitchport mode trunk\nswitchport trunk allowed vlan 10,20,30\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nswitchport mode trunk\nswitchport trunk allowed vlan {{VLAN_LIST}}\nend",
    "descricao": "Transforma a porta em tronco (VLANs com tag) e define exatamente quais VLANs passam. A VLAN nativa (sem tag) é a 1, salvo switchport trunk native vlan.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "sintaxe": "switchport trunk allowed vlan {all | none | <lista> | add <lista> | remove <lista> | except <lista>}",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        },
        {
          "nome": "{{VLAN_LIST}}",
          "descricao": "VLANs separadas por vírgula, sem espaço; faixa com hífen (10-20)."
        }
      ],
      "exemplos": [
        {
          "comando": "switchport trunk native vlan 99",
          "descricao": "Muda a VLAN sem tag do tronco (tem que ser igual nas duas pontas)."
        },
        {
          "comando": "switchport trunk allowed vlan add 40",
          "descricao": "Acrescenta sem tirar as outras."
        }
      ],
      "avisos": [
        "A lista pura SUBSTITUI a anterior: VLAN que ficar fora para de passar no tronco.",
        "Por padrão o tronco é membro de todas as VLANs criadas (CBS350); confira antes com show interfaces switchport.",
        "A outra ponta do cabo precisa ter as mesmas VLANs e a mesma VLAN nativa."
      ],
      "conferir": "show interfaces switchport gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Documentação oficial: Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0. A forma com a lista pura (sem add) está no guia do CBS350; no SG300 (firmware 1.4) não foi confirmada: lá use switchport trunk allowed vlan none e depois switchport trunk allowed vlan add 10,20,30.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "uplink",
      "vlans permitidas",
      "allowed vlan",
      "802.1q"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "cisco-sb",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "configure\ninterface gi1/0/5\nswitchport trunk allowed vlan add 10\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nswitchport trunk allowed vlan add {{VLAN}}\nend",
    "descricao": "Inclui a VLAN na lista do tronco e mantém as que já estavam. A origem repetia switchport mode trunk antes; aqui ficou de fora porque a porta já é tronco.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta tronco, ex.: gi1/0/5."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN a acrescentar (lista com vírgula também vale)."
        }
      ],
      "avisos": [
        "Use sempre a palavra add: sem ela a lista substitui todas as VLANs do tronco.",
        "Se a porta ainda for de acesso, primeiro switchport mode trunk (isso muda o comportamento da porta)."
      ],
      "conferir": "show interfaces switchport gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (trunk-add) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "allowed vlan add",
      "passar vlan no uplink"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "cisco-sb",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "show power inline",
    "descricao": "Mostra a potência total disponível e consumida e, por porta, o modo (Auto/Never), se está entregando energia, a potência e a classe do aparelho. Só nos modelos PoE (P/FP/MP).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show power inline gi1/0/5",
          "descricao": "Detalhe de uma porta: estado, padrão (802.3af/at), limite e potência negociada."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-poe) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "energia na porta",
      "câmera sem energia",
      "ap sem energia",
      "show power inline"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "cisco-sb",
    "categoria": "poe",
    "titulo": "Reiniciar o PoE de uma porta (religar câmera ou AP)",
    "comando": "configure\ninterface gi1/0/5\npower inline never\npower inline auto\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\npower inline never\npower inline auto\nend",
    "descricao": "Corta a energia da porta e devolve em seguida: o aparelho alimentado (câmera, AP, telefone IP) reinicia.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta PoE, ex.: gi1/0/5."
        }
      ],
      "avisos": [
        "Espere uns 10 segundos entre power inline never e power inline auto, para o aparelho desligar de fato.",
        "Não esqueça o power inline auto: sem ele a porta fica sem energia para sempre.",
        "O aparelho fica fora do ar até terminar de ligar (1 a 3 minutos numa câmera)."
      ],
      "conferir": "show power inline gi1/0/5",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (poe-off, poe-on) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar câmera",
      "religar câmera",
      "reiniciar ap",
      "resetar poe",
      "power inline never",
      "power inline auto"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "cisco-sb",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "show mac address-table",
    "descricao": "Lista os MACs aprendidos com VLAN, porta e tipo (dinâmico ou estático).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show mac address-table vlan 10",
          "descricao": "Só a VLAN 10."
        },
        {
          "comando": "show mac address-table dynamic",
          "descricao": "Só os aprendidos."
        }
      ],
      "saida": "Os MACs aparecem no formato 00:11:22:33:44:55.",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-mac) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "endereços mac",
      "mac address table",
      "quem está na porta"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "cisco-sb",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "show mac address-table address 00:11:22:33:44:55",
    "modelo": "show mac address-table address {{MAC}}",
    "descricao": "Mostra a VLAN e a porta onde o MAC foi visto. Se a porta for um tronco, o aparelho está atrás de outro switch: repita lá.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{MAC}}",
          "descricao": "MAC no formato 00:11:22:33:44:55."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (mac-find) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0. O guia mostra o MAC no formato 00:11:22:33:44:55; outros formatos (0011.2233.4455) não foram confirmados.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar equipamento",
      "em que porta está",
      "procurar mac"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "cisco-sb",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "show lldp neighbors",
    "descricao": "Lista os equipamentos vizinhos que anunciam LLDP (switches, APs, telefones IP): porta local, nome e porta do vizinho.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show lldp neighbors gi1/0/5",
          "descricao": "Detalhe do vizinho de uma porta, inclusive o IP de gerência dele."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-lldp) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "vizinhos",
      "lldp",
      "o que está ligado na porta",
      "descobrir switch vizinho"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "cisco-sb",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "configure\ninterface vlan 10\nip address 192.168.1.10 255.255.255.0\nexit\nip default-gateway 192.168.1.1\nend",
    "modelo": "configure\ninterface vlan {{VLAN}}\nip address {{IP}} 255.255.255.0\nexit\nip default-gateway {{HOST}}\nend",
    "descricao": "Define o IP pelo qual o switch é acessado (SSH e web) e o gateway padrão.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface vlan entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN de gerência (precisa existir e chegar até você)."
        },
        {
          "nome": "{{IP}}",
          "descricao": "IP do switch."
        },
        {
          "nome": "{{HOST}}",
          "descricao": "Gateway padrão."
        }
      ],
      "avisos": [
        "IP ou VLAN errados tiram o acesso remoto: faça pelo console ou tenha alguém no local.",
        "IP fixo desliga o cliente DHCP daquela VLAN. Sem IP nenhum o switch usa 192.168.1.254 na VLAN padrão.",
        "No SG300 em modo camada 2 só existe um IP de gerência: configurar em outra VLAN pode tirar o anterior."
      ],
      "conferir": "show ip interface",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (mgmt-ip) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do switch",
      "gateway",
      "mudar ip do switch",
      "ip default-gateway"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "cisco-sb",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "configure\nhostname SW-ANDAR2\nend",
    "modelo": "configure\nhostname {{DEVICE}}\nend",
    "descricao": "Muda o nome que aparece no prompt, nos logs e no LLDP.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{DEVICE}}",
          "descricao": "Nome sem espaços."
        }
      ],
      "conferir": "show system",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (hostname) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "renomear switch"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "cisco-sb",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "configure\nusername admin2 privilege 15 password SENHA_FORTE\nend",
    "modelo": "configure\nusername {{USERNAME}} privilege 15 password {{PASSWORD}}\nend",
    "descricao": "Cria (ou troca a senha de) um usuário com nível 15, acesso total. Se o usuário já existe, a senha é trocada.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{USERNAME}}",
          "descricao": "Nome do usuário (até 20 caracteres)."
        },
        {
          "nome": "{{PASSWORD}}",
          "descricao": "Senha; precisa atender à regra de complexidade do switch."
        }
      ],
      "avisos": [
        "A senha digitada fica no histórico do terminal; feche a sessão depois.",
        "Com a regra de complexidade ligada (padrão nos CBS), senha fraca é recusada."
      ],
      "conferir": "show users accounts",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (user) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0. Sintaxe confirmada também no artigo Cisco de recuperação de senha do CBS350.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "usuário admin",
      "trocar senha",
      "username",
      "privilege 15"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "cisco-sb",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "configure\nip ssh server\nno ip telnet server\nend",
    "descricao": "Liga o servidor SSH (a chave é gerada sozinha) e desliga o Telnet, que manda a senha aberta na rede.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; end volta ao #.",
      "exemplos": [
        {
          "comando": "crypto key generate rsa",
          "descricao": "Gera uma chave RSA nova, se precisar."
        }
      ],
      "avisos": [
        "Se você está conectado por Telnet, teste o SSH em outra janela antes de desligar o Telnet: senão perde o acesso.",
        "Nos CBS o Telnet já vem desligado de fábrica."
      ],
      "conferir": "show ip ssh",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (ssh) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ssh",
    "tags": [
      "ligar ssh",
      "habilitar ssh",
      "desligar telnet",
      "acesso seguro",
      "ip ssh server"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "cisco-sb",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "copy running-config startup-config",
    "descricao": "Grava a configuração em uso na memória, para ela voltar depois de um reinício. O switch pergunta se pode sobrescrever: responda Y.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "write",
          "descricao": "Atalho com o mesmo efeito (Sx350/CBS350)."
        }
      ],
      "saida": "Overwrite file [startup-config] ... (Y/N)[N] ? — responda Y; termina com 'Copy succeeded'.",
      "avisos": [
        "Sem salvar, tudo o que foi feito some no próximo reinício ou queda de energia."
      ],
      "conferir": "show startup-config",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-save) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar configuração",
      "write",
      "copy run start"
    ]
  },
  {
    "id": "backup",
    "plataforma": "cisco-sb",
    "categoria": "backup",
    "titulo": "Copiar a configuração para fora (TFTP)",
    "comando": "copy running-config tftp://192.168.1.10/sw-andar2.cfg",
    "modelo": "copy running-config tftp://{{IP}}/{{FILE}}",
    "descricao": "Envia a configuração em uso para um servidor TFTP (ex.: Tftpd64 no seu computador).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP do servidor TFTP."
        },
        {
          "nome": "{{FILE}}",
          "descricao": "Nome do arquivo de destino."
        }
      ],
      "exemplos": [
        {
          "comando": "copy startup-config tftp://192.168.1.10/sw-andar2.cfg",
          "descricao": "Copia a configuração salva em vez da em uso."
        }
      ],
      "avisos": [
        "O servidor TFTP precisa estar aberto e o firewall do computador liberar a porta UDP 69.",
        "O arquivo leva as senhas (cifradas): guarde em lugar protegido."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (tftp) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "cópia da configuração",
      "tftp",
      "exportar configuração",
      "salvar no computador"
    ]
  },
  {
    "id": "log",
    "plataforma": "cisco-sb",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "show logging",
    "descricao": "Mostra as mensagens do log guardadas na memória (somem no reinício).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show logging file",
          "descricao": "Log gravado na flash, que sobrevive ao reinício (só erros, por padrão)."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-log) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "eventos",
      "registro do switch",
      "show logging",
      "syslog"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "cisco-sb",
    "categoria": "reboot",
    "titulo": "Reiniciar o equipamento",
    "comando": "reload",
    "descricao": "Reinicia o switch. Ele pede confirmação (Y/N). Salve a configuração antes.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "reload in 10",
          "descricao": "Agenda o reinício para daqui a 10 minutos."
        },
        {
          "comando": "reload cancel",
          "descricao": "Cancela o reinício agendado."
        }
      ],
      "avisos": [
        "Toda a rede que passa pelo switch cai durante a inicialização (alguns minutos).",
        "O que não foi salvo se perde."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (reload) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar switch",
      "reboot",
      "reload",
      "religar switch"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "cisco-sb",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP (SNTP)",
    "comando": "configure\nclock timezone BRT -3\nsntp unicast client enable\nsntp server 192.168.1.1 poll\nclock source sntp\nend",
    "modelo": "configure\nclock timezone BRT -3\nsntp unicast client enable\nsntp server {{HOST}} poll\nclock source sntp\nend",
    "descricao": "Os Cisco Small Business usam SNTP. Define o fuso de Brasília (UTC-3), o servidor de hora e o SNTP como fonte do relógio.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "IP ou nome do servidor de hora (ex.: o controlador de domínio ou a.ntp.br)."
        },
        {
          "nome": "BRT -3",
          "descricao": "Sigla (só letras, até 4) e diferença para UTC."
        }
      ],
      "exemplos": [
        {
          "comando": "sntp server a.ntp.br poll",
          "descricao": "Usa o NTP.br pelo nome (exige DNS configurado)."
        }
      ],
      "avisos": [
        "O switch já vem com servidores SNTP da internet de fábrica; se a rede não tiver saída, a hora não acerta.",
        "O Brasil não tem horário de verão desde 2019: não configure clock summer-time."
      ],
      "conferir": "show sntp status",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Documentação oficial: Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "sntp",
      "acertar hora",
      "relógio",
      "fuso horário",
      "horário errado"
    ]
  },
  {
    "id": "terminal-datadump",
    "plataforma": "cisco-sb",
    "categoria": "cli-basics",
    "titulo": "Tirar a pausa das listagens longas",
    "comando": "terminal datadump",
    "descricao": "Mostra a saída inteira dos comandos show, sem parar a cada 24 linhas no '--More--'. Vale só para a sessão atual.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "terminal no datadump",
          "descricao": "Volta a paginar."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (datadump) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "paginação",
      "more",
      "listagem inteira",
      "terminal length",
      "datadump"
    ]
  },
  {
    "id": "contadores",
    "plataforma": "cisco-sb",
    "categoria": "counters",
    "titulo": "Contadores de tráfego e erros das portas",
    "comando": "show interfaces counters",
    "descricao": "Pacotes enviados e recebidos de todas as portas; com uma porta, mostra também os erros.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show interfaces counters gi1/0/5",
          "descricao": "Uma porta, com o detalhe dos erros."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-counters) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "contadores",
      "tráfego",
      "erros",
      "pacotes"
    ]
  },
  {
    "id": "contadores-zerar",
    "plataforma": "cisco-sb",
    "categoria": "counters",
    "titulo": "Zerar os contadores das portas",
    "comando": "clear counters",
    "descricao": "Zera os contadores de pacotes e erros, para ver se os erros continuam aumentando agora.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "clear counters gi1/0/5",
          "descricao": "Só uma porta."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (clear-cnt) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "zerar contadores",
      "limpar contadores",
      "clear counters"
    ]
  },
  {
    "id": "porta-vlan",
    "plataforma": "cisco-sb",
    "categoria": "access-trunk",
    "titulo": "Modo e VLANs de uma porta",
    "comando": "show interfaces switchport gi1/0/5",
    "modelo": "show interfaces switchport {{INTERFACE}}",
    "descricao": "Mostra se a porta é de acesso ou tronco, a VLAN de acesso, a VLAN nativa e as VLANs do tronco.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-switchport) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vlan da porta",
      "porta é tronco",
      "modo da porta",
      "switchport"
    ]
  },
  {
    "id": "porta-config",
    "plataforma": "cisco-sb",
    "categoria": "port-check",
    "titulo": "Configuração de uma porta",
    "comando": "show running-config interface gi1/0/5",
    "modelo": "show running-config interface {{INTERFACE}}",
    "descricao": "Só o trecho da configuração da porta: modo, VLAN, descrição, PoE.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (int-cfg) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "configuração da porta",
      "ver porta",
      "show run interface"
    ]
  },
  {
    "id": "mac-porta",
    "plataforma": "cisco-sb",
    "categoria": "mac",
    "titulo": "MACs vistos numa porta",
    "comando": "show mac address-table interface gi1/0/5",
    "modelo": "show mac address-table interface {{INTERFACE}}",
    "descricao": "Quais equipamentos aparecem atrás da porta.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: gi1/0/5."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (mac-port) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "mac da porta",
      "quem está na porta",
      "equipamentos na porta"
    ]
  },
  {
    "id": "arp",
    "plataforma": "cisco-sb",
    "categoria": "arp",
    "titulo": "Tabela ARP",
    "comando": "show arp",
    "descricao": "Relação IP × MAC que o switch conhece (útil para achar o MAC de um IP e depois a porta).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (arp) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "arp",
      "ip e mac",
      "achar ip",
      "tabela arp"
    ]
  },
  {
    "id": "relogio",
    "plataforma": "cisco-sb",
    "categoria": "ntp",
    "titulo": "Ver a hora do switch",
    "comando": "show clock",
    "descricao": "Hora atual e a fonte (SNTP, navegador ou manual).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show sntp status",
          "descricao": "Se o SNTP sincronizou e com qual servidor."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (clock) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "hora",
      "relógio",
      "data do switch"
    ]
  },
  {
    "id": "stp",
    "plataforma": "cisco-sb",
    "categoria": "stp",
    "titulo": "Spanning Tree",
    "comando": "show spanning-tree",
    "descricao": "Ponte raiz, papel e estado de cada porta (bloqueada ou encaminhando).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (stp) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "spanning tree",
      "stp",
      "loop",
      "porta bloqueada",
      "root bridge"
    ]
  },
  {
    "id": "cpu",
    "plataforma": "cisco-sb",
    "categoria": "hardware",
    "titulo": "Uso do processador",
    "comando": "show cpu utilization",
    "descricao": "Uso de CPU nos últimos 5 segundos, 1 minuto e 5 minutos. CPU alta constante pode indicar loop ou tempestade de broadcast.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (cpu) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "processador",
      "switch lento"
    ]
  },
  {
    "id": "sistema",
    "plataforma": "cisco-sb",
    "categoria": "hardware",
    "titulo": "Ventiladores e temperatura",
    "comando": "show system",
    "descricao": "Informações do sistema; nos modelos com sensor, mostra o estado dos ventiladores e a temperatura.",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "exemplos": [
        {
          "comando": "show system fans",
          "descricao": "Estado de cada ventilador (modelos que têm)."
        },
        {
          "comando": "show system sensors",
          "descricao": "Temperatura por sensor (modelos que têm)."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (sg-system) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "temperatura",
      "ventilador",
      "fan",
      "show system"
    ]
  },
  {
    "id": "vlan-apagar",
    "plataforma": "cisco-sb",
    "categoria": "vlan",
    "titulo": "Apagar uma VLAN",
    "comando": "configure\nvlan database\nno vlan 10\nend",
    "modelo": "configure\nvlan database\nno vlan {{VLAN}}\nend",
    "descricao": "Remove a VLAN do switch.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; vlan database entra em switch(config-vlan)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN a apagar."
        }
      ],
      "avisos": [
        "Todos os equipamentos dessa VLAN neste switch perdem a rede.",
        "Confira antes com show vlan tag 10 quais portas estão nela."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (vlan-delete) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "apagar vlan",
      "remover vlan",
      "excluir vlan",
      "no vlan"
    ]
  },
  {
    "id": "trunk-remover",
    "plataforma": "cisco-sb",
    "categoria": "access-trunk",
    "titulo": "Tirar uma VLAN do tronco",
    "comando": "configure\ninterface gi1/0/5\nswitchport trunk allowed vlan remove 10\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\nswitchport trunk allowed vlan remove {{VLAN}}\nend",
    "descricao": "Para de passar a VLAN pelo tronco, mantendo as outras.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta tronco."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN a remover."
        }
      ],
      "avisos": [
        "Os equipamentos dessa VLAN do outro lado do tronco perdem a comunicação com este lado."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (trunk-remove) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan do tronco",
      "remover vlan trunk",
      "allowed vlan remove"
    ]
  },
  {
    "id": "poe-desligar",
    "plataforma": "cisco-sb",
    "categoria": "poe",
    "titulo": "Desligar o PoE de uma porta (definitivo)",
    "comando": "configure\ninterface gi1/0/5\npower inline never\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\npower inline never\nend",
    "descricao": "Corta a energia da porta até alguém religar com power inline auto.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta PoE."
        }
      ],
      "avisos": [
        "O aparelho alimentado pela porta desliga."
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (poe-off) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "desligar poe",
      "cortar energia da porta",
      "power inline never"
    ]
  },
  {
    "id": "poe-ligar",
    "plataforma": "cisco-sb",
    "categoria": "poe",
    "titulo": "Ligar o PoE de uma porta",
    "comando": "configure\ninterface gi1/0/5\npower inline auto\nend",
    "modelo": "configure\ninterface {{INTERFACE}}\npower inline auto\nend",
    "descricao": "Volta a fornecer energia automaticamente (padrão de fábrica).",
    "detalhes": {
      "onde": "Comece no modo privilegiado (switch#). configure entra em switch(config)#; interface entra em switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta PoE."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (poe-on) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "ligar poe",
      "religar poe",
      "power inline auto"
    ]
  },
  {
    "id": "ping",
    "plataforma": "cisco-sb",
    "categoria": "other",
    "titulo": "Ping a partir do switch",
    "comando": "ping 192.168.1.10",
    "modelo": "ping {{IP}}",
    "descricao": "Testa se o switch alcança um IP (gateway, servidor, câmera).",
    "detalhes": {
      "onde": "No modo privilegiado (switch#). Quem entra com usuário de nível 15 já cai nesse modo.",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP de destino."
        }
      ],
      "compatibilidade": "Cisco Small Business SG300 (firmware 1.4.x), Sx350/SG350X/SG550X (2.x) e Cisco Business CBS250/CBS350 (3.x). Nome de porta: gi1/0/5 nos Sx350/CBS350; no SG300 costuma ser gi1/1/5 (fa1/1/5 nas portas Fast Ethernet); alguns modelos não empilháveis mostram só gi5. Confira em show interfaces status.",
      "premissa": "Traduzido do NetAdminDesk (ping) e conferido na documentação oficial Cisco CBS350 Product line Ph. 3.1 - Command Line Interface Reference Guide v1.0.",
      "documentacao": "https://www.cisco.com/c/dam/en/us/td/docs/switches/lan/csbms/CBS_250_350/CLI/CLI_CBS_350.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ping",
      "testar conexão",
      "teste de rede"
    ]
  },
  {
    "id": "modos",
    "plataforma": "aruba-os",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "configure",
    "descricao": "Os prompts mostram onde você está: SW-ANDAR2> é o modo operador (só consulta), SW-ANDAR2# é o modo gerente (manager) e SW-ANDAR2(config)# é a configuração. configure (ou config, ou configure terminal) entra na configuração; exit volta um nível.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "configure",
      "exemplos": [
        {
          "comando": "enable",
          "descricao": "do modo operador (>) para o gerente (#); pede a senha de manager se houver"
        },
        {
          "comando": "configure",
          "descricao": "entra na configuração: SW-ANDAR2(config)#"
        },
        {
          "comando": "exit",
          "descricao": "volta um nível; no modo gerente, encerra a sessão"
        }
      ],
      "conferir": "O prompt muda para SW-ANDAR2(config)#.",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: modes); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "entrar na configuração",
      "configure",
      "conf t",
      "sair",
      "exit",
      "enable",
      "prompt",
      "modo gerente",
      "manager",
      "operador"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "aruba-os",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos (? e Tab)",
    "comando": "show ?",
    "descricao": "Digitar ? lista o que pode vir naquele ponto do comando; Tab completa a palavra começada. Os comandos aceitam abreviação quando não há ambiguidade (sh int br = show interfaces brief).",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show ?",
      "exemplos": [
        {
          "comando": "?",
          "descricao": "lista os comandos do modo atual"
        },
        {
          "comando": "show vlans ?",
          "descricao": "mostra o que pode vir depois de show vlans"
        },
        {
          "comando": "sh int br",
          "descricao": "abreviação de show interfaces brief"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Documentação oficial: AOS-S 16.x Basic Operation Guide (ajuda do CLI). O próprio ? mostra as opções da versão instalada.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "interrogação",
      "completar comando",
      "tab",
      "lista de comandos",
      "abreviar comando"
    ]
  },
  {
    "id": "versao",
    "plataforma": "aruba-os",
    "categoria": "hardware",
    "titulo": "Modelo, versão e tempo ligado",
    "comando": "show system",
    "descricao": "Mostra nome do switch, versão do software, número de série, MAC base, tempo ligado (Up Time) e uso de CPU e memória.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show system",
      "exemplos": [
        {
          "comando": "show version",
          "descricao": "versão do software e de qual imagem (primária/secundária) o switch subiu"
        },
        {
          "comando": "show modules",
          "descricao": "modelo do chassi (ex.: JL253A 2930F-24G-4SFP+) e números de série"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-system). Em alguns firmwares o show system não traz o nome do modelo; por isso o exemplo show modules (AOS-S 16.x Management and Configuration Guide).",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "modelo",
      "número de série",
      "serial",
      "uptime",
      "tempo ligado",
      "show system",
      "informações do switch"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "aruba-os",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show running-config",
    "descricao": "Mostra a configuração que está valendo agora (inclusive o que ainda não foi salvo).",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show running-config",
      "exemplos": [
        {
          "comando": "show config",
          "descricao": "a configuração salva (startup), que volta após reiniciar"
        },
        {
          "comando": "show running-config status",
          "descricao": "diz se há alteração ainda não salva"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-run). O exemplo show running-config status vem do AOS-S 16.x Management and Configuration Guide; se o firmware não aceitar, compare show running-config com show config.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "configuração atual",
      "running-config",
      "ver configuração",
      "show run",
      "config em uso"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "aruba-os",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "show interfaces brief",
    "descricao": "Lista todas as portas com tipo, se está habilitada, se o link está Up ou Down, velocidade e duplex.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show interfaces brief",
      "exemplos": [
        {
          "comando": "show interfaces status",
          "descricao": "(16.x) mostra também nome, VLAN sem tag e VLAN com tag; com várias VLANs com tag aparece \"multi\""
        },
        {
          "comando": "show vlans ports 5 detail",
          "descricao": "todas as VLANs de uma porta"
        }
      ],
      "avisos": [
        "O show interfaces brief não mostra a VLAN; use show interfaces status ou show vlans ports … detail."
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: int-brief). O show interfaces status existe a partir do 16.x; em firmware 15.x pode não existir.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "portas",
      "link",
      "porta up",
      "porta down",
      "velocidade",
      "duplex",
      "show interfaces brief",
      "porta caiu"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "aruba-os",
    "categoria": "errors",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "show interfaces 5",
    "modelo": "show interfaces {{INTERFACE}}",
    "descricao": "Mostra o estado da porta, contadores de bytes e pacotes e os erros (FCS, drops, colisões). Erros que crescem indicam cabo, conector ou duplex com problema.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show interfaces {{INTERFACE}}",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "exemplos": [
        {
          "comando": "clear statistics 5",
          "descricao": "zera os contadores da porta para ver se os erros voltam a subir"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origens: int-cnt e hp-int, que traziam o mesmo comando).",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhe da porta",
      "erros da porta",
      "contadores",
      "crc",
      "fcs",
      "drops",
      "colisões",
      "cabo ruim",
      "show interfaces"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "aruba-os",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "configure\ninterface 5 name \"PC-RECEPCAO\"\nexit",
    "modelo": "configure\ninterface {{INTERFACE}} name \"{{VALUE}}\"\nexit",
    "descricao": "Dá um nome à porta; aparece no show interfaces brief e na configuração.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\ninterface {{INTERFACE}} name \"{{VALUE}}\"\nexit",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        },
        {
          "nome": "VALUE",
          "descricao": "texto (nome da VLAN ou descrição da porta)"
        }
      ],
      "exemplos": [
        {
          "comando": "interface 5 no name",
          "descricao": "apaga o nome (dentro do configure)"
        }
      ],
      "conferir": "show interfaces brief",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: name); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "descrição da porta",
      "nome da porta",
      "etiqueta da porta",
      "identificar porta",
      "name"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "aruba-os",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "configure\ninterface 5 disable\nexit",
    "modelo": "configure\ninterface {{INTERFACE}} disable\nexit",
    "descricao": "Desliga administrativamente a porta (o link cai). Para religar, use interface N enable.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\ninterface {{INTERFACE}} disable\nexit",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "avisos": [
        "O equipamento ligado na porta perde a rede.",
        "Se for a porta por onde você acessa o switch (uplink), você perde o acesso."
      ],
      "conferir": "show interfaces brief (a coluna Enabled fica No)",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: disable); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "desativar porta",
      "bloquear porta",
      "disable",
      "shutdown"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "aruba-os",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "configure\ninterface 5 enable\nexit",
    "modelo": "configure\ninterface {{INTERFACE}} enable\nexit",
    "descricao": "Habilita de novo uma porta que estava desligada.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\ninterface {{INTERFACE}} enable\nexit",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "avisos": [
        "Religar uma porta ligada a outro switch sem STP pode formar laço (loop)."
      ],
      "conferir": "show interfaces brief",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: enable); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ativar porta",
      "habilitar porta",
      "enable",
      "no shutdown"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "aruba-os",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e suas portas",
    "comando": "show vlans",
    "descricao": "Lista todas as VLANs com número, nome e estado. Para ver as portas de uma VLAN, use show vlans <número>.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show vlans",
      "exemplos": [
        {
          "comando": "show vlans 10",
          "descricao": "portas da VLAN 10 e se cada uma é Tagged ou Untagged"
        },
        {
          "comando": "show vlans ports 5 detail",
          "descricao": "todas as VLANs de uma porta"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-vlans); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "show vlans",
      "portas da vlan",
      "quais vlans existem"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "aruba-os",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "configure\nvlan 10 name \"PC-RECEPCAO\"\nexit",
    "modelo": "configure\nvlan {{VLAN}} name \"{{VALUE}}\"\nexit",
    "descricao": "Cria a VLAN (se ainda não existe) e dá o nome.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nvlan {{VLAN}} name \"{{VALUE}}\"\nexit",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "VALUE",
          "descricao": "texto (nome da VLAN ou descrição da porta)"
        }
      ],
      "conferir": "show vlans",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: vlan-create); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "cadastrar vlan"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "aruba-os",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "configure\nvlan 10 untagged 5\nexit",
    "modelo": "configure\nvlan {{VLAN}} untagged {{INTERFACE}}\nexit",
    "descricao": "Põe a porta na VLAN sem tag (untagged), para computador, câmera ou impressora. A porta sai sozinha da VLAN sem tag anterior (cada porta só tem uma VLAN sem tag).",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nvlan {{VLAN}} untagged {{INTERFACE}}\nexit",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "exemplos": [
        {
          "comando": "vlan 10 untagged 1-8",
          "descricao": "várias portas de uma vez (dentro do configure)"
        },
        {
          "comando": "interface 5 untagged vlan 10",
          "descricao": "o mesmo pelo lado da porta (16.x)"
        }
      ],
      "avisos": [
        "O equipamento da porta muda de rede e precisa de IP da VLAN nova.",
        "Não faça isso na porta por onde você gerencia o switch."
      ],
      "conferir": "show vlans ports 5 detail",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: untagged). A forma pelo lado da porta (interface 5 untagged vlan 10) é do AOS-S 16.x Advanced Traffic Management Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "untagged",
      "sem tag",
      "colocar porta na vlan",
      "mudar vlan da porta"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "aruba-os",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com as VLANs permitidas (com tag)",
    "comando": "configure\ninterface 5\ntagged vlan 10,20,30\nexit\nexit",
    "modelo": "configure\ninterface {{INTERFACE}}\ntagged vlan {{VLAN_LIST}}\nexit\nexit",
    "descricao": "No ArubaOS-Switch não existe \"lista de VLANs permitidas\" como no Cisco: o tronco leva cada VLAN em que a porta é membro com tag (tagged). A VLAN sem tag da porta (normalmente a 1) faz o papel de VLAN nativa. Para uplink entre switches.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "interface <porta>\ntagged vlan <lista>",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        },
        {
          "nome": "VLAN_LIST",
          "descricao": "lista de VLANs separadas por vírgula, ou faixa (10-20)"
        }
      ],
      "exemplos": [
        {
          "comando": "vlan 10 tagged 5",
          "descricao": "forma clássica, uma VLAN por vez (vale em todas as versões)"
        },
        {
          "comando": "vlan 10 tagged trk1",
          "descricao": "tronco numa agregação de portas"
        },
        {
          "comando": "no vlan 1 untagged 5",
          "descricao": "tira a VLAN 1 sem tag do tronco (a porta precisa continuar em ao menos uma VLAN)"
        }
      ],
      "avisos": [
        "Crie as VLANs antes (vlan-criar).",
        "Os dois lados do tronco precisam ter as mesmas VLANs com tag e a mesma VLAN sem tag.",
        "O comando só acrescenta; VLANs que já estavam com tag na porta continuam. Para tirar, use no vlan N tagged <porta>.",
        "Mexer no uplink pode derrubar o acesso ao switch."
      ],
      "conferir": "show vlans ports 5 detail",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Documentação oficial: AOS-S 16.x Advanced Traffic Management Guide (contexto de interface: tagged vlan). Dúvida: em 2530/2920 com firmware antigo (15.x) o tagged vlan dentro de interface pode não existir; aí use vlan N tagged <porta>.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "tagged",
      "com tag",
      "802.1q",
      "uplink",
      "vlans permitidas",
      "interligar switches"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "aruba-os",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "configure\nvlan 10 tagged 5\nexit",
    "modelo": "configure\nvlan {{VLAN}} tagged {{INTERFACE}}\nexit",
    "descricao": "Põe a porta na VLAN com tag 802.1Q. As VLANs que já passavam pelo tronco continuam (no ArubaOS-Switch o tagged só acrescenta). Para uma agregação, use trk1, trk2…",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nvlan {{VLAN}} tagged {{INTERFACE}}\nexit",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "exemplos": [
        {
          "comando": "vlan 10 tagged trk1",
          "descricao": "na agregação trk1"
        }
      ],
      "avisos": [
        "Libere a mesma VLAN do outro lado do tronco."
      ],
      "conferir": "show vlans ports 5 detail",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: tagged); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "tagged",
      "vlan nova no uplink",
      "liberar vlan no tronco"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "aruba-os",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "show power-over-ethernet brief",
    "descricao": "Mostra, por porta, se o PoE está ligado, se está entregando energia, a classe e o consumo em watts.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show power-over-ethernet brief",
      "exemplos": [
        {
          "comando": "show power-over-ethernet 5",
          "descricao": "detalhe de uma porta"
        },
        {
          "comando": "show power-over-ethernet",
          "descricao": "orçamento total de PoE do switch"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-poe); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "energia na porta",
      "consumo poe",
      "câmera sem energia",
      "ap sem energia",
      "watts"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "aruba-os",
    "categoria": "poe",
    "titulo": "Reiniciar o PoE de uma porta (religar câmera ou AP)",
    "comando": "configure\nno interface 5 power-over-ethernet\ninterface 5 power-over-ethernet\nexit",
    "modelo": "configure\nno interface {{INTERFACE}} power-over-ethernet\ninterface {{INTERFACE}} power-over-ethernet\nexit",
    "descricao": "Corta e devolve a energia da porta, o que reinicia a câmera, o AP ou o telefone ligado nela. Dê alguns segundos entre as duas linhas.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nno interface {{INTERFACE}} power-over-ethernet\ninterface {{INTERFACE}} power-over-ethernet\nexit",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "avisos": [
        "O equipamento da porta desliga e leva alguns minutos para voltar.",
        "Se só digitar a primeira linha, a porta fica sem energia até alguém religar."
      ],
      "conferir": "show power-over-ethernet brief",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origens: poe-off e poe-on, juntas num só procedimento).",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar poe",
      "resetar poe",
      "religar câmera",
      "reiniciar câmera",
      "reiniciar ap",
      "desligar poe",
      "ligar poe"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "aruba-os",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "show mac-address",
    "descricao": "Lista os MACs aprendidos pelo switch, com a porta e a VLAN.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show mac-address",
      "exemplos": [
        {
          "comando": "show mac-address vlan 10",
          "descricao": "só os MACs da VLAN 10"
        },
        {
          "comando": "show mac-address 5",
          "descricao": "só os MACs da porta 5"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Documentação oficial: AOS-S 16.x Management and Configuration Guide / Advanced Traffic Management Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "endereços mac",
      "mac address table",
      "quem está ligado"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "aruba-os",
    "categoria": "mac",
    "titulo": "Achar a porta de um endereço MAC",
    "comando": "show mac-address 001122-334455",
    "modelo": "show mac-address {{MAC}}",
    "descricao": "Mostra em que porta e VLAN o MAC foi visto. O formato do MAC é xxxxxx-xxxxxx.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show mac-address {{MAC}}",
      "parametros": [
        {
          "nome": "MAC",
          "descricao": "endereço MAC no formato xxxxxx-xxxxxx"
        }
      ],
      "avisos": [
        "Se a porta mostrada for o uplink, o equipamento está em outro switch: repita lá."
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: mac-find); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar mac",
      "em que porta está",
      "procurar equipamento",
      "rastrear mac"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "aruba-os",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "show lldp info remote-device",
    "descricao": "Lista os equipamentos vizinhos (switches, APs, telefones) por porta, com nome e porta do outro lado.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show lldp info remote-device",
      "exemplos": [
        {
          "comando": "show lldp info remote-device 5",
          "descricao": "detalhe do vizinho da porta 5, inclusive o IP de gerência"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-lldp); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "lldp",
      "vizinhos",
      "o que está ligado na porta",
      "descobrir switch vizinho",
      "topologia"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "aruba-os",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "configure\nvlan 10 ip address 192.168.1.10 255.255.255.0\nip default-gateway 192.168.1.1\nexit",
    "modelo": "configure\nvlan {{VLAN}} ip address {{IP}} 255.255.255.0\nip default-gateway {{HOST}}\nexit",
    "descricao": "Dá o IP de gerência ao switch na VLAN escolhida e define o gateway padrão.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nvlan {{VLAN}} ip address {{IP}} 255.255.255.0\nip default-gateway {{HOST}}\nexit",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "IP",
          "descricao": "endereço IP"
        },
        {
          "nome": "HOST",
          "descricao": "endereço do gateway ou do servidor"
        }
      ],
      "exemplos": [
        {
          "comando": "vlan 10 ip address 192.168.1.10/24",
          "descricao": "a mesma coisa com a máscara em /24"
        }
      ],
      "avisos": [
        "IP, máscara ou VLAN errados cortam o acesso remoto: faça pelo console ou tenha outro caminho.",
        "Se o switch tem IP em mais de uma VLAN, confira qual é a de gerência antes."
      ],
      "conferir": "show ip",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: mgmt-ip); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do switch",
      "gateway",
      "default gateway",
      "endereço de gerência",
      "mudar ip do switch"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "aruba-os",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "configure\nhostname \"SW-ANDAR2\"\nexit",
    "modelo": "configure\nhostname \"{{DEVICE}}\"\nexit",
    "descricao": "Define o nome do switch, que aparece no prompt e no LLDP.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nhostname \"{{DEVICE}}\"\nexit",
      "parametros": [
        {
          "nome": "DEVICE",
          "descricao": "nome do equipamento, sem espaços"
        }
      ],
      "conferir": "show system",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hostname); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "renomear switch",
      "identificação"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "aruba-os",
    "categoria": "users",
    "titulo": "Usuário administrador (manager)",
    "comando": "configure\npassword manager user-name admin2\nexit",
    "modelo": "configure\npassword manager user-name {{USERNAME}}\nexit",
    "descricao": "Define o nome e a senha do administrador (manager). O switch pede a senha nova duas vezes.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\npassword manager user-name {{USERNAME}}\nexit",
      "parametros": [
        {
          "nome": "USERNAME",
          "descricao": "nome do usuário"
        }
      ],
      "exemplos": [
        {
          "comando": "password manager user-name admin2 plaintext SENHA_FORTE",
          "descricao": "senha na própria linha (fica no histórico; prefira a forma que pergunta)"
        },
        {
          "comando": "password operator user-name consulta",
          "descricao": "usuário só de consulta (operador)"
        }
      ],
      "avisos": [
        "No ArubaOS-Switch há uma conta manager só: o comando troca o nome e a senha dela.",
        "Anote a senha antes de sair; esquecida, só se recupera no console ou pelo botão de reset."
      ],
      "conferir": "Abra outra sessão e entre com o usuário novo antes de fechar a atual.",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: manager). A forma com plaintext está no AOS-S 16.x Access Security Guide; em firmware 15.x antigo pode não existir.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "senha do switch",
      "usuário administrador",
      "manager",
      "trocar senha",
      "senha admin"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "aruba-os",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "configure\ncrypto key generate ssh\nip ssh\nno telnet-server\nexit",
    "descricao": "Gera a chave do SSH, liga o servidor SSH e desliga o Telnet (que passa a senha sem criptografia).",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\ncrypto key generate ssh\nip ssh\nno telnet-server\nexit",
      "exemplos": [
        {
          "comando": "crypto key generate ssh rsa bits 2048",
          "descricao": "chave RSA de 2048 bits"
        }
      ],
      "avisos": [
        "Quem estiver conectado por Telnet cai. Teste o SSH numa segunda sessão antes de desligar o Telnet."
      ],
      "conferir": "show ip ssh",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: ssh); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ssh",
    "tags": [
      "ssh",
      "ligar ssh",
      "desligar telnet",
      "acesso seguro",
      "telnet",
      "criptografia"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "aruba-os",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "write memory",
    "descricao": "Grava a configuração em uso para ela continuar depois de reiniciar.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "write memory",
      "conferir": "show running-config status (ou compare show running-config com show config)",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: save); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar",
      "write memory",
      "wr mem",
      "salvar"
    ]
  },
  {
    "id": "backup",
    "plataforma": "aruba-os",
    "categoria": "backup",
    "titulo": "Copiar a configuração para um servidor TFTP",
    "comando": "copy running-config tftp 192.168.1.10 sw-andar2.cfg",
    "modelo": "copy running-config tftp {{IP}} {{FILE}}",
    "descricao": "Envia a configuração em uso para o servidor TFTP, como cópia de segurança.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "copy running-config tftp {{IP}} {{FILE}}",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "endereço IP"
        },
        {
          "nome": "FILE",
          "descricao": "nome do arquivo no servidor"
        }
      ],
      "exemplos": [
        {
          "comando": "copy startup-config tftp 192.168.1.10 sw-andar2.cfg",
          "descricao": "a configuração salva, em vez da em uso"
        }
      ],
      "avisos": [
        "O servidor TFTP precisa estar no ar e aceitar gravação; o TFTP não tem senha nem criptografia."
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: tftp); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "cópia da configuração",
      "tftp",
      "exportar configuração",
      "salvar fora"
    ]
  },
  {
    "id": "log",
    "plataforma": "aruba-os",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "show logging -r",
    "descricao": "Mostra o log de eventos com os mais recentes primeiro.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show logging -r",
      "exemplos": [
        {
          "comando": "show logging -a -r",
          "descricao": "inclui os eventos de antes do último reinício"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-log). A opção -a vem do AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "eventos",
      "registro",
      "histórico",
      "show logging",
      "o que aconteceu"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "aruba-os",
    "categoria": "reboot",
    "titulo": "Reiniciar o switch",
    "comando": "reload",
    "descricao": "Reinicia o switch. Se houver alteração não salva, ele pergunta se quer salvar.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "reload",
      "avisos": [
        "Toda a rede que passa pelo switch cai durante o boot (alguns minutos), inclusive PoE."
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: reload); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar",
      "reboot",
      "reload",
      "religar switch"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "aruba-os",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por SNTP (horário de Brasília)",
    "comando": "configure\nsntp server priority 1 192.168.1.10\ntimesync sntp\nsntp unicast\ntime timezone -180\nexit",
    "modelo": "configure\nsntp server priority 1 {{IP}}\ntimesync sntp\nsntp unicast\ntime timezone -180\nexit",
    "descricao": "Usa o servidor SNTP indicado e ajusta o fuso. O fuso vai em minutos: -180 = UTC-3 (Brasília).",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nsntp server priority 1 {{IP}}\ntimesync sntp\nsntp unicast\ntime timezone -180\nexit",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "endereço IP"
        }
      ],
      "avisos": [
        "Em 2026 o Brasil não tem horário de verão; deixe time daylight-time-rule em none."
      ],
      "conferir": "show sntp e show time",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: sntp); o fuso original era de Moscou (180) e virou Brasília (-180).",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "sntp",
      "relógio",
      "hora errada",
      "fuso horário",
      "horário de brasília",
      "sincronizar hora"
    ]
  },
  {
    "id": "sem-paginacao",
    "plataforma": "aruba-os",
    "categoria": "general",
    "titulo": "Desligar a paginação da saída",
    "comando": "no page",
    "descricao": "Tira as pausas \"-- MORE --\" da sessão atual; a saída vem inteira de uma vez, útil para copiar a configuração.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "no page",
      "avisos": [
        "Vale só para a sessão aberta; ao sair e entrar de novo, a paginação volta."
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-nopage); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "sem pausa",
      "more",
      "paginação",
      "saída inteira",
      "no page",
      "copiar saída"
    ]
  },
  {
    "id": "versao-firmware",
    "plataforma": "aruba-os",
    "categoria": "firmware",
    "titulo": "Versão do firmware e imagem de boot",
    "comando": "show version",
    "descricao": "Mostra a versão do software em uso e a imagem (primary/secondary) usada no boot.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show version",
      "exemplos": [
        {
          "comando": "show flash",
          "descricao": "as imagens gravadas na flash primária e secundária e qual é a padrão"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-ver); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "versão do firmware",
      "firmware",
      "imagem",
      "boot",
      "primary",
      "secondary",
      "show version"
    ]
  },
  {
    "id": "zerar-contadores",
    "plataforma": "aruba-os",
    "categoria": "counters",
    "titulo": "Zerar os contadores de uma porta",
    "comando": "clear statistics 5",
    "modelo": "clear statistics {{INTERFACE}}",
    "descricao": "Zera os contadores de tráfego e de erros da porta, para conferir se os erros continuam aparecendo.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "clear statistics {{INTERFACE}}",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "exemplos": [
        {
          "comando": "clear statistics global",
          "descricao": "zera os contadores de todas as portas"
        }
      ],
      "conferir": "show interfaces 5",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: clear-cnt); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "zerar contadores",
      "limpar contadores",
      "clear statistics",
      "resetar erros"
    ]
  },
  {
    "id": "vlan-da-porta",
    "plataforma": "aruba-os",
    "categoria": "access-trunk",
    "titulo": "VLANs de uma porta (com e sem tag)",
    "comando": "show vlans ports 5 detail",
    "modelo": "show vlans ports {{INTERFACE}} detail",
    "descricao": "Mostra em quais VLANs a porta está e se é membro com tag (Tagged) ou sem tag (Untagged).",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show vlans ports {{INTERFACE}} detail",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-vlan-port); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vlan da porta",
      "porta em qual vlan",
      "tagged",
      "untagged",
      "membro da vlan"
    ]
  },
  {
    "id": "vlan-apagar",
    "plataforma": "aruba-os",
    "categoria": "vlan",
    "titulo": "Apagar uma VLAN",
    "comando": "configure\nno vlan 10\nexit",
    "modelo": "configure\nno vlan {{VLAN}}\nexit",
    "descricao": "Apaga a VLAN e tira todas as portas dela.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nno vlan {{VLAN}}\nexit",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        }
      ],
      "avisos": [
        "Os equipamentos dessa VLAN perdem a rede.",
        "Se o IP de gerência do switch estiver nessa VLAN, você perde o acesso."
      ],
      "conferir": "show vlans",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: vlan-delete); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "apagar vlan",
      "excluir vlan",
      "remover vlan",
      "no vlan"
    ]
  },
  {
    "id": "trunk-remover",
    "plataforma": "aruba-os",
    "categoria": "access-trunk",
    "titulo": "Tirar uma VLAN do tronco",
    "comando": "configure\nno vlan 10 tagged 5\nexit",
    "modelo": "configure\nno vlan {{VLAN}} tagged {{INTERFACE}}\nexit",
    "descricao": "Tira a VLAN com tag da porta; as outras continuam.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "configure\nno vlan {{VLAN}} tagged {{INTERFACE}}\nexit",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "avisos": [
        "Tudo o que dependia dessa VLAN do outro lado do tronco perde a rede."
      ],
      "conferir": "show vlans ports 5 detail",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: untag-remove); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan do tronco",
      "remover vlan trunk",
      "no tagged",
      "bloquear vlan no uplink"
    ]
  },
  {
    "id": "mac-da-porta",
    "plataforma": "aruba-os",
    "categoria": "mac",
    "titulo": "MACs de uma porta",
    "comando": "show mac-address 5",
    "modelo": "show mac-address {{INTERFACE}}",
    "descricao": "Mostra quais equipamentos o switch enxerga atrás da porta.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show mac-address {{INTERFACE}}",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta (ex.: 5; em pilha 1/5; agregação trk1)"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: mac-port); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "mac da porta",
      "quem está na porta",
      "equipamentos na porta"
    ]
  },
  {
    "id": "arp",
    "plataforma": "aruba-os",
    "categoria": "arp",
    "titulo": "Tabela ARP",
    "comando": "show arp",
    "descricao": "Mostra a relação IP × MAC que o switch conhece (só onde ele tem IP).",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show arp",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-arp); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "arp",
      "ip e mac",
      "tabela arp",
      "achar ip"
    ]
  },
  {
    "id": "agregacao-ver",
    "plataforma": "aruba-os",
    "categoria": "lacp",
    "titulo": "Ver as agregações de portas (trunk)",
    "comando": "show trunks",
    "descricao": "Mostra as portas de cada grupo trk e o tipo (LACP ou Trunk estático). Atenção: no ArubaOS-Switch \"trunk\" é agregação de portas, não porta 802.1Q.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show trunks",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-trunks); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "agregação",
      "trk",
      "port-channel",
      "lag",
      "show trunks",
      "link agregado"
    ]
  },
  {
    "id": "lacp-ver",
    "plataforma": "aruba-os",
    "categoria": "lacp",
    "titulo": "Estado do LACP",
    "comando": "show lacp",
    "descricao": "Mostra o LACP por porta: se está ativo, o parceiro e o estado da negociação.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show lacp",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-lacp); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "lacp",
      "estado lacp",
      "agregação",
      "parceiro lacp"
    ]
  },
  {
    "id": "lacp-criar",
    "plataforma": "aruba-os",
    "categoria": "lacp",
    "titulo": "Agregar portas com LACP",
    "comando": "configure\ntrunk 23-24 trk1 lacp\nexit",
    "modelo": "configure\ntrunk 23-24 trk{{PORT_CHANNEL}} lacp\nexit",
    "descricao": "Junta as portas 23 e 24 no grupo trk1 com LACP. Depois, as VLANs são configuradas no trk1 (vlan 10 tagged trk1). O outro lado também precisa estar em LACP.",
    "detalhes": {
      "onde": "Começa no modo gerente (SW-ANDAR2#); a primeira linha entra na configuração (SW-ANDAR2(config)#) e o exit volta.",
      "sintaxe": "trunk <portas> trk<N> lacp",
      "parametros": [
        {
          "nome": "PORT_CHANNEL",
          "descricao": "número do grupo de agregação"
        }
      ],
      "avisos": [
        "As portas perdem a configuração de VLAN própria e passam a seguir a do trk.",
        "Agregação mal feita pode formar laço ou derrubar o uplink: configure os dois lados na mesma janela."
      ],
      "conferir": "show trunks",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: lacp); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "lacp",
      "agregar portas",
      "link agregado",
      "trk1",
      "port-channel",
      "lag",
      "dobrar banda"
    ]
  },
  {
    "id": "stp",
    "plataforma": "aruba-os",
    "categoria": "stp",
    "titulo": "Spanning Tree",
    "comando": "show spanning-tree",
    "descricao": "Mostra a ponte raiz e o estado de cada porta (encaminhando ou bloqueada).",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show spanning-tree",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: hp-stp); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "spanning tree",
      "stp",
      "laço",
      "loop",
      "porta bloqueada",
      "raiz"
    ]
  },
  {
    "id": "relogio",
    "plataforma": "aruba-os",
    "categoria": "ntp",
    "titulo": "Data e hora do switch",
    "comando": "show time",
    "descricao": "Mostra a data e a hora atuais do switch.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show time",
      "exemplos": [
        {
          "comando": "show sntp",
          "descricao": "servidor SNTP em uso e se sincronizou"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: time); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "hora",
      "data",
      "relógio",
      "show time"
    ]
  },
  {
    "id": "cpu",
    "plataforma": "aruba-os",
    "categoria": "hardware",
    "titulo": "Uso do processador",
    "comando": "show cpu",
    "descricao": "Mostra a média de uso da CPU. CPU alta constante pode indicar laço na rede.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "show cpu",
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: cpu); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "processador",
      "switch lento",
      "uso de cpu"
    ]
  },
  {
    "id": "ping",
    "plataforma": "aruba-os",
    "categoria": "other",
    "titulo": "Ping a partir do switch",
    "comando": "ping 192.168.1.10",
    "modelo": "ping {{IP}}",
    "descricao": "Testa se o switch alcança um endereço.",
    "detalhes": {
      "onde": "No modo gerente (prompt SW-ANDAR2#), logo após entrar como manager. Também funciona dentro do configure.",
      "sintaxe": "ping {{IP}}",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "endereço IP"
        }
      ],
      "compatibilidade": "ArubaOS-Switch (AOS-S) 16.x e ProCurve 15.x/16.x: 2530, 2540, 2920, 2930F, 2930M, 3810M, 5400R. Em pilha (VSF/backplane) a porta leva o membro na frente (1/5); nos modulares, a letra do slot (A5).",
      "premissa": "Traduzido do NetAdminDesk (origem: ping); sintaxe de acordo com o AOS-S 16.x Management and Configuration Guide.",
      "documentacao": "HPE Aruba: AOS-S 16.11 Management and Configuration Guide e Advanced Traffic Management Guide (2930F/2930M) — https://arubanetworking.hpe.com/techdocs/AOS-Switch/16.11/Aruba%202930F%262930M%20Advanced%20Traffic%20Management%20Guide%20for%20AOS-S%2016.11.pdf"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "ping",
      "testar conexão",
      "alcança",
      "rede fora"
    ]
  },
  {
    "id": "modos",
    "plataforma": "aruba-cx",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "configure terminal",
    "descricao": "Depois do login o prompt é SW-ANDAR2#. configure terminal (ou config) entra na configuração (SW-ANDAR2(config)#); dentro de uma porta o prompt vira SW-ANDAR2(config-if)#. exit volta um nível e end volta direto ao SW-ANDAR2#.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "configure terminal",
      "exemplos": [
        {
          "comando": "interface 1/1/5",
          "descricao": "entra na porta: SW-ANDAR2(config-if)#"
        },
        {
          "comando": "exit",
          "descricao": "volta um nível"
        },
        {
          "comando": "end",
          "descricao": "volta ao modo privilegiado"
        }
      ],
      "conferir": "O prompt muda para SW-ANDAR2(config)#.",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "entrar na configuração",
      "configure terminal",
      "conf t",
      "sair",
      "exit",
      "end",
      "prompt"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "aruba-cx",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos (? e Tab)",
    "comando": "show ?",
    "descricao": "? lista o que pode vir naquele ponto; Tab completa a palavra. A saída pode ser filtrada com | include.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show ?",
      "exemplos": [
        {
          "comando": "?",
          "descricao": "lista os comandos do modo atual"
        },
        {
          "comando": "show vlan ?",
          "descricao": "o que pode vir depois de show vlan"
        },
        {
          "comando": "show running-config | include vlan",
          "descricao": "só as linhas com \"vlan\""
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "interrogação",
      "completar comando",
      "tab",
      "filtrar saída",
      "include"
    ]
  },
  {
    "id": "versao",
    "plataforma": "aruba-cx",
    "categoria": "hardware",
    "titulo": "Modelo, versão e tempo ligado",
    "comando": "show system",
    "descricao": "Mostra nome, modelo (Product Name), número de série, versão do AOS-CX, tempo ligado (Up Time) e uso de CPU e memória.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show system",
      "exemplos": [
        {
          "comando": "show version",
          "descricao": "versão e build do AOS-CX"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "modelo",
      "número de série",
      "serial",
      "uptime",
      "tempo ligado",
      "show system"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "aruba-cx",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show running-config",
    "descricao": "Mostra a configuração que está valendo agora (inclusive o que ainda não foi salvo).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show running-config",
      "exemplos": [
        {
          "comando": "show running-config interface 1/1/5",
          "descricao": "só a configuração de uma porta"
        },
        {
          "comando": "show startup-config",
          "descricao": "a configuração salva, que volta após reiniciar"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "configuração atual",
      "running-config",
      "ver configuração",
      "show run"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "aruba-cx",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "show interface brief",
    "descricao": "Lista todas as portas com VLAN nativa, modo (access, trunk ou routed), se está habilitada, estado do link, motivo, velocidade e descrição.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show interface brief",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "portas",
      "link",
      "porta up",
      "porta down",
      "velocidade",
      "show interface brief",
      "porta caiu"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "aruba-cx",
    "categoria": "errors",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "show interface 1/1/5",
    "modelo": "show interface {{INTERFACE}}",
    "descricao": "Mostra estado, velocidade, VLAN e contadores da porta, inclusive erros (CRC, drops, colisões).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show interface {{INTERFACE}}",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhe da porta",
      "erros da porta",
      "contadores",
      "crc",
      "drops",
      "cabo ruim",
      "show interface"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "aruba-cx",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "configure terminal\ninterface 1/1/5\ndescription PC-RECEPCAO\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\ndescription {{VALUE}}\nend",
    "descricao": "Dá um nome à porta; aparece no show interface brief.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\ndescription {{VALUE}}\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        },
        {
          "nome": "VALUE",
          "descricao": "texto (nome da VLAN ou descrição da porta)"
        }
      ],
      "exemplos": [
        {
          "comando": "no description",
          "descricao": "apaga a descrição (dentro da interface)"
        }
      ],
      "conferir": "show interface brief",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "descrição da porta",
      "nome da porta",
      "etiqueta da porta",
      "description"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "aruba-cx",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "configure terminal\ninterface 1/1/5\nshutdown\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nshutdown\nend",
    "descricao": "Desliga administrativamente a porta (o link cai).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nshutdown\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        }
      ],
      "avisos": [
        "O equipamento ligado na porta perde a rede.",
        "Se for a porta por onde você acessa o switch, você perde o acesso."
      ],
      "conferir": "show interface brief",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "desativar porta",
      "bloquear porta",
      "shutdown"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "aruba-cx",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "configure terminal\ninterface 1/1/5\nno shutdown\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nno shutdown\nend",
    "descricao": "Habilita de novo a porta.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nno shutdown\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        }
      ],
      "avisos": [
        "Religar uma porta ligada a outro switch sem STP pode formar laço (loop)."
      ],
      "conferir": "show interface brief",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ativar porta",
      "habilitar porta",
      "no shutdown"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "aruba-cx",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e suas portas",
    "comando": "show vlan",
    "descricao": "Lista as VLANs com número, nome, estado e as portas de cada uma.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show vlan",
      "exemplos": [
        {
          "comando": "show vlan 10",
          "descricao": "só a VLAN 10"
        },
        {
          "comando": "show vlan port 1/1/5",
          "descricao": "as VLANs de uma porta"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "show vlan",
      "portas da vlan"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "aruba-cx",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "configure terminal\nvlan 10\nname PC-RECEPCAO\nend",
    "modelo": "configure terminal\nvlan {{VLAN}}\nname {{VALUE}}\nend",
    "descricao": "Cria a VLAN (se ainda não existe) e dá o nome.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\nvlan {{VLAN}}\nname {{VALUE}}\nend",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "VALUE",
          "descricao": "texto (nome da VLAN ou descrição da porta)"
        }
      ],
      "conferir": "show vlan 10",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "cadastrar vlan"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "aruba-cx",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "configure terminal\ninterface 1/1/5\nvlan access 10\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nvlan access {{VLAN}}\nend",
    "descricao": "Põe a porta em modo acesso na VLAN, sem tag, para computador, câmera ou impressora.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nvlan access {{VLAN}}\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        },
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        }
      ],
      "exemplos": [
        {
          "comando": "interface 1/1/1-1/1/8",
          "descricao": "várias portas de uma vez; depois vlan access 10"
        }
      ],
      "avisos": [
        "A VLAN precisa existir (vlan-criar).",
        "Se a porta era tronco, ela deixa de levar as outras VLANs.",
        "Nos 8100/8320/8325/8360/8400 as portas vêm roteadas (routing) e desligadas: antes, na interface, use no routing e no shutdown."
      ],
      "conferir": "show vlan port 1/1/5",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "vlan access",
      "untagged",
      "sem tag",
      "colocar porta na vlan",
      "mudar vlan da porta"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "aruba-cx",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com as VLANs permitidas (com tag)",
    "comando": "configure terminal\ninterface 1/1/5\nvlan trunk native 1\nvlan trunk allowed 10,20,30\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nvlan trunk native 1\nvlan trunk allowed {{VLAN_LIST}}\nend",
    "descricao": "Transforma a porta em tronco 802.1Q: a VLAN nativa (sem tag) e a lista de VLANs que passam com tag. Para uplink entre switches e APs.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nvlan trunk native 1\nvlan trunk allowed {{VLAN_LIST}}\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        },
        {
          "nome": "VLAN_LIST",
          "descricao": "lista de VLANs separadas por vírgula, ou faixa (10-20)"
        }
      ],
      "exemplos": [
        {
          "comando": "vlan trunk allowed all",
          "descricao": "deixa passar todas as VLANs"
        },
        {
          "comando": "vlan trunk native 99",
          "descricao": "VLAN nativa diferente da 1 (tem de ser igual do outro lado)"
        }
      ],
      "avisos": [
        "Ao definir a nativa, o switch passa a permitir todas as VLANs; o vlan trunk allowed com a lista restringe.",
        "Se a VLAN nativa também precisa passar, inclua-a na lista; confira com show vlan port.",
        "Os dois lados precisam ter a mesma nativa e as mesmas VLANs.",
        "Mexer no uplink pode derrubar o acesso ao switch.",
        "Nos 8100/8320/8325/8360/8400 as portas vêm roteadas (routing) e desligadas: antes, na interface, use no routing e no shutdown."
      ],
      "conferir": "show vlan port 1/1/5",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.16 Layer-2 Bridging Guide (vlan trunk native / vlan trunk allowed). Dúvida: se a nativa precisa constar na lista allowed varia na prática; confira no show vlan port.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "vlan trunk allowed",
      "vlan trunk native",
      "com tag",
      "802.1q",
      "uplink",
      "vlans permitidas"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "aruba-cx",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "configure terminal\ninterface 1/1/5\nvlan trunk allowed 10\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nvlan trunk allowed {{VLAN}}\nend",
    "descricao": "No AOS-CX o vlan trunk allowed acrescenta à lista que já existe (diferente do Cisco): as VLANs que já passavam continuam.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nvlan trunk allowed {{VLAN}}\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        },
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        }
      ],
      "avisos": [
        "Antes, olhe show running-config interface 1/1/5: se o tronco estiver em allowed all (todas), esse comando troca \"todas\" por só a VLAN indicada e as outras param. Nesse caso não precisa acrescentar nada.",
        "Numa porta de acesso, o comando a transforma em tronco e ela perde a VLAN de acesso.",
        "Libere a mesma VLAN do outro lado do tronco."
      ],
      "conferir": "show vlan port 1/1/5",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.16 Layer-2 Bridging Guide; o acréscimo sem apagar as outras é confirmado pela comunidade HPE (Airheads). Dúvida: o efeito sobre um tronco em allowed all — confira no equipamento.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "vlan trunk allowed",
      "vlan nova no uplink",
      "liberar vlan no tronco"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "aruba-cx",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "show power-over-ethernet",
    "descricao": "Mostra o orçamento de PoE do switch e, por porta, se está entregando energia, a classe e o consumo.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show power-over-ethernet",
      "exemplos": [
        {
          "comando": "show power-over-ethernet brief",
          "descricao": "uma linha por porta"
        },
        {
          "comando": "show power-over-ethernet 1/1/5",
          "descricao": "detalhe de uma porta"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.14 Monitoring Guide (6200) e CLI Guide 6000/6100 e 6300/6400 (show power-over-ethernet).",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "energia na porta",
      "consumo poe",
      "câmera sem energia",
      "ap sem energia",
      "watts"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "aruba-cx",
    "categoria": "poe",
    "titulo": "Reiniciar o PoE de uma porta (religar câmera ou AP)",
    "comando": "configure terminal\ninterface 1/1/5\nno power-over-ethernet\npower-over-ethernet\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nno power-over-ethernet\npower-over-ethernet\nend",
    "descricao": "Corta e devolve a energia da porta, o que reinicia a câmera, o AP ou o telefone ligado nela. Dê alguns segundos entre as duas linhas.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nno power-over-ethernet\npower-over-ethernet\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        }
      ],
      "avisos": [
        "O equipamento da porta desliga e leva alguns minutos para voltar.",
        "Se só digitar no power-over-ethernet, a porta fica sem energia até alguém religar."
      ],
      "conferir": "show power-over-ethernet 1/1/5",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x CLI Guide, comando power-over-ethernet no contexto da interface (o no desliga). Dúvida: o guia não traz um comando próprio de \"reset\"; por isso desligar e religar.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar poe",
      "resetar poe",
      "religar câmera",
      "reiniciar câmera",
      "reiniciar ap",
      "desligar poe",
      "ligar poe"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "aruba-cx",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "show mac-address-table",
    "descricao": "Lista os MACs aprendidos, com VLAN e porta.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show mac-address-table",
      "exemplos": [
        {
          "comando": "show mac-address-table vlan 10",
          "descricao": "só os MACs da VLAN 10"
        },
        {
          "comando": "show mac-address-table port 1/1/5",
          "descricao": "só os MACs da porta 1/1/5"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Layer-2 Bridging Guide (show mac-address-table). Dúvida: o filtro por porta é port em umas versões; se não aceitar, use show mac-address-table | include 1/1/5.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "endereços mac",
      "mac address table",
      "quem está ligado"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "aruba-cx",
    "categoria": "mac",
    "titulo": "Achar a porta de um endereço MAC",
    "comando": "show mac-address-table address 00:11:22:33:44:55",
    "modelo": "show mac-address-table address {{MAC}}",
    "descricao": "Mostra em que porta e VLAN o MAC foi visto. No AOS-CX o MAC vai no formato xx:xx:xx:xx:xx:xx.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show mac-address-table address {{MAC}}",
      "parametros": [
        {
          "nome": "MAC",
          "descricao": "endereço MAC no formato xx:xx:xx:xx:xx:xx"
        }
      ],
      "avisos": [
        "Se a porta mostrada for o uplink, o equipamento está em outro switch: repita lá."
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar mac",
      "em que porta está",
      "procurar equipamento",
      "rastrear mac"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "aruba-cx",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "show lldp neighbor-info",
    "descricao": "Lista os equipamentos vizinhos por porta, com nome e porta do outro lado.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show lldp neighbor-info",
      "exemplos": [
        {
          "comando": "show lldp neighbor-info 1/1/5",
          "descricao": "detalhe do vizinho da porta, inclusive o IP de gerência"
        },
        {
          "comando": "show lldp neighbor-info detail",
          "descricao": "detalhe de todos os vizinhos"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "lldp",
      "vizinhos",
      "o que está ligado na porta",
      "descobrir switch vizinho",
      "topologia"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "aruba-cx",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "configure terminal\ninterface vlan 10\nip address 192.168.1.10/24\nexit\nip route 0.0.0.0/0 192.168.1.1\nend",
    "modelo": "configure terminal\ninterface vlan {{VLAN}}\nip address {{IP}}/24\nexit\nip route 0.0.0.0/0 {{HOST}}\nend",
    "descricao": "Dá o IP de gerência ao switch numa VLAN (pela rede comum) e cria a rota padrão para o gateway.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface vlan {{VLAN}}\nip address {{IP}}/24\nexit\nip route 0.0.0.0/0 {{HOST}}\nend",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        },
        {
          "nome": "IP",
          "descricao": "endereço IP"
        },
        {
          "nome": "HOST",
          "descricao": "endereço do gateway ou do servidor"
        }
      ],
      "exemplos": [
        {
          "comando": "interface mgmt",
          "descricao": "porta de gerência dedicada (OOBM), quando o modelo tem; dentro dela: ip static 192.168.1.10/24 e default-gateway 192.168.1.1"
        },
        {
          "comando": "show ip interface brief",
          "descricao": "confere os IPs do switch"
        }
      ],
      "avisos": [
        "IP, máscara ou VLAN errados cortam o acesso remoto: faça pelo console ou tenha outro caminho.",
        "A porta mgmt fica na VRF mgmt; a interface vlan fica na VRF default. SSH, NTP e cópias precisam usar a VRF certa.",
        "Nem todo modelo tem porta de gerência dedicada."
      ],
      "conferir": "show ip interface brief",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide (interface vlan / interface mgmt, ip static, default-gateway).",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do switch",
      "gateway",
      "rota padrão",
      "interface vlan",
      "mudar ip do switch",
      "oobm",
      "mgmt"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "aruba-cx",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "configure terminal\nhostname SW-ANDAR2\nend",
    "modelo": "configure terminal\nhostname {{DEVICE}}\nend",
    "descricao": "Define o nome do switch, que aparece no prompt e no LLDP.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\nhostname {{DEVICE}}\nend",
      "parametros": [
        {
          "nome": "DEVICE",
          "descricao": "nome do equipamento, sem espaços"
        }
      ],
      "conferir": "show system",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "renomear switch",
      "identificação"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "aruba-cx",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "configure terminal\nuser admin2 group administrators password plaintext SENHA_FORTE\nend",
    "modelo": "configure terminal\nuser {{USERNAME}} group administrators password plaintext {{PASSWORD}}\nend",
    "descricao": "Cria um usuário local no grupo administrators (acesso total).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "user <nome> group {administrators | operators | auditors} password [plaintext <senha>]",
      "parametros": [
        {
          "nome": "USERNAME",
          "descricao": "nome do usuário"
        },
        {
          "nome": "PASSWORD",
          "descricao": "senha"
        }
      ],
      "exemplos": [
        {
          "comando": "user admin2 group administrators password",
          "descricao": "sem plaintext: o switch pergunta a senha e ela não fica no histórico"
        },
        {
          "comando": "user consulta group operators password",
          "descricao": "usuário só de consulta"
        }
      ],
      "avisos": [
        "Com plaintext a senha fica no histórico da sessão; prefira a forma que pergunta.",
        "Entre com o usuário novo numa segunda sessão antes de mexer no admin."
      ],
      "conferir": "show user-list",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Security Guide (user … group … password [plaintext]); confirmado pelo CIS Benchmark do AOS-CX.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "senha do switch",
      "usuário administrador",
      "administrators",
      "trocar senha",
      "senha admin"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "aruba-cx",
    "categoria": "security",
    "titulo": "Ligar o SSH",
    "comando": "configure terminal\nssh server vrf default\nend",
    "descricao": "Liga o servidor SSH na VRF default (acesso pelas portas comuns). Pela porta de gerência, use a VRF mgmt (já vem ligada de fábrica).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\nssh server vrf default\nend",
      "exemplos": [
        {
          "comando": "ssh server vrf mgmt",
          "descricao": "SSH pela porta de gerência dedicada"
        }
      ],
      "avisos": [
        "O AOS-CX não traz servidor Telnet: não há o que desligar. Se aparecer algo de telnet no show running-config, confira a versão."
      ],
      "conferir": "show ssh server all-vrfs",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Security Guide (ssh server vrf). Dúvida: o nome do comando de conferência pode variar; se show ssh server all-vrfs não existir, use show running-config | include ssh.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "ssh",
    "tags": [
      "ssh",
      "ligar ssh",
      "acesso seguro",
      "telnet",
      "acesso remoto"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "aruba-cx",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "write memory",
    "descricao": "Grava a configuração em uso na startup-config, para ela continuar depois de reiniciar.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "write memory",
      "exemplos": [
        {
          "comando": "copy running-config startup-config",
          "descricao": "a mesma coisa, forma longa"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar",
      "write memory",
      "wr mem",
      "salvar"
    ]
  },
  {
    "id": "backup",
    "plataforma": "aruba-cx",
    "categoria": "backup",
    "titulo": "Copiar a configuração para um servidor TFTP",
    "comando": "copy running-config tftp://192.168.1.10/sw-andar2.cfg cli vrf default",
    "modelo": "copy running-config tftp://{{IP}}/{{FILE}} cli vrf default",
    "descricao": "Envia a configuração em uso, em texto (cli), para o servidor TFTP, saindo pela VRF default.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "copy {running-config | startup-config} <URL> {cli | json} [vrf <VRF>]",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "endereço IP"
        },
        {
          "nome": "FILE",
          "descricao": "nome do arquivo no servidor"
        }
      ],
      "exemplos": [
        {
          "comando": "copy running-config tftp://192.168.1.10/sw-andar2.cfg cli vrf mgmt",
          "descricao": "saindo pela porta de gerência"
        },
        {
          "comando": "copy startup-config tftp://192.168.1.10/sw-andar2.cfg cli vrf default",
          "descricao": "a configuração salva"
        }
      ],
      "avisos": [
        "Use a VRF por onde o servidor é alcançado (mgmt ou default); errar a VRF dá timeout.",
        "O servidor TFTP precisa estar no ar e aceitar gravação; o TFTP não tem senha nem criptografia."
      ],
      "conferir": "show events -r (a linha \"Copying configs from: running-config\")",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide (copy running-config <REMOTE-URL> {cli|json} [vrf]). Dúvida: em algumas versões o cli é opcional.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "cópia da configuração",
      "tftp",
      "exportar configuração",
      "salvar fora"
    ]
  },
  {
    "id": "log",
    "plataforma": "aruba-cx",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "show events -r",
    "descricao": "Mostra o log de eventos com os mais recentes primeiro.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show events -r",
      "exemplos": [
        {
          "comando": "show logging -r",
          "descricao": "o log do sistema (syslog local), mais recentes primeiro"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Diagnostics and Supportability Guide (show events, show logging).",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "eventos",
      "registro",
      "histórico",
      "show events",
      "o que aconteceu"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "aruba-cx",
    "categoria": "reboot",
    "titulo": "Reiniciar o switch",
    "comando": "boot system",
    "descricao": "Reinicia o switch com a imagem padrão. Se houver alteração não salva, ele pergunta se quer salvar.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "boot system",
      "exemplos": [
        {
          "comando": "boot system primary",
          "descricao": "reinicia pela imagem primária"
        },
        {
          "comando": "boot system secondary",
          "descricao": "reinicia pela imagem secundária"
        }
      ],
      "avisos": [
        "Toda a rede que passa pelo switch cai durante o boot (alguns minutos), inclusive PoE.",
        "No AOS-CX não existe reload; o comando é boot system."
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar",
      "reboot",
      "reload",
      "boot system",
      "religar switch"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "aruba-cx",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP (horário de Brasília)",
    "comando": "configure terminal\nntp server 192.168.1.10 iburst\nntp enable\nclock timezone america/sao_paulo\nend",
    "modelo": "configure terminal\nntp server {{IP}} iburst\nntp enable\nclock timezone america/sao_paulo\nend",
    "descricao": "Usa o servidor NTP indicado, liga o cliente NTP e ajusta o fuso para Brasília.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\nntp server {{IP}} iburst\nntp enable\nclock timezone america/sao_paulo\nend",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "endereço IP"
        }
      ],
      "exemplos": [
        {
          "comando": "ntp vrf mgmt",
          "descricao": "se o servidor NTP é alcançado pela porta de gerência (o padrão é a VRF default)"
        },
        {
          "comando": "clock timezone ?",
          "descricao": "lista os nomes de fuso aceitos"
        }
      ],
      "conferir": "show ntp status e show clock",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.17 Fundamentals Guide (ntp server, ntp enable, ntp vrf, clock timezone). Dúvida: o nome exato do fuso (america/sao_paulo); confira com clock timezone ?.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "relógio",
      "hora errada",
      "fuso horário",
      "horário de brasília",
      "sincronizar hora",
      "clock timezone"
    ]
  },
  {
    "id": "versao-firmware",
    "plataforma": "aruba-cx",
    "categoria": "firmware",
    "titulo": "Versão do firmware e imagens",
    "comando": "show version",
    "descricao": "Mostra a versão do AOS-CX em uso e de qual imagem (primary/secondary) o switch subiu.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show version",
      "exemplos": [
        {
          "comando": "show images",
          "descricao": "as versões gravadas nas imagens primary e secondary"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "versão do firmware",
      "firmware",
      "imagem",
      "primary",
      "secondary",
      "show version"
    ]
  },
  {
    "id": "vlan-da-porta",
    "plataforma": "aruba-cx",
    "categoria": "access-trunk",
    "titulo": "VLANs de uma porta",
    "comando": "show vlan port 1/1/5",
    "modelo": "show vlan port {{INTERFACE}}",
    "descricao": "Mostra as VLANs da porta e se cada uma passa com ou sem tag (nativa).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show vlan port {{INTERFACE}}",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        }
      ],
      "exemplos": [
        {
          "comando": "show running-config interface 1/1/5",
          "descricao": "as linhas vlan access / vlan trunk da porta"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vlan da porta",
      "porta em qual vlan",
      "tagged",
      "untagged",
      "nativa"
    ]
  },
  {
    "id": "vlan-apagar",
    "plataforma": "aruba-cx",
    "categoria": "vlan",
    "titulo": "Apagar uma VLAN",
    "comando": "configure terminal\nno vlan 10\nend",
    "modelo": "configure terminal\nno vlan {{VLAN}}\nend",
    "descricao": "Apaga a VLAN.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\nno vlan {{VLAN}}\nend",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        }
      ],
      "avisos": [
        "Os equipamentos dessa VLAN perdem a rede.",
        "Se o IP de gerência (interface vlan) estiver nela, você perde o acesso."
      ],
      "conferir": "show vlan",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "apagar vlan",
      "excluir vlan",
      "remover vlan",
      "no vlan"
    ]
  },
  {
    "id": "trunk-remover",
    "plataforma": "aruba-cx",
    "categoria": "access-trunk",
    "titulo": "Tirar uma VLAN do tronco",
    "comando": "configure terminal\ninterface 1/1/5\nno vlan trunk allowed 10\nend",
    "modelo": "configure terminal\ninterface {{INTERFACE}}\nno vlan trunk allowed {{VLAN}}\nend",
    "descricao": "Tira só a VLAN indicada da lista do tronco; as outras continuam.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface {{INTERFACE}}\nno vlan trunk allowed {{VLAN}}\nend",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "porta no formato membro/slot/porta (ex.: 1/1/5; agregação lag 1)"
        },
        {
          "nome": "VLAN",
          "descricao": "número da VLAN (1 a 4094)"
        }
      ],
      "avisos": [
        "Tudo o que dependia dessa VLAN do outro lado do tronco perde a rede."
      ],
      "conferir": "show vlan port 1/1/5",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan do tronco",
      "remover vlan trunk",
      "no vlan trunk allowed",
      "bloquear vlan no uplink"
    ]
  },
  {
    "id": "arp",
    "plataforma": "aruba-cx",
    "categoria": "arp",
    "titulo": "Tabela ARP",
    "comando": "show arp",
    "descricao": "Mostra a relação IP × MAC que o switch conhece (nas VLANs em que ele tem IP).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show arp",
      "exemplos": [
        {
          "comando": "show arp vrf mgmt",
          "descricao": "a tabela da porta de gerência (VRF mgmt)"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "arp",
      "ip e mac",
      "tabela arp",
      "achar ip"
    ]
  },
  {
    "id": "lacp-ver",
    "plataforma": "aruba-cx",
    "categoria": "lacp",
    "titulo": "Estado das agregações (LAG/LACP)",
    "comando": "show lacp interfaces",
    "descricao": "Mostra as portas de cada LAG e o estado da negociação LACP com o parceiro.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show lacp interfaces",
      "exemplos": [
        {
          "comando": "show lacp aggregates",
          "descricao": "resumo de cada LAG"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Link Aggregation Guide. Dúvida: show lacp aggregates pode não existir em versões antigas.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "lacp",
      "lag",
      "agregação",
      "port-channel",
      "link agregado"
    ]
  },
  {
    "id": "lacp-criar",
    "plataforma": "aruba-cx",
    "categoria": "lacp",
    "titulo": "Agregar portas com LACP (LAG)",
    "comando": "configure terminal\ninterface lag 1\nno shutdown\nlacp mode active\nexit\ninterface 1/1/23-1/1/24\nlag 1\nend",
    "modelo": "configure terminal\ninterface lag {{PORT_CHANNEL}}\nno shutdown\nlacp mode active\nexit\ninterface 1/1/23-1/1/24\nlag {{PORT_CHANNEL}}\nend",
    "descricao": "Cria o LAG 1 com LACP ativo e põe as portas 1/1/23 e 1/1/24 nele. As VLANs depois são configuradas na interface lag 1 (vlan trunk …).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (SW-ANDAR2#); configure terminal entra na configuração (SW-ANDAR2(config)#), interface entra na porta (SW-ANDAR2(config-if)#) e end volta ao início.",
      "sintaxe": "configure terminal\ninterface lag {{PORT_CHANNEL}}\nno shutdown\nlacp mode active\nexit\ninterface 1/1/23-1/1/24\nlag {{PORT_CHANNEL}}\nend",
      "parametros": [
        {
          "nome": "PORT_CHANNEL",
          "descricao": "número do grupo de agregação"
        }
      ],
      "avisos": [
        "Configure os dois lados na mesma janela: LAG pela metade pode formar laço ou derrubar o uplink.",
        "As VLANs das portas físicas deixam de valer; o que vale é a configuração da interface lag."
      ],
      "conferir": "show lacp interfaces",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Link Aggregation Guide (interface lag, lacp mode active, lag N na porta física).",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "lacp",
      "lag",
      "agregar portas",
      "link agregado",
      "port-channel",
      "dobrar banda"
    ]
  },
  {
    "id": "stp",
    "plataforma": "aruba-cx",
    "categoria": "stp",
    "titulo": "Spanning Tree",
    "comando": "show spanning-tree",
    "descricao": "Mostra a ponte raiz e o estado de cada porta (encaminhando ou bloqueada).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show spanning-tree",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "spanning tree",
      "stp",
      "mstp",
      "laço",
      "loop",
      "porta bloqueada"
    ]
  },
  {
    "id": "relogio",
    "plataforma": "aruba-cx",
    "categoria": "ntp",
    "titulo": "Data e hora do switch",
    "comando": "show clock",
    "descricao": "Mostra a data, a hora e o fuso atuais.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show clock",
      "exemplos": [
        {
          "comando": "show ntp servers",
          "descricao": "servidores NTP e se sincronizou"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "hora",
      "data",
      "relógio",
      "show clock"
    ]
  },
  {
    "id": "cpu",
    "plataforma": "aruba-cx",
    "categoria": "hardware",
    "titulo": "Uso de CPU e memória",
    "comando": "show system resource-utilization",
    "descricao": "Mostra o uso de CPU e memória do switch e dos processos.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "show system resource-utilization",
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Diagnostics and Supportability Guide. O show system também traz CPU e memória.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "processador",
      "memória",
      "switch lento",
      "uso de cpu"
    ]
  },
  {
    "id": "ping",
    "plataforma": "aruba-cx",
    "categoria": "other",
    "titulo": "Ping a partir do switch",
    "comando": "ping 192.168.1.10",
    "modelo": "ping {{IP}}",
    "descricao": "Testa se o switch alcança um endereço (pela VRF default).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt SW-ANDAR2#), logo após entrar com um usuário do grupo administrators.",
      "sintaxe": "ping {{IP}}",
      "parametros": [
        {
          "nome": "IP",
          "descricao": "endereço IP"
        }
      ],
      "exemplos": [
        {
          "comando": "ping 192.168.1.10 vrf mgmt",
          "descricao": "pela porta de gerência"
        }
      ],
      "compatibilidade": "AOS-CX 10.x: 6000, 6100, 6200F/M, 6300F/M, 6400, 8100, 8320, 8325, 8360, 8400. Em pilha VSF o primeiro número da porta é o membro (2/1/5).",
      "premissa": "Documentação oficial: AOS-CX 10.x Fundamentals Guide / Layer-2 Bridging Guide.",
      "documentacao": "HPE Aruba: AOS-CX 10.14–10.16 Fundamentals Guide, Layer-2 Bridging Guide e Command-Line Interface Guide (por série) — https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/l2_bridging_6300-6400.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/PDF/l2_bridging_4100i-6000-6100-6200.pdf ; https://arubanetworking.hpe.com/techdocs/AOS-CX/10.15/PDF/cli_6300-6400.pdf"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "ping",
      "testar conexão",
      "alcança",
      "rede fora"
    ]
  },
  {
    "id": "modos",
    "plataforma": "huawei-vrp",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nquit\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nquit\nreturn",
    "descricao": "O VRP tem visões (modos) em camadas: o modo usuário (<HUAWEI>) só consulta; system-view abre a configuração ([HUAWEI]); dali se entra na visão de uma interface, VLAN etc. quit volta uma camada; return (ou Ctrl+Z) volta direto ao modo usuário.",
    "detalhes": {
      "onde": "Em qualquer prompt. <HUAWEI> = modo usuário; [HUAWEI] = system-view; [HUAWEI-GigabitEthernet0/0/5] = visão da interface.",
      "sintaxe": "system-view | interface <INTERFACE> | quit | return",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "exemplos": [
        {
          "comando": "system-view",
          "descricao": "Entra na configuração. O prompt muda de <HUAWEI> para [HUAWEI]."
        },
        {
          "comando": "display this",
          "descricao": "Dentro de qualquer visão, mostra a configuração só daquela parte (ex.: da porta)."
        },
        {
          "comando": "return",
          "descricao": "Volta direto ao modo usuário, de qualquer visão."
        }
      ],
      "avisos": [
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário.",
        "Nos CloudEngine com confirmação em dois passos o prompt aparece com til ([~HUAWEI]); ali a mudança só vale depois de commit."
      ],
      "conferir": "O prompt mostra onde você está: <...> modo usuário, [...] configuração.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "entrar configuração",
      "sair configuração",
      "system-view",
      "quit",
      "return",
      "configure terminal huawei",
      "modo usuário"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "huawei-vrp",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos",
    "comando": "display ?\ndisplay interface ?",
    "descricao": "O ? lista as opções possíveis naquele ponto do comando; a tecla Tab completa a palavra. O VRP aceita palavras abreviadas quando não há ambiguidade (dis cur = display current-configuration).",
    "detalhes": {
      "onde": "Em qualquer prompt.",
      "sintaxe": "<início do comando> ?   |   <palavra incompleta><Tab>",
      "exemplos": [
        {
          "comando": "?",
          "descricao": "Lista todos os comandos da visão atual."
        },
        {
          "comando": "dis?",
          "descricao": "Lista os comandos que começam com dis."
        },
        {
          "comando": "dis cur",
          "descricao": "Forma abreviada de display current-configuration."
        }
      ],
      "saida": "Lista de palavras possíveis, cada uma com uma linha de explicação em inglês.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "interrogação",
      "completar comando",
      "tab",
      "abreviar comando",
      "lista de comandos"
    ]
  },
  {
    "id": "versao",
    "plataforma": "huawei-vrp",
    "categoria": "general",
    "titulo": "Modelo, versão do VRP e tempo ligado",
    "comando": "display version",
    "descricao": "Mostra a versão do VRP (ex.: V200R019C10SPC500), o modelo do switch e há quanto tempo está ligado (linha uptime is ...).",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display version",
      "exemplos": [
        {
          "comando": "display device",
          "descricao": "Lista placas, fontes e ventiladores com o estado de cada um."
        },
        {
          "comando": "display esn",
          "descricao": "Número de série (ESN) do equipamento, para chamado de garantia."
        },
        {
          "comando": "display patch-information",
          "descricao": "Mostra se há patch (correção) aplicado sobre a versão."
        }
      ],
      "saida": "Linhas como 'VRP (R) software, Version 5.170 (S5700 V200R019C10SPC500)' e 'HUAWEI S5700-28P-LI-AC Routing Switch uptime is 12 days, 3 hours, 5 minutes'.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "firmware",
      "modelo do switch",
      "uptime",
      "tempo ligado",
      "vrp",
      "display version"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "huawei-vrp",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "display current-configuration",
    "descricao": "Mostra a configuração que está rodando agora (inclui o que ainda não foi salvo). Para comparar com a que sobe no reinício, use display saved-configuration.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display current-configuration [ | include <texto> | begin <texto> | exclude <texto> ]",
      "exemplos": [
        {
          "comando": "display current-configuration | include sysname",
          "descricao": "Só as linhas que contêm o texto."
        },
        {
          "comando": "display current-configuration | begin interface",
          "descricao": "Começa a mostrar a partir da primeira interface."
        },
        {
          "comando": "display saved-configuration",
          "descricao": "A configuração salva, que vale depois do reinício."
        },
        {
          "comando": "screen-length 0 temporary",
          "descricao": "Desliga a paginação (---- More ----) só nesta sessão."
        }
      ],
      "avisos": [
        "A saída é longa e pausa em ---- More ----: espaço avança uma página, Enter uma linha, Ctrl+C para."
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "ver configuração",
      "configuração atual",
      "running config",
      "show run huawei",
      "current-configuration",
      "config em uso"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "huawei-vrp",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "display interface brief\ndisplay port vlan",
    "descricao": "display interface brief mostra cada porta com o estado físico (PHY) e de protocolo, o uso de banda e a contagem de erros de entrada e saída. display port vlan completa com o tipo da porta (access/trunk/hybrid), a VLAN padrão (PVID) e as VLANs do tronco.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display interface brief | display port vlan",
      "exemplos": [
        {
          "comando": "display interface brief | include down",
          "descricao": "Só as portas desligadas ou sem cabo."
        },
        {
          "comando": "display interface description",
          "descricao": "Estado das portas com a descrição de cada uma."
        },
        {
          "comando": "display interface GigabitEthernet0/0/5 | include Speed",
          "descricao": "Velocidade e duplex de uma porta (o brief não mostra velocidade)."
        }
      ],
      "saida": "Colunas Interface, PHY, Protocol, InUti, OutUti, inErrors, outErrors. PHY up = cabo e link ok; down = sem link; *down = desligada por comando (shutdown); ^down = em espera; (e) ou ERROR DOWN = derrubada por proteção.",
      "conferir": "display interface brief",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "portas ligadas",
      "porta up",
      "porta down",
      "status das portas",
      "interface brief",
      "vlan da porta",
      "pvid"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "huawei-vrp",
    "categoria": "port-check",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "display interface GigabitEthernet0/0/5",
    "modelo": "display interface {{INTERFACE}}",
    "descricao": "Mostra tudo de uma porta: estado, descrição, velocidade e duplex, tráfego, e os contadores de erro (CRC, runts, giants, erros de entrada e saída). CRC subindo costuma ser cabo, conector ou duplex errado.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display interface <INTERFACE>",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "exemplos": [
        {
          "comando": "display interface GigabitEthernet0/0/5 | include CRC",
          "descricao": "Só a linha dos erros de CRC."
        },
        {
          "comando": "display this interface",
          "descricao": "Dentro da visão da interface, mostra o estado dela."
        }
      ],
      "saida": "Linhas 'current state : UP', 'Description:', 'Speed : 1000, Loopback: NONE', 'Duplex: FULL', e o bloco Input/Output com CRC, Giants, Runts e erros.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhes da porta",
      "erros da porta",
      "crc",
      "velocidade da porta",
      "duplex",
      "tráfego da porta",
      "display interface"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "huawei-vrp",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\ndescription PC-RECEPCAO\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\ndescription {{VALUE}}\nreturn",
    "descricao": "Grava um texto livre na porta para saber o que está ligado nela. Aparece em display interface description e na configuração.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "description <texto>  |  undo description",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        },
        {
          "nome": "VALUE",
          "descricao": "Texto da descrição; evite acento e espaço (use hífen)."
        }
      ],
      "exemplos": [
        {
          "comando": "undo description",
          "descricao": "Apaga a descrição da porta."
        }
      ],
      "avisos": [
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display interface description",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "nome da porta",
      "descrição da porta",
      "identificar porta",
      "description",
      "etiqueta da porta"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "huawei-vrp",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nshutdown\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nshutdown\nreturn",
    "descricao": "Desliga a porta por comando: o equipamento ligado nela perde a rede. Para cortar a energia PoE, veja o tópico de reiniciar PoE.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "shutdown",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "avisos": [
        "Confira a porta antes: desligar o uplink ou a porta por onde você está conectado corta o seu acesso e o do prédio.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display interface brief (a porta aparece como *down)",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "bloquear porta",
      "shutdown",
      "derrubar porta",
      "desativar porta"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "huawei-vrp",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nundo shutdown\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nundo shutdown\nreturn",
    "descricao": "Religa uma porta desligada por comando. Também tira uma porta do estado ERROR DOWN (derrubada por proteção) depois que a causa foi resolvida.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "undo shutdown",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "exemplos": [
        {
          "comando": "restart",
          "descricao": "Na visão da interface, desliga e religa a porta de uma vez."
        }
      ],
      "avisos": [
        "Se a porta caiu por proteção (laço, BPDU), descubra a causa no log antes de religar, ou ela cai de novo e pode levar a rede junto.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display interface brief",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. O atalho restart na visão da interface não foi conferido em todas as versões.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ativar porta",
      "no shutdown huawei",
      "undo shutdown",
      "liberar porta",
      "error down",
      "porta bloqueada"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "huawei-vrp",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e as portas de cada uma",
    "comando": "display vlan",
    "descricao": "Lista as VLANs criadas e, para cada uma, as portas sem tag (UT) e com tag (TG).",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display vlan [<VLAN>] | display vlan summary",
      "exemplos": [
        {
          "comando": "display vlan 10",
          "descricao": "Só a VLAN 10, com as portas dela."
        },
        {
          "comando": "display vlan summary",
          "descricao": "Quantas e quais VLANs existem."
        },
        {
          "comando": "display port vlan",
          "descricao": "Visão por porta: tipo, PVID e VLANs do tronco."
        }
      ],
      "saida": "UT = porta sem tag (acesso); TG = porta com tag (tronco). (U) = porta ligada, (D) = desligada.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "portas da vlan",
      "display vlan",
      "show vlan huawei"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "huawei-vrp",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "system-view\nvlan 10\ndescription PC-RECEPCAO\nreturn",
    "modelo": "system-view\nvlan {{VLAN}}\ndescription {{VALUE}}\nreturn",
    "descricao": "Cria a VLAN e dá a ela uma descrição. A VLAN criada ainda não tem porta nenhuma.",
    "detalhes": {
      "onde": "No system-view (prompt [HUAWEI]); o comando já começa com system-view a partir do modo usuário (<HUAWEI>). A descrição é dada na visão da VLAN ([HUAWEI-vlan10]).",
      "sintaxe": "vlan <VLAN>  |  description <texto>  |  vlan batch <lista>",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        },
        {
          "nome": "VALUE",
          "descricao": "Descrição da VLAN, sem espaço."
        }
      ],
      "exemplos": [
        {
          "comando": "vlan batch 10 20 30",
          "descricao": "Cria várias VLANs de uma vez (no system-view)."
        },
        {
          "comando": "vlan batch 100 to 110",
          "descricao": "Cria uma faixa de VLANs."
        },
        {
          "comando": "name PC-RECEPCAO",
          "descricao": "Na visão da VLAN, dá um nome (além da descrição), quando a versão aceita."
        }
      ],
      "avisos": [
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display vlan 10",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "vlan batch",
      "cadastrar vlan"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "huawei-vrp",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nport link-type access\nport default vlan 10\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nport link-type access\nport default vlan {{VLAN}}\nreturn",
    "descricao": "Põe a porta como acesso (para PC, impressora, câmera) na VLAN escolhida. O tráfego sai sem tag.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "port link-type access  |  port default vlan <VLAN>",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        }
      ],
      "avisos": [
        "O equipamento ligado na porta muda de rede na hora; se for a porta por onde você acessa o switch, perde o acesso.",
        "A VLAN precisa existir (vlan 10) antes; senão o comando dá erro.",
        "Se a porta era tronco ou hybrid com VLANs configuradas, o VRP recusa a troca de tipo: primeiro tire a configuração antiga (ex.: undo port trunk allow-pass vlan all e depois port trunk allow-pass vlan 1) e confira com display this.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display port vlan GigabitEthernet0/0/5",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "colocar porta na vlan",
      "mudar vlan da porta",
      "port default vlan",
      "porta do pc"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "huawei-vrp",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com as VLANs permitidas",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nport link-type trunk\nport trunk allow-pass vlan 10 20 30\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nport link-type trunk\nport trunk allow-pass vlan {{VLAN_LIST}}\nreturn",
    "descricao": "Põe a porta como tronco (ligação entre switches, AP com várias redes) levando as VLANs listadas com tag. No VRP a lista é separada por espaço e faixas usam to (10 to 20).",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "port link-type trunk  |  port trunk allow-pass vlan <lista>  |  port trunk pvid vlan <VLAN>",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        },
        {
          "nome": "VLAN_LIST",
          "descricao": "VLANs separadas por ESPAÇO (não vírgula), ex.: 10 20 30; faixa: 10 to 20."
        }
      ],
      "exemplos": [
        {
          "comando": "port trunk allow-pass vlan 100 to 110",
          "descricao": "Permite uma faixa de VLANs."
        },
        {
          "comando": "port trunk pvid vlan 10",
          "descricao": "Define a VLAN nativa (que passa sem tag) no tronco."
        },
        {
          "comando": "undo port trunk allow-pass vlan 1",
          "descricao": "Tira a VLAN 1, que o tronco leva por padrão."
        }
      ],
      "avisos": [
        "Mexer no tipo da porta de uplink derruba tudo o que passa por ela.",
        "No VRP o allow-pass SOMA à lista que já existe (não substitui). Para trocar a lista, tire as VLANs que sobram com undo port trunk allow-pass vlan <lista>.",
        "A VLAN 1 é permitida por padrão no tronco.",
        "Se a porta era access/hybrid com VLAN configurada, o VRP pode recusar a troca de tipo: volte a VLAN padrão (undo port default vlan) antes.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display port vlan GigabitEthernet0/0/5",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. Lista separada por espaço; confira o comportamento de soma com display this antes e depois.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "uplink",
      "tagged",
      "vlan com tag",
      "allow-pass",
      "ligação entre switches"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "huawei-vrp",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nport trunk allow-pass vlan 10\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nport trunk allow-pass vlan {{VLAN}}\nreturn",
    "descricao": "No VRP, port trunk allow-pass vlan acrescenta a VLAN às que já passam no tronco; as outras continuam. Não existe a palavra add como no Cisco.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "port trunk allow-pass vlan <VLAN>  |  undo port trunk allow-pass vlan <VLAN> (tira só essa)",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        }
      ],
      "exemplos": [
        {
          "comando": "display this",
          "descricao": "Antes e depois, na visão da interface: a linha allow-pass deve mostrar a VLAN nova junto com as antigas."
        },
        {
          "comando": "undo port trunk allow-pass vlan 10",
          "descricao": "Tira só a VLAN 10 do tronco (cuidado: corta essa rede)."
        }
      ],
      "avisos": [
        "Nunca use undo port trunk allow-pass vlan all num uplink em uso: tira todas as VLANs.",
        "Acrescente a VLAN nos dois lados do tronco (no outro switch também).",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display port vlan GigabitEthernet0/0/5",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. O comportamento de soma é o descrito pela Huawei; confira com display this.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "nova vlan no uplink",
      "allow-pass",
      "passar vlan no tronco"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "huawei-vrp",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "display poe information\ndisplay poe power slot 0",
    "descricao": "display poe information mostra a potência total da fonte PoE, quanto está em uso e o pico. display poe power slot 0 mostra o consumo de cada porta do switch (slot 0 nos switches de caixa única).",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display poe information | display poe power slot <n> | display poe power-state interface <INTERFACE>",
      "exemplos": [
        {
          "comando": "display poe power-state interface GigabitEthernet0/0/5",
          "descricao": "Estado do PoE numa porta: ligado ou não, classe do aparelho, prioridade e potência máxima."
        },
        {
          "comando": "display poe device",
          "descricao": "Quais slots têm PoE (útil em pilha)."
        }
      ],
      "saida": "Potência em mW (miliwatts): 15400 mW = 15,4 W.",
      "avisos": [
        "Só existe em modelo com PoE (sufixo PWR ou -P no nome, ex.: S5735-L24P4S)."
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. Os nomes de comando conferem com a referência; o slot (0 ou 1) muda entre VRP V200 e CloudEngine V600 — confira com display poe device.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "potência poe",
      "câmera sem energia",
      "ap sem energia",
      "estado poe",
      "watts por porta"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "huawei-vrp",
    "categoria": "poe",
    "titulo": "Desligar e religar o PoE de uma porta (reiniciar câmera ou AP)",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nundo poe enable\npoe enable\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nundo poe enable\npoe enable\nreturn",
    "descricao": "Corta a energia do aparelho ligado na porta e religa em seguida: é o jeito de reiniciar uma câmera, AP ou telefone IP à distância.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "undo poe enable  |  poe enable",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "avisos": [
        "O aparelho desliga na hora. Algumas versões pedem confirmação (Y/N) no undo poe enable.",
        "Espere uns 5 segundos antes do poe enable para o aparelho desligar de fato.",
        "Se esquecer o poe enable, o aparelho fica sem energia (e assim fica salvo se rodar save)."
      ],
      "conferir": "display poe power-state interface GigabitEthernet0/0/5",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference (poe enable / undo poe enable na visão da interface; PoE vem ligado por padrão).",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar câmera",
      "resetar poe",
      "religar ap",
      "reiniciar ap",
      "desligar poe",
      "poe enable",
      "reboot câmera"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "huawei-vrp",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "display mac-address",
    "descricao": "Lista os MACs aprendidos com a VLAN e a porta de cada um.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display mac-address [dynamic | static] [vlan <VLAN> | <INTERFACE>]",
      "exemplos": [
        {
          "comando": "display mac-address vlan 10",
          "descricao": "Só os MACs da VLAN 10."
        },
        {
          "comando": "display mac-address GigabitEthernet0/0/5",
          "descricao": "Só os MACs aprendidos numa porta."
        },
        {
          "comando": "display mac-address total-number",
          "descricao": "Quantos MACs há na tabela."
        }
      ],
      "saida": "Colunas MAC Address (formato xxxx-xxxx-xxxx), VLAN, PEVLAN/CEVLAN, Port, Type (dynamic/static).",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "endereços mac",
      "mac address table",
      "quem está na porta",
      "display mac-address"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "huawei-vrp",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "display mac-address 0011-2233-4455",
    "modelo": "display mac-address {{MAC}}",
    "descricao": "Procura um MAC na tabela e mostra a VLAN e a porta onde ele foi aprendido. O MAC vai no formato Huawei, com hífens a cada 4 dígitos.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display mac-address <MAC>",
      "parametros": [
        {
          "nome": "MAC",
          "descricao": "MAC no formato Huawei xxxx-xxxx-xxxx, ex.: 0011-2233-4455."
        }
      ],
      "exemplos": [
        {
          "comando": "display arp | include 192.168.1.10",
          "descricao": "Se só tem o IP: acha o MAC na tabela ARP (no switch que faz o roteamento)."
        }
      ],
      "avisos": [
        "Se a porta encontrada for um tronco (uplink), o aparelho está em outro switch: repita a busca no switch do outro lado."
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar mac",
      "em que porta está",
      "procurar dispositivo",
      "rastrear mac"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "huawei-vrp",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "display lldp neighbor brief",
    "descricao": "Mostra os equipamentos ligados em cada porta que falam LLDP (outros switches, APs, telefones IP), com o nome e a porta do lado de lá.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display lldp neighbor brief | display lldp neighbor interface <INTERFACE>",
      "exemplos": [
        {
          "comando": "display lldp neighbor interface GigabitEthernet0/0/5",
          "descricao": "Detalhes do vizinho de uma porta (IP de gerência, modelo)."
        },
        {
          "comando": "system-view\nlldp enable\nreturn",
          "descricao": "Liga o LLDP no switch, se estiver desligado."
        }
      ],
      "saida": "Colunas Local Intf, Neighbor Dev (nome do vizinho), Neighbor Intf (porta dele), Exptime.",
      "avisos": [
        "Em versões antigas do V200 o LLDP vem desligado; ligue com lldp enable no system-view."
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "vizinhos",
      "lldp",
      "quem está ligado",
      "descobrir switch vizinho",
      "mapa da rede",
      "cdp huawei"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "huawei-vrp",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "system-view\ninterface Vlanif10\nip address 192.168.1.10 255.255.255.0\nquit\nip route-static 0.0.0.0 0.0.0.0 192.168.1.1\nreturn",
    "modelo": "system-view\ninterface Vlanif{{VLAN}}\nip address {{IP}} 255.255.255.0\nquit\nip route-static 0.0.0.0 0.0.0.0 {{HOST}}\nreturn",
    "descricao": "O IP de gerência fica numa interface de VLAN (Vlanif). A rota padrão (ip route-static 0.0.0.0 ...) aponta o gateway, para o switch ser alcançado de outras redes.",
    "detalhes": {
      "onde": "No system-view (prompt [HUAWEI]); o comando já começa com system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "interface Vlanif<VLAN>  |  ip address <IP> <máscara>  |  ip route-static 0.0.0.0 0.0.0.0 <gateway>",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        },
        {
          "nome": "IP",
          "descricao": "IP novo do switch."
        },
        {
          "nome": "HOST",
          "descricao": "Gateway da rede de gerência."
        }
      ],
      "exemplos": [
        {
          "comando": "display ip interface brief",
          "descricao": "Mostra os IPs configurados em cada Vlanif."
        },
        {
          "comando": "display ip routing-table",
          "descricao": "Confere se a rota padrão entrou."
        }
      ],
      "avisos": [
        "Trocar o IP por onde você está conectado derruba a sessão: faça pelo console ou garanta outro caminho.",
        "A VLAN precisa existir e ter porta ligada (up), senão o Vlanif fica down.",
        "Alguns modelos têm porta de gerência própria (MEth0/0/1), separada das VLANs."
      ],
      "conferir": "display ip interface brief",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do switch",
      "gateway",
      "rota padrão",
      "vlanif",
      "mudar ip do switch"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "huawei-vrp",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "system-view\nsysname SW-ANDAR2\nreturn",
    "modelo": "system-view\nsysname {{DEVICE}}\nreturn",
    "descricao": "Troca o nome do switch, que aparece no prompt (<SW-ANDAR2>) e nos vizinhos LLDP.",
    "detalhes": {
      "onde": "No system-view (prompt [HUAWEI]); o comando já começa com system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "sysname <nome>",
      "parametros": [
        {
          "nome": "DEVICE",
          "descricao": "Nome novo, sem espaço."
        }
      ],
      "avisos": [
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display current-configuration | include sysname",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "sysname",
      "renomear switch",
      "trocar nome"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "huawei-vrp",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "system-view\naaa\nlocal-user admin2 password irreversible-cipher SENHA_FORTE\nlocal-user admin2 privilege level 15\nlocal-user admin2 service-type terminal ssh\nreturn",
    "modelo": "system-view\naaa\nlocal-user {{USERNAME}} password irreversible-cipher {{PASSWORD}}\nlocal-user {{USERNAME}} privilege level 15\nlocal-user {{USERNAME}} service-type terminal ssh\nreturn",
    "descricao": "Cria um usuário local com nível 15 (administrador) que pode entrar pelo console e por SSH.",
    "detalhes": {
      "onde": "Na visão AAA (prompt [HUAWEI-aaa]); o comando já entra pelo system-view a partir do modo usuário.",
      "sintaxe": "local-user <usuário> password irreversible-cipher <senha>  |  local-user <usuário> privilege level 15  |  local-user <usuário> service-type terminal ssh",
      "parametros": [
        {
          "nome": "USERNAME",
          "descricao": "Nome do usuário."
        },
        {
          "nome": "PASSWORD",
          "descricao": "Senha forte (o VRP exige letras e números)."
        }
      ],
      "exemplos": [
        {
          "comando": "display local-user",
          "descricao": "Lista os usuários locais e o estado (bloqueado ou não)."
        },
        {
          "comando": "local-user admin2 password",
          "descricao": "Em versões novas, pede a senha de forma interativa (sem mostrar na tela)."
        }
      ],
      "avisos": [
        "Teste o login novo em outra sessão antes de sair da atual.",
        "Em versões antigas (antes de V200R003) a forma era password cipher <senha>.",
        "Algumas versões pedem para trocar a senha no primeiro login.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display local-user",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. A forma da senha muda entre versões (cipher / irreversible-cipher / interativa).",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "usuário admin",
      "senha do switch",
      "local-user",
      "aaa",
      "novo login"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "huawei-vrp",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "system-view\nrsa local-key-pair create\nstelnet server enable\nssh user admin2 authentication-type password\nssh user admin2 service-type stelnet\nuser-interface vty 0 4\nauthentication-mode aaa\nprotocol inbound ssh\nquit\nundo telnet server enable\nreturn",
    "modelo": "system-view\nrsa local-key-pair create\nstelnet server enable\nssh user {{USERNAME}} authentication-type password\nssh user {{USERNAME}} service-type stelnet\nuser-interface vty 0 4\nauthentication-mode aaa\nprotocol inbound ssh\nquit\nundo telnet server enable\nreturn",
    "descricao": "Gera a chave do switch, liga o servidor SSH (no VRP chamado STelnet), libera o usuário para SSH, faz as linhas remotas (vty) aceitarem só SSH com login AAA e desliga o Telnet.",
    "detalhes": {
      "onde": "No system-view (prompt [HUAWEI]); o comando já começa com system-view a partir do modo usuário (<HUAWEI>). Algumas linhas ficam na visão vty ([HUAWEI-ui-vty0-4]).",
      "sintaxe": "rsa local-key-pair create  |  stelnet server enable  |  ssh user <usuário> authentication-type password  |  user-interface vty 0 4  |  protocol inbound ssh  |  undo telnet server enable",
      "parametros": [
        {
          "nome": "USERNAME",
          "descricao": "Usuário já criado no AAA com service-type ssh."
        }
      ],
      "exemplos": [
        {
          "comando": "display ssh server status",
          "descricao": "Confere se o SSH está ligado."
        },
        {
          "comando": "ssh server-source all-interface",
          "descricao": "Exigido a partir do V200R020: diz em que interfaces o SSH atende."
        }
      ],
      "avisos": [
        "rsa local-key-pair create pede o tamanho da chave: responda 2048. Se já existir chave, pergunta se substitui.",
        "Se você está conectado por Telnet, faça pelo console ou teste o SSH em outra janela antes de desligar o Telnet, senão perde o acesso.",
        "A partir do V200R020 o SSH só atende depois de ssh server-source (-i <interface> ou all-interface).",
        "Em versões novas o Telnet já vem desligado; lá a forma pode ser telnet server disable.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display ssh server status",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. O ssh server-source do V200R020+ vem de material de terceiros, não confirmado na referência oficial; a forma de desligar o Telnet varia por versão.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ssh",
    "tags": [
      "ligar ssh",
      "habilitar ssh",
      "desligar telnet",
      "stelnet",
      "acesso remoto seguro",
      "vty"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "huawei-vrp",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "save",
    "descricao": "Grava a configuração em uso no arquivo de inicialização (normalmente vrpcfg.zip), para ela sobreviver ao reinício. Pergunta 'Are you sure to continue?[Y/N]': responda y.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view.",
      "sintaxe": "save [<arquivo>]",
      "exemplos": [
        {
          "comando": "display startup",
          "descricao": "Mostra o arquivo de configuração que sobe no próximo reinício."
        }
      ],
      "avisos": [
        "Sem save, tudo o que foi mudado some quando o switch reiniciar ou cair a energia."
      ],
      "conferir": "display saved-configuration",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar configuração",
      "save",
      "write memory huawei",
      "copy run start huawei"
    ]
  },
  {
    "id": "backup",
    "plataforma": "huawei-vrp",
    "categoria": "backup",
    "titulo": "Copiar a configuração para fora (TFTP)",
    "comando": "save\ntftp 192.168.1.1 put vrpcfg.zip sw-andar2.cfg",
    "modelo": "save\ntftp {{HOST}} put vrpcfg.zip {{FILE}}",
    "descricao": "Salva e envia o arquivo de configuração do switch para um servidor TFTP na rede (ex.: Tftpd64 no PC do técnico). O nome local é o que aparece em display startup.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>).",
      "sintaxe": "tftp <servidor> put <arquivo-local> [<arquivo-no-servidor>]",
      "parametros": [
        {
          "nome": "HOST",
          "descricao": "IP do servidor TFTP."
        },
        {
          "nome": "FILE",
          "descricao": "Nome do arquivo no servidor."
        }
      ],
      "exemplos": [
        {
          "comando": "display startup",
          "descricao": "Mostra o nome do arquivo (Next startup saved-configuration file)."
        },
        {
          "comando": "dir",
          "descricao": "Lista os arquivos da memória flash do switch."
        },
        {
          "comando": "sftp 192.168.1.1",
          "descricao": "Alternativa cifrada: abre um cliente SFTP interativo (put vrpcfg.zip)."
        }
      ],
      "avisos": [
        "O nome pode ser vrpcfg.zip ou vrpcfg.cfg, ou outro escolhido pelo instalador: confira em display startup.",
        "TFTP não tem senha nem cifra: use só em rede interna.",
        "O save antes do tftp grava o arquivo: é uma mudança no switch (a do arquivo salvo)."
      ],
      "conferir": "Abra o arquivo no servidor TFTP e confira se tem a configuração.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. tftp com put no modo usuário.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "copiar configuração",
      "tftp",
      "exportar configuração",
      "salvar config no pc",
      "sftp"
    ]
  },
  {
    "id": "log",
    "plataforma": "huawei-vrp",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "display logbuffer",
    "descricao": "Mostra o log guardado na memória: portas caindo e voltando, laço, login, erros.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display logbuffer [ | include <texto> ]  |  display trapbuffer",
      "exemplos": [
        {
          "comando": "display logbuffer | include GigabitEthernet0/0/5",
          "descricao": "Só os eventos de uma porta."
        },
        {
          "comando": "display trapbuffer",
          "descricao": "Os alertas (traps) recentes, mais resumidos."
        }
      ],
      "avisos": [
        "O log em memória se perde no reinício; para guardar, mande para um servidor syslog (info-center loghost <IP>)."
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "registro de eventos",
      "histórico",
      "logbuffer",
      "por que a porta caiu",
      "eventos do switch"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "huawei-vrp",
    "categoria": "reboot",
    "titulo": "Reiniciar o equipamento",
    "comando": "save\nreboot",
    "descricao": "Reinicia o switch. Antes pergunta se quer salvar a configuração e pede confirmação (Y/N). A rede do switch cai por alguns minutos.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>).",
      "sintaxe": "reboot  |  schedule reboot at <hh:mm>",
      "exemplos": [
        {
          "comando": "schedule reboot at 22:00",
          "descricao": "Agenda o reinício (fora do expediente)."
        },
        {
          "comando": "undo schedule reboot",
          "descricao": "Cancela o reinício agendado."
        }
      ],
      "avisos": [
        "Tudo o que depende do switch fica fora do ar até ele voltar (2 a 5 minutos).",
        "Se responder N ao salvar, o que não foi salvo se perde."
      ],
      "conferir": "display version (tempo ligado zerado)",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar switch",
      "reboot",
      "reload huawei",
      "religar switch",
      "reiniciar equipamento"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "huawei-vrp",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP",
    "comando": "clock timezone BRT minus 03:00:00\nsystem-view\nntp-service unicast-server 192.168.1.1\nreturn",
    "modelo": "clock timezone BRT minus 03:00:00\nsystem-view\nntp-service unicast-server {{HOST}}\nreturn",
    "descricao": "Define o fuso de Brasília (UTC-3) e aponta o servidor NTP para o switch acertar o relógio sozinho. Relógio certo é o que torna o log útil.",
    "detalhes": {
      "onde": "O clock timezone é digitado no modo usuário (<HUAWEI>); o ntp-service, no system-view ([HUAWEI]).",
      "sintaxe": "clock timezone <nome> minus <hh:mm:ss>  |  ntp-service unicast-server <IP>",
      "parametros": [
        {
          "nome": "HOST",
          "descricao": "IP do servidor NTP (ex.: o controlador de domínio ou a.ntp.br, se o switch tiver DNS)."
        }
      ],
      "exemplos": [
        {
          "comando": "display ntp-service status",
          "descricao": "clock status: synchronized indica relógio acertado."
        },
        {
          "comando": "display clock",
          "descricao": "Mostra a hora e o fuso atuais."
        },
        {
          "comando": "undo ntp-service disable",
          "descricao": "Se o status disser que o NTP está desligado, liga o serviço (no system-view)."
        }
      ],
      "avisos": [
        "A sincronização leva alguns minutos.",
        "No CloudEngine (V600) o clock timezone fica no system-view.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display ntp-service status",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. O modo do clock timezone (usuário no V200, system-view no V600) e a necessidade de undo ntp-service disable variam por versão.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "relógio",
      "hora errada",
      "fuso horário",
      "horário de brasília",
      "sincronizar hora"
    ]
  },
  {
    "id": "config-filtrar",
    "plataforma": "huawei-vrp",
    "categoria": "general",
    "titulo": "Procurar um trecho na configuração",
    "comando": "display current-configuration | include PC-RECEPCAO",
    "modelo": "display current-configuration | include {{VALUE}}",
    "descricao": "Filtra a configuração e mostra só as linhas com o texto. Serve para qualquer display.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display <...> | include <texto>  |  | exclude <texto>  |  | begin <texto>",
      "parametros": [
        {
          "nome": "VALUE",
          "descricao": "Texto procurado (diferencia maiúsculas). Ex.: vlan, sysname, PC-RECEPCAO."
        }
      ],
      "exemplos": [
        {
          "comando": "display current-configuration | include vlan",
          "descricao": "Só as linhas que falam de VLAN."
        },
        {
          "comando": "display current-configuration | begin interface GigabitEthernet0/0/5",
          "descricao": "Começa a mostrar a partir da porta."
        },
        {
          "comando": "display current-configuration interface GigabitEthernet0/0/5",
          "descricao": "Só a configuração de uma porta."
        }
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "filtrar configuração",
      "procurar na configuração",
      "include",
      "grep huawei",
      "buscar linha"
    ]
  },
  {
    "id": "erros-crc",
    "plataforma": "huawei-vrp",
    "categoria": "errors",
    "titulo": "Ver erros de CRC de uma porta",
    "comando": "display interface GigabitEthernet0/0/5 | include CRC",
    "modelo": "display interface {{INTERFACE}} | include CRC",
    "descricao": "Mostra a linha de CRC (quadros corrompidos) da porta. CRC que cresce aponta cabo ruim, conector mal crimpado, interferência ou duplex desencontrado.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display interface <INTERFACE> | include CRC",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "exemplos": [
        {
          "comando": "display interface brief",
          "descricao": "Visão rápida: colunas inErrors/outErrors de todas as portas."
        },
        {
          "comando": "reset counters interface GigabitEthernet0/0/5",
          "descricao": "Zera os contadores para ver se o erro continua."
        }
      ],
      "saida": "Linha como 'CRC:  0, Giants:  0, Jabbers:  0, Throttles:  0, Runts:  0'.",
      "avisos": [
        "Os contadores são acumulados desde o último zerar: zere e observe alguns minutos."
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. O texto exato da linha de CRC muda entre modelos; se o include não achar, leia o display interface inteiro.",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "crc",
      "erros na porta",
      "cabo ruim",
      "pacote corrompido",
      "porta com erro",
      "lentidão na porta"
    ]
  },
  {
    "id": "contadores-zerar",
    "plataforma": "huawei-vrp",
    "categoria": "counters",
    "titulo": "Zerar os contadores de uma porta",
    "comando": "reset counters interface GigabitEthernet0/0/5",
    "modelo": "reset counters interface {{INTERFACE}}",
    "descricao": "Zera os contadores de tráfego e erros da porta, para medir se o problema continua depois de trocar cabo ou ajustar algo.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>).",
      "sintaxe": "reset counters interface [<INTERFACE>]",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        }
      ],
      "exemplos": [
        {
          "comando": "reset counters interface",
          "descricao": "Zera os contadores de todas as portas."
        }
      ],
      "avisos": [
        "Some o histórico de erros; anote antes se for usar no chamado."
      ],
      "conferir": "display interface GigabitEthernet0/0/5",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "zerar contadores",
      "limpar erros",
      "reset counters",
      "clear counters huawei"
    ]
  },
  {
    "id": "porta-vlan-ver",
    "plataforma": "huawei-vrp",
    "categoria": "port-check",
    "titulo": "Tipo e VLANs de cada porta",
    "comando": "display port vlan",
    "descricao": "Mostra por porta o tipo (access, trunk, hybrid), a VLAN padrão (PVID) e a lista de VLANs que passam com tag.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display port vlan [<INTERFACE>] [active]",
      "exemplos": [
        {
          "comando": "display port vlan GigabitEthernet0/0/5",
          "descricao": "Só uma porta."
        }
      ],
      "saida": "Colunas Port, Link Type, PVID, Trunk VLAN List.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "vlan da porta",
      "pvid",
      "tipo da porta",
      "porta access ou trunk",
      "port vlan"
    ]
  },
  {
    "id": "trunk-tirar-vlan",
    "plataforma": "huawei-vrp",
    "categoria": "access-trunk",
    "titulo": "Tirar uma VLAN do tronco",
    "comando": "system-view\ninterface GigabitEthernet0/0/5\nundo port trunk allow-pass vlan 10\nreturn",
    "modelo": "system-view\ninterface {{INTERFACE}}\nundo port trunk allow-pass vlan {{VLAN}}\nreturn",
    "descricao": "Remove só a VLAN indicada do tronco; as demais continuam.",
    "detalhes": {
      "onde": "Na visão da interface (prompt [HUAWEI-GigabitEthernet0/0/5]); o comando já entra pelo system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "undo port trunk allow-pass vlan <lista>",
      "parametros": [
        {
          "nome": "INTERFACE",
          "descricao": "Porta no formato Huawei: tipo + slot/subcartão/porta, ex.: GigabitEthernet0/0/5, XGigabitEthernet0/0/1, Ethernet0/0/3. Aceita abreviado (GE0/0/5) e com espaço (gigabitethernet 0/0/5)."
        },
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        }
      ],
      "avisos": [
        "Tudo dessa VLAN do outro lado do tronco perde a rede.",
        "Nunca use all num uplink em uso.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display port vlan GigabitEthernet0/0/5",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan do tronco",
      "remover vlan trunk",
      "undo allow-pass"
    ]
  },
  {
    "id": "vlan-apagar",
    "plataforma": "huawei-vrp",
    "categoria": "vlan",
    "titulo": "Apagar uma VLAN",
    "comando": "system-view\nundo vlan 10\nreturn",
    "modelo": "system-view\nundo vlan {{VLAN}}\nreturn",
    "descricao": "Apaga a VLAN do switch. As portas que estavam nela ficam sem rede.",
    "detalhes": {
      "onde": "No system-view (prompt [HUAWEI]); o comando já começa com system-view a partir do modo usuário (<HUAWEI>).",
      "sintaxe": "undo vlan <VLAN>  |  undo vlan batch <lista>",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        }
      ],
      "avisos": [
        "Confira antes com display vlan 10 quais portas usam a VLAN.",
        "Se houver Vlanif da VLAN (IP), apague-o antes (undo interface Vlanif10) ou o VRP recusa.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display vlan summary",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "apagar vlan",
      "excluir vlan",
      "remover vlan",
      "undo vlan"
    ]
  },
  {
    "id": "portas-em-grupo",
    "plataforma": "huawei-vrp",
    "categoria": "port-config",
    "titulo": "Configurar várias portas de uma vez",
    "comando": "system-view\nport-group group-member GigabitEthernet0/0/1 to GigabitEthernet0/0/10\nport link-type access\nport default vlan 10\nreturn",
    "modelo": "system-view\nport-group group-member GigabitEthernet0/0/1 to GigabitEthernet0/0/10\nport link-type access\nport default vlan {{VLAN}}\nreturn",
    "descricao": "Abre um grupo temporário de portas e aplica os comandos em todas de uma vez (como o interface range do Cisco).",
    "detalhes": {
      "onde": "No system-view (prompt [HUAWEI]); o comando já começa com system-view a partir do modo usuário (<HUAWEI>). Dentro do grupo, o prompt vira [HUAWEI-port-group].",
      "sintaxe": "port-group group-member <INTERFACE> to <INTERFACE>",
      "parametros": [
        {
          "nome": "VLAN",
          "descricao": "Número da VLAN, de 1 a 4094."
        }
      ],
      "avisos": [
        "Não inclua o uplink na faixa: muda o tipo da porta e corta o switch.",
        "O VRP repete o comando porta por porta; demora um pouco e mostra cada uma.",
        "No VRP a mudança vale na hora, mas some no reinício se você não rodar save no modo usuário."
      ],
      "conferir": "display port vlan",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. O grupo temporário (port-group group-member) existe a partir do V200R005; em versões mais antigas crie um grupo com nome (port-group 1).",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "várias portas",
      "interface range huawei",
      "port-group",
      "configurar em lote",
      "faixa de portas"
    ]
  },
  {
    "id": "arp-tabela",
    "plataforma": "huawei-vrp",
    "categoria": "arp",
    "titulo": "Tabela ARP (IP para MAC)",
    "comando": "display arp",
    "descricao": "Mostra os pares IP e MAC que o switch conhece, com a VLAN e a porta. Útil no switch que faz o roteamento (núcleo).",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display arp [all | dynamic | static]",
      "exemplos": [
        {
          "comando": "display arp | include 192.168.1.10",
          "descricao": "Acha o MAC de um IP."
        }
      ],
      "saida": "Colunas IP ADDRESS, MAC ADDRESS, EXPIRE(M), TYPE, INTERFACE, VPN-INSTANCE.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "arp",
      "ip para mac",
      "achar ip",
      "tabela arp",
      "quem tem esse ip"
    ]
  },
  {
    "id": "stp-estado",
    "plataforma": "huawei-vrp",
    "categoria": "stp",
    "titulo": "Estado do Spanning Tree",
    "comando": "display stp brief",
    "descricao": "Mostra o papel e o estado de cada porta no STP: FORWARDING passa tráfego, DISCARDING está bloqueada para evitar laço.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display stp brief | display stp",
      "exemplos": [
        {
          "comando": "display stp",
          "descricao": "Detalhado: quem é a raiz (root), prioridade e modo (STP/RSTP/MSTP)."
        }
      ],
      "saida": "Colunas MSTID, Port, Role (ROOT, DESI, ALTE), STP State, Protection.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "stp",
      "spanning tree",
      "laço",
      "loop",
      "porta bloqueada",
      "root bridge"
    ]
  },
  {
    "id": "eth-trunk-ver",
    "plataforma": "huawei-vrp",
    "categoria": "lacp",
    "titulo": "Estado da agregação de portas (Eth-Trunk / LACP)",
    "comando": "display eth-trunk 1",
    "modelo": "display eth-trunk {{PORT_CHANNEL}}",
    "descricao": "Mostra a agregação (Eth-Trunk, equivalente ao port-channel do Cisco): modo, portas membros e se cada uma está ativa.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display eth-trunk [<n>]",
      "parametros": [
        {
          "nome": "PORT_CHANNEL",
          "descricao": "Número do Eth-Trunk."
        }
      ],
      "exemplos": [
        {
          "comando": "display eth-trunk",
          "descricao": "Todos os Eth-Trunk."
        },
        {
          "comando": "display interface Eth-Trunk1",
          "descricao": "Tráfego e erros da agregação."
        }
      ],
      "saida": "Working Mode (NORMAL = manual, STATIC = LACP), Operate status, lista de portas com Status Selected/Unselect.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "eth-trunk",
      "lacp",
      "agregação de portas",
      "port-channel huawei",
      "link aggregation"
    ]
  },
  {
    "id": "cpu-memoria",
    "plataforma": "huawei-vrp",
    "categoria": "hardware",
    "titulo": "Uso de CPU e memória",
    "comando": "display cpu-usage\ndisplay memory-usage",
    "descricao": "Mostra a carga da CPU e o uso de memória. CPU alta e constante costuma ser laço de rede ou tempestade de broadcast.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display cpu-usage | display memory-usage",
      "saida": "CPU Usage : 12% Max: 45%; Memory Using Percentage Is: 55%.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "memória",
      "switch lento",
      "processador alto",
      "carga do switch"
    ]
  },
  {
    "id": "hardware-estado",
    "plataforma": "huawei-vrp",
    "categoria": "hardware",
    "titulo": "Fontes, ventiladores e temperatura",
    "comando": "display device",
    "descricao": "Mostra as placas, fontes e ventiladores com o estado (Normal / Abnormal).",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display device | display fan | display power | display temperature all",
      "exemplos": [
        {
          "comando": "display fan",
          "descricao": "Estado dos ventiladores."
        },
        {
          "comando": "display power",
          "descricao": "Estado das fontes."
        },
        {
          "comando": "display temperature all",
          "descricao": "Temperatura das placas."
        }
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference. display fan/power/temperature variam conforme o modelo (alguns de mesa não têm ventilador).",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "fonte",
      "ventilador",
      "temperatura",
      "hardware",
      "cooler",
      "display device"
    ]
  },
  {
    "id": "transceptor",
    "plataforma": "huawei-vrp",
    "categoria": "port-check",
    "titulo": "Módulo SFP: potência óptica",
    "comando": "display transceiver interface XGigabitEthernet0/0/1 verbose",
    "descricao": "Mostra o módulo óptico (SFP/SFP+) da porta: tipo, alcance e as potências de transmissão e recepção. Recepção muito baixa indica fibra suja, dobrada ou rompida.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display transceiver interface <INTERFACE> [verbose]",
      "exemplos": [
        {
          "comando": "display transceiver interface GigabitEthernet0/0/5",
          "descricao": "Para porta Gigabit combo/SFP."
        }
      ],
      "saida": "Current RX Power (dBm) e Current TX Power (dBm), com os limites de alarme.",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "sfp",
      "fibra",
      "gbic",
      "módulo óptico",
      "potência da fibra",
      "transceiver",
      "dbm"
    ]
  },
  {
    "id": "usuarios-conectados",
    "plataforma": "huawei-vrp",
    "categoria": "users",
    "titulo": "Quem está conectado no switch",
    "comando": "display users",
    "descricao": "Lista as sessões abertas (console, SSH, Telnet), com usuário e IP de origem. A sua aparece com *.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display users [all]",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "usuários conectados",
      "quem está logado",
      "sessões",
      "display users"
    ]
  },
  {
    "id": "ping-tracert",
    "plataforma": "huawei-vrp",
    "categoria": "general",
    "titulo": "Testar alcance (ping e tracert)",
    "comando": "ping 192.168.1.1",
    "modelo": "ping {{HOST}}",
    "descricao": "Testa se o switch alcança um IP. tracert mostra o caminho salto a salto.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "ping [-c <n>] <IP>  |  tracert <IP>",
      "parametros": [
        {
          "nome": "HOST",
          "descricao": "IP de destino."
        }
      ],
      "exemplos": [
        {
          "comando": "ping -c 10 192.168.1.1",
          "descricao": "Envia 10 pacotes em vez de 5."
        },
        {
          "comando": "tracert 192.168.1.1",
          "descricao": "Mostra o caminho."
        }
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ping",
      "testar conexão",
      "tracert",
      "traceroute",
      "alcança o gateway"
    ]
  },
  {
    "id": "startup-ver",
    "plataforma": "huawei-vrp",
    "categoria": "firmware",
    "titulo": "Arquivos de inicialização (software e configuração)",
    "comando": "display startup",
    "descricao": "Mostra qual software (.cc) e qual arquivo de configuração o switch usa agora e vai usar no próximo reinício.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>); também funciona no system-view ([HUAWEI]).",
      "sintaxe": "display startup",
      "exemplos": [
        {
          "comando": "dir",
          "descricao": "Lista os arquivos na flash (o .cc é o sistema; o .zip/.cfg é a configuração)."
        }
      ],
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "startup",
      "arquivo de boot",
      "firmware atual",
      "próximo boot",
      "vrpcfg"
    ]
  },
  {
    "id": "config-fabrica",
    "plataforma": "huawei-vrp",
    "categoria": "backup",
    "titulo": "Apagar a configuração salva (padrão de fábrica)",
    "comando": "reset saved-configuration\nreboot",
    "descricao": "Apaga o arquivo de configuração salvo; no reinício o switch volta sem configuração (como de fábrica). No reboot, responda N quando perguntar se quer salvar, senão a configuração atual volta a ser gravada.",
    "detalhes": {
      "onde": "No modo usuário (prompt <HUAWEI>).",
      "sintaxe": "reset saved-configuration",
      "avisos": [
        "Perde tudo: VLANs, IP de gerência, usuários. Faça backup antes.",
        "Depois do reinício o acesso remoto some; só pelo console.",
        "Pede confirmação (Y/N) duas vezes: no reset e no reboot."
      ],
      "conferir": "display startup",
      "compatibilidade": "Switches Huawei série S com VRP V200 (S2700, S5700, S6700, S2720, S5720, S5735 e afins). Os CloudEngine S (VRP V600) aceitam a mesma sintaxe na maior parte.",
      "premissa": "Documentação oficial Huawei: S1720/S2700/S5700/S6720 V200R011C10 e S1700/S2720/S5700/S6700 V200R019C10 Command Reference",
      "documentacao": "https://support.huawei.com/enterprise/en/doc/EDOC1100127035"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "padrão de fábrica",
      "resetar switch",
      "apagar configuração",
      "factory reset",
      "zerar switch"
    ]
  },
  {
    "id": "modos",
    "plataforma": "intelbras",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "enable\nconfigure\nend",
    "descricao": "Ao entrar por Telnet ou SSH o switch começa no modo usuário (INTELBRAS>). 'enable' leva ao modo privilegiado (INTELBRAS#), 'configure' ao modo de configuração (INTELBRAS(config)#). 'exit' volta um nível; 'end' (ou Ctrl+Z) volta direto ao modo privilegiado.",
    "detalhes": {
      "onde": "No terminal do switch, logo após o login (prompt INTELBRAS>).",
      "sintaxe": "enable | configure | exit | end",
      "exemplos": [
        {
          "comando": "exit",
          "descricao": "Volta um nível (de INTELBRAS(config-if)# para INTELBRAS(config)#)."
        },
        {
          "comando": "disable",
          "descricao": "Volta do modo privilegiado para o modo usuário."
        }
      ],
      "saida": "O prompt muda: INTELBRAS> → INTELBRAS# → INTELBRAS(config)#. O nome no prompt é o hostname.",
      "avisos": [
        "Nesta CLI o comando é 'configure' (o manual não usa 'configure terminal').",
        "Se houver senha de enable configurada, o switch pede 'Enter password:' após o enable."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 1.2, 2.1, 2.5, 2.6 e 2.7.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo configuração",
      "entrar configuração",
      "enable",
      "configure",
      "sair do modo",
      "end",
      "exit",
      "prompt"
    ]
  },
  {
    "id": "versao",
    "plataforma": "intelbras",
    "categoria": "general",
    "titulo": "Modelo, versão do firmware e tempo ligado",
    "comando": "show system-info",
    "descricao": "Mostra a descrição do sistema, nome, localização, contato, versão de hardware, versão de firmware, hora do sistema e tempo de execução (tempo ligado).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show image-info",
          "descricao": "Mostra as imagens de firmware gravadas (principal e reserva)."
        },
        {
          "comando": "show cpu-utilization",
          "descricao": "Uso de CPU nos últimos 5 s, 1 min e 5 min."
        }
      ],
      "avisos": [
        "Se o switch responder comando inválido a 'show system-info' e o prompt de porta for 'config-if-GigabitEthernet0/5', ele é da outra CLI Intelbras (linha MR L2+ / PoE L2+ de 2023): lá o equivalente é 'show version'. Este guia não vale para ela."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.27.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão firmware",
      "modelo do switch",
      "tempo ligado",
      "uptime",
      "system info",
      "informações do sistema"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "intelbras",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show running-config",
    "descricao": "Mostra a configuração que está rodando agora (inclusive o que ainda não foi salvo).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show startup-config",
          "descricao": "Mostra a configuração salva, a que volta depois de reiniciar."
        },
        {
          "comando": "no clipaging",
          "descricao": "Desliga a pausa por página (mostra tudo de uma vez)."
        }
      ],
      "avisos": [
        "Só usuário de nível administrador pode ver a running-config (manual, seção 4.30)."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.30.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "configuração atual",
      "running config",
      "ver configuração",
      "show run"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "intelbras",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "show interface status",
    "descricao": "Lista as portas com o estado do link (ligada ou não), velocidade e duplex. Para ver a VLAN de cada porta use 'show interface switchport'.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show interface switchport",
          "descricao": "VLANs de cada porta (PVID e VLANs com e sem tag)."
        },
        {
          "comando": "show interface configuration",
          "descricao": "Estado administrativo, controle de fluxo, negociação e descrição."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.10 e 13.10.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "porta ligada",
      "link",
      "velocidade da porta",
      "status porta",
      "interface status"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "intelbras",
    "categoria": "port-check",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "show interface status gigabitEthernet 1/0/5\nshow interface counters gigabitEthernet 1/0/5",
    "modelo": "show interface status gigabitEthernet {{INTERFACE}}\nshow interface counters gigabitEthernet {{INTERFACE}}",
    "descricao": "Mostra o estado do link de uma porta e os contadores de tráfego e de erros dela.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato unidade/slot/porta, ex.: 1/0/5."
        }
      ],
      "exemplos": [
        {
          "comando": "show interface configuration gigabitEthernet 1/0/5",
          "descricao": "Configuração da porta (velocidade, duplex, descrição)."
        },
        {
          "comando": "show cable-diagnostics interface gigabitEthernet 1/0/5",
          "descricao": "Teste do cabo da porta."
        }
      ],
      "conferir": "clear counters e repetir o show interface counters depois de alguns minutos para ver se os erros crescem",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.10, 8.11 e 8.12.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "erros na porta",
      "detalhe da porta",
      "contadores",
      "crc",
      "pacotes perdidos",
      "porta com problema"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "intelbras",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\ndescription PC-RECEPCAO\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\ndescription {{VALUE}}\nend",
    "descricao": "Grava um texto de identificação na porta (o que está ligado nela).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: 1/0/5."
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Texto de até 16 caracteres; com espaço, use aspas."
        }
      ],
      "avisos": [
        "No máximo 16 caracteres.",
        "Os caracteres \" < > , \\ & não são aceitos.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface configuration gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.1 e 8.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "descrição da porta",
      "nome da porta",
      "identificar porta",
      "description"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "intelbras",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nshutdown\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nshutdown\nend",
    "descricao": "Desativa a porta: o equipamento ligado nela perde a rede.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "avisos": [
        "Se for a porta por onde você está acessando o switch (ou o uplink), você perde o acesso.",
        "Se a porta alimenta câmera ou AP por PoE, o equipamento deixa de funcionar.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface status gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.4.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "desativar porta",
      "shutdown",
      "bloquear porta"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "intelbras",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nno shutdown\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nno shutdown\nend",
    "descricao": "Reativa uma porta que foi desligada com shutdown.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "avisos": [
        "Se a porta foi bloqueada pela detecção de loop, ela volta a ser bloqueada enquanto o loop existir.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface status gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.4.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ativar porta",
      "no shutdown",
      "habilitar porta"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "intelbras",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e as portas de cada uma",
    "comando": "show vlan brief",
    "descricao": "Lista as VLANs existentes com o nome e as portas que pertencem a cada uma.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show vlan summary",
          "descricao": "Só o resumo (quantas VLANs existem)."
        },
        {
          "comando": "show interface switchport gigabitEthernet 1/0/5",
          "descricao": "VLANs de uma porta específica."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.7, 13.8 e 13.9. Dúvida: para uma VLAN só, a sintaxe do manual é 'show vlan [id vlan-id]', mas o exemplo do mesmo manual usa 'show vlan 5'; teste qual das duas o firmware aceita.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlan",
      "ver vlan",
      "vlans do switch",
      "show vlan",
      "portas da vlan"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "intelbras",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "configure\nvlan 10\nname PC-RECEPCAO\nend",
    "modelo": "configure\nvlan {{VLAN}}\nname {{VALUE}}\nend",
    "descricao": "Cria a VLAN e dá um nome a ela. Criar a VLAN não coloca nenhuma porta nela.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'vlan' entra em INTELBRAS(config-vlan)#.",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "Número da VLAN, de 2 a 4094 (aceita lista: 2-10,100)."
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Nome da VLAN, até 16 caracteres."
        }
      ],
      "avisos": [
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show vlan brief",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.1 e 13.2.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "adicionar vlan"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "intelbras",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 untagged\nswitchport pvid 10\nno switchport general allowed vlan 1\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nswitchport general allowed vlan {{VLAN}} untagged\nswitchport pvid {{VLAN}}\nno switchport general allowed vlan 1\nend",
    "descricao": "Nesta CLI não há 'switchport mode access': a porta de acesso é feita colocando a VLAN sem tag (untagged), ajustando o PVID (VLAN de entrada) para ela e tirando a porta da VLAN 1.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: 1/0/5."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN de acesso (precisa existir)."
        }
      ],
      "avisos": [
        "O equipamento da porta muda de rede: perde o endereço até pegar um da nova VLAN.",
        "Não faça isso na porta por onde você gerencia o switch.",
        "Crie a VLAN antes (vlan-criar).",
        "O exemplo do manual digita 'switchport mode general' antes do 'allowed vlan'; se o switch recusar o 'switchport general allowed vlan', digite esse comando antes e repita.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.3 e 13.4. Dúvida: o manual diz que a lista do 'allowed vlan' vai de 2 a 4094; se o 'no switchport general allowed vlan 1' for recusado, a porta continua também na VLAN 1 sem tag (confira no show interface switchport).",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "colocar porta na vlan",
      "vlan da porta",
      "untagged",
      "pvid",
      "mudar vlan da porta"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "intelbras",
    "categoria": "access-trunk",
    "titulo": "Porta tronco (com tag) com a lista de VLANs",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10,20,30 tagged\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nswitchport general allowed vlan {{VLAN_LIST}} tagged\nend",
    "descricao": "Coloca a porta nas VLANs da lista com tag (802.1Q), para ligar outro switch, um AP ou um servidor de virtualização. Nesta CLI não há 'switchport mode trunk': o tronco é a porta com VLANs 'tagged'.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta, ex.: 1/0/5."
        },
        {
          "nome": "{{VLAN_LIST}}",
          "descricao": "Lista de VLANs, ex.: 10,20,30 ou 10-30."
        }
      ],
      "avisos": [
        "O comando ACRESCENTA as VLANs à porta; as que já estavam continuam. Para tirar uma, use 'no switchport general allowed vlan <n>'.",
        "Se uma VLAN da lista estava sem tag nesta porta e passar a tagged, o equipamento do outro lado perde essa rede até ser configurado igual.",
        "A VLAN 1 continua sem tag na porta (VLAN nativa = PVID).",
        "O exemplo do manual digita 'switchport mode general' antes; se o comando for recusado, digite-o e repita.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "tagged",
      "vlan com tag",
      "uplink",
      "802.1q"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "intelbras",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 tagged\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nswitchport general allowed vlan {{VLAN}} tagged\nend",
    "descricao": "O 'switchport general allowed vlan' adiciona a porta à VLAN indicada (manual, 13.3), sem mexer nas outras VLANs que a porta já tinha.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "avisos": [
        "Crie a VLAN antes (vlan-criar) e acrescente-a dos dois lados do tronco.",
        "Use 'tagged'; com 'untagged' a porta passaria a entregar essa VLAN sem tag.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan tronco",
      "adicionar vlan no trunk",
      "nova vlan no uplink",
      "tagged"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "intelbras",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "show power inline\nshow power inline information interface",
    "descricao": "O primeiro comando mostra o PoE do switch inteiro (limite e consumo); o segundo, porta a porta.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show power inline information interface gigabitEthernet 1/0/5",
          "descricao": "PoE de uma porta."
        },
        {
          "comando": "show power inline configuration interface",
          "descricao": "Configuração PoE (ligado, prioridade, limite) por porta."
        }
      ],
      "avisos": [
        "O orçamento total do SG 2404 PoE L2+ é de até 192 W; acima disso as portas de prioridade baixa são desligadas."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 50.8, 50.9 e 50.10.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "potência",
      "câmera sem energia",
      "ap sem energia",
      "power inline"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "intelbras",
    "categoria": "poe",
    "titulo": "Desligar e religar o PoE de uma porta (reiniciar câmera ou AP)",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\npower inline supply disable\npower inline supply enable\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\npower inline supply disable\npower inline supply enable\nend",
    "descricao": "Corta a energia PoE da porta e liga de novo, o que reinicia a câmera, o AP ou o telefone ligado nela.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "avisos": [
        "Digite as duas linhas separadamente e espere uns 10 segundos entre o disable e o enable; colado de uma vez, o equipamento pode não chegar a desligar.",
        "Se a porta for o uplink de um switch alimentado por PoE, tudo atrás dele cai."
      ],
      "conferir": "show power inline information interface gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 50.5. Dúvida: o tempo de espera entre desligar e religar não consta no manual; 10 s é margem prática.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar câmera",
      "reiniciar ap",
      "resetar poe",
      "religar poe",
      "desligar poe",
      "power cycle"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "intelbras",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "show mac address-table",
    "descricao": "Mostra os endereços MAC aprendidos, com a VLAN e a porta de cada um.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show mac address-table dynamic",
          "descricao": "Só os aprendidos (dinâmicos)."
        },
        {
          "comando": "show mac address-table interface gigabitEthernet 1/0/5",
          "descricao": "Só os de uma porta."
        },
        {
          "comando": "show mac address-table vid 10",
          "descricao": "Só os de uma VLAN."
        },
        {
          "comando": "show mac address-table count",
          "descricao": "Quantidade de MACs aprendidos."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 12.5, 12.9 e 12.10.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "mac address",
      "endereços mac",
      "show mac"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "intelbras",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "show mac address-table address 00:11:22:33:44:55",
    "modelo": "show mac address-table address {{MAC}}",
    "descricao": "Procura um endereço MAC na tabela e mostra a porta e a VLAN onde ele foi visto.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "parametros": [
        {
          "nome": "{{MAC}}",
          "descricao": "MAC no formato xx:xx:xx:xx:xx:xx (com dois-pontos)."
        }
      ],
      "exemplos": [
        {
          "comando": "show mac address-table address 00:11:22:33:44:55 vid 10",
          "descricao": "Restringe à VLAN 10."
        }
      ],
      "avisos": [
        "Se a porta mostrada for um uplink, o equipamento está atrás de outro switch: repita a busca no próximo."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 12.11.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar mac",
      "em que porta está",
      "procurar computador",
      "rastrear mac"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "intelbras",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "show lldp neighbor-information interface",
    "descricao": "Mostra os equipamentos vizinhos (switches, APs, telefones) que anunciam LLDP, porta a porta.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show lldp neighbor-information interface gigabitEthernet 1/0/5",
          "descricao": "Vizinho de uma porta."
        },
        {
          "comando": "show lldp",
          "descricao": "Configuração global do LLDP (se está ligado)."
        }
      ],
      "avisos": [
        "Se não aparecer nada, confira se o LLDP está ligado (show lldp); para ligar: configure, lldp, end."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 21.1, 21.10 e 21.13.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "lldp",
      "vizinhos",
      "quem está ligado na porta",
      "descobrir switch vizinho",
      "neighbor"
    ]
  },
  {
    "id": "ip-gerencia-alterar",
    "plataforma": "intelbras",
    "categoria": "management",
    "titulo": "Trocar o IP de gerência e o gateway",
    "comando": "configure\ninterface vlan 1\nip address 192.168.1.10 255.255.255.0\nexit\nip route 0.0.0.0 0.0.0.0 192.168.1.1\nend",
    "modelo": "configure\ninterface vlan 1\nip address {{IP}} 255.255.255.0\nexit\nip route 0.0.0.0 0.0.0.0 {{HOST}}\nend",
    "descricao": "Define o IP e a máscara da interface VLAN 1 (gerência) e a rota padrão (gateway).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "Novo IP do switch."
        },
        {
          "nome": "{{HOST}}",
          "descricao": "Gateway da rede de gerência."
        }
      ],
      "avisos": [
        "Ao trocar o IP você perde a sessão atual; reconecte pelo IP novo. Faça de preferência pelo console.",
        "Se a gerência não for na VLAN 1, troque o número da 'interface vlan'.",
        "Salve só depois de reconectar pelo IP novo; se der errado, um reboot volta o IP antigo."
      ],
      "conferir": "show ip interface brief",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.9, 22.2 e 22.9. Dúvida: o manual documenta 'ip route destino máscara próximo-salto', mas não traz exemplo com 0.0.0.0 (rota padrão); confira com show ip route.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ip-gerencia",
    "tags": [
      "trocar ip do switch",
      "mudar ip",
      "ip de gerência",
      "gateway",
      "rota padrão"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "intelbras",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "configure\nhostname SW-ANDAR2\nend",
    "modelo": "configure\nhostname {{DEVICE}}\nend",
    "descricao": "Define o nome do switch, que aparece no prompt e nas telas de informação.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "parametros": [
        {
          "nome": "{{DEVICE}}",
          "descricao": "Nome de 1 a 32 caracteres."
        }
      ],
      "exemplos": [
        {
          "comando": "location \"RACK SALA 01\"",
          "descricao": "Grava a localização física."
        },
        {
          "comando": "contact-info TI-PREFEITURA",
          "descricao": "Grava o contato do responsável."
        }
      ],
      "avisos": [
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show system-info",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.6.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "renomear switch",
      "identificar switch"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "intelbras",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "configure\nuser name admin2 privilege admin secret 0 SENHA_FORTE\nend",
    "modelo": "configure\nuser name {{USERNAME}} privilege admin secret 0 {{PASSWORD}}\nend",
    "descricao": "Cria (ou altera) um usuário de nível administrador; a senha fica guardada em MD5 na configuração.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "parametros": [
        {
          "nome": "{{USERNAME}}",
          "descricao": "Até 16 caracteres (letras, números e traço)."
        },
        {
          "nome": "{{PASSWORD}}",
          "descricao": "1 a 31 caracteres; o '0' antes dela indica que você está digitando a senha aberta."
        }
      ],
      "exemplos": [
        {
          "comando": "show user account-list",
          "descricao": "Lista os usuários."
        },
        {
          "comando": "no user name admin2",
          "descricao": "Apaga o usuário."
        }
      ],
      "avisos": [
        "Troque a senha de fábrica do admin.",
        "Níveis possíveis: admin, operator, power_user, user.",
        "Antes de apagar o admin, entre com o novo usuário e confirme que ele funciona.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show user account-list",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 3.2 e 3.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "novo usuário",
      "senha do switch",
      "administrador",
      "user name"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "intelbras",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "configure\nip ssh server\nip ssh version v2\ntelnet disable\nend",
    "descricao": "Liga o servidor SSH (versão 2) e desliga o Telnet, que trafega a senha aberta.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "avisos": [
        "Faça pelo console ou confirme antes que consegue entrar por SSH: se você está conectado por Telnet, o 'telnet disable' pode derrubar a sua sessão.",
        "O Telnet vem ligado de fábrica.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show ip ssh e show telnet-status",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 34.1, 34.3, 34.9, 35.1 e 35.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ssh",
    "tags": [
      "ligar ssh",
      "habilitar ssh",
      "desligar telnet",
      "acesso seguro",
      "ssh v2"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "intelbras",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "copy running-config startup-config",
    "descricao": "Grava a configuração em uso na memória, para que ela continue valendo depois de reiniciar.",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#).",
      "exemplos": [
        {
          "comando": "copy running-config backup-config",
          "descricao": "Grava também uma cópia de reserva no próprio switch."
        }
      ],
      "avisos": [
        "Nesta CLI não existe 'write' (ele é da outra linha Intelbras)."
      ],
      "conferir": "show startup-config",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.14.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar configuração",
      "copy run start",
      "salvar"
    ]
  },
  {
    "id": "backup",
    "plataforma": "intelbras",
    "categoria": "backup",
    "titulo": "Copiar a configuração para fora (TFTP)",
    "comando": "copy startup-config tftp ip-address 192.168.1.1 filename sw-andar2.cfg",
    "modelo": "copy startup-config tftp ip-address {{HOST}} filename {{FILE}}",
    "descricao": "Envia a configuração SALVA do switch para um servidor TFTP.",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#).",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "IP do servidor TFTP (IPv4 ou IPv6)."
        },
        {
          "nome": "{{FILE}}",
          "descricao": "Nome do arquivo no servidor."
        }
      ],
      "exemplos": [
        {
          "comando": "copy backup-config tftp ip-address 192.168.1.1 filename reserva.cfg",
          "descricao": "Exporta a cópia de reserva."
        }
      ],
      "avisos": [
        "Copia a configuração salva, não a que está rodando: salve antes (copy running-config startup-config).",
        "O servidor TFTP precisa estar no ar e acessível a partir do IP de gerência do switch.",
        "TFTP não tem senha nem criptografia: use só na rede interna."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.15.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "cópia de segurança",
      "exportar configuração",
      "tftp",
      "salvar fora"
    ]
  },
  {
    "id": "log",
    "plataforma": "intelbras",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "show logging buffer",
    "descricao": "Mostra os registros de eventos guardados na memória (somem ao reiniciar).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show logging buffer level 4",
          "descricao": "Só de severidade 0 a 4 (os mais graves)."
        },
        {
          "comando": "show logging flash",
          "descricao": "Log gravado na flash (sobrevive ao reinício)."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 53.14 e 53.15.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "registro de eventos",
      "ver log",
      "syslog",
      "erros do switch"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "intelbras",
    "categoria": "reboot",
    "titulo": "Reiniciar o equipamento",
    "comando": "reboot",
    "descricao": "Reinicia o switch. Toda a rede ligada nele cai por alguns minutos.",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#).",
      "exemplos": [
        {
          "comando": "reboot-schedule in 200 save_before_reboot",
          "descricao": "(modo de configuração) Agenda o reinício para daqui a 200 minutos, salvando antes."
        }
      ],
      "avisos": [
        "O que não foi salvo se perde: salve antes (copy running-config startup-config).",
        "Não confunda com 'reset', que volta o switch ao padrão de fábrica.",
        "Não desligue o switch da tomada durante o reinício."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.12.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar switch",
      "reboot",
      "reset",
      "desligar e ligar"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "intelbras",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP",
    "comando": "configure\nsystem-time ntp UTC-03:00 192.168.1.1 192.168.1.1 12\nend",
    "modelo": "configure\nsystem-time ntp UTC-03:00 {{HOST}} {{HOST}} 12\nend",
    "descricao": "Define o fuso horário (Brasília = UTC-03:00), o servidor NTP principal, o reserva e de quantas em quantas horas o switch consulta.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "sintaxe": "system-time ntp {fuso} {servidor-principal} {servidor-reserva} {intervalo-em-horas}",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "IP do servidor NTP (o comando pede IP, não nome)."
        }
      ],
      "avisos": [
        "Os quatro campos são obrigatórios; sem servidor reserva, repita o principal.",
        "O Brasil não tem horário de verão desde 2019: confira com show system-time dst e, se estiver ligado, desligue com 'no system-time dst'.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show system-time ntp e show system-time",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.2, 4.32 e 4.34. Dúvida: o manual não diz se o servidor reserva pode repetir o principal.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "acertar hora",
      "relógio",
      "horário",
      "fuso horário",
      "data e hora"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "intelbras",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "show ip interface brief\nshow ip route",
    "descricao": "Mostra o endereço IP das interfaces de gerência (interface VLAN) e as rotas, incluindo a rota padrão (gateway).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show ip interface vlan 1",
          "descricao": "Detalhes da interface VLAN 1."
        }
      ],
      "avisos": [
        "O IP de fábrica é 192.168.0.1 (manual, seção 1.1.1).",
        "Para trocar o IP veja a entrada ip-gerencia-alterar."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 22.13, 22.14 e 22.15.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "ip do switch",
      "ip de gerência",
      "gateway",
      "rota padrão",
      "endereço do switch"
    ]
  },
  {
    "id": "historico",
    "plataforma": "intelbras",
    "categoria": "cli-basics",
    "titulo": "Ver os últimos comandos digitados",
    "comando": "history",
    "descricao": "Mostra os últimos 20 comandos digitados no modo atual.",
    "detalhes": {
      "onde": "Em qualquer modo (INTELBRAS# ou INTELBRAS(config)#).",
      "exemplos": [
        {
          "comando": "history clear",
          "descricao": "Apaga o histórico do modo atual."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 2.9 e 2.10.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "histórico",
      "comandos digitados",
      "history"
    ]
  },
  {
    "id": "cpu-memoria",
    "plataforma": "intelbras",
    "categoria": "hardware",
    "titulo": "Uso de CPU e de memória",
    "comando": "show cpu-utilization\nshow memory-utilization",
    "descricao": "Mostra o uso de processador e de memória nos últimos 5 segundos, 1 minuto e 5 minutos. CPU alta constante costuma indicar loop ou tempestade de broadcast.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.36 e 4.37.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu alta",
      "uso de cpu",
      "memória",
      "switch lento",
      "processador"
    ]
  },
  {
    "id": "contadores-zerar",
    "plataforma": "intelbras",
    "categoria": "counters",
    "titulo": "Zerar os contadores das portas",
    "comando": "clear counters",
    "descricao": "Zera as estatísticas de todas as portas, para acompanhar se os erros voltam a crescer.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "clear counters interface gigabitEthernet 1/0/5",
          "descricao": "Zera só uma porta."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.9.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "zerar contadores",
      "limpar contadores",
      "clear counters",
      "zerar erros"
    ]
  },
  {
    "id": "cabo-testar",
    "plataforma": "intelbras",
    "categoria": "port-check",
    "titulo": "Testar o cabo de uma porta",
    "comando": "show cable-diagnostics interface gigabitEthernet 1/0/5",
    "modelo": "show cable-diagnostics interface gigabitEthernet {{INTERFACE}}",
    "descricao": "Faz o diagnóstico do cabo ligado na porta (estado dos pares e distância aproximada do defeito).",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "avisos": [
        "O manual não diz se o teste derruba o link durante a medição; evite em porta de uplink em horário de uso."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.35.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "testar cabo",
      "cabo rompido",
      "diagnóstico de cabo",
      "cable test",
      "distância do defeito"
    ]
  },
  {
    "id": "velocidade-porta",
    "plataforma": "intelbras",
    "categoria": "port-config",
    "titulo": "Fixar velocidade e duplex de uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nspeed 100\nduplex full\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nspeed 100\nduplex full\nend",
    "descricao": "Força a velocidade e o modo duplex da porta (por padrão é automático).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "exemplos": [
        {
          "comando": "no speed",
          "descricao": "Volta a velocidade para automático."
        },
        {
          "comando": "no duplex",
          "descricao": "Volta o duplex para automático."
        }
      ],
      "avisos": [
        "Os dois lados precisam ficar iguais; fixar só de um lado causa erros e lentidão.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 8.6 e 8.8.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "velocidade da porta",
      "duplex",
      "forçar 100",
      "speed",
      "auto negociação"
    ]
  },
  {
    "id": "vlan-porta",
    "plataforma": "intelbras",
    "categoria": "vlan",
    "titulo": "VLANs de uma porta",
    "comando": "show interface switchport gigabitEthernet 1/0/5",
    "modelo": "show interface switchport gigabitEthernet {{INTERFACE}}",
    "descricao": "Mostra o PVID (VLAN de entrada sem tag) e as VLANs com e sem tag de uma porta.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.10.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vlan da porta",
      "pvid",
      "tagged untagged",
      "conferir vlan"
    ]
  },
  {
    "id": "vlan-apagar",
    "plataforma": "intelbras",
    "categoria": "vlan",
    "titulo": "Apagar uma VLAN",
    "comando": "configure\nno vlan 10\nend",
    "modelo": "configure\nno vlan {{VLAN}}\nend",
    "descricao": "Exclui a VLAN do switch; as portas que estavam nela deixam de passar essa rede.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "avisos": [
        "Confira antes com show vlan brief quais portas usam a VLAN.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.1.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "apagar vlan",
      "excluir vlan",
      "remover vlan",
      "no vlan"
    ]
  },
  {
    "id": "vlan-tirar-porta",
    "plataforma": "intelbras",
    "categoria": "vlan",
    "titulo": "Tirar uma VLAN de uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nno switchport general allowed vlan 10\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nno switchport general allowed vlan {{VLAN}}\nend",
    "descricao": "Remove a porta da VLAN indicada, sem mexer nas outras VLANs da porta.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "avisos": [
        "Num tronco, a VLAN removida para de passar para o outro switch.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 13.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan do tronco",
      "remover vlan da porta",
      "no allowed vlan"
    ]
  },
  {
    "id": "poe-desligar",
    "plataforma": "intelbras",
    "categoria": "poe",
    "titulo": "Desligar o PoE de uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\npower inline supply disable\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\npower inline supply disable\nend",
    "descricao": "Corta a energia PoE da porta (a porta continua passando dados).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'configure' entra em INTELBRAS(config)# e 'interface gigabitEthernet' entra em INTELBRAS(config-if)#.",
      "exemplos": [
        {
          "comando": "power inline supply enable",
          "descricao": "Religa o PoE da porta."
        },
        {
          "comando": "power inline priority high",
          "descricao": "Prioridade alta: é a última a ser cortada se faltar potência."
        }
      ],
      "avisos": [
        "O equipamento alimentado pela porta desliga.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 50.5.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "desligar poe",
      "cortar energia",
      "power inline supply"
    ]
  },
  {
    "id": "arp-tabela",
    "plataforma": "intelbras",
    "categoria": "arp",
    "titulo": "Tabela ARP",
    "comando": "show arp",
    "descricao": "Mostra a relação entre endereços IP e MAC que o switch conhece.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show arp 192.168.1.10",
          "descricao": "Procura um IP."
        }
      ],
      "avisos": [
        "Num switch de camada 2 a tabela só traz os IPs que falaram com o próprio switch (gerência)."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 24.11.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "tabela arp",
      "ip e mac",
      "show arp",
      "descobrir mac pelo ip"
    ]
  },
  {
    "id": "lacp-criar",
    "plataforma": "intelbras",
    "categoria": "lacp",
    "titulo": "Agregar portas com LACP",
    "comando": "configure\ninterface range gigabitEthernet 1/0/23-24\nchannel-group 1 mode active\nend",
    "modelo": "configure\ninterface range gigabitEthernet 1/0/23-24\nchannel-group {{PORT_CHANNEL}} mode active\nend",
    "descricao": "Junta as portas num grupo de agregação (LAG) negociado por LACP, somando banda e dando redundância.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); 'interface range' entra em INTELBRAS(config-if-range)#.",
      "parametros": [
        {
          "nome": "{{PORT_CHANNEL}}",
          "descricao": "Número do grupo, de 1 a 14."
        }
      ],
      "exemplos": [
        {
          "comando": "channel-group 1 mode on",
          "descricao": "Agregação estática (sem LACP)."
        },
        {
          "comando": "show etherchannel summary",
          "descricao": "Resumo dos grupos."
        }
      ],
      "avisos": [
        "Configure os dois lados antes de ligar o segundo cabo: agregação só de um lado pode fazer loop.",
        "As portas do grupo precisam ter a mesma velocidade e as mesmas VLANs.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show etherchannel summary",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 11.1 e 11.5.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "lacp",
      "agregação",
      "link aggregation",
      "port-channel",
      "etherchannel",
      "juntar portas"
    ]
  },
  {
    "id": "lacp-estado",
    "plataforma": "intelbras",
    "categoria": "lacp",
    "titulo": "Estado da agregação de portas",
    "comando": "show etherchannel summary",
    "descricao": "Mostra os grupos de agregação e as portas de cada um.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show lacp 1 neighbor",
          "descricao": "Vizinho LACP do grupo 1."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 11.5 e 11.7.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "estado lacp",
      "agregação",
      "etherchannel",
      "port-channel"
    ]
  },
  {
    "id": "stp-estado",
    "plataforma": "intelbras",
    "categoria": "stp",
    "titulo": "Estado do Spanning Tree",
    "comando": "show spanning-tree active",
    "descricao": "Mostra a ponte raiz e o papel e estado de cada porta no Spanning Tree.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "exemplos": [
        {
          "comando": "show spanning-tree interface gigabitEthernet 1/0/5",
          "descricao": "STP de uma porta."
        }
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 20.23 e 20.25.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "spanning tree",
      "stp",
      "loop",
      "porta bloqueada",
      "root bridge"
    ]
  },
  {
    "id": "stp-ligar",
    "plataforma": "intelbras",
    "categoria": "stp",
    "titulo": "Ligar o Spanning Tree em modo RSTP",
    "comando": "configure\nspanning-tree mode rstp\nspanning-tree\nend",
    "descricao": "Escolhe o modo RSTP e liga o Spanning Tree no switch, para bloquear caminhos em loop.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "avisos": [
        "Ao ligar, as portas recalculam o estado por alguns segundos e o tráfego pode parar.",
        "O STP também precisa estar ligado nas portas (spanning-tree no modo de interface).",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show spanning-tree active",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 20.2, 20.3 e 20.5.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "ligar stp",
      "rstp",
      "evitar loop",
      "spanning-tree"
    ]
  },
  {
    "id": "loop-deteccao",
    "plataforma": "intelbras",
    "categoria": "stp",
    "titulo": "Ligar a detecção de loop",
    "comando": "configure\nloopback-detection\ninterface gigabitEthernet 1/0/5\nloopback-detection\nend",
    "modelo": "configure\nloopback-detection\ninterface gigabitEthernet {{INTERFACE}}\nloopback-detection\nend",
    "descricao": "Liga a detecção de loop no switch e na porta: se um cabo fechar um laço, a porta é tratada conforme o modo configurado.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "avisos": [
        "O que acontece com a porta depende do 'loopback-detection config process-mode' (alert, port-based ou vlan-based).",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show loopback-detection interface",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 10.1, 10.4 e 10.8.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "detecção de loop",
      "loopback detection",
      "loop na rede",
      "cabo em loop"
    ]
  },
  {
    "id": "usuarios-listar",
    "plataforma": "intelbras",
    "categoria": "users",
    "titulo": "Listar os usuários",
    "comando": "show user account-list",
    "descricao": "Mostra os usuários cadastrados e o nível de cada um.",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#) ou de configuração.",
      "avisos": [
        "Só administrador vê esta lista."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 3.3.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "usuários",
      "contas",
      "quem acessa"
    ]
  },
  {
    "id": "enable-senha",
    "plataforma": "intelbras",
    "categoria": "security",
    "titulo": "Senha do modo privilegiado (enable)",
    "comando": "configure\nenable secret 0 SENHA_FORTE\nend",
    "modelo": "configure\nenable secret 0 {{PASSWORD}}\nend",
    "descricao": "Define a senha pedida no 'enable'. Por padrão não há senha.",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "avisos": [
        "Guarde a senha: sem ela não se entra no modo privilegiado.",
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 2.4.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "senha enable",
      "enable secret",
      "proteger modo privilegiado"
    ]
  },
  {
    "id": "log-servidor",
    "plataforma": "intelbras",
    "categoria": "logs",
    "titulo": "Enviar o log para um servidor syslog",
    "comando": "configure\nlogging host index 1 192.168.1.1 6\nend",
    "modelo": "configure\nlogging host index 1 {{HOST}} 6\nend",
    "descricao": "Manda os registros com severidade de 0 a 6 para um servidor syslog (até 4 servidores).",
    "detalhes": {
      "onde": "Começa no modo privilegiado (INTELBRAS#); o 'configure' entra no modo de configuração (INTELBRAS(config)#).",
      "avisos": [
        "A mudança vale na hora, mas some no próximo reinício se não for salva: copy running-config startup-config."
      ],
      "conferir": "show logging loghost",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 53.6.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "syslog",
      "servidor de log",
      "log remoto"
    ]
  },
  {
    "id": "config-salva",
    "plataforma": "intelbras",
    "categoria": "backup",
    "titulo": "Ver a configuração salva",
    "comando": "show startup-config",
    "descricao": "Mostra a configuração gravada, a que o switch carrega ao ligar.",
    "detalhes": {
      "onde": "No modo privilegiado (prompt INTELBRAS#), depois do enable; também funciona dentro do modo de configuração.",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.31.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "configuração salva",
      "startup config",
      "show start"
    ]
  },
  {
    "id": "config-restaurar",
    "plataforma": "intelbras",
    "categoria": "backup",
    "titulo": "Restaurar configuração de um servidor TFTP",
    "comando": "copy tftp startup-config ip-address 192.168.1.1 filename sw-andar2.cfg",
    "modelo": "copy tftp startup-config ip-address {{HOST}} filename {{FILE}}",
    "descricao": "Baixa um arquivo de configuração do TFTP e grava como configuração salva; passa a valer no próximo reinício.",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#).",
      "avisos": [
        "Substitui a configuração salva inteira.",
        "Use um arquivo do mesmo modelo e firmware.",
        "Depois do reinício o IP de gerência pode mudar para o do arquivo."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.16.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "restaurar backup",
      "importar configuração",
      "tftp",
      "voltar configuração"
    ]
  },
  {
    "id": "firmware-atualizar",
    "plataforma": "intelbras",
    "categoria": "firmware",
    "titulo": "Atualizar o firmware por TFTP",
    "comando": "firmware upgrade ip-address 192.168.1.1 filename firmware.bin",
    "modelo": "firmware upgrade ip-address {{HOST}} filename firmware.bin",
    "descricao": "Grava o firmware novo na imagem de reserva e pergunta se reinicia com ela.",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#).",
      "avisos": [
        "Use só firmware do site da Intelbras para este modelo.",
        "Faça backup da configuração antes.",
        "Não desligue o switch durante a gravação."
      ],
      "conferir": "show image-info",
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.24 e 4.28.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "atualizar firmware",
      "upgrade",
      "nova versão",
      "tftp"
    ]
  },
  {
    "id": "reset-fabrica",
    "plataforma": "intelbras",
    "categoria": "reboot",
    "titulo": "Voltar ao padrão de fábrica",
    "comando": "reset",
    "descricao": "Apaga toda a configuração e volta o switch ao padrão de fábrica (IP 192.168.0.1, usuário admin).",
    "detalhes": {
      "onde": "No modo privilegiado (INTELBRAS#).",
      "avisos": [
        "Toda a configuração se perde, inclusive VLANs e IP de gerência.",
        "Faça backup antes (copy startup-config tftp)."
      ],
      "compatibilidade": "Intelbras SG 2404 PoE L2+ com a CLI de portas gigabitEthernet 1/0/x (a do Manual da CLI 02/22). A CLI do SG 2404 POE (manual da CLI 01/22) é da mesma família, com diferenças. NÃO vale para SG 2404 MR L2+, SG 5204 MR L2+, SG 1002 PoE L2+, SG 1602 PoE MAX nem para unidades do SG 2404 PoE L2+ cuja CLI usa 'GigabitEthernet 0/x' e 'write' (manual do usuário de 2023); também não vale para a série S23/S33 (S2328G-B, S3300G), que usa Comware.",
      "premissa": "Documentação oficial Intelbras: Manual da Interface de Linha de Comandos (CLI) - SG 2404 PoE L2+, revisão 02/22, seção 4.11.",
      "documentacao": "https://backend.intelbras.com/sites/default/files/2022-05/Manual_SG%202404%20PoE%20L2%20%2B_portugues_02-22_1.pdf"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "padrão de fábrica",
      "resetar switch",
      "apagar configuração",
      "reset"
    ]
  },
  {
    "id": "modos",
    "plataforma": "tplink",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair do modo de configuração",
    "comando": "enable\nconfigure\ninterface gigabitEthernet 1/0/5\nexit\nend",
    "modelo": "enable\nconfigure\ninterface gigabitEthernet {{INTERFACE}}\nexit\nend",
    "descricao": "enable sobe para o modo privilegiado (#); configure entra na configuração; interface gigabitEthernet 1/0/5 entra numa porta; exit sobe um nível; end volta ao #.",
    "detalhes": {
      "onde": "Logo após o login (Switch>).",
      "exemplos": [
        {
          "comando": "interface range gigabitEthernet 1/0/1-8",
          "descricao": "Configura várias portas de uma vez."
        }
      ],
      "avisos": [
        "O que se digita vale na hora, mas some no reinício se não for salvo (copy running-config startup-config)."
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (modes) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "enable",
      "configure",
      "exit",
      "end",
      "prompt"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "tplink",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos",
    "comando": "show ?",
    "descricao": "? lista o que pode vir em seguida; Tab completa a palavra.",
    "detalhes": {
      "onde": "Em qualquer modo.",
      "exemplos": [
        {
          "comando": "show interface ?",
          "descricao": "O que pode vir depois de show interface."
        },
        {
          "comando": "no clipaging",
          "descricao": "Tira a pausa das listagens longas."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (modes) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "interrogação",
      "completar comando",
      "tab"
    ]
  },
  {
    "id": "versao",
    "plataforma": "tplink",
    "categoria": "general",
    "titulo": "Modelo, versão do firmware e tempo ligado",
    "comando": "show system-info",
    "descricao": "Mostra modelo (descrição do sistema), nome, MAC, versão de hardware e firmware, hora e tempo ligado.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (sysinfo) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "firmware",
      "modelo",
      "uptime",
      "tempo ligado",
      "system-info"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "tplink",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show running-config",
    "descricao": "Mostra a configuração que está valendo agora (inclusive o que ainda não foi salvo).",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show startup-config",
          "descricao": "A configuração salva, que volta no próximo reinício."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tp-run) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "ver configuração",
      "configuração atual",
      "running-config"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "tplink",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas",
    "comando": "show interface status",
    "descricao": "Estado do link, velocidade e duplex de todas as portas. Para a VLAN (PVID) de cada porta use show interface switchport.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show interface configuration",
          "descricao": "Estado administrativo, negociação e descrição das portas."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tp-int) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "porta ligada",
      "link",
      "velocidade",
      "duplex"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "tplink",
    "categoria": "port-check",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "show interface status gigabitEthernet 1/0/5\nshow interface counters gigabitEthernet 1/0/5",
    "modelo": "show interface status gigabitEthernet {{INTERFACE}}\nshow interface counters gigabitEthernet {{INTERFACE}}",
    "descricao": "Link, velocidade e duplex da porta, e os contadores de pacotes e erros dela.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        }
      ],
      "exemplos": [
        {
          "comando": "clear counters interface gigabitEthernet 1/0/5",
          "descricao": "Zera os contadores da porta."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (cnt) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhe da porta",
      "erros na porta",
      "crc",
      "contadores da porta"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "tplink",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição) a uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\ndescription PC-RECEPCAO\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\ndescription {{VALUE}}\nend",
    "descricao": "Grava um nome na porta.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Texto da descrição."
        }
      ],
      "conferir": "show interface configuration gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (desc) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "nome da porta",
      "descrição da porta",
      "description"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "tplink",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nshutdown\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nshutdown\nend",
    "descricao": "Desliga a porta até no shutdown.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        }
      ],
      "avisos": [
        "O equipamento na porta perde a rede.",
        "Não desligue a porta por onde você está conectado."
      ],
      "conferir": "show interface status gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (shut) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "desativar porta",
      "shutdown"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "tplink",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nno shutdown\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nno shutdown\nend",
    "descricao": "Religa a porta desligada com shutdown.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        }
      ],
      "conferir": "show interface status gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (shut) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ativar porta",
      "no shutdown"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "tplink",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e as portas de cada uma",
    "comando": "show vlan",
    "descricao": "Lista as VLANs 802.1Q com nome e portas.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show vlan id 10",
          "descricao": "Só a VLAN 10."
        },
        {
          "comando": "show vlan brief",
          "descricao": "Resumo."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tp-vlan) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "portas da vlan",
      "show vlan"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "tplink",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN com nome",
    "comando": "configure\nvlan 10\nname PC-RECEPCAO\nend",
    "modelo": "configure\nvlan {{VLAN}}\nname {{VALUE}}\nend",
    "descricao": "Cria a VLAN e dá nome a ela.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; vlan entra em Switch(config-vlan)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "Número da VLAN (2 a 4094)."
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Nome (até 16 caracteres)."
        }
      ],
      "avisos": [
        "O nome aceita no máximo 16 caracteres.",
        "Criar a VLAN não coloca porta nenhuma nela."
      ],
      "conferir": "show vlan id 10",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (vlan-create) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "tplink",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 untagged\nswitchport pvid 10\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nswitchport general allowed vlan {{VLAN}} untagged\nswitchport pvid {{VLAN}}\nend",
    "descricao": "Na TP-Link a porta é do tipo 'general': a VLAN entra sem tag (untagged) e o PVID diz em que VLAN cai o tráfego sem tag que chega.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN da porta."
        }
      ],
      "exemplos": [
        {
          "comando": "no switchport general allowed vlan 1",
          "descricao": "Tira a porta da VLAN 1, se ela não deve ficar lá (sugestão da origem; não confirmada no guia, que fala em VLAN 2 a 4094)."
        }
      ],
      "avisos": [
        "O equipamento na porta muda de rede na hora.",
        "Faltando o switchport pvid, o tráfego que chega continua indo para a VLAN antiga.",
        "A porta continua na VLAN 1 sem tag até ser tirada dela."
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (access) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "untagged",
      "pvid",
      "colocar porta na vlan"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "tplink",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com a lista de VLANs permitidas",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10,20,30 tagged\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nswitchport general allowed vlan {{VLAN_LIST}} tagged\nend",
    "descricao": "Na TP-Link não há 'modo tronco': a porta passa as VLANs com tag que forem permitidas como tagged. O comando acrescenta à lista; para tirar uma, use no switchport general allowed vlan.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        },
        {
          "nome": "{{VLAN_LIST}}",
          "descricao": "VLANs separadas por vírgula; faixa com hífen (2-3,5)."
        }
      ],
      "avisos": [
        "A outra ponta precisa ter as mesmas VLANs com tag.",
        "A VLAN 1 continua sem tag (PVID 1) a não ser que seja mudada; ela é a 'nativa' do tronco."
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020). Firmwares antigos (ex.: TL-SG3424 v1/T2600G v1) tinham switchport mode trunk e switchport trunk allowed vlan; não confirmado nos guias atuais.",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "uplink",
      "vlans tagged",
      "802.1q"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "tplink",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nswitchport general allowed vlan 10 tagged\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nswitchport general allowed vlan {{VLAN}} tagged\nend",
    "descricao": "Acrescenta a VLAN com tag na porta; as que já estavam continuam.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN a acrescentar."
        }
      ],
      "conferir": "show interface switchport gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tagged) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan tagged",
      "passar vlan no uplink"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "tplink",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "show power inline\nshow power inline information interface",
    "descricao": "O primeiro mostra a potência total do switch (limite e consumo); o segundo mostra, por porta, se está entregando energia, a potência e a classe do aparelho. Só nos modelos PoE (P/MP).",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show power inline information interface gigabitEthernet 1/0/5",
          "descricao": "Só uma porta."
        },
        {
          "comando": "show power inline configuration interface",
          "descricao": "Configuração de PoE por porta (habilitado, prioridade, limite)."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "energia na porta",
      "câmera sem energia"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "tplink",
    "categoria": "poe",
    "titulo": "Reiniciar o PoE de uma porta (religar câmera ou AP)",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\npower inline supply disable\npower inline supply enable\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\npower inline supply disable\npower inline supply enable\nend",
    "descricao": "Corta a energia da porta e devolve em seguida: a câmera ou AP reinicia.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta PoE no formato 1/0/5."
        }
      ],
      "avisos": [
        "Espere uns 10 segundos entre disable e enable.",
        "Não esqueça o enable: sem ele a porta fica sem energia."
      ],
      "conferir": "show power inline information interface gigabitEthernet 1/0/5",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar câmera",
      "religar câmera",
      "reiniciar ap",
      "resetar poe",
      "power inline supply"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "tplink",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "show mac address-table",
    "descricao": "Todos os MACs aprendidos, com VLAN e porta.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show mac address-table dynamic",
          "descricao": "Só os aprendidos."
        },
        {
          "comando": "show mac address-table all",
          "descricao": "Forma de firmwares antigos."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tp-mac) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020). A origem usa show mac address-table all, que é de firmware antigo; os guias de 2020 e 2025 usam o comando sem 'all'.",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "endereços mac",
      "mac address table"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "tplink",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "show mac address-table address 00:11:22:33:44:55",
    "modelo": "show mac address-table address {{MAC}}",
    "descricao": "Mostra a porta e a VLAN em que o MAC foi visto.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "{{MAC}}",
          "descricao": "MAC no formato 00:11:22:33:44:55."
        }
      ],
      "exemplos": [
        {
          "comando": "show mac address-table address 00:11:22:33:44:55 vid 10",
          "descricao": "Restringe à VLAN 10."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (mac-find) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar equipamento",
      "em que porta está"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "tplink",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "show lldp neighbor-information interface",
    "descricao": "Informações dos vizinhos LLDP de todas as portas (ou de uma).",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show lldp neighbor-information interface gigabitEthernet 1/0/5",
          "descricao": "Só uma porta."
        }
      ],
      "avisos": [
        "O LLDP precisa estar ligado (lldp, no modo de configuração); em vários firmwares já vem ligado."
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (lldp) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020). A origem traz show lldp neighbor-information sem 'interface'; os guias oficiais mostram o comando com 'interface' (porta opcional).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "lldp",
    "tags": [
      "vizinhos",
      "lldp",
      "o que está ligado na porta"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "tplink",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "configure\ninterface vlan 10\nip address 192.168.1.10 255.255.255.0\nexit\nip route 0.0.0.0 0.0.0.0 192.168.1.1\nend",
    "modelo": "configure\ninterface vlan {{VLAN}}\nip address {{IP}} 255.255.255.0\nexit\nip route 0.0.0.0 0.0.0.0 {{HOST}}\nend",
    "descricao": "Define o IP da interface de gerência (VLAN) e a rota padrão para o gateway.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface vlan entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN de gerência."
        },
        {
          "nome": "{{IP}}",
          "descricao": "IP do switch."
        },
        {
          "nome": "{{HOST}}",
          "descricao": "Gateway padrão."
        }
      ],
      "avisos": [
        "IP ou VLAN errados tiram o acesso remoto: faça pelo console.",
        "Se a VLAN estava em DHCP (ip address-alloc dhcp), o IP fixo substitui."
      ],
      "conferir": "show ip interface brief",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020). Em firmwares antigos de camada 2 a gerência podia ser feita por ip management-vlan e o gateway por outro comando; não confirmado.",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do switch",
      "gateway",
      "mudar ip do switch",
      "rota padrão"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "tplink",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "configure\nhostname SW-ANDAR2\nend",
    "modelo": "configure\nhostname {{DEVICE}}\nend",
    "descricao": "Muda o nome do sistema (até 32 caracteres).",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{DEVICE}}",
          "descricao": "Nome do switch."
        }
      ],
      "conferir": "show system-info",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "renomear switch"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "tplink",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "configure\nuser name admin2 privilege admin password SENHA_FORTE\nend",
    "modelo": "configure\nuser name {{USERNAME}} privilege admin password {{PASSWORD}}\nend",
    "descricao": "Cria um usuário com nível admin (pode ver e mudar tudo).",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{USERNAME}}",
          "descricao": "Nome (até 16 caracteres, sem espaço)."
        },
        {
          "nome": "{{PASSWORD}}",
          "descricao": "Senha de 6 a 31 caracteres, sem espaço."
        }
      ],
      "exemplos": [
        {
          "comando": "user name admin2 privilege admin secret 0 SENHA_FORTE",
          "descricao": "Variante que grava a senha com hash."
        }
      ],
      "conferir": "show user account-list",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "usuário admin",
      "trocar senha",
      "user name"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "tplink",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "configure\nip ssh server\ntelnet disable\nend",
    "descricao": "Liga o servidor SSH e desliga o Telnet (que vem ligado de fábrica e manda a senha aberta).",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; end volta ao #.",
      "avisos": [
        "Se você está por Telnet, teste o SSH em outra janela antes de desligar o Telnet.",
        "Em firmwares antigos o SSH só funciona depois de carregar uma chave (ip ssh download); confira com show ip ssh."
      ],
      "conferir": "show ip ssh",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ssh",
    "tags": [
      "ligar ssh",
      "habilitar ssh",
      "desligar telnet",
      "acesso seguro"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "tplink",
    "categoria": "backup",
    "titulo": "Salvar a configuração",
    "comando": "copy running-config startup-config",
    "descricao": "Grava a configuração em uso para ela voltar depois de um reinício.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "avisos": [
        "Sem salvar, tudo some no próximo reinício."
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tp-save) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar configuração",
      "copy run start"
    ]
  },
  {
    "id": "backup",
    "plataforma": "tplink",
    "categoria": "backup",
    "titulo": "Copiar a configuração para fora (TFTP)",
    "comando": "copy startup-config tftp ip-address 192.168.1.10 filename sw-andar2.cfg",
    "modelo": "copy startup-config tftp ip-address {{IP}} filename {{FILE}}",
    "descricao": "Envia a configuração salva para um servidor TFTP. Salve antes (copy running-config startup-config) para a cópia sair atualizada.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP do servidor TFTP."
        },
        {
          "nome": "{{FILE}}",
          "descricao": "Nome do arquivo."
        }
      ],
      "avisos": [
        "O servidor TFTP precisa estar aberto (porta UDP 69 liberada).",
        "O exemplo do guia usa o nome sem extensão e o switch pode acrescentar .cfg sozinho."
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (tftp) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "cópia da configuração",
      "tftp",
      "exportar configuração"
    ]
  },
  {
    "id": "log",
    "plataforma": "tplink",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "show logging buffer",
    "descricao": "Mensagens do log guardadas na memória (somem no reinício).",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "show logging flash",
          "descricao": "Log gravado na flash, que sobrevive ao reinício."
        },
        {
          "comando": "show logging buffer level 4",
          "descricao": "Só avisos e mais graves."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "eventos",
      "registro do switch",
      "syslog"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "tplink",
    "categoria": "reboot",
    "titulo": "Reiniciar o equipamento",
    "comando": "reboot",
    "descricao": "Reinicia o switch. Salve a configuração antes.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "avisos": [
        "Toda a rede que passa pelo switch cai durante a inicialização.",
        "Não desligue da tomada durante o reinício."
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (reboot) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar switch",
      "reboot",
      "religar switch"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "tplink",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP",
    "comando": "configure\nsystem-time ntp UTC-03:00 192.168.1.1 192.168.1.1 12\nend",
    "modelo": "configure\nsystem-time ntp UTC-03:00 {{HOST}} {{HOST}} 12\nend",
    "descricao": "Define o fuso de Brasília (UTC-03:00), o servidor NTP principal, o reserva e de quantas em quantas horas buscar a hora.",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; end volta ao #.",
      "sintaxe": "system-time ntp <fuso> <servidor-principal> <servidor-reserva> <intervalo-em-horas>",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "Servidor NTP. O comando exige dois servidores: se só tiver um, repita o mesmo."
        },
        {
          "nome": "12",
          "descricao": "Intervalo de atualização, em horas."
        }
      ],
      "avisos": [
        "O Brasil não tem horário de verão desde 2019: não configure system-time dst."
      ],
      "conferir": "show system-time ntp",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "acertar hora",
      "relógio",
      "fuso horário",
      "horário errado"
    ]
  },
  {
    "id": "mac-porta",
    "plataforma": "tplink",
    "categoria": "mac",
    "titulo": "MACs vistos numa porta",
    "comando": "show mac address-table interface gigabitEthernet 1/0/5",
    "modelo": "show mac address-table interface gigabitEthernet {{INTERFACE}}",
    "descricao": "Quais equipamentos aparecem atrás da porta.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (mac-port) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "mac da porta",
      "quem está na porta"
    ]
  },
  {
    "id": "trunk-remover",
    "plataforma": "tplink",
    "categoria": "access-trunk",
    "titulo": "Tirar uma VLAN de uma porta",
    "comando": "configure\ninterface gigabitEthernet 1/0/5\nno switchport general allowed vlan 10\nend",
    "modelo": "configure\ninterface gigabitEthernet {{INTERFACE}}\nno switchport general allowed vlan {{VLAN}}\nend",
    "descricao": "Tira a porta da VLAN (com ou sem tag).",
    "detalhes": {
      "onde": "Comece no modo privilegiado (Switch#). configure entra em Switch(config)#; interface gigabitEthernet entra em Switch(config-if)#; end volta ao #.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "VLAN a remover."
        }
      ],
      "avisos": [
        "Os equipamentos dessa VLAN atrás da porta perdem a comunicação."
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (remove) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "tirar vlan da porta",
      "remover vlan",
      "tirar vlan do tronco"
    ]
  },
  {
    "id": "ping",
    "plataforma": "tplink",
    "categoria": "other",
    "titulo": "Ping a partir do switch",
    "comando": "ping 192.168.1.10",
    "modelo": "ping {{IP}}",
    "descricao": "Testa se o switch alcança um IP.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP de destino."
        }
      ],
      "exemplos": [
        {
          "comando": "ping 192.168.1.10 -n 10",
          "descricao": "Manda 10 pacotes (o padrão é 4)."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Traduzido do NetAdminDesk (ping) e conferido na documentação oficial TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ping",
      "testar conexão"
    ]
  },
  {
    "id": "paginacao",
    "plataforma": "tplink",
    "categoria": "cli-basics",
    "titulo": "Tirar a pausa das listagens longas",
    "comando": "no clipaging",
    "descricao": "Mostra a saída inteira dos comandos show, sem pausa por tela.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "clipaging",
          "descricao": "Volta a paginar."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "paginação",
      "more",
      "listagem inteira",
      "clipaging"
    ]
  },
  {
    "id": "porta-vlan",
    "plataforma": "tplink",
    "categoria": "access-trunk",
    "titulo": "VLANs e PVID de uma porta",
    "comando": "show interface switchport gigabitEthernet 1/0/5",
    "modelo": "show interface switchport gigabitEthernet {{INTERFACE}}",
    "descricao": "Mostra o PVID e as VLANs da porta, com tag ou sem tag.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta no formato 1/0/5."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vlan da porta",
      "pvid",
      "porta tagged"
    ]
  },
  {
    "id": "contadores-zerar",
    "plataforma": "tplink",
    "categoria": "counters",
    "titulo": "Zerar os contadores das portas",
    "comando": "clear counters",
    "descricao": "Zera os contadores de pacotes e erros de todas as portas.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "exemplos": [
        {
          "comando": "clear counters interface gigabitEthernet 1/0/5",
          "descricao": "Só uma porta."
        }
      ],
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "zerar contadores",
      "limpar contadores"
    ]
  },
  {
    "id": "cpu",
    "plataforma": "tplink",
    "categoria": "hardware",
    "titulo": "Uso do processador",
    "comando": "show cpu-utilization",
    "descricao": "Uso de CPU nos últimos 5 segundos, 1 minuto e 5 minutos.",
    "detalhes": {
      "onde": "No modo privilegiado (Switch#). Se o prompt terminar em >, digite enable antes.",
      "compatibilidade": "TP-Link JetStream / Omada com CLI (T1600G, T2500G, T2600G, SG2xxx e SG3xxx; firmware 3.x e posteriores). Porta: gigabitEthernet 1/0/5 (unidade/slot/porta); portas SFP+ usam ten-gigabitEthernet. Modelos 'Easy Smart' (TL-SG105E, TL-SG108E…) não têm CLI.",
      "premissa": "Documentação oficial: TP-Link Managed Switches CLI Reference Guide 1900000380 REV1.0.0 (maio/2025) e JetStream Smart Switches CLI Reference Guide 1910012776 REV4.3.0 (jun/2020).",
      "documentacao": "https://static.tp-link.com/upload/manual/2025/202510/20251016/1900000380_Managed%20Switch_CLI.pdf"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "processador",
      "switch lento"
    ]
  },
  {
    "id": "modos",
    "plataforma": "mikrotik",
    "categoria": "cli-basics",
    "titulo": "Navegar nos menus (o RouterOS não tem modo de configuração)",
    "comando": "/interface bridge\nprint\n..\n/",
    "descricao": "O RouterOS não tem modo 'enable' nem 'configure terminal'. A configuração é uma árvore de menus (/interface, /ip, /system…). Digitar o caminho entra no menu; '..' sobe um nível; '/' volta à raiz; 'quit' encerra a sessão. Qualquer comando pode ser dado da raiz com o caminho completo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "sintaxe": "/<menu> [<submenu>] | .. | / | quit",
      "exemplos": [
        {
          "comando": "/interface bridge port print",
          "descricao": "Mesmo efeito, digitado direto da raiz, sem entrar no menu."
        },
        {
          "comando": "quit",
          "descricao": "Encerra a sessão de terminal."
        }
      ],
      "avisos": [
        "No RouterOS a mudança vale e fica gravada na hora, sem 'salvar': não existe 'voltar sem salvar' reiniciando o equipamento.",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Command Line Interface'.",
      "documentacao": "https://manual.mikrotik.com/docs/getting-started/command-line-interface/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo de configuração",
      "entrar no menu",
      "sair",
      "configure terminal",
      "cli",
      "terminal",
      "navegar"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "mikrotik",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos",
    "comando": "/interface bridge port ?",
    "descricao": "O '?' mostra os comandos e parâmetros possíveis naquele ponto. A tecla Tab completa o nome; Tab duas vezes lista as opções. F1 também mostra a ajuda do ponto atual.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface ethernet set ether5 ?",
          "descricao": "Lista os parâmetros que podem ser alterados na porta."
        },
        {
          "comando": "/system ",
          "descricao": "Digite e aperte Tab duas vezes para ver os submenus de /system."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Command Line Interface'.",
      "documentacao": "https://manual.mikrotik.com/docs/getting-started/command-line-interface/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "completar comando",
      "tab",
      "interrogação",
      "comandos disponíveis"
    ]
  },
  {
    "id": "versao",
    "plataforma": "mikrotik",
    "categoria": "general",
    "titulo": "Modelo, versão do RouterOS e tempo ligado",
    "comando": "/system resource print\n/system routerboard print",
    "descricao": "'/system resource print' mostra a versão do RouterOS, o tempo ligado (uptime), a CPU, a memória e o nome da placa (board-name). '/system routerboard print' mostra o modelo, o número de série e a versão do firmware da placa (current-firmware e upgrade-firmware).",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "saida": "uptime, version (ex.: 7.16.2 (stable)), cpu-load, free-memory, board-name; no routerboard: model, serial-number, current-firmware, upgrade-firmware.",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Resource / RouterBOARD'."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "modelo",
      "uptime",
      "tempo ligado",
      "número de série",
      "firmware",
      "show version"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "mikrotik",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "/export",
    "descricao": "Mostra a configuração em forma de comandos. No v7 aparece só o que difere do padrão; com 'verbose' aparece tudo. Pode ser dado dentro de um menu para ver só aquela parte.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface bridge export",
          "descricao": "Só a parte de bridge, portas e VLANs."
        },
        {
          "comando": "/export verbose",
          "descricao": "Tudo, inclusive os valores padrão."
        },
        {
          "comando": "/export show-sensitive",
          "descricao": "Inclui dados sensíveis (senhas de Wi-Fi, chaves). Cuidado ao copiar."
        }
      ],
      "avisos": [
        "No v7 o export esconde dados sensíveis por padrão; só aparecem com 'show-sensitive'."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Configuration Management'.",
      "documentacao": "https://manual.mikrotik.com/docs/system-information-and-utilities/configuration-management/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "ver configuração",
      "running-config",
      "show run",
      "export",
      "configuração atual"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "mikrotik",
    "categoria": "port-check",
    "titulo": "Estado de todas as portas e a VLAN de cada uma",
    "comando": "/interface print\n/interface bridge port print",
    "descricao": "'/interface print' lista as interfaces com as marcas R (ligada com link) e X (desligada). '/interface bridge port print' mostra quais portas estão na bridge e o PVID (a VLAN sem tag) de cada uma.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface ethernet print",
          "descricao": "Só as portas físicas, com velocidade configurada."
        },
        {
          "comando": "/interface print where running=no",
          "descricao": "Só as portas sem link."
        }
      ],
      "saida": "Flags: R - RUNNING (com link), X - DISABLED; colunas NAME, TYPE, MTU. Na bridge port: INTERFACE, BRIDGE, PVID.",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Interface / Bridging and Switching'."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "portas ligadas",
      "show interface status",
      "link",
      "pvid",
      "vlan da porta"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "mikrotik",
    "categoria": "port-check",
    "titulo": "Detalhes e erros de uma porta",
    "comando": "/interface ethernet monitor ether5 once\n/interface ethernet print stats where name=ether5",
    "modelo": "/interface ethernet monitor {{INTERFACE}} once\n/interface ethernet print stats where name={{INTERFACE}}",
    "descricao": "'monitor' mostra o link (status), a velocidade negociada (rate), o duplex e, se houver, o módulo SFP. 'print stats' mostra os contadores, inclusive os de erro (rx-fcs-error, rx-align-error, rx-too-short…). Contador de erro subindo indica cabo, conector ou duplex com problema.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "saida": "status: link-ok, auto-negotiation: done, rate: 1Gbps, full-duplex: yes; contadores rx-fcs-error, rx-align-error, rx-too-short, tx-collision…",
      "avisos": [
        "Sem 'once' o monitor fica atualizando; saia com Ctrl+C ou q."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Ethernet'. Dúvida: o filtro 'where name=' no 'print stats' segue a regra geral do print, conferir no equipamento."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "porta-detalhe",
    "tags": [
      "detalhe da porta",
      "erros da porta",
      "crc",
      "fcs",
      "velocidade",
      "duplex",
      "show interface",
      "contadores"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "mikrotik",
    "categoria": "port-config",
    "titulo": "Dar nome (comentário) a uma porta",
    "comando": "/interface ethernet set ether5 comment=PC-RECEPCAO",
    "modelo": "/interface ethernet set {{INTERFACE}} comment={{VALUE}}",
    "descricao": "Grava um comentário na porta, que aparece no print e no Winbox. Também é possível renomear a porta com 'name=', mas isso muda o nome usado em toda a configuração; prefira o comentário.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface ethernet set ether5 comment=\"Sala 12 - recepcao\"",
          "descricao": "Com espaço, use aspas."
        }
      ],
      "conferir": "/interface ethernet print where name=ether5",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Ethernet'."
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-descricao",
    "tags": [
      "descrição da porta",
      "nome da porta",
      "comentário",
      "description",
      "identificar porta"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "mikrotik",
    "categoria": "port-config",
    "titulo": "Desligar uma porta",
    "comando": "/interface ethernet disable ether5",
    "modelo": "/interface ethernet disable {{INTERFACE}}",
    "descricao": "Desliga a porta: o equipamento ligado nela perde o link na hora.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Se for a porta por onde você está conectado (ou o uplink), você perde o acesso.",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela.",
        "Porta com PoE desligada também corta a energia do aparelho (câmera, AP)."
      ],
      "conferir": "/interface print where name=ether5",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Ethernet'."
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "shutdown",
      "bloquear porta",
      "disable"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "mikrotik",
    "categoria": "port-config",
    "titulo": "Religar uma porta",
    "comando": "/interface ethernet enable ether5",
    "modelo": "/interface ethernet enable {{INTERFACE}}",
    "descricao": "Religa uma porta desligada com disable.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "conferir": "/interface print where name=ether5",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Ethernet'."
    },
    "risco": "change",
    "basico": true,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ligar porta",
      "no shutdown",
      "enable",
      "ativar porta"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "mikrotik",
    "categoria": "vlan",
    "titulo": "Listar as VLANs e as portas de cada uma",
    "comando": "/interface bridge vlan print",
    "descricao": "Mostra a tabela de VLANs da bridge: em cada linha, as VLANs (VLAN-IDS) e as portas com tag (CURRENT-TAGGED) e sem tag (CURRENT-UNTAGGED). Linhas marcadas D são criadas sozinhas pelo PVID das portas.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface vlan print",
          "descricao": "Interfaces VLAN (L3), usadas para dar IP numa VLAN."
        }
      ],
      "avisos": [
        "Essa tabela só vale com 'vlan-filtering=yes' na bridge; sem isso a bridge passa tudo, com ou sem tag."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table'.",
      "documentacao": "https://manual.mikrotik.com/docs/bridging-and-switching/user-guides/bridge-vlan-table/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlan",
      "ver vlans",
      "show vlan",
      "vlan da porta",
      "bridge vlan"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "mikrotik",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN (com comentário) na bridge",
    "comando": "/interface bridge vlan add bridge=bridge1 vlan-ids=10 tagged=ether1 comment=PC-RECEPCAO",
    "modelo": "/interface bridge vlan add bridge=bridge1 vlan-ids={{VLAN}} tagged=ether1 comment={{VALUE}}",
    "descricao": "Cria a VLAN na tabela da bridge, já passando com tag no uplink (aqui ether1). O RouterOS não tem 'nome' de VLAN; o comentário faz esse papel. As portas de acesso entram depois pelo PVID (tópico 'acesso').",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "parametros": [
        {
          "nome": "bridge",
          "descricao": "Nome da bridge (padrão de fábrica: bridge)."
        },
        {
          "nome": "vlan-ids",
          "descricao": "Número da VLAN."
        },
        {
          "nome": "tagged",
          "descricao": "Portas que levam a VLAN com tag (uplink, tronco)."
        },
        {
          "nome": "comment",
          "descricao": "Nome da VLAN, para identificar."
        }
      ],
      "avisos": [
        "Se a VLAN já existir na tabela, o RouterOS recusa ('vlan already added'): use set na linha existente.",
        "Nada disso filtra enquanto a bridge estiver com vlan-filtering=no (ver 'vlan-filtering-ligar').",
        "Confira o nome da bridge com /interface bridge print (no padrão de fábrica é 'bridge')."
      ],
      "conferir": "/interface bridge vlan print where vlan-ids=10",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table'.",
      "documentacao": "https://manual.mikrotik.com/docs/bridging-and-switching/user-guides/bridge-vlan-table/"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "nome da vlan",
      "adicionar vlan",
      "bridge vlan add"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "mikrotik",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (sem tag)",
    "comando": "/interface bridge port set [find interface=ether5] pvid=10 frame-types=admit-only-untagged-and-priority-tagged ingress-filtering=yes",
    "modelo": "/interface bridge port set [find interface={{INTERFACE}}] pvid={{VLAN}} frame-types=admit-only-untagged-and-priority-tagged ingress-filtering=yes",
    "descricao": "Coloca a porta como acesso na VLAN: o que entra sem tag vai para a VLAN do PVID, e quadros com tag são recusados. O RouterOS cria sozinho a linha 'sem tag' (untagged) da porta na tabela de VLANs.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface bridge port add bridge=bridge1 interface=ether5 pvid=10 frame-types=admit-only-untagged-and-priority-tagged",
          "descricao": "Se a porta ainda não está na bridge."
        }
      ],
      "avisos": [
        "Se você está conectado por essa porta, passa a cair na VLAN nova e pode perder o acesso.",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela.",
        "O PVID só tem efeito com vlan-filtering=yes na bridge.",
        "A VLAN precisa existir na tabela com o uplink marcado (tópico 'vlan-criar'), senão o tráfego não sai do switch."
      ],
      "conferir": "/interface bridge port print where interface=ether5\n/interface bridge vlan print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table / Basic VLAN switching'.",
      "documentacao": "https://manual.mikrotik.com/docs/bridging-and-switching/user-guides/bridge-vlan-table/"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "pvid",
      "vlan da porta",
      "untagged",
      "sem tag",
      "colocar porta na vlan"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "mikrotik",
    "categoria": "access-trunk",
    "titulo": "Porta tronco (com tag) com a lista de VLANs",
    "comando": "/interface bridge port set [find interface=ether5] frame-types=admit-only-vlan-tagged ingress-filtering=yes\n/interface bridge vlan add bridge=bridge1 vlan-ids=10,20,30 tagged=ether1,ether5",
    "modelo": "/interface bridge port set [find interface={{INTERFACE}}] frame-types=admit-only-vlan-tagged ingress-filtering=yes\n/interface bridge vlan add bridge=bridge1 vlan-ids={{VLAN_LIST}} tagged=ether1,{{INTERFACE}}",
    "descricao": "Faz a porta aceitar só quadros com tag e inclui a porta, com tag, nas VLANs da lista (junto com o uplink ether1). No RouterOS as VLANs 'permitidas' num tronco são as linhas da tabela em que a porta está em tagged.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "O 'add' falha ('vlan already added') se alguma das VLANs já tiver linha na tabela; nesse caso use o tópico 'trunk-acrescentar' em cada VLAN.",
        "Com admit-only-vlan-tagged, aparelho ligado sem tag nessa porta perde a rede (inclusive você).",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela."
      ],
      "conferir": "/interface bridge vlan print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table / Basic VLAN switching'.",
      "documentacao": "https://manual.mikrotik.com/docs/bridging-and-switching/user-guides/bridge-vlan-table/"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "tagged",
      "com tag",
      "vlans permitidas",
      "uplink",
      "802.1q"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "mikrotik",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras",
    "comando": "/interface bridge vlan print where vlan-ids=10\n/interface bridge vlan set [find vlan-ids=10] tagged=ether1,ether5",
    "modelo": "/interface bridge vlan print where vlan-ids={{VLAN}}\n/interface bridge vlan set [find vlan-ids={{VLAN}}] tagged=ether1,{{INTERFACE}}",
    "descricao": "Põe a porta ether5 com tag na VLAN 10. As outras VLANs do tronco não mudam, porque cada VLAN é uma linha da tabela. Mas o 'set tagged=' troca a lista inteira daquela linha: veja primeiro quem já está em tagged e repita todos, acrescentando a porta nova.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface bridge vlan add bridge=bridge1 vlan-ids=40 tagged=ether1,ether5",
          "descricao": "Se a VLAN ainda não existe na tabela, basta criar a linha já com o tronco."
        }
      ],
      "avisos": [
        "Esquecer uma porta que já estava em tagged tira a VLAN daquela porta (derruba o vizinho).",
        "Se a VLAN estiver numa linha agrupada (vlan-ids=10,20,30), o set muda todas as VLANs da linha; o find por vlan-ids=10 pode nem achar essa linha. Confira com print antes.",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela."
      ],
      "conferir": "/interface bridge vlan print where vlan-ids=10",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table'. Dúvida: o RouterOS não tem operação de 'acrescentar' na lista; confirmado em fórum oficial que a tabela recusa a mesma VLAN duas vezes. O comportamento do find com linha agrupada não está documentado."
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "allowed vlan add",
      "sem tirar as outras",
      "incluir vlan"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "mikrotik",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE",
    "comando": "/interface ethernet poe print\n/interface ethernet poe monitor [find] once",
    "descricao": "Mostra, por porta, o modo PoE (auto-on, forced-on, off), o estado (powered-on, waiting-for-load…), a tensão, a corrente e a potência entregue.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface ethernet poe monitor ether5 once",
          "descricao": "Só uma porta."
        }
      ],
      "saida": "poe-out: auto-on, poe-out-status: powered-on, poe-out-voltage: 54.2V, poe-out-current: 449mA, poe-out-power: 24.3W",
      "compatibilidade": "RouterOS v7 em modelos com PoE-out (ex.: hEX PoE, CRS328-24P, CRS320-8P, netPower).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'PoE-Out'. Dúvida: o 'once' no monitor de PoE segue o padrão dos monitores; conferir no equipamento.",
      "documentacao": "https://manual.mikrotik.com/docs/hardware/poe-out/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "energia da porta",
      "show power inline",
      "potência",
      "câmera sem energia"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "mikrotik",
    "categoria": "poe",
    "titulo": "Desligar e religar o PoE de uma porta (reiniciar câmera ou AP)",
    "comando": "/interface ethernet poe power-cycle ether5 duration=5s",
    "modelo": "/interface ethernet poe power-cycle {{INTERFACE}} duration=5s",
    "descricao": "Corta a energia PoE da porta pelo tempo indicado e religa sozinho. Reinicia câmera, AP ou telefone sem ir até o aparelho.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "parametros": [
        {
          "nome": "duration",
          "descricao": "Tempo sem energia, de 0 a 1 minuto (padrão 5s)."
        }
      ],
      "avisos": [
        "O aparelho fica fora do ar até terminar de ligar de novo.",
        "Confira a porta: errar derruba outro aparelho."
      ],
      "conferir": "/interface ethernet poe monitor ether5 once",
      "compatibilidade": "RouterOS v7 em modelos com PoE-out.",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'PoE-Out'. Dúvida: a página dá o comando power-cycle com 'duration' (0..1m, padrão 5s), mas sem exemplo completo; a forma com o nome da porta vem de exemplos do fórum oficial.",
      "documentacao": "https://manual.mikrotik.com/docs/hardware/poe-out/"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar câmera",
      "resetar poe",
      "religar ap",
      "power cycle",
      "reiniciar poe",
      "desligar energia da porta"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "mikrotik",
    "categoria": "mac",
    "titulo": "Tabela de endereços MAC",
    "comando": "/interface bridge host print",
    "descricao": "Mostra os MACs aprendidos pela bridge, com a porta (ON-INTERFACE) e a VLAN (VID) de cada um.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface bridge host print where on-interface=ether5",
          "descricao": "Só os MACs de uma porta."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando). Nos CRS1xx/CRS2xx a tabela do chip fica em /interface ethernet switch host print.",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridging and Switching'."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "mac address table",
      "endereços mac",
      "bridge host",
      "fdb"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "mikrotik",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "/interface bridge host print where mac-address=00:11:22:33:44:55",
    "modelo": "/interface bridge host print where mac-address={{MAC}}",
    "descricao": "Procura o MAC na tabela da bridge e mostra a porta e a VLAN em que foi visto.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "O MAC vai no formato 00:11:22:33:44:55 (com dois-pontos, maiúsculas ou minúsculas).",
        "Se aparecer no uplink, o aparelho está em outro switch: repita lá."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando). Nos CRS1xx/CRS2xx: /interface ethernet switch host print.",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridging and Switching'."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "localizar mac",
      "em que porta está",
      "procurar equipamento",
      "mac address"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "mikrotik",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP (e CDP/MNDP)",
    "comando": "/ip neighbor print",
    "descricao": "Lista os equipamentos vizinhos descobertos por LLDP, CDP e MNDP (o protocolo da MikroTik): porta local, nome, IP, MAC, modelo e versão do vizinho.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/ip neighbor print detail",
          "descricao": "Com todos os campos do vizinho."
        },
        {
          "comando": "/ip neighbor discovery-settings print",
          "descricao": "Quais protocolos estão ligados e em que interfaces."
        }
      ],
      "avisos": [
        "Por padrão a descoberta só vale nas interfaces da lista definida em discovery-settings."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Neighbor discovery'."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "lldp",
    "tags": [
      "lldp",
      "cdp",
      "vizinhos",
      "neighbors",
      "quem está ligado",
      "descobrir switch"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "mikrotik",
    "categoria": "management",
    "titulo": "IP de gerência e gateway",
    "comando": "/ip address add address=192.168.1.10/24 interface=bridge1\n/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1",
    "modelo": "/ip address add address={{IP}}/24 interface=bridge1\n/ip route add dst-address=0.0.0.0/0 gateway={{HOST}}",
    "descricao": "Dá o IP de gerência à bridge e cria a rota padrão para o gateway. Para gerência numa VLAN própria, veja a entrada 'gerencia-vlan'.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/ip address print",
          "descricao": "Ver os IPs."
        },
        {
          "comando": "/ip route print",
          "descricao": "Ver as rotas."
        }
      ],
      "avisos": [
        "Remover ou trocar o IP pelo qual você está conectado corta o acesso.",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela.",
        "Se a bridge filtra VLAN, o IP na bridge1 só responde na VLAN do PVID da bridge (padrão 1)."
      ],
      "conferir": "/ip address print\n/ip route print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'IP Addressing / IP Routing'."
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "gateway",
      "rota padrão",
      "endereço ip",
      "default gateway",
      "ip do switch"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "mikrotik",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "/system identity set name=SW-ANDAR2",
    "modelo": "/system identity set name={{DEVICE}}",
    "descricao": "Muda o nome do equipamento, que aparece no prompt, no Winbox e para os vizinhos.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "conferir": "/system identity print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Identity'."
    },
    "risco": "change",
    "basico": true,
    "nucleo": "hostname",
    "tags": [
      "nome do switch",
      "hostname",
      "identity",
      "nome do equipamento"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "mikrotik",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "/user add name=admin2 group=full password=SENHA_FORTE",
    "modelo": "/user add name={{USERNAME}} group=full password={{PASSWORD}}",
    "descricao": "Cria um usuário com acesso total (grupo full). Grupos de fábrica: full, write e read.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/user disable admin",
          "descricao": "Depois de testar o login novo, desliga o usuário 'admin' de fábrica."
        },
        {
          "comando": "/user print",
          "descricao": "Lista os usuários."
        }
      ],
      "avisos": [
        "Teste o login novo numa segunda sessão antes de desligar ou mudar o 'admin'.",
        "Troque SENHA_FORTE por uma senha forte de verdade e não a reaproveite em outros equipamentos."
      ],
      "conferir": "/user print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'User'."
    },
    "risco": "change",
    "basico": true,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "usuário admin",
      "senha",
      "username",
      "acesso"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "mikrotik",
    "categoria": "security",
    "titulo": "Ligar o SSH e desligar o Telnet",
    "comando": "/ip service enable ssh\n/ip service disable telnet",
    "descricao": "Liga o serviço SSH e desliga o Telnet (que manda senha em texto puro). Também convém desligar ftp e api se não usados.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/ip service print",
          "descricao": "Ver quais serviços estão ligados e em que porta."
        },
        {
          "comando": "/ip service disable ftp,api",
          "descricao": "Desliga outros serviços sem uso."
        }
      ],
      "avisos": [
        "Se você estiver conectado por Telnet, a sessão cai ao desligar.",
        "Não desligue 'winbox' nem 'www' sem ter outro acesso garantido."
      ],
      "conferir": "/ip service print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Services'."
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ssh",
    "tags": [
      "ssh",
      "telnet",
      "desligar telnet",
      "acesso remoto",
      "serviços",
      "ip service"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "mikrotik",
    "categoria": "backup",
    "titulo": "Salvar a configuração (o RouterOS já grava sozinho)",
    "comando": "/system backup save name=SW-ANDAR2",
    "modelo": "/system backup save name={{DEVICE}}",
    "descricao": "No RouterOS toda mudança já fica gravada na hora e sobrevive ao reinício: não há 'write memory'. O que se faz é guardar um ponto de restauração: o backup binário (.backup) no próprio equipamento.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/system backup save name=SW-ANDAR2 password=SENHA_FORTE",
          "descricao": "Backup cifrado com senha."
        },
        {
          "comando": "/file print",
          "descricao": "Ver o arquivo SW-ANDAR2.backup criado."
        }
      ],
      "avisos": [
        "No RouterOS a mudança vale e fica gravada na hora, sem 'salvar': não existe 'voltar sem salvar' reiniciando o equipamento.",
        "O .backup só deve ser restaurado no mesmo equipamento (ou mesmo modelo); para levar a outro, use o export (.rsc).",
        "O .backup contém usuários e senhas: não deixe solto."
      ],
      "conferir": "/file print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Backup / Configuration Management'.",
      "documentacao": "https://manual.mikrotik.com/docs/system-information-and-utilities/configuration-management/"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "write memory",
      "gravar",
      "copy run start",
      "ponto de restauração"
    ]
  },
  {
    "id": "backup",
    "plataforma": "mikrotik",
    "categoria": "backup",
    "titulo": "Copiar a configuração para fora (SFTP)",
    "comando": "/export file=SW-ANDAR2\n/tool fetch url=\"sftp://192.168.1.1/SW-ANDAR2.rsc\" upload=yes src-path=SW-ANDAR2.rsc user=admin2 password=SENHA_FORTE",
    "modelo": "/export file={{DEVICE}}\n/tool fetch url=\"sftp://{{HOST}}/{{DEVICE}}.rsc\" upload=yes src-path={{DEVICE}}.rsc user={{USERNAME}} password={{PASSWORD}}",
    "descricao": "Gera o arquivo SW-ANDAR2.rsc com a configuração em texto e envia por SFTP a um servidor. O fetch só envia (upload=yes) por FTP ou SFTP.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "scp admin2@192.168.1.10:SW-ANDAR2.rsc .",
          "descricao": "No computador: puxa o arquivo do equipamento por SCP (o SSH do RouterOS aceita)."
        },
        {
          "comando": "/tool fetch mode=ftp address=192.168.1.1 user=admin2 password=SENHA_FORTE src-path=SW-ANDAR2.rsc dst-path=SW-ANDAR2.rsc upload=yes",
          "descricao": "O mesmo por FTP (manda a senha em texto puro)."
        }
      ],
      "avisos": [
        "O export do v7 não leva dados sensíveis; para levar, use 'export show-sensitive file=…' e proteja o arquivo.",
        "A senha do servidor fica no histórico do terminal."
      ],
      "conferir": "/file print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Configuration Management / Fetch'.",
      "documentacao": "https://manual.mikrotik.com/docs/system-information-and-utilities/fetch/"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "copiar configuração",
      "sftp",
      "scp",
      "ftp",
      "exportar",
      "tftp",
      "guardar configuração"
    ]
  },
  {
    "id": "log",
    "plataforma": "mikrotik",
    "categoria": "logs",
    "titulo": "Ver o log do equipamento",
    "comando": "/log print",
    "descricao": "Mostra o log em memória. Pode filtrar por assunto (topics) ou acompanhar ao vivo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/log print where topics~\"error\"",
          "descricao": "Só erros."
        },
        {
          "comando": "/log print follow",
          "descricao": "Acompanha ao vivo (Ctrl+C para sair)."
        },
        {
          "comando": "/log print where message~\"ether5\"",
          "descricao": "Só o que fala da porta ether5."
        }
      ],
      "avisos": [
        "Por padrão o log fica só na memória e some ao reiniciar."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Log'."
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "show log",
      "eventos",
      "erros",
      "histórico",
      "logging"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "mikrotik",
    "categoria": "reboot",
    "titulo": "Reiniciar o equipamento",
    "comando": "/system reboot",
    "descricao": "Reinicia o equipamento. Pede confirmação (y). A configuração já está gravada.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Toda a rede ligada a ele para por um ou dois minutos.",
        "Avise os usuários e faça fora do expediente."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Reboot / System'."
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar",
      "reboot",
      "reload",
      "religar switch"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "mikrotik",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP",
    "comando": "/system ntp client set enabled=yes servers=a.ntp.br,b.ntp.br\n/system clock set time-zone-name=America/Cuiaba",
    "descricao": "Liga o cliente NTP com os servidores do NTP.br e acerta o fuso horário. Nome de servidor precisa de DNS configurado (/ip dns); sem DNS, use o IP do servidor.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/system ntp client print",
          "descricao": "status: synchronized indica relógio certo."
        },
        {
          "comando": "/system clock print",
          "descricao": "Data, hora e fuso atuais."
        }
      ],
      "avisos": [
        "Troque o fuso pelo do local (America/Sao_Paulo, America/Cuiaba, America/Manaus…)."
      ],
      "conferir": "/system ntp client print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'NTP / Clock'.",
      "documentacao": "https://manual.mikrotik.com/docs/system-information-and-utilities/ntp/"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "relógio",
      "hora errada",
      "fuso horário",
      "sincronizar hora",
      "data e hora"
    ]
  },
  {
    "id": "vlan-filtering-ligar",
    "plataforma": "mikrotik",
    "categoria": "vlan",
    "titulo": "Ligar a filtragem de VLAN na bridge",
    "comando": "/interface bridge set bridge1 vlan-filtering=yes",
    "descricao": "Liga a filtragem: a partir daí valem o PVID, os frame-types e a tabela de VLANs. É o último passo, depois de criar as VLANs, as portas de acesso, os troncos e o acesso de gerência.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Pode cortar o acesso de gerência na hora: se o IP de gerência estiver numa VLAN que não passa (bridge1 não marcada em tagged na VLAN de gerência, ou porta do seu computador fora dela), você fica de fora.",
        "Mesmo com tudo certo a bridge se reinicia e a conexão pode cair por instantes.",
        "A MikroTik recomenda fazer isso pelo console serial. Por rede, ligue o Safe Mode (Ctrl+X) antes.",
        "Em CRS1xx/CRS2xx a filtragem pela bridge desliga a aceleração do chip (tudo passa pela CPU)."
      ],
      "conferir": "/interface bridge print\n/interface bridge vlan print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table'.",
      "documentacao": "https://manual.mikrotik.com/docs/bridging-and-switching/user-guides/bridge-vlan-table/"
    },
    "risco": "danger",
    "basico": true,
    "tags": [
      "vlan-filtering",
      "ligar vlan",
      "ativar vlan",
      "filtragem de vlan",
      "perdi acesso",
      "bridge vlan"
    ]
  },
  {
    "id": "gerencia-vlan",
    "plataforma": "mikrotik",
    "categoria": "management",
    "titulo": "IP de gerência numa VLAN própria",
    "comando": "/interface bridge vlan add bridge=bridge1 vlan-ids=99 tagged=bridge1,ether1\n/interface vlan add interface=bridge1 name=VLAN99-GERENCIA vlan-id=99\n/ip address add address=192.168.1.10/24 interface=VLAN99-GERENCIA",
    "modelo": "/interface bridge vlan add bridge=bridge1 vlan-ids=99 tagged=bridge1,ether1\n/interface vlan add interface=bridge1 name=VLAN99-GERENCIA vlan-id=99\n/ip address add address={{IP}}/24 interface=VLAN99-GERENCIA",
    "descricao": "Cria a VLAN 99 de gerência passando pelo uplink e pela própria bridge (bridge1 em tagged é o que deixa a CPU do equipamento falar nessa VLAN), cria a interface VLAN e põe o IP nela.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Faça antes de ligar vlan-filtering e teste o acesso pelo IP novo antes de tirar o antigo.",
        "Sem 'bridge1' no tagged, o IP não responde depois que a filtragem estiver ligada."
      ],
      "conferir": "/interface vlan print\n/ip address print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridge VLAN Table'.",
      "documentacao": "https://manual.mikrotik.com/docs/bridging-and-switching/user-guides/bridge-vlan-table/"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "vlan de gerência",
      "management vlan",
      "interface vlan",
      "ip na vlan",
      "svi"
    ]
  },
  {
    "id": "bridge-porta-adicionar",
    "plataforma": "mikrotik",
    "categoria": "port-config",
    "titulo": "Colocar uma porta na bridge",
    "comando": "/interface bridge port add bridge=bridge1 interface=ether5",
    "modelo": "/interface bridge port add bridge=bridge1 interface={{INTERFACE}}",
    "descricao": "Põe a porta na bridge, para ela funcionar como porta de switch. No padrão de fábrica dos CRS todas as portas já estão na bridge.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Se a porta tinha IP próprio (ex.: WAN de um roteador), ela deixa de funcionar daquele jeito."
      ],
      "conferir": "/interface bridge port print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bridging and Switching'."
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "porta na bridge",
      "adicionar porta",
      "bridge port",
      "switch"
    ]
  },
  {
    "id": "modo-seguro",
    "plataforma": "mikrotik",
    "categoria": "cli-basics",
    "titulo": "Safe Mode: desfazer sozinho se a conexão cair",
    "comando": "Ctrl+X",
    "descricao": "Apertar Ctrl+X no terminal liga o Safe Mode (o prompt mostra <SAFE>). Se a sessão cair, tudo o que foi feito nela é desfeito. Ctrl+X de novo confirma as mudanças e sai do modo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Fechar a sessão sem sair do Safe Mode também desfaz as mudanças.",
        "Há limite de mudanças guardadas; em alterações muito grandes o Safe Mode pode ser desligado."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Configuration Management (Safe Mode)'.",
      "documentacao": "https://manual.mikrotik.com/docs/system-information-and-utilities/configuration-management/"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "safe mode",
      "modo seguro",
      "desfazer",
      "não perder acesso",
      "rollback",
      "ctrl+x"
    ]
  },
  {
    "id": "arp-achar",
    "plataforma": "mikrotik",
    "categoria": "arp",
    "titulo": "Achar o IP de um MAC (tabela ARP)",
    "comando": "/ip arp print where mac-address=00:11:22:33:44:55",
    "modelo": "/ip arp print where mac-address={{MAC}}",
    "descricao": "Mostra o IP associado ao MAC e a interface. Útil no roteador ou num equipamento com IP na VLAN.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/ip arp print",
          "descricao": "Tabela ARP inteira."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'ARP'."
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "arp",
      "ip do mac",
      "achar ip",
      "tabela arp"
    ]
  },
  {
    "id": "poe-desligar",
    "plataforma": "mikrotik",
    "categoria": "poe",
    "titulo": "Desligar o PoE de uma porta",
    "comando": "/interface ethernet poe set ether5 poe-out=off",
    "modelo": "/interface ethernet poe set {{INTERFACE}} poe-out=off",
    "descricao": "Desliga a energia PoE da porta de forma permanente. Para voltar ao normal: poe-out=auto-on. forced-on força energia mesmo sem detectar o aparelho.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface ethernet poe set ether5 poe-out=auto-on",
          "descricao": "Religa o PoE (padrão)."
        }
      ],
      "avisos": [
        "O aparelho alimentado pela porta desliga.",
        "forced-on em aparelho que não é PoE pode danificá-lo."
      ],
      "compatibilidade": "RouterOS v7 em modelos com PoE-out.",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'PoE-Out'. Dúvida: o exemplo oficial mostra 'set ether5 poe-out=forced-on'; 'off' e 'auto-on' são os outros valores listados.",
      "documentacao": "https://manual.mikrotik.com/docs/hardware/poe-out/"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "desligar poe",
      "poe off",
      "cortar energia",
      "poe-out"
    ]
  },
  {
    "id": "stp-estado",
    "plataforma": "mikrotik",
    "categoria": "stp",
    "titulo": "Estado do STP/RSTP da bridge",
    "comando": "/interface bridge monitor bridge1",
    "descricao": "Mostra o protocolo (stp/rstp/mstp), se este equipamento é a raiz (root-bridge), a porta raiz e o custo até ela.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/interface bridge port monitor [find]",
          "descricao": "Papel e estado de cada porta (role, status)."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Spanning Tree Protocol'. Dúvida: os campos exatos do monitor variam com a versão."
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "stp",
      "rstp",
      "spanning tree",
      "loop",
      "root bridge",
      "porta bloqueada"
    ]
  },
  {
    "id": "lacp-criar",
    "plataforma": "mikrotik",
    "categoria": "lacp",
    "titulo": "Agregação de portas com LACP (bonding 802.3ad)",
    "comando": "/interface bonding add name=bond1 slaves=ether7,ether8 mode=802.3ad\n/interface bridge port add bridge=bridge1 interface=bond1",
    "modelo": "/interface bonding add name=bond{{PORT_CHANNEL}} slaves=ether7,ether8 mode=802.3ad\n/interface bridge port add bridge=bridge1 interface=bond{{PORT_CHANNEL}}",
    "descricao": "Junta duas portas num canal LACP e põe o canal na bridge. O outro lado precisa ter LACP também.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Tire ether7 e ether8 da bridge antes (/interface bridge port remove), senão o bonding recusa.",
        "As portas do canal precisam ter a mesma velocidade e duplex e não podem ter IP próprio.",
        "Ligar o canal antes do outro lado pode gerar laço ou derrubar o uplink."
      ],
      "conferir": "/interface bonding monitor bond1",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Bonding'."
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "lacp",
      "agregação",
      "port-channel",
      "bonding",
      "802.3ad",
      "link aggregation",
      "etherchannel"
    ]
  },
  {
    "id": "trafego-porta",
    "plataforma": "mikrotik",
    "categoria": "counters",
    "titulo": "Tráfego ao vivo de uma porta",
    "comando": "/interface monitor-traffic ether5 once",
    "modelo": "/interface monitor-traffic {{INTERFACE}} once",
    "descricao": "Mostra os bits e pacotes por segundo que entram e saem da porta naquele momento.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/tool torch ether5",
          "descricao": "Quem está gerando o tráfego (IPs e portas), ao vivo; Ctrl+C para sair."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Interface stats and monitor-traffic'."
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "tráfego",
      "banda",
      "consumo de rede",
      "monitor traffic",
      "torch",
      "quem está usando"
    ]
  },
  {
    "id": "saude",
    "plataforma": "mikrotik",
    "categoria": "hardware",
    "titulo": "Temperatura, tensão e ventiladores",
    "comando": "/system health print",
    "descricao": "Mostra os sensores do equipamento (temperatura, tensão de entrada, estado dos ventiladores e fontes), conforme o modelo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Health'."
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "temperatura",
      "fonte",
      "ventilador",
      "tensão",
      "health",
      "superaquecimento"
    ]
  },
  {
    "id": "cabo-testar",
    "plataforma": "mikrotik",
    "categoria": "port-check",
    "titulo": "Testar o cabo de uma porta",
    "comando": "/interface ethernet cable-test ether5",
    "modelo": "/interface ethernet cable-test {{INTERFACE}}",
    "descricao": "Mede os pares do cabo e mostra se estão ok, abertos ou em curto, e a distância aproximada do defeito.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Durante o teste o link da porta pode cair."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Ethernet'. Dúvida: não confirmei na documentação se o teste derruba o link de porta em uso; tratado como risco."
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "testar cabo",
      "cabo ruim",
      "cable test",
      "tdr",
      "cabo rompido"
    ]
  },
  {
    "id": "ping",
    "plataforma": "mikrotik",
    "categoria": "general",
    "titulo": "Testar a comunicação com outro equipamento (ping)",
    "comando": "/ping 192.168.1.1 count=4",
    "modelo": "/ping {{HOST}} count=4",
    "descricao": "Manda 4 pings ao endereço e mostra o tempo de resposta.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/tool traceroute 192.168.1.1",
          "descricao": "Caminho até o destino."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Ping'."
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ping",
      "testar rede",
      "traceroute",
      "conectividade"
    ]
  },
  {
    "id": "servicos-restringir",
    "plataforma": "mikrotik",
    "categoria": "security",
    "titulo": "Liberar o acesso de gerência só para a rede da TI",
    "comando": "/ip service set ssh address=192.168.1.0/24\n/ip service set winbox address=192.168.1.0/24",
    "descricao": "Faz o SSH e o Winbox só aceitarem conexões vindas da rede informada.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Se o seu computador estiver fora dessa rede, você perde o acesso.",
        "Antes de mexer em porta, VLAN ou serviço por acesso remoto, ligue o Safe Mode (Ctrl+X): se a sessão cair, o RouterOS desfaz sozinho o que foi feito nela."
      ],
      "conferir": "/ip service print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Services'."
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "restringir acesso",
      "acesso de gerência",
      "segurança",
      "ip permitido",
      "allowed address"
    ]
  },
  {
    "id": "usuarios-conectados",
    "plataforma": "mikrotik",
    "categoria": "users",
    "titulo": "Ver usuários e sessões abertas",
    "comando": "/user active print",
    "descricao": "Mostra quem está conectado agora, de onde (IP) e por qual meio (ssh, winbox, web).",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/user print",
          "descricao": "Lista os usuários cadastrados."
        }
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'User'."
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "quem está conectado",
      "sessões",
      "usuários ativos",
      "who"
    ]
  },
  {
    "id": "restaurar-export",
    "plataforma": "mikrotik",
    "categoria": "backup",
    "titulo": "Aplicar um arquivo de configuração (.rsc)",
    "comando": "/import file-name=SW-ANDAR2.rsc",
    "modelo": "/import file-name={{DEVICE}}.rsc",
    "descricao": "Executa os comandos do arquivo .rsc, como se fossem digitados. Serve para repor parte da configuração ou montar um equipamento novo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Os comandos são somados à configuração atual: linhas que já existem dão erro e o import pode parar no meio.",
        "Abra o arquivo antes e confira IPs e nomes de portas."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Configuration Management'."
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "importar configuração",
      "restaurar rsc",
      "import",
      "aplicar configuração"
    ]
  },
  {
    "id": "restaurar-backup",
    "plataforma": "mikrotik",
    "categoria": "backup",
    "titulo": "Restaurar o backup binário (.backup)",
    "comando": "/system backup load name=SW-ANDAR2.backup",
    "modelo": "/system backup load name={{DEVICE}}.backup",
    "descricao": "Substitui toda a configuração pela do arquivo e reinicia o equipamento.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Apaga a configuração atual. Use só no mesmo equipamento ou modelo idêntico.",
        "Se o backup foi salvo com senha, informe password=."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Backup'."
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "restaurar backup",
      "voltar configuração",
      "backup load"
    ]
  },
  {
    "id": "firmware-atualizar",
    "plataforma": "mikrotik",
    "categoria": "firmware",
    "titulo": "Atualizar o RouterOS e o firmware da placa",
    "comando": "/system package update check-for-updates\n/system package update install",
    "descricao": "Procura a versão nova no canal configurado (stable por padrão), baixa e instala; o equipamento reinicia. Depois, atualize o firmware da placa com '/system routerboard upgrade' e reinicie de novo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "exemplos": [
        {
          "comando": "/system routerboard upgrade",
          "descricao": "Atualiza o firmware da placa para a versão do RouterOS instalado (vale após reiniciar)."
        },
        {
          "comando": "/system package update print",
          "descricao": "Versão instalada e versão disponível."
        }
      ],
      "avisos": [
        "Faça backup e export antes.",
        "A rede para durante a instalação.",
        "Leia as notas da versão: mudanças de maior versão podem alterar a configuração."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Upgrading and installation / RouterBOARD'."
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "atualizar firmware",
      "atualizar routeros",
      "upgrade",
      "nova versão"
    ]
  },
  {
    "id": "padrao-fabrica",
    "plataforma": "mikrotik",
    "categoria": "reboot",
    "titulo": "Voltar ao padrão de fábrica",
    "comando": "/system reset-configuration no-defaults=yes skip-backup=yes",
    "descricao": "Apaga toda a configuração e reinicia. Com no-defaults=yes o equipamento volta sem nenhuma configuração (sem IP); sem esse parâmetro, volta com a configuração padrão de fábrica do modelo.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "Perde-se tudo, inclusive usuários e IP de gerência: tenha acesso físico (console ou Winbox por MAC).",
        "Faça backup e export antes."
      ],
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'Configuration Management'."
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "reset",
      "padrão de fábrica",
      "apagar configuração",
      "reset-configuration",
      "zerar"
    ]
  },
  {
    "id": "mac-server-desligar",
    "plataforma": "mikrotik",
    "categoria": "security",
    "titulo": "Desligar o acesso por MAC (Winbox e Telnet por MAC)",
    "comando": "/tool mac-server set allowed-interface-list=none\n/tool mac-server mac-winbox set allowed-interface-list=none",
    "descricao": "Impede que alguém na mesma rede entre no equipamento pelo MAC, sem IP. Recomendado em rede de usuários.",
    "detalhes": {
      "onde": "No terminal do RouterOS (SSH, Winbox › New Terminal ou console serial), no prompt [admin@SW-ANDAR2] >. Não existe modo de configuração separado: o comando vale assim que é digitado.",
      "avisos": [
        "O acesso por MAC é o socorro quando se erra o IP; desligado, só sobra o console ou o reset."
      ],
      "conferir": "/tool mac-server print\n/tool mac-server mac-winbox print",
      "compatibilidade": "RouterOS v7 em roteadores MikroTik (hEX, RB, CCR) e switches CRS3xx/CRS5xx; CSS610 só quando roda RouterOS v7 (os CSS com SwOS não têm linha de comando).",
      "premissa": "Documentação oficial: MikroTik RouterOS v7, manual.mikrotik.com (antigo help.mikrotik.com), página 'MAC server'."
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "mac server",
      "winbox por mac",
      "segurança",
      "desligar acesso por mac"
    ]
  },
  {
    "id": "modos",
    "plataforma": "fortinet",
    "categoria": "cli-basics",
    "titulo": "Entrar e sair da configuração (config, edit, next, end)",
    "comando": "config system global\nshow\nend",
    "descricao": "O FortiOS não tem um modo de configuração único: cada tabela é aberta com config, cada item com edit. next grava o item e volta à tabela; end grava e sai; abort sai sem gravar o que mudou no bloco.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "sintaxe": "config <tabela> → edit <item> → set/unset <campo> → next (grava o item) → end (grava e sai); abort descarta o bloco atual",
      "exemplos": [
        {
          "comando": "config system interface\nedit port5\nshow\nabort\nend",
          "descricao": "Entra na interface port5, mostra e sai sem mudar nada"
        },
        {
          "comando": "config global",
          "descricao": "Com VDOMs ligadas: entra na parte global do sistema"
        },
        {
          "comando": "config vdom\nedit root",
          "descricao": "Com VDOMs ligadas: entra na VDOM root"
        }
      ],
      "avisos": [
        "A mudança vale assim que se digita next ou end; não existe um passo separado de salvar (veja o tópico salvar).",
        "Se o equipamento usa VDOMs, entre antes em config global (configuração do sistema) ou em config vdom / edit root (configuração da VDOM)."
      ],
      "conferir": "show (dentro do bloco) mostra o que ficou",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "modo configuração",
      "entrar na configuração",
      "config",
      "edit",
      "next",
      "end",
      "abort",
      "sair sem salvar"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "fortinet",
    "categoria": "cli-basics",
    "titulo": "Ajuda e completar comandos (? e Tab)",
    "comando": "get system ?",
    "descricao": "O ? lista as opções possíveis naquele ponto do comando (aparece sem precisar de Enter). A tecla Tab completa a palavra e, apertada de novo, passa pelas opções.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "config system interface\nedit port5\nset ?",
          "descricao": "Lista todos os campos que podem ser alterados na interface"
        },
        {
          "comando": "execute ?",
          "descricao": "Lista as ações disponíveis (backup, reboot, ping...)"
        }
      ],
      "avisos": [
        "Para digitar um ? literal (numa senha ou descrição), aperte Ctrl+V antes do ?."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "completar comando",
      "tab",
      "interrogação",
      "lista de comandos"
    ]
  },
  {
    "id": "versao",
    "plataforma": "fortinet",
    "categoria": "general",
    "titulo": "Modelo, versão do FortiOS, número de série e tempo ligado",
    "comando": "get system status\nget system performance status",
    "descricao": "get system status mostra modelo, versão e build do FortiOS, número de série, nome, modo de operação e licenças. get system performance status mostra CPU, memória, sessões e o Uptime.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "saida": "Version: FortiGate-60F v7.2.8,build1639,240313 (GA.M)\nSerial-Number: FGT60FTK2209XXXX\nHostname: FGT-SEDE\n...\nUptime: 42 days, 3 hours, 10 minutes",
      "conferir": "get system status",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "versao fortios",
      "modelo",
      "número de série",
      "serial",
      "uptime",
      "tempo ligado",
      "firmware atual"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "fortinet",
    "categoria": "general",
    "titulo": "Ver a configuração em uso",
    "comando": "show",
    "descricao": "show mostra a configuração que difere do padrão de fábrica; show full-configuration mostra tudo, inclusive os valores padrão. Pode ser restrito a uma parte (show system interface port5).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "show system interface port5",
          "descricao": "Só a configuração da interface port5"
        },
        {
          "comando": "show full-configuration system global",
          "descricao": "Todos os campos de system global, até os padrão"
        },
        {
          "comando": "show firewall policy | grep -f VLAN10",
          "descricao": "Só as políticas que citam VLAN10 (grep -f mostra o bloco inteiro)"
        },
        {
          "comando": "config system console\nset output standard\nend",
          "descricao": "Tira a paginação --More-- (para copiar a saída inteira)"
        }
      ],
      "avisos": [
        "A saída é longa; com paginação ligada aperte espaço para avançar ou q para parar.",
        "Se o equipamento usa VDOMs, entre antes em config global (configuração do sistema) ou em config vdom / edit root (configuração da VDOM)."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "ver configuração",
      "running config",
      "show",
      "configuração atual",
      "show full-configuration"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "fortinet",
    "categoria": "port-check",
    "titulo": "Estado de todas as interfaces físicas",
    "comando": "get system interface physical",
    "descricao": "Lista cada porta física com modo (estático/DHCP), IP, status (up/down), velocidade e duplex.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "get system interface",
          "descricao": "Todas as interfaces, inclusive VLANs, com IP, acesso administrativo e status"
        }
      ],
      "saida": "==[port5]\n\tmode: static\n\tip: 192.168.1.99 255.255.255.0\n\tipv6: ::/0\n\tstatus: up\n\tspeed: 1000Mbps (Duplex: full)",
      "avisos": [
        "Portas que fazem parte de um hardware switch (lan, internal) aparecem pelo nome físico; a VLAN de cada porta de FortiSwitch se vê no tópico vlan-listar."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "portas ligadas",
      "interface up down",
      "velocidade da porta",
      "link",
      "status interfaces"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "fortinet",
    "categoria": "port-check",
    "titulo": "Detalhes, contadores e erros de uma interface",
    "comando": "diagnose hardware deviceinfo nic port5",
    "modelo": "diagnose hardware deviceinfo nic {{INTERFACE}}",
    "descricao": "Mostra o driver, o estado do link, a velocidade e os contadores da placa (pacotes, erros, descartes, CRC) de uma porta física.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Nome da porta física, como aparece em get system interface physical (ex.: port5, wan1, internal1)"
        }
      ],
      "exemplos": [
        {
          "comando": "diagnose netlink interface list port5",
          "descricao": "Contadores do sistema operacional para a interface (vale também para VLAN)"
        },
        {
          "comando": "show system interface port5",
          "descricao": "Configuração da interface"
        }
      ],
      "avisos": [
        "Os nomes dos contadores mudam conforme o chip de rede do modelo."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com). O formato da saída varia por modelo/chip.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "porta-detalhe",
    "tags": [
      "erros na porta",
      "crc",
      "contadores",
      "detalhe da interface",
      "pacotes descartados",
      "drops"
    ]
  },
  {
    "id": "porta-descricao",
    "plataforma": "fortinet",
    "categoria": "port-config",
    "titulo": "Dar nome (descrição e apelido) a uma interface",
    "comando": "config system interface\nedit port5\nset description \"PC-RECEPCAO\"\nset alias \"PC-RECEPCAO\"\nnext\nend",
    "modelo": "config system interface\nedit {{INTERFACE}}\nset description \"{{VALUE}}\"\nset alias \"{{VALUE}}\"\nnext\nend",
    "descricao": "description é um texto livre; alias é o apelido que aparece ao lado do nome da porta nas telas e nas políticas.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface (port5, wan1, VLAN10...)"
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Texto da descrição; use aspas se tiver espaço"
        }
      ],
      "conferir": "show system interface port5",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "porta-descricao",
    "tags": [
      "descrição da porta",
      "nome da porta",
      "alias",
      "description",
      "identificar porta"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "fortinet",
    "categoria": "port-config",
    "titulo": "Desligar uma interface",
    "comando": "config system interface\nedit port5\nset status down\nnext\nend",
    "modelo": "config system interface\nedit {{INTERFACE}}\nset status down\nnext\nend",
    "descricao": "Coloca a interface em estado administrativo down: o link cai e nada passa por ela. Vale para porta física e para VLAN.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface a desligar"
        }
      ],
      "avisos": [
        "Se for a interface por onde você está conectado (ou a que leva à internet/VPN), você perde o acesso de gerência na hora.",
        "Desligar a porta física derruba também todas as VLANs criadas sobre ela."
      ],
      "conferir": "get system interface physical",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "shutdown",
      "bloquear porta",
      "status down",
      "derrubar interface"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "fortinet",
    "categoria": "port-config",
    "titulo": "Religar uma interface",
    "comando": "config system interface\nedit port5\nset status up\nnext\nend",
    "modelo": "config system interface\nedit {{INTERFACE}}\nset status up\nnext\nend",
    "descricao": "Volta a interface ao estado administrativo up.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface a religar"
        }
      ],
      "conferir": "get system interface physical",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ligar porta",
      "no shutdown",
      "status up",
      "ativar interface"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "fortinet",
    "categoria": "vlan",
    "titulo": "Listar as VLANs (subinterfaces) e a porta de cada uma",
    "comando": "show system interface | grep -f vlanid",
    "descricao": "No FortiGate cada VLAN é uma interface com vlanid sobre uma porta física (ou sobre a fortilink, no caso de FortiSwitch gerenciado). O grep -f mostra o bloco inteiro de cada interface que tem vlanid: nome, porta-mãe (set interface), número e IP.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "show system interface VLAN10",
          "descricao": "Uma VLAN específica"
        },
        {
          "comando": "show switch-controller managed-switch S124ENTF00000000",
          "descricao": "VLAN nativa e VLANs permitidas de cada porta do FortiSwitch gerenciado"
        }
      ],
      "avisos": [
        "Se o equipamento usa VDOMs, entre antes em config global (configuração do sistema) ou em config vdom / edit root (configuração da VDOM)."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com). O filtro grep -f (mostra o bloco de configuração) é do CLI do FortiOS.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "vlans existentes",
      "subinterface",
      "vlanid"
    ]
  },
  {
    "id": "vlan-criar",
    "plataforma": "fortinet",
    "categoria": "vlan",
    "titulo": "Criar uma VLAN (subinterface) com IP",
    "comando": "config system interface\nedit \"VLAN10\"\nset vdom \"root\"\nset interface \"port5\"\nset vlanid 10\nset role lan\nset alias \"PC-RECEPCAO\"\nset ip 192.168.10.1 255.255.255.0\nset allowaccess ping\nnext\nend",
    "modelo": "config system interface\nedit \"VLAN{{VLAN}}\"\nset vdom \"root\"\nset interface \"{{INTERFACE}}\"\nset vlanid {{VLAN}}\nset role lan\nset alias \"{{VALUE}}\"\nset ip 192.168.10.1 255.255.255.0\nset allowaccess ping\nnext\nend",
    "descricao": "Cria a interface VLAN10 marcada (tag 10) sobre a porta física, com IP de gateway da rede. A porta física passa a funcionar como tronco para essa VLAN.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{VLAN}}",
          "descricao": "Número da VLAN (1 a 4094); o nome da interface tem no máximo 15 caracteres"
        },
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta física (mãe) que leva a VLAN marcada; para FortiSwitch gerenciado use fortilink"
        },
        {
          "nome": "{{VALUE}}",
          "descricao": "Apelido (alias) da VLAN"
        },
        {
          "nome": "192.168.10.1 255.255.255.0",
          "descricao": "IP do FortiGate nessa VLAN (normalmente o gateway da rede); troque pelo da sua rede"
        }
      ],
      "avisos": [
        "Sem política de firewall (config firewall policy) nada passa entre a VLAN e as outras redes.",
        "A porta-mãe não pode ser membro de hardware switch (lan/internal); tire-a do switch antes, pela web Network › Interfaces.",
        "Não repita o mesmo vlanid duas vezes na mesma porta-mãe.",
        "Se precisar de DHCP na VLAN, configure em config system dhcp server (ou pela web na própria interface)."
      ],
      "conferir": "show system interface VLAN10",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "vlan-criar",
    "tags": [
      "criar vlan",
      "vlan nova",
      "subinterface",
      "vlanid",
      "interface vlan",
      "rede nova"
    ]
  },
  {
    "id": "acesso",
    "plataforma": "fortinet",
    "categoria": "access-trunk",
    "titulo": "Porta de acesso numa VLAN (FortiSwitch gerenciado)",
    "comando": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"port5\"\nset vlan \"VLAN10\"\nnext\nend\nnext\nend",
    "modelo": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"{{INTERFACE}}\"\nset vlan \"VLAN{{VLAN}}\"\nnext\nend\nnext\nend",
    "descricao": "No FortiGate as portas são roteadas; porta de acesso existe nas portas do FortiSwitch gerenciado. set vlan define a VLAN nativa da porta: o que entra sem tag cai na VLAN10 e sai sem tag.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        },
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta do FortiSwitch (port1, port2...)"
        },
        {
          "nome": "VLAN{{VLAN}}",
          "descricao": "Nome da interface VLAN criada sobre a fortilink (set interface \"fortilink\")"
        }
      ],
      "avisos": [
        "A VLAN precisa existir como interface sobre a fortilink (vlan-criar com set interface \"fortilink\"), ou pela web WiFi & Switch Controller › FortiSwitch VLANs.",
        "O equipamento ligado na porta muda de rede na hora: perde o IP antigo.",
        "Pela web: WiFi & Switch Controller › FortiSwitch Ports, coluna Native VLAN."
      ],
      "conferir": "show switch-controller managed-switch S124ENTF00000000",
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "acesso",
    "tags": [
      "porta de acesso",
      "access",
      "vlan da porta",
      "colocar porta na vlan",
      "native vlan",
      "fortiswitch",
      "fortilink"
    ]
  },
  {
    "id": "trunk",
    "plataforma": "fortinet",
    "categoria": "access-trunk",
    "titulo": "Porta tronco com a lista de VLANs permitidas (FortiSwitch gerenciado)",
    "comando": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"port5\"\nset allowed-vlans \"VLAN10\" \"VLAN20\" \"VLAN30\"\nnext\nend\nnext\nend",
    "modelo": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"{{INTERFACE}}\"\nset allowed-vlans \"VLAN10\" \"VLAN20\" \"VLAN30\"\nnext\nend\nnext\nend",
    "descricao": "allowed-vlans são as VLANs que passam marcadas (com tag) na porta; a VLAN nativa (set vlan) continua sem tag. Para liberar todas: set allowed-vlans-all enable.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        },
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta do FortiSwitch que vai ser tronco"
        },
        {
          "nome": "\"VLAN10\" \"VLAN20\" \"VLAN30\"",
          "descricao": "Nomes das interfaces VLAN (sobre a fortilink), separados por espaço"
        }
      ],
      "avisos": [
        "set allowed-vlans SUBSTITUI a lista inteira: VLAN que estava e não foi repetida deixa de passar. Para só acrescentar, use append (tópico trunk-acrescentar).",
        "As portas de uplink FortiLink entre o switch e o FortiGate são gerenciadas pelo próprio FortiGate; não mexa nelas."
      ],
      "conferir": "show switch-controller managed-switch S124ENTF00000000",
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "trunk",
    "tags": [
      "porta tronco",
      "trunk",
      "vlans permitidas",
      "allowed vlans",
      "tag",
      "uplink",
      "fortiswitch"
    ]
  },
  {
    "id": "trunk-acrescentar",
    "plataforma": "fortinet",
    "categoria": "access-trunk",
    "titulo": "Acrescentar uma VLAN ao tronco sem tirar as outras (append)",
    "comando": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"port5\"\nappend allowed-vlans \"VLAN10\"\nnext\nend\nnext\nend",
    "modelo": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"{{INTERFACE}}\"\nappend allowed-vlans \"VLAN{{VLAN}}\"\nnext\nend\nnext\nend",
    "descricao": "append acrescenta um item a um campo de lista e mantém os que já estavam (set trocaria a lista toda). Para tirar só uma VLAN use unselect.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        },
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta tronco do FortiSwitch"
        },
        {
          "nome": "VLAN{{VLAN}}",
          "descricao": "Nome da interface VLAN a acrescentar"
        }
      ],
      "exemplos": [
        {
          "comando": "config switch-controller managed-switch\nedit \"S124ENTF00000000\"\nconfig ports\nedit \"port5\"\nunselect allowed-vlans \"VLAN20\"\nnext\nend\nnext\nend",
          "descricao": "Tira só a VLAN20 do tronco"
        }
      ],
      "avisos": [
        "Confira antes com show: se a porta estiver com allowed-vlans-all enable, todas já passam."
      ],
      "conferir": "show switch-controller managed-switch S124ENTF00000000",
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller); append/unselect são comandos gerais do CLI do FortiOS",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "trunk-acrescentar",
    "tags": [
      "acrescentar vlan no tronco",
      "adicionar vlan trunk",
      "append",
      "sem apagar as outras",
      "allowed vlans add"
    ]
  },
  {
    "id": "poe-estado",
    "plataforma": "fortinet",
    "categoria": "poe",
    "titulo": "Estado e consumo do PoE (FortiSwitch gerenciado)",
    "comando": "diagnose switch-controller switch-info poe summary S124ENTF00000000",
    "descricao": "Mostra, por porta do FortiSwitch, se o PoE está ligado, a classe e a potência entregue, e o total consumido do orçamento do switch.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        }
      ],
      "exemplos": [
        {
          "comando": "diagnose switch-controller switch-info poe detail S124ENTF00000000 port5",
          "descricao": "Detalhe de uma porta"
        }
      ],
      "avisos": [
        "Os FortiGate com portas PoE próprias (modelos -POE) mostram o PoE pela web em Network › Interfaces; o comando de linha para eles não foi conferido."
      ],
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller) e artigos técnicos da Fortinet Community. Dúvida: a forma poe detail <série> <porta> foi vista só em artigo técnico, não na referência.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "poe-estado",
    "tags": [
      "poe",
      "consumo poe",
      "potência",
      "câmera sem energia",
      "ap sem energia",
      "watts"
    ]
  },
  {
    "id": "poe-reiniciar",
    "plataforma": "fortinet",
    "categoria": "poe",
    "titulo": "Reiniciar o PoE de uma porta (religar câmera ou AP)",
    "comando": "execute switch-controller switch-action poe reset S124ENTF00000000 port5",
    "modelo": "execute switch-controller switch-action poe reset S124ENTF00000000 {{INTERFACE}}",
    "descricao": "Corta e devolve a energia PoE da porta do FortiSwitch, o que reinicia o aparelho alimentado por ela (câmera, AP, telefone IP).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        },
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta do FortiSwitch onde está o aparelho"
        }
      ],
      "exemplos": [
        {
          "comando": "execute switch-controller poe-reset S124ENTF00000000 port5",
          "descricao": "Forma antiga (FortiOS 6.x e algumas 7.0)"
        }
      ],
      "avisos": [
        "O aparelho fica fora do ar até terminar de ligar de novo (1 a 3 minutos para câmera ou AP).",
        "Confira a porta antes: reiniciar a porta errada derruba outro aparelho."
      ],
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiOS 7.2 e 8.0 CLI Reference (execute switch-controller switch-action poe reset <switch> <port>). Dúvida: em qual versão 7.0.x a forma antiga poe-reset deixou de valer.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "poe-reiniciar",
    "tags": [
      "reiniciar poe",
      "resetar poe",
      "religar câmera",
      "reiniciar ap",
      "power cycle",
      "poe reset"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "fortinet",
    "categoria": "mac",
    "titulo": "Tabela de MAC (FortiSwitch gerenciado)",
    "comando": "diagnose switch-controller switch-info mac-table S124ENTF00000000",
    "descricao": "Lista os MAC aprendidos no FortiSwitch, com a porta e a VLAN de cada um. O FortiGate sozinho é roteador: para os aparelhos das redes dele use a tabela ARP (get system arp).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        }
      ],
      "exemplos": [
        {
          "comando": "get system arp",
          "descricao": "Tabela ARP do FortiGate: IP, MAC e interface de cada vizinho"
        }
      ],
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller). Dúvida: o formato exato da saída varia com a versão do FortiSwitch.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "mac address table",
      "endereços mac",
      "fortiswitch",
      "onde está o mac"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "fortinet",
    "categoria": "mac",
    "titulo": "Em que porta está um MAC",
    "comando": "diagnose switch-controller switch-info mac-table S124ENTF00000000 | grep -i 00:11:22:33:44:55\nget system arp | grep -i 00:11:22:33:44:55",
    "modelo": "diagnose switch-controller switch-info mac-table S124ENTF00000000 | grep -i {{MAC}}\nget system arp | grep -i {{MAC}}",
    "descricao": "A primeira linha procura o MAC nas portas do FortiSwitch gerenciado; a segunda procura na tabela ARP do FortiGate (mostra o IP e a interface/VLAN).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        },
        {
          "nome": "{{MAC}}",
          "descricao": "MAC no formato 00:11:22:33:44:55"
        }
      ],
      "avisos": [
        "Se o MAC aparecer na porta de uplink de outro switch, o aparelho está atrás daquele switch: continue a busca nele."
      ],
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch; a linha get system arp vale para qualquer FortiGate",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller). O grep do CLI do FortiOS aceita -i.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "procurar mac",
      "em que porta está",
      "localizar equipamento",
      "mac address"
    ]
  },
  {
    "id": "lldp",
    "plataforma": "fortinet",
    "categoria": "lldp",
    "titulo": "Vizinhos por LLDP",
    "comando": "diagnose lldprx neighbor summary",
    "descricao": "Lista os vizinhos que se anunciaram por LLDP: porta local, MAC, chassi e nome do sistema.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "config system interface\nedit port5\nset lldp-reception enable\nnext\nend",
          "descricao": "Liga a recepção de LLDP na porta (vem desligada)"
        },
        {
          "comando": "diagnose lldp rx neighbor summary",
          "descricao": "Forma do comando a partir do FortiOS 7.6.3"
        },
        {
          "comando": "diagnose switch-controller switch-info lldp neighbors-summary S124ENTF00000000",
          "descricao": "Vizinhos vistos pelo FortiSwitch gerenciado"
        }
      ],
      "avisos": [
        "A recepção de LLDP vem desligada: ligue por interface (set lldp-reception enable) ou em config system global.",
        "Guarda poucos vizinhos por porta (4 na 7.2)."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM). Até a 7.6.2: diagnose lldprx; da 7.6.3 em diante: diagnose lldp rx",
      "premissa": "Documentação oficial: FortiOS Administration Guide 7.4/7.6, LLDP reception. Dúvida: o exemplo do FortiSwitch (lldp neighbors-summary) não foi conferido na referência.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "lldp",
    "tags": [
      "lldp",
      "vizinhos",
      "quem está ligado na porta",
      "neighbor",
      "descobrir switch"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "fortinet",
    "categoria": "management",
    "titulo": "IP de gerência e gateway padrão",
    "comando": "config system interface\nedit port5\nset mode static\nset ip 192.168.1.10 255.255.255.0\nset allowaccess ping https ssh\nnext\nend\nconfig router static\nedit 0\nset gateway 192.168.1.1\nset device port5\nnext\nend",
    "modelo": "config system interface\nedit {{INTERFACE}}\nset mode static\nset ip {{IP}} 255.255.255.0\nset allowaccess ping https ssh\nnext\nend\nconfig router static\nedit 0\nset gateway {{HOST}}\nset device {{INTERFACE}}\nnext\nend",
    "descricao": "Dá IP fixo à interface, libera o acesso de gerência por ping, HTTPS e SSH nela e cria a rota padrão (0.0.0.0/0) para o gateway. edit 0 cria a rota no próximo número livre.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface de gerência"
        },
        {
          "nome": "{{IP}}",
          "descricao": "IP da interface; a máscara vai depois, separada por espaço"
        },
        {
          "nome": "{{HOST}}",
          "descricao": "Gateway padrão"
        }
      ],
      "avisos": [
        "Trocar o IP da interface por onde você acessa derruba sua sessão; tenha console ou outra interface à mão.",
        "allowaccess HTTP/HTTPS/SSH numa interface ligada à internet expõe a gerência; prefira só nas redes internas e use trusthost no administrador.",
        "Se já existir rota padrão, confira com show router static antes para não duplicar."
      ],
      "conferir": "get router info routing-table all",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do firewall",
      "gateway",
      "rota padrão",
      "default route",
      "allowaccess"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "fortinet",
    "categoria": "management",
    "titulo": "Nome do equipamento",
    "comando": "config system global\nset hostname SW-ANDAR2\nend",
    "modelo": "config system global\nset hostname {{DEVICE}}\nend",
    "descricao": "Define o nome que aparece no prompt, nos logs e no FortiManager/FortiAnalyzer.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{DEVICE}}",
          "descricao": "Nome (até 35 caracteres, sem espaço)"
        }
      ],
      "avisos": [
        "Se o equipamento usa VDOMs, entre antes em config global (configuração do sistema) ou em config vdom / edit root (configuração da VDOM). (hostname fica em config global)"
      ],
      "conferir": "get system status",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "hostname",
    "tags": [
      "hostname",
      "nome do firewall",
      "nome do equipamento",
      "renomear"
    ]
  },
  {
    "id": "usuario",
    "plataforma": "fortinet",
    "categoria": "users",
    "titulo": "Criar usuário administrador",
    "comando": "config system admin\nedit \"admin2\"\nset accprofile \"super_admin\"\nset password SENHA_FORTE\nset trusthost1 192.168.1.0 255.255.255.0\nnext\nend",
    "modelo": "config system admin\nedit \"{{USERNAME}}\"\nset accprofile \"super_admin\"\nset password {{PASSWORD}}\nset trusthost1 192.168.1.0 255.255.255.0\nnext\nend",
    "descricao": "Cria um administrador com o perfil super_admin (acesso total) que só pode entrar a partir da rede 192.168.1.0/24.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{USERNAME}}",
          "descricao": "Nome do usuário"
        },
        {
          "nome": "{{PASSWORD}}",
          "descricao": "Senha forte"
        },
        {
          "nome": "192.168.1.0 255.255.255.0",
          "descricao": "Rede de onde o usuário pode acessar (trusthost); omita a linha para liberar de qualquer lugar"
        }
      ],
      "exemplos": [
        {
          "comando": "config system admin\nedit \"suporte\"\nset accprofile \"prof_admin\"\nset vdom \"root\"\nset password SENHA_FORTE\nnext\nend",
          "descricao": "Administrador só da VDOM root, sem acesso global"
        }
      ],
      "avisos": [
        "Errar o trusthost pode impedir o próprio usuário de entrar.",
        "A senha aparece em claro na tela ao digitar o comando; limpe o histórico do terminal se for o caso."
      ],
      "conferir": "show system admin admin2",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "usuario",
    "tags": [
      "criar usuário",
      "novo administrador",
      "admin",
      "senha",
      "accprofile",
      "trusthost"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "fortinet",
    "categoria": "security",
    "titulo": "Liberar o SSH na interface (e não liberar Telnet)",
    "comando": "config system interface\nedit port5\nset allowaccess ping https ssh\nnext\nend",
    "modelo": "config system interface\nedit {{INTERFACE}}\nset allowaccess ping https ssh\nnext\nend",
    "descricao": "No FortiOS o SSH de gerência é liberado por interface, no campo allowaccess. Como set substitui a lista inteira, o Telnet (e o HTTP) ficam de fora por não estarem na lista.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface pela qual o SSH será aceito"
        }
      ],
      "exemplos": [
        {
          "comando": "config system interface\nedit port5\nappend allowaccess ssh\nnext\nend",
          "descricao": "Só acrescenta SSH sem mexer no resto"
        },
        {
          "comando": "config system interface\nedit port5\nunselect allowaccess telnet\nnext\nend",
          "descricao": "Só tira o Telnet"
        },
        {
          "comando": "config system global\nset admin-ssh-port 22\nend",
          "descricao": "Porta do SSH de gerência"
        }
      ],
      "avisos": [
        "set allowaccess troca a lista toda: se esquecer o https, perde o acesso web por essa interface.",
        "Não libere SSH em interface voltada para a internet sem trusthost no administrador."
      ],
      "conferir": "show system interface port5",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com). Dúvida: na 7.x o Telnet de gerência ainda depende também de config system global / set admin-telnet; confira na sua versão.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "ssh",
    "tags": [
      "ssh",
      "habilitar ssh",
      "desligar telnet",
      "acesso remoto",
      "allowaccess",
      "gerência"
    ]
  },
  {
    "id": "salvar",
    "plataforma": "fortinet",
    "categoria": "cli-basics",
    "titulo": "Salvar a configuração",
    "comando": "execute cfg save",
    "descricao": "No padrão (cfg-save automatic) o FortiOS grava na memória permanente a cada next/end: não há o que salvar. execute cfg save só é necessário quando o modo de gravação está em manual ou revert.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "get system global | grep cfg-save",
          "descricao": "Mostra o modo de gravação (automatic, manual ou revert)"
        },
        {
          "comando": "execute cfg reload",
          "descricao": "No modo manual/revert: descarta o que não foi salvo e volta ao último salvo"
        }
      ],
      "avisos": [
        "No modo revert, se você não der execute cfg save dentro do tempo, o equipamento volta sozinho à configuração anterior (é uma proteção contra perder o acesso)."
      ],
      "conferir": "get system global | grep cfg-save",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": true,
    "nucleo": "salvar",
    "tags": [
      "salvar configuração",
      "gravar",
      "write memory",
      "cfg save",
      "salvar"
    ]
  },
  {
    "id": "backup",
    "plataforma": "fortinet",
    "categoria": "backup",
    "titulo": "Copiar a configuração para um servidor TFTP",
    "comando": "execute backup config tftp sw-andar2.cfg 192.168.1.1",
    "modelo": "execute backup config tftp {{FILE}} {{HOST}}",
    "descricao": "Envia o arquivo de configuração para o servidor TFTP. Pode-se acrescentar uma senha no fim para cifrar o arquivo.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "{{FILE}}",
          "descricao": "Nome do arquivo no servidor"
        },
        {
          "nome": "{{HOST}}",
          "descricao": "IP do servidor TFTP"
        }
      ],
      "exemplos": [
        {
          "comando": "execute backup config ftp sw-andar2.cfg 192.168.1.1 usuario senha",
          "descricao": "Por FTP"
        },
        {
          "comando": "execute backup config usb sw-andar2.cfg",
          "descricao": "Para um pendrive na porta USB"
        },
        {
          "comando": "execute backup full-config tftp sw-andar2.cfg 192.168.1.1",
          "descricao": "Configuração completa, com os valores padrão"
        }
      ],
      "avisos": [
        "O arquivo leva senhas cifradas, chaves e certificados: guarde em local restrito.",
        "Com VDOMs, rode em config global para levar todas as VDOMs.",
        "Pela web: menu do administrador (canto superior direito) › Configuration › Backup."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "copiar configuração",
      "salvar configuração fora",
      "tftp",
      "exportar config"
    ]
  },
  {
    "id": "log",
    "plataforma": "fortinet",
    "categoria": "logs",
    "titulo": "Ver o log de eventos",
    "comando": "execute log filter reset\nexecute log filter category 1\nexecute log filter view-lines 50\nexecute log display",
    "descricao": "Escolhe a categoria 1 (eventos do sistema) e mostra as 50 linhas mais recentes do log guardado no equipamento (memória ou disco).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "execute log filter category 0\nexecute log display",
          "descricao": "Log de tráfego (categoria 0)"
        },
        {
          "comando": "execute log filter device",
          "descricao": "Sem argumento: lista de onde o log pode ser lido (memória, disco, FortiAnalyzer)"
        },
        {
          "comando": "execute log filter field srcip 192.168.1.10",
          "descricao": "Filtra por IP de origem antes do display"
        },
        {
          "comando": "diagnose debug crashlog read",
          "descricao": "Registro de travamentos de processos"
        }
      ],
      "avisos": [
        "Os números das categorias mudam entre versões: execute log filter category sem número lista os da sua versão."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.4 CLI Reference (execute log filter / execute log display) e artigo técnico Displaying logs via FortiGate CLI",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "ver log",
      "eventos",
      "histórico",
      "logs do firewall",
      "event log"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "fortinet",
    "categoria": "reboot",
    "titulo": "Reiniciar o FortiGate",
    "comando": "execute reboot",
    "descricao": "Reinicia o equipamento; pede confirmação (y/n).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "execute shutdown",
          "descricao": "Desliga (só volta com acesso físico)"
        }
      ],
      "avisos": [
        "Toda a rede que passa pelo firewall (internet, VPN, entre VLANs) para até ele voltar (2 a 5 minutos).",
        "Em cluster HA o reinício pode provocar troca de equipamento principal."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar",
      "reboot",
      "reload",
      "restart",
      "religar firewall"
    ]
  },
  {
    "id": "ntp",
    "plataforma": "fortinet",
    "categoria": "ntp",
    "titulo": "Acertar o relógio por NTP",
    "comando": "config system ntp\nset ntpsync enable\nset type custom\nconfig ntpserver\nedit 1\nset server \"pool.ntp.br\"\nnext\nend\nend",
    "descricao": "Liga a sincronização e usa o servidor do NTP.br (pool.ntp.br) em vez do servidor da Fortinet.",
    "detalhes": {
      "onde": "No CLI do FortiGate (prompt FGT #). Os blocos config/edit/next/end podem ser colados de uma vez",
      "exemplos": [
        {
          "comando": "diagnose sys ntp status",
          "descricao": "Mostra se está sincronizado e com qual servidor"
        },
        {
          "comando": "execute date\nexecute time",
          "descricao": "Mostra a data e a hora do equipamento"
        }
      ],
      "avisos": [
        "O fuso horário fica em config system global / set timezone; o formato do valor mudou entre versões (número na 7.0/7.2, nome como America/Sao_Paulo nas mais novas): use set timezone ? para ver.",
        "O FortiGate precisa de rota e DNS para chegar ao servidor."
      ],
      "conferir": "diagnose sys ntp status",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "ntp",
    "tags": [
      "ntp",
      "relógio",
      "hora errada",
      "data e hora",
      "ntp.br",
      "sincronizar hora"
    ]
  },
  {
    "id": "vdom-entrar",
    "plataforma": "fortinet",
    "categoria": "cli-basics",
    "titulo": "Entrar na parte global ou numa VDOM",
    "comando": "config global",
    "descricao": "Com VDOMs ligadas, a configuração do sistema (hostname, admin, interfaces físicas, NTP) fica em config global, e políticas e rotas ficam dentro de cada VDOM (config vdom / edit <nome>). end volta ao início.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "config vdom\nedit root",
          "descricao": "Entra na VDOM root"
        }
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vdom",
      "config global",
      "config vdom",
      "domínio virtual"
    ]
  },
  {
    "id": "arp",
    "plataforma": "fortinet",
    "categoria": "arp",
    "titulo": "Tabela ARP do FortiGate",
    "comando": "get system arp",
    "descricao": "Lista os vizinhos que o FortiGate conhece: IP, idade, MAC e interface/VLAN.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "diagnose ip arp list",
          "descricao": "Forma detalhada"
        },
        {
          "comando": "execute clear system arp table",
          "descricao": "Limpa a tabela ARP"
        }
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com). Dúvida: confira execute clear system arp table na sua versão antes de usar.",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "arp",
      "tabela arp",
      "ip e mac",
      "quem está na rede"
    ]
  },
  {
    "id": "rotas",
    "plataforma": "fortinet",
    "categoria": "routing",
    "titulo": "Tabela de rotas",
    "comando": "get router info routing-table all",
    "descricao": "Mostra as rotas ativas (conectadas, estáticas, dinâmicas) e o gateway de cada uma.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "get router info routing-table details 8.8.8.8",
          "descricao": "Por qual rota sai um destino"
        },
        {
          "comando": "show router static",
          "descricao": "Rotas estáticas configuradas"
        }
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "rotas",
      "tabela de rotas",
      "routing table",
      "gateway",
      "rota padrão"
    ]
  },
  {
    "id": "ping",
    "plataforma": "fortinet",
    "categoria": "general",
    "titulo": "Ping a partir do FortiGate",
    "comando": "execute ping 192.168.1.1",
    "modelo": "execute ping {{HOST}}",
    "descricao": "Testa se o firewall alcança um endereço.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "Endereço a testar"
        }
      ],
      "exemplos": [
        {
          "comando": "execute ping-options source 192.168.10.1\nexecute ping 192.168.1.1",
          "descricao": "Ping saindo pelo IP de uma interface específica"
        },
        {
          "comando": "execute traceroute 8.8.8.8",
          "descricao": "Caminho até o destino"
        }
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "ping",
      "testar conexão",
      "teste de rede"
    ]
  },
  {
    "id": "sniffer",
    "plataforma": "fortinet",
    "categoria": "other",
    "titulo": "Capturar pacotes numa interface (sniffer)",
    "comando": "diagnose sniffer packet port5 'host 192.168.1.10' 4 20",
    "modelo": "diagnose sniffer packet {{INTERFACE}} 'host {{IP}}' 4 20",
    "descricao": "Mostra os pacotes que passam pela interface com o filtro dado; 4 = mostra também a interface, 20 = para depois de 20 pacotes. Use any no lugar da interface para todas.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface ou any"
        },
        {
          "nome": "{{IP}}",
          "descricao": "IP a observar (filtro no formato do tcpdump)"
        }
      ],
      "avisos": [
        "Sem o número de pacotes no fim, a captura só para com Ctrl+C; em link cheio pode pesar na CPU."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "sniffer",
      "captura de pacotes",
      "tcpdump",
      "ver tráfego",
      "diagnóstico"
    ]
  },
  {
    "id": "sessoes",
    "plataforma": "fortinet",
    "categoria": "other",
    "titulo": "Ver as sessões (conexões) de um IP",
    "comando": "diagnose sys session filter clear\ndiagnose sys session filter src 192.168.1.10\ndiagnose sys session list",
    "modelo": "diagnose sys session filter clear\ndiagnose sys session filter src {{IP}}\ndiagnose sys session list",
    "descricao": "Lista as sessões em andamento que saem do IP informado (origem, destino, porta, política usada).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP de origem"
        }
      ],
      "avisos": [
        "Nunca rode diagnose sys session clear sem filtro: derruba todas as conexões do firewall."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "sessões",
      "conexões",
      "session list",
      "conexões de um ip"
    ]
  },
  {
    "id": "desempenho",
    "plataforma": "fortinet",
    "categoria": "hardware",
    "titulo": "CPU, memória e processos",
    "comando": "get system performance status\ndiagnose sys top 5 20",
    "descricao": "Mostra uso de CPU, memória e sessões, e os 20 processos que mais consomem (atualiza a cada 5 s; q para sair).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "memória",
      "lentidão",
      "desempenho",
      "processos",
      "top"
    ]
  },
  {
    "id": "switch-listar",
    "plataforma": "fortinet",
    "categoria": "general",
    "titulo": "Listar os FortiSwitch gerenciados",
    "comando": "execute switch-controller get-conn-status",
    "descricao": "Mostra os FortiSwitch ligados ao FortiGate por FortiLink: número de série (ID usado nos outros comandos), versão, estado e IP.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiSwitch FortiLink Guide 7.x e FortiOS 7.x CLI Reference (config switch-controller)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "fortiswitch",
      "switches gerenciados",
      "fortilink",
      "serial do switch"
    ]
  },
  {
    "id": "cabo-diagnostico",
    "plataforma": "fortinet",
    "categoria": "errors",
    "titulo": "Testar o cabo de uma porta do FortiSwitch",
    "comando": "execute switch-controller switch-action cable-diag S124ENTF00000000 port5",
    "modelo": "execute switch-controller switch-action cable-diag S124ENTF00000000 {{INTERFACE}}",
    "descricao": "Faz o teste de cabo (TDR) na porta do FortiSwitch gerenciado: mostra pares abertos, em curto e a distância aproximada.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "S124ENTF00000000",
          "descricao": "Número de série (ID) do FortiSwitch gerenciado; veja com execute switch-controller get-conn-status"
        },
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta do FortiSwitch"
        }
      ],
      "avisos": [
        "O teste derruba o link da porta por alguns segundos."
      ],
      "compatibilidade": "FortiSwitch gerenciado pelo FortiGate (FortiLink), FortiOS 7.x; os comandos rodam no FortiGate, não no switch",
      "premissa": "Documentação oficial: FortiOS 7.2 CLI Reference (execute switch-controller switch-action cable-diag <switch> <port>)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "teste de cabo",
      "cabo ruim",
      "tdr",
      "cable diag",
      "par rompido"
    ]
  },
  {
    "id": "ha-estado",
    "plataforma": "fortinet",
    "categoria": "general",
    "titulo": "Estado do cluster HA",
    "comando": "get system ha status",
    "descricao": "Mostra o modo de HA, qual equipamento é o principal, a saúde e a sincronização entre os membros.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ha",
      "alta disponibilidade",
      "cluster",
      "failover"
    ]
  },
  {
    "id": "politicas",
    "plataforma": "fortinet",
    "categoria": "security",
    "titulo": "Listar as políticas de firewall",
    "comando": "show firewall policy",
    "descricao": "Mostra as regras na ordem em que estão configuradas (ID, interfaces de origem e destino, endereços, serviços, ação).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "show firewall policy 5",
          "descricao": "Só a política de ID 5"
        }
      ],
      "avisos": [
        "A ordem de avaliação é a da lista (de cima para baixo), não a do número do ID."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "políticas",
      "regras de firewall",
      "firewall policy",
      "liberar acesso"
    ]
  },
  {
    "id": "vpn-estado",
    "plataforma": "fortinet",
    "categoria": "other",
    "titulo": "Estado dos túneis VPN IPsec",
    "comando": "get vpn ipsec tunnel summary",
    "descricao": "Lista os túneis IPsec com o IP remoto e se estão de pé (selectors up/total).",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "diagnose vpn tunnel list",
          "descricao": "Detalhe de cada túnel"
        }
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "vpn",
      "ipsec",
      "túnel",
      "vpn caiu"
    ]
  },
  {
    "id": "dhcp-concessoes",
    "plataforma": "fortinet",
    "categoria": "other",
    "titulo": "Endereços entregues pelo DHCP",
    "comando": "execute dhcp lease-list",
    "descricao": "Lista os IPs que o servidor DHCP do FortiGate entregou, com o MAC e o nome do aparelho.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "dhcp",
      "concessões",
      "leases",
      "ip entregue"
    ]
  },
  {
    "id": "restaurar-config",
    "plataforma": "fortinet",
    "categoria": "backup",
    "titulo": "Restaurar a configuração a partir do TFTP",
    "comando": "execute restore config tftp sw-andar2.cfg 192.168.1.1",
    "modelo": "execute restore config tftp {{FILE}} {{HOST}}",
    "descricao": "Carrega o arquivo de configuração do servidor TFTP e reinicia o FortiGate com ele.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "{{FILE}}",
          "descricao": "Arquivo no servidor"
        },
        {
          "nome": "{{HOST}}",
          "descricao": "Servidor TFTP"
        }
      ],
      "avisos": [
        "Substitui a configuração inteira e reinicia.",
        "O arquivo precisa ser do mesmo modelo e de versão compatível."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "restaurar configuração",
      "restore",
      "voltar backup",
      "carregar config"
    ]
  },
  {
    "id": "firmware",
    "plataforma": "fortinet",
    "categoria": "firmware",
    "titulo": "Atualizar o FortiOS por TFTP",
    "comando": "execute restore image tftp FGT_60F-v7.2.8.F-build1639-FORTINET.out 192.168.1.1",
    "modelo": "execute restore image tftp FGT_60F-v7.2.8.F-build1639-FORTINET.out {{HOST}}",
    "descricao": "Grava uma nova imagem do FortiOS a partir do servidor TFTP e reinicia.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "parametros": [
        {
          "nome": "FGT_60F-v7.2.8...out",
          "descricao": "Arquivo da imagem baixado do site de suporte da Fortinet, do modelo exato"
        },
        {
          "nome": "{{HOST}}",
          "descricao": "Servidor TFTP"
        }
      ],
      "avisos": [
        "Siga o caminho de atualização da Fortinet (Upgrade Path): pular versões pode perder configuração.",
        "Faça backup antes. A rede para durante a gravação e o reinício."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "atualizar firmware",
      "upgrade",
      "fortios",
      "imagem"
    ]
  },
  {
    "id": "fabrica",
    "plataforma": "fortinet",
    "categoria": "reboot",
    "titulo": "Voltar ao padrão de fábrica",
    "comando": "execute factoryreset",
    "descricao": "Apaga toda a configuração e reinicia com a configuração de fábrica.",
    "detalhes": {
      "onde": "No CLI do FortiGate (SSH, console serial ou o botão CLI Console da web), no prompt FGT #",
      "exemplos": [
        {
          "comando": "execute factoryreset2",
          "descricao": "Volta ao padrão mantendo as configurações de interface, VDOM e rotas estáticas (conferir na sua versão)"
        }
      ],
      "avisos": [
        "Perde tudo: políticas, VPNs, usuários. A gerência volta ao IP de fábrica.",
        "Faça backup antes."
      ],
      "compatibilidade": "FortiGate com FortiOS 7.0, 7.2, 7.4 e 7.6 (modelos de mesa e de rack, físicos e VM)",
      "premissa": "Documentação oficial: FortiOS 7.x CLI Reference / Administration Guide (docs.fortinet.com)",
      "documentacao": "https://docs.fortinet.com/product/fortigate (FortiOS CLI Reference e Administration Guide da sua versão)"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "padrão de fábrica",
      "factory reset",
      "resetar firewall",
      "apagar tudo"
    ]
  },
  {
    "id": "modos",
    "plataforma": "pfsense",
    "categoria": "cli-basics",
    "titulo": "Menu do console e shell",
    "comando": "8\nexit",
    "descricao": "O pfSense não tem modo de configuração por linha de comando: a configuração mora em /conf/config.xml e é mudada pela web ou pelas opções do menu do console. Para os comandos de diagnóstico, escolha 8 (Shell) no menu; exit volta ao menu.",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "sintaxe": "Menu: 1 interfaces, 2 IP das interfaces, 3 senha do admin, 4 fábrica, 5 reiniciar, 6 desligar, 7 ping, 8 shell, 9 pfTop, 10 log do filtro, 11 reiniciar a web, 12 PHP shell, 13 atualizar, 14 SSH, 15 restaurar configuração recente, 16 reiniciar o PHP-FPM",
      "exemplos": [
        {
          "comando": "12",
          "descricao": "PHP shell + pfSense tools (pfSsh.php), para scripts que alteram o config.xml"
        }
      ],
      "avisos": [
        "No OPNsense a numeração do menu é outra (5 desliga, 6 reinicia, 8 shell): leia o menu antes de digitar.",
        "O shell do pfSense é o tcsh; não use sintaxe de bash."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Console Menu (pfSense latest)",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "modos",
    "tags": [
      "menu do console",
      "shell",
      "opção 8",
      "linha de comando pfsense",
      "ssh pfsense"
    ]
  },
  {
    "id": "ajuda",
    "plataforma": "pfsense",
    "categoria": "cli-basics",
    "titulo": "Ajuda: Tab e os scripts prontos do pfSsh.php",
    "comando": "ls /etc/phpshellsessions",
    "descricao": "No shell, a tecla Tab completa comandos e caminhos. O pfSense traz scripts prontos para o pfSsh.php (ex.: reiniciar serviços), listados nessa pasta e executados com pfSsh.php playback <nome>.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "pfSsh.php playback svc restart unbound",
          "descricao": "Exemplo: reinicia o resolvedor de DNS pelo script svc"
        }
      ],
      "avisos": [
        "As páginas de manual (man) normalmente não vêm instaladas no pfSense; consulte a documentação do FreeBSD na web."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado. Dúvida: confira o nome dos scripts na sua versão (a lista muda entre versões) e se o man está ausente.",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "ajuda",
    "tags": [
      "ajuda",
      "help",
      "comandos disponíveis",
      "pfssh",
      "playback",
      "tab"
    ]
  },
  {
    "id": "versao",
    "plataforma": "pfsense",
    "categoria": "general",
    "titulo": "Versão do sistema e tempo ligado",
    "comando": "cat /etc/version\nuname -a\nuptime",
    "descricao": "Mostra a versão do pfSense (ex.: 2.7.2-RELEASE), a do FreeBSD por baixo e há quanto tempo está ligado. O cabeçalho do menu do console também mostra a versão.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "opnsense-version",
          "descricao": "No OPNsense: versão instalada"
        },
        {
          "comando": "kenv smbios.system.product",
          "descricao": "Modelo do hardware informado pela placa (quando a placa informa)"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "versao",
    "tags": [
      "versão",
      "versao pfsense",
      "uptime",
      "tempo ligado",
      "freebsd",
      "release"
    ]
  },
  {
    "id": "config-atual",
    "plataforma": "pfsense",
    "categoria": "general",
    "titulo": "Ver a configuração em uso (config.xml)",
    "comando": "cat /conf/config.xml",
    "descricao": "Toda a configuração do pfSense (e do OPNsense) está nesse único arquivo XML: interfaces, VLANs, regras, usuários, serviços.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "grep -A8 '<interfaces>' /conf/config.xml",
          "descricao": "Só o começo da seção de interfaces"
        }
      ],
      "avisos": [
        "O arquivo contém hashes de senha, chaves de VPN e certificados: não cole em chamado nem em e-mail.",
        "Não edite o arquivo à mão com o sistema rodando; use a web ou o pfSsh.php."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "config-atual",
    "tags": [
      "ver configuração",
      "config.xml",
      "configuração atual",
      "running config"
    ]
  },
  {
    "id": "portas-estado",
    "plataforma": "pfsense",
    "categoria": "port-check",
    "titulo": "Estado de todas as interfaces",
    "comando": "ifconfig -a",
    "descricao": "Lista cada interface com MAC, IPs, mídia (velocidade/duplex) e status (active / no carrier). O cabeçalho do menu do console mostra qual interface física é WAN, LAN e OPT.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "ifconfig -l",
          "descricao": "Só os nomes das interfaces"
        },
        {
          "comando": "ifconfig igb1 | grep -E 'media|status'",
          "descricao": "Velocidade e link de uma porta"
        }
      ],
      "saida": "igb1: flags=8863<UP,BROADCAST,RUNNING,SIMPLEX,MULTICAST> metric 0 mtu 1500\n\tdescription: LAN\n\tether 00:08:a2:0c:11:22\n\tinet 192.168.1.1 netmask 0xffffff00 broadcast 192.168.1.255\n\tmedia: Ethernet autoselect (1000baseT <full-duplex>)\n\tstatus: active",
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "portas-estado",
    "tags": [
      "estado das portas",
      "interfaces",
      "link",
      "ifconfig",
      "no carrier",
      "velocidade"
    ]
  },
  {
    "id": "porta-detalhe",
    "plataforma": "pfsense",
    "categoria": "port-check",
    "titulo": "Detalhes, contadores e erros de uma interface",
    "comando": "ifconfig igb1\nnetstat -I igb1 -d",
    "modelo": "ifconfig {{INTERFACE}}\nnetstat -I {{INTERFACE}} -d",
    "descricao": "ifconfig mostra o estado da porta; netstat -I mostra pacotes, erros de entrada e saída (Ierrs/Oerrs), colisões e descartes (-d).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface física (igb1, em0, ix0, vtnet0...)"
        }
      ],
      "exemplos": [
        {
          "comando": "sysctl dev.igb.1",
          "descricao": "Contadores do driver da placa (o nome muda: dev.em.0, dev.ix.0...)"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "nucleo": "porta-detalhe",
    "tags": [
      "erros na porta",
      "contadores",
      "drops",
      "descartes",
      "detalhe da interface"
    ]
  },
  {
    "id": "porta-desligar",
    "plataforma": "pfsense",
    "categoria": "port-config",
    "titulo": "Desligar uma interface (temporário)",
    "comando": "ifconfig igb1 down",
    "modelo": "ifconfig {{INTERFACE}} down",
    "descricao": "Derruba a interface na hora. Não grava no config.xml: volta ao normal quando o pfSense reinicia ou reconfigura a interface. Para desligar de vez, pela web: Interfaces › (nome) › desmarcar Enable interface › Save › Apply.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface física"
        }
      ],
      "avisos": [
        "Se for a interface por onde você está conectado, perde o acesso (use o console).",
        "Derruba também as VLANs criadas sobre ela.",
        "O pfSense guarda a configuração em /conf/config.xml e a reaplica no reinício: o que for mudado só com ifconfig volta ao que está no config.xml quando o equipamento reinicia ou a interface é reconfigurada."
      ],
      "conferir": "ifconfig igb1",
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": false,
    "nucleo": "porta-desligar",
    "tags": [
      "desligar porta",
      "derrubar interface",
      "shutdown",
      "ifconfig down"
    ]
  },
  {
    "id": "porta-religar",
    "plataforma": "pfsense",
    "categoria": "port-config",
    "titulo": "Religar uma interface",
    "comando": "ifconfig igb1 up",
    "modelo": "ifconfig {{INTERFACE}} up",
    "descricao": "Volta a interface a up depois de um ifconfig down. Se ela foi desligada pela web, religue pela web (Interfaces › (nome) › Enable interface).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface física"
        }
      ],
      "avisos": [
        "Se o IP ou as rotas não voltarem, reaplique a interface pela web (Interfaces › (nome) › Save/Apply) ou reinicie."
      ],
      "conferir": "ifconfig igb1",
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "change",
    "basico": false,
    "nucleo": "porta-religar",
    "tags": [
      "religar porta",
      "ligar interface",
      "ifconfig up",
      "no shutdown"
    ]
  },
  {
    "id": "vlan-listar",
    "plataforma": "pfsense",
    "categoria": "vlan",
    "titulo": "Listar as VLANs",
    "comando": "ifconfig -g vlan\nifconfig igb1.10",
    "modelo": "ifconfig -g vlan\nifconfig {{INTERFACE}}.{{VLAN}}",
    "descricao": "A primeira linha lista as interfaces VLAN existentes (no pfSense o nome é porta.vlan, ex.: igb1.10); a segunda mostra uma delas, com a linha vlan: 10 ... parent interface: igb1.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Porta-mãe"
        },
        {
          "nome": "{{VLAN}}",
          "descricao": "Número da VLAN"
        }
      ],
      "exemplos": [
        {
          "comando": "grep -A6 '<vlan>' /conf/config.xml",
          "descricao": "VLANs gravadas na configuração (com descrição)"
        }
      ],
      "avisos": [
        "No OPNsense o nome da interface VLAN é diferente (vlan01 nas versões antigas, vlan0.10 nas novas): use ifconfig -g vlan."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "vlan-listar",
    "tags": [
      "listar vlans",
      "ver vlans",
      "vlans existentes",
      "802.1q"
    ]
  },
  {
    "id": "mac-tabela",
    "plataforma": "pfsense",
    "categoria": "mac",
    "titulo": "Tabela ARP (IP e MAC dos vizinhos)",
    "comando": "arp -an",
    "descricao": "O pfSense é roteador, não switch: não tem tabela MAC por porta. O equivalente é a tabela ARP, com IP, MAC e interface de cada aparelho nas redes dele.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "ndp -an",
          "descricao": "Equivalente para IPv6"
        },
        {
          "comando": "ifconfig bridge0 addr",
          "descricao": "Se houver bridge: MAC aprendidos em cada membro"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-tabela",
    "tags": [
      "tabela mac",
      "tabela arp",
      "ip e mac",
      "arp",
      "quem está na rede"
    ]
  },
  {
    "id": "mac-achar",
    "plataforma": "pfsense",
    "categoria": "mac",
    "titulo": "Achar um MAC (em que interface/VLAN e com que IP)",
    "comando": "arp -an | grep -i 00:11:22:33:44:55",
    "modelo": "arp -an | grep -i {{MAC}}",
    "descricao": "Procura o MAC na tabela ARP: mostra o IP e a interface (porta ou VLAN) onde ele está. Para achar a porta física, continue no switch.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{MAC}}",
          "descricao": "MAC no formato 00:11:22:33:44:55"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "mac-achar",
    "tags": [
      "achar mac",
      "procurar mac",
      "localizar equipamento",
      "ip do mac"
    ]
  },
  {
    "id": "ip-gerencia",
    "plataforma": "pfsense",
    "categoria": "management",
    "titulo": "IP da interface (e gateway da WAN) pelo menu do console",
    "comando": "2",
    "descricao": "A opção 2 do menu pergunta qual interface, o IP, a máscara em bits (ex.: 24), o gateway (quando é WAN), se liga o DHCP e se volta a web para HTTP. Grava no config.xml.",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "avisos": [
        "Mudar o IP da LAN derruba quem está acessando pela LAN; os aparelhos com IP fixo precisam ser ajustados.",
        "Use pelo console físico: por SSH a sessão cai no meio.",
        "Pela web: Interfaces › (nome) › IPv4 Address; gateway em System › Routing."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Console Menu (Set interface(s) IP address). Dúvida: a ordem exata das perguntas muda entre versões.",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ip-gerencia",
    "tags": [
      "ip de gerência",
      "ip do firewall",
      "ip da lan",
      "gateway",
      "mudar ip pfsense",
      "perdi o acesso"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "pfsense",
    "categoria": "security",
    "titulo": "Ligar ou desligar o SSH pelo menu do console",
    "comando": "14",
    "descricao": "A opção 14 liga o SSH se estiver desligado e desliga se estiver ligado (o texto da opção mostra qual dos dois vai fazer). O pfSense não tem servidor Telnet.",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "avisos": [
        "Se você estiver conectado por SSH e a opção for Disable, perde a sessão.",
        "Pela web: System › Advanced › Admin Access › Secure Shell; no OPNsense: System › Settings › Administration › Secure Shell.",
        "Libere o SSH só nas interfaces internas (regra de firewall)."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Console Menu (Enable/Disable Secure Shell)",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "ssh",
    "tags": [
      "ssh",
      "habilitar ssh",
      "ligar ssh",
      "acesso remoto",
      "telnet"
    ]
  },
  {
    "id": "backup",
    "plataforma": "pfsense",
    "categoria": "backup",
    "titulo": "Copiar a configuração para o computador (scp)",
    "comando": "scp root@192.168.1.1:/cf/conf/config.xml pfsense-backup.xml",
    "modelo": "scp root@{{HOST}}:/cf/conf/config.xml pfsense-backup.xml",
    "descricao": "Roda no computador do técnico: copia o config.xml do pfSense para a pasta atual. Pede a senha do admin (root e admin têm a mesma senha).",
    "detalhes": {
      "onde": "No terminal do computador do técnico (Linux, macOS ou Windows 10/11 com OpenSSH), não no pfSense",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "IP do pfSense"
        }
      ],
      "exemplos": [
        {
          "comando": "ls /cf/conf/backup",
          "descricao": "No pfSense: as cópias automáticas feitas a cada mudança"
        }
      ],
      "avisos": [
        "Precisa do SSH ligado.",
        "O arquivo tem hashes de senha e chaves: guarde em local restrito.",
        "Pela web: Diagnostics › Backup & Restore › Download configuration as XML (OPNsense: System › Configuration › Backups)."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Alternate Remote Backup Techniques e XML Configuration File",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "backup",
    "tags": [
      "backup",
      "copiar configuração",
      "config.xml",
      "scp",
      "exportar config"
    ]
  },
  {
    "id": "log",
    "plataforma": "pfsense",
    "categoria": "logs",
    "titulo": "Ver o log do sistema",
    "comando": "tail -n 50 /var/log/system.log",
    "descricao": "Mostra as 50 últimas linhas do log do sistema. A partir da 2.5 os logs são texto comum em /var/log (system.log, filter.log, dhcpd.log, resolver.log...).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "tail -F /var/log/filter.log",
          "descricao": "Acompanha o log do firewall ao vivo (Ctrl+C para sair)"
        },
        {
          "comando": "grep -i error /var/log/system.log",
          "descricao": "Só as linhas com erro"
        },
        {
          "comando": "clog /var/log/system.log",
          "descricao": "pfSense 2.4 e anteriores (log binário circular)"
        },
        {
          "comando": "tail -n 50 /var/log/system/latest.log",
          "descricao": "No OPNsense"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Working with Log Files",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "nucleo": "log",
    "tags": [
      "log",
      "ver log",
      "eventos",
      "system log",
      "log do firewall"
    ]
  },
  {
    "id": "reiniciar",
    "plataforma": "pfsense",
    "categoria": "reboot",
    "titulo": "Reiniciar o pfSense",
    "comando": "shutdown -r now",
    "descricao": "Reinicia na hora, de forma ordenada. Pelo menu do console: opção 5 (no OPNsense, opção 6).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "avisos": [
        "A rede toda que passa pelo firewall para até ele voltar.",
        "Nunca desligue da tomada: em disco UFS pode corromper o sistema de arquivos."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": true,
    "nucleo": "reiniciar",
    "tags": [
      "reiniciar",
      "reboot",
      "restart",
      "religar firewall"
    ]
  },
  {
    "id": "pf-estatisticas",
    "plataforma": "pfsense",
    "categoria": "counters",
    "titulo": "Estado e contadores do firewall (pf)",
    "comando": "pfctl -si",
    "descricao": "Mostra se o filtro está ligado e os contadores gerais (estados, pacotes bloqueados).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "pfctl",
      "estado do firewall",
      "contadores",
      "estados"
    ]
  },
  {
    "id": "pf-regras",
    "plataforma": "pfsense",
    "categoria": "security",
    "titulo": "Regras carregadas no firewall",
    "comando": "pfctl -sr",
    "descricao": "Lista as regras como o pf as carregou (gerado do config.xml).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "pfctl -vvsr | grep -A3 USER_RULE",
          "descricao": "Regras criadas pelo usuário, com contadores"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "regras",
      "regras de firewall",
      "pfctl",
      "ver regras"
    ]
  },
  {
    "id": "pf-estados",
    "plataforma": "pfsense",
    "categoria": "other",
    "titulo": "Conexões (estados) de um IP",
    "comando": "pfctl -ss | grep 192.168.1.10",
    "modelo": "pfctl -ss | grep {{IP}}",
    "descricao": "Lista as conexões em andamento que envolvem o IP.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP a procurar"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "estados",
      "conexões",
      "sessões",
      "state table"
    ]
  },
  {
    "id": "pf-matar-estados",
    "plataforma": "pfsense",
    "categoria": "other",
    "titulo": "Derrubar as conexões de um IP",
    "comando": "pfctl -k 192.168.1.10",
    "modelo": "pfctl -k {{IP}}",
    "descricao": "Apaga os estados que têm o IP como origem; as conexões dele caem e precisam ser refeitas (útil depois de mudar uma regra).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{IP}}",
          "descricao": "IP de origem"
        }
      ],
      "exemplos": [
        {
          "comando": "pfctl -k 0.0.0.0/0 -k 192.168.1.10",
          "descricao": "Estados com destino ao IP"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "matar conexões",
      "derrubar sessões",
      "kill states",
      "reset estados"
    ]
  },
  {
    "id": "pf-desligar",
    "plataforma": "pfsense",
    "categoria": "security",
    "titulo": "Desligar o filtro (emergência, quando perdeu o acesso)",
    "comando": "pfctl -d",
    "descricao": "Desliga o firewall inteiro até ser religado: serve para recuperar o acesso à web quando uma regra bloqueou o administrador. Religue com pfctl -e ou recarregando as regras.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "pfctl -e",
          "descricao": "Religa o filtro"
        },
        {
          "comando": "/etc/rc.filter_configure",
          "descricao": "Recarrega as regras do config.xml (religa o filtro)"
        }
      ],
      "avisos": [
        "Com o filtro desligado a rede fica sem proteção e o NAT para (a LAN fica sem internet).",
        "Qualquer mudança feita na web religa o filtro sozinha."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Troubleshooting (locked out of the GUI) e FreeBSD pfctl(8)",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "desligar firewall",
      "perdi o acesso",
      "bloqueei o acesso",
      "pfctl -d",
      "emergência"
    ]
  },
  {
    "id": "rotas",
    "plataforma": "pfsense",
    "categoria": "routing",
    "titulo": "Tabela de rotas",
    "comando": "netstat -rn",
    "descricao": "Mostra as rotas IPv4 e IPv6 ativas, com gateway e interface.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "netstat -rn -f inet",
          "descricao": "Só IPv4"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "rotas",
      "tabela de rotas",
      "gateway",
      "rota padrão",
      "routing"
    ]
  },
  {
    "id": "ping",
    "plataforma": "pfsense",
    "categoria": "general",
    "titulo": "Ping a partir do pfSense",
    "comando": "ping -c 4 192.168.1.1",
    "modelo": "ping -c 4 {{HOST}}",
    "descricao": "Envia 4 pings ao destino. Pelo menu do console: opção 7.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{HOST}}",
          "descricao": "Destino"
        }
      ],
      "exemplos": [
        {
          "comando": "ping -c 4 -S 192.168.1.1 8.8.8.8",
          "descricao": "Saindo por um IP de origem específico"
        },
        {
          "comando": "traceroute -n 8.8.8.8",
          "descricao": "Caminho até o destino"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": true,
    "tags": [
      "ping",
      "testar conexão",
      "teste de rede"
    ]
  },
  {
    "id": "captura",
    "plataforma": "pfsense",
    "categoria": "other",
    "titulo": "Capturar pacotes numa interface (tcpdump)",
    "comando": "tcpdump -ni igb1 host 192.168.1.10",
    "modelo": "tcpdump -ni {{INTERFACE}} host {{IP}}",
    "descricao": "Mostra os pacotes que passam pela interface envolvendo o IP; Ctrl+C para parar.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "parametros": [
        {
          "nome": "{{INTERFACE}}",
          "descricao": "Interface (ou VLAN, ex.: igb1.10)"
        },
        {
          "nome": "{{IP}}",
          "descricao": "IP a observar"
        }
      ],
      "exemplos": [
        {
          "comando": "tcpdump -ni pflog0",
          "descricao": "Pacotes registrados pelas regras com log"
        }
      ],
      "avisos": [
        "Pela web: Diagnostics › Packet Capture."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "tcpdump",
      "captura de pacotes",
      "sniffer",
      "ver tráfego"
    ]
  },
  {
    "id": "portas-abertas",
    "plataforma": "pfsense",
    "categoria": "security",
    "titulo": "Serviços escutando no pfSense",
    "comando": "sockstat -4 -l",
    "descricao": "Lista os processos que aceitam conexão IPv4 e em que porta (web, SSH, DNS...).",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "portas abertas",
      "serviços",
      "sockstat",
      "listening"
    ]
  },
  {
    "id": "desempenho",
    "plataforma": "pfsense",
    "categoria": "hardware",
    "titulo": "CPU, memória, processos e disco",
    "comando": "top -aSH\ndf -h",
    "descricao": "top mostra CPU, memória e processos (q para sair); df -h mostra o espaço em disco.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "9",
          "descricao": "No menu do console: pfTop, conexões ao vivo"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "cpu",
      "memória",
      "disco cheio",
      "lentidão",
      "top",
      "desempenho"
    ]
  },
  {
    "id": "dhcp-concessoes",
    "plataforma": "pfsense",
    "categoria": "other",
    "titulo": "Endereços entregues pelo DHCP (ISC)",
    "comando": "cat /var/dhcpd/var/db/dhcpd.leases",
    "descricao": "Arquivo de concessões do servidor DHCP ISC do pfSense.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "avisos": [
        "Com o servidor Kea (padrão a partir da 2.8 / Plus 24.11) o arquivo é outro: prefira a web Status › DHCP Leases."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado. Dúvida: caminho do arquivo de concessões no Kea.",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "dhcp",
      "concessões",
      "leases",
      "ip entregue"
    ]
  },
  {
    "id": "ntp-estado",
    "plataforma": "pfsense",
    "categoria": "ntp",
    "titulo": "Conferir a sincronização do relógio",
    "comando": "ntpq -pn",
    "descricao": "Lista os servidores NTP em uso; o marcado com * é o que está valendo.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "exemplos": [
        {
          "comando": "date",
          "descricao": "Data e hora atuais"
        }
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "info",
    "basico": false,
    "tags": [
      "ntp",
      "relógio",
      "hora errada",
      "sincronismo"
    ]
  },
  {
    "id": "reiniciar-web",
    "plataforma": "pfsense",
    "categoria": "management",
    "titulo": "Reiniciar a interface web",
    "comando": "/etc/rc.restart_webgui",
    "descricao": "Reinicia o servidor web de administração (o mesmo da opção 11 do menu), útil quando a web não abre mas o resto funciona.",
    "detalhes": {
      "onde": "No shell do pfSense: menu do console ou SSH, opção 8 (Shell); prompt [2.7.2-RELEASE][admin@pfSense.home.arpa]/root:",
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate, Console Menu (Restart webConfigurator)",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "change",
    "basico": false,
    "tags": [
      "web não abre",
      "reiniciar webgui",
      "interface web travada"
    ]
  },
  {
    "id": "senha-admin",
    "plataforma": "pfsense",
    "categoria": "users",
    "titulo": "Redefinir a senha do admin pelo console",
    "comando": "3",
    "descricao": "A opção 3 do menu volta a senha do admin para pfsense e reativa a conta, se estava desativada.",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "avisos": [
        "Troque a senha logo em seguida pela web (System › User Manager).",
        "No OPNsense a opção 3 redefine a senha do root."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "danger",
    "basico": false,
    "tags": [
      "esqueci a senha",
      "senha do admin",
      "resetar senha",
      "recuperar acesso"
    ]
  },
  {
    "id": "restaurar-recente",
    "plataforma": "pfsense",
    "categoria": "backup",
    "titulo": "Restaurar uma configuração anterior pelo console",
    "comando": "15",
    "descricao": "A opção 15 lista as cópias automáticas recentes do config.xml e restaura a escolhida.",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "avisos": [
        "Substitui a configuração inteira; confira a data da cópia. Pode pedir reinício.",
        "No OPNsense é a opção 13."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "restaurar configuração",
      "voltar configuração",
      "desfazer mudança",
      "backup recente"
    ]
  },
  {
    "id": "fabrica",
    "plataforma": "pfsense",
    "categoria": "reboot",
    "titulo": "Voltar ao padrão de fábrica pelo console",
    "comando": "4",
    "descricao": "A opção 4 apaga a configuração e reinicia com o padrão (LAN 192.168.1.1, usuário admin, senha pfsense).",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "avisos": [
        "Perde tudo: regras, VPN, VLANs, usuários.",
        "Faça o backup antes."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "padrão de fábrica",
      "factory reset",
      "resetar pfsense",
      "apagar tudo"
    ]
  },
  {
    "id": "atualizar",
    "plataforma": "pfsense",
    "categoria": "firmware",
    "titulo": "Atualizar o sistema pelo console",
    "comando": "13",
    "descricao": "A opção 13 procura e instala a atualização do pfSense pela internet (no OPNsense, opção 12).",
    "detalhes": {
      "onde": "No menu do console do pfSense (monitor e teclado, cabo serial ou SSH com o usuário admin), na pergunta Enter an option:",
      "avisos": [
        "Faça o backup antes e leia as notas da versão; o equipamento reinicia e a rede para.",
        "Pela web: System › Update (OPNsense: System › Firmware)."
      ],
      "compatibilidade": "pfSense CE 2.5 a 2.7 e pfSense Plus 21.02 em diante; OPNsense 23.x a 25.x onde indicado",
      "premissa": "Documentação oficial: Netgate pfSense Documentation (latest) e FreeBSD; OPNsense Documentation onde indicado",
      "documentacao": "https://docs.netgate.com/pfsense/en/latest/ e https://docs.opnsense.org/"
    },
    "risco": "critical",
    "basico": false,
    "tags": [
      "atualizar",
      "upgrade",
      "update",
      "firmware",
      "nova versão"
    ]
  }
];

/** Tópicos do núcleo sem equivalente na linha de comando, por plataforma: o motivo e onde se faz pela web. */
export const NAO_SE_APLICA: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "intelbras": {
    "ajuda": "Sem confirmação na documentação: nenhum dos manuais oficiais (CLI SG 2404 PoE L2+ 02/22, CLI SG 2404 POE 01/22, manual do usuário SG 2404 MR L2+) cita o '?' nem o TAB para ajuda ou para completar comandos. Pela web: não há equivalente; consulte o Manual da Interface de Linha de Comandos no site da Intelbras. O comando 'history' (entrada historico) é o único auxiliar documentado."
  },
  "pfsense": {
    "porta-descricao": "A descrição da interface fica no config.xml; ifconfig <porta> description muda só até o próximo reinício. Pela web: Interfaces › (nome) › Description.",
    "vlan-criar": "VLAN criada com ifconfig some no reinício (não vai para o config.xml). Pela web: Interfaces › Assignments › VLANs › Add e depois atribuir em Interfaces › Assignments (OPNsense: Interfaces › Other Types › VLAN). O menu do console (opção 1) também cria VLAN, mas refaz a atribuição de todas as interfaces.",
    "acesso": "O pfSense é roteador, não tem porta de acesso de switch: cada VLAN é uma interface própria. Nos Netgate com switch embutido (SG-3100, SG-1100) a VLAN da porta se faz pela web em Interfaces › Switches › Ports/VLANs.",
    "trunk": "Não há porta tronco a configurar: a porta-mãe leva marcadas todas as VLANs criadas sobre ela, pela web: Interfaces › Assignments › VLANs (OPNsense: Interfaces › Other Types › VLAN).",
    "trunk-acrescentar": "Acrescentar VLAN ao tronco é criar mais uma VLAN na mesma porta-mãe, pela web: Interfaces › Assignments › VLANs (OPNsense: Interfaces › Other Types › VLAN); ifconfig não persiste.",
    "poe-estado": "pfSense e OPNsense não têm portas PoE para gerenciar.",
    "poe-reiniciar": "pfSense e OPNsense não têm portas PoE; reinicie pelo switch que alimenta o aparelho.",
    "lldp": "Não há LLDP no sistema base do pfSense. No OPNsense existe o plugin os-lldpd (System › Firmware › Plugins) e depois lldpcli show neighbors no shell.",
    "hostname": "O comando hostname muda só até o reinício. Pela web: System › General Setup › Hostname (OPNsense: System › Settings › General).",
    "usuario": "Usuários ficam no config.xml e não há comando de shell suportado para criá-los. Pela web: System › User Manager › Add (OPNsense: System › Access › Users).",
    "salvar": "Não há passo de salvar: cada Save/Apply na web e cada opção do menu do console grava na hora em /conf/config.xml, com cópia automática em /cf/conf/backup.",
    "ntp": "O servidor NTP fica no config.xml; mudar /etc/ntpd.conf à mão é sobrescrito. Pela web: System › General Setup › Timeservers e Services › NTP (OPNsense: Services › Network Time › General). Para conferir no shell: ntpq -pn."
  }
};
