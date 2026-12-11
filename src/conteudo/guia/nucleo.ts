/**
 * O núcleo do guia de redes (FR-05): os tópicos que toda plataforma cobre,
 * para o técnico achar "como criar VLAN" em qualquer equipamento do parque.
 * Quando um tópico não tem equivalente na linha de comando de uma plataforma,
 * o conteúdo (redes.ts) diz por quê e onde se faz pela web.
 */

export const NUCLEO_DO_GUIA: readonly { id: string; titulo: string }[] = [
  { id: "modos", titulo: "Entrar e sair do modo de configuração" },
  { id: "ajuda", titulo: "Ajuda e completar comandos" },
  { id: "versao", titulo: "Modelo, versão e tempo ligado" },
  { id: "config-atual", titulo: "Configuração em uso" },
  { id: "portas-estado", titulo: "Estado de todas as portas" },
  { id: "porta-detalhe", titulo: "Detalhes e erros de uma porta" },
  { id: "porta-descricao", titulo: "Dar nome a uma porta" },
  { id: "porta-desligar", titulo: "Desligar uma porta" },
  { id: "porta-religar", titulo: "Religar uma porta" },
  { id: "vlan-listar", titulo: "Listar as VLANs" },
  { id: "vlan-criar", titulo: "Criar uma VLAN" },
  { id: "acesso", titulo: "Porta de acesso numa VLAN" },
  { id: "trunk", titulo: "Porta tronco com as VLANs permitidas" },
  { id: "trunk-acrescentar", titulo: "Acrescentar VLAN ao tronco sem tirar as outras" },
  { id: "poe-estado", titulo: "Estado e consumo do PoE" },
  { id: "poe-reiniciar", titulo: "Reiniciar o PoE de uma porta (câmera, AP)" },
  { id: "mac-tabela", titulo: "Tabela de endereços MAC" },
  { id: "mac-achar", titulo: "Em que porta está um MAC" },
  { id: "lldp", titulo: "Vizinhos por LLDP" },
  { id: "ip-gerencia", titulo: "IP de gerência e gateway" },
  { id: "hostname", titulo: "Nome do equipamento" },
  { id: "usuario", titulo: "Criar usuário administrador" },
  { id: "ssh", titulo: "Ligar o SSH e desligar o Telnet" },
  { id: "salvar", titulo: "Salvar a configuração" },
  { id: "backup", titulo: "Copiar a configuração para fora (backup)" },
  { id: "log", titulo: "Ver o log" },
  { id: "reiniciar", titulo: "Reiniciar o equipamento" },
  { id: "ntp", titulo: "Acertar o relógio por NTP" },
];

/** As plataformas de rede do guia, na ordem da tela. */
export const PLATAFORMAS_DE_REDE = [
  "cisco-ios", "cisco-sb", "aruba-os", "aruba-cx", "huawei-vrp", "intelbras", "tplink", "mikrotik", "fortinet", "pfsense",
] as const;
