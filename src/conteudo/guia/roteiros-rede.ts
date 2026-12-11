/**
 * Roteiros de rede do Manual de TI (FR-06): as tarefas do dia a dia em switch,
 * escritas uma vez sobre o núcleo (nucleo.ts) e montadas em cada plataforma
 * com o comando daquela plataforma (redes.ts). Uma tarefa só existe numa
 * plataforma que tenha TODOS os passos; o que falta lá fica em NAO_SE_APLICA.
 *
 * As tarefas partem da biblioteca de cenários do NetAdminDesk, traduzidas e
 * refeitas sobre o núcleo do SIGPAT (o original tinha uma tabela de comandos
 * por plataforma; aqui o comando vem do guia, que a equipe confere).
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 */
import type { ReceitaDeRede } from "./tipos";

const SALVAR_DEPOIS = "Salve a configuração só depois de conferir que ficou certo (roteiro “Salvar a configuração”).";
const PORTA_DA_CONEXAO = "Não mexa na porta pela qual você está conectado ao switch.";

export const RECEITAS_DE_REDE: readonly ReceitaDeRede[] = [
  {
    id: "porta-diagnostico",
    titulo: "Diagnosticar uma porta",
    descricao: "Estado, velocidade, erros e o que está ligado numa porta. Só consulta.",
    passos: [
      { nucleo: "portas-estado", titulo: "Visão geral das portas" },
      { nucleo: "porta-detalhe", titulo: "Detalhes e erros da porta" },
      { nucleo: "mac-tabela", titulo: "MACs aprendidos (procure os da porta)" },
    ],
  },
  {
    id: "porta-poe",
    titulo: "Diagnosticar uma porta PoE (câmera, antena, telefone)",
    descricao: "Se a porta tem link, se está entregando energia, se o equipamento aparece pelo MAC e se há erros. Só consulta.",
    passos: [
      { nucleo: "porta-detalhe", titulo: "Link e erros da porta" },
      { nucleo: "poe-estado", titulo: "A porta está entregando energia?" },
      { nucleo: "mac-tabela", titulo: "O equipamento aparece pelo MAC?" },
    ],
  },
  {
    id: "achar-mac",
    titulo: "Achar um equipamento pelo MAC",
    descricao: "Em que porta e VLAN o MAC aparece. Se atrás da porta houver outro switch, continue nele. Só consulta.",
    passos: [
      { nucleo: "mac-achar", titulo: "Onde o MAC aparece" },
      { nucleo: "lldp", titulo: "Vizinhos: há outro switch atrás da porta?" },
    ],
  },
  {
    id: "porta-vlan",
    titulo: "Passar uma porta para outra VLAN",
    descricao: "Anotar como está, conferir que a VLAN existe, passar a porta e conferir. Salvar fica para depois da conferência.",
    passos: [
      { nucleo: "porta-detalhe", titulo: "Como a porta está hoje (anote)" },
      { nucleo: "vlan-listar", titulo: "A VLAN de destino existe?" },
      { nucleo: "acesso", titulo: "Passar a porta para a VLAN", nota: `${PORTA_DA_CONEXAO} O equipamento da porta perde a rede por alguns segundos.` },
      { nucleo: "porta-detalhe", titulo: "Conferir o resultado", nota: SALVAR_DEPOIS },
    ],
  },
  {
    id: "tronco-acrescentar",
    titulo: "Acrescentar uma VLAN no tronco (uplink)",
    descricao: "Liberar mais uma VLAN no tronco sem tirar as que já passam por ele.",
    passos: [
      { nucleo: "porta-detalhe", titulo: "VLANs que o tronco passa hoje (anote)" },
      { nucleo: "trunk-acrescentar", titulo: "Acrescentar a VLAN", nota: "Confira na entrada do comando se ele ACRESCENTA ou TROCA a lista nesta plataforma — trocar a lista derruba as VLANs que não estiverem nela." },
      { nucleo: "porta-detalhe", titulo: "Conferir que as VLANs antigas continuam", nota: SALVAR_DEPOIS },
    ],
  },
  {
    id: "vlan-nova",
    titulo: "Criar uma VLAN",
    descricao: "Ver se o número está livre, criar a VLAN com nome e conferir.",
    passos: [
      { nucleo: "vlan-listar", titulo: "VLANs de hoje (o número está livre?)" },
      { nucleo: "vlan-criar", titulo: "Criar a VLAN" },
      { nucleo: "vlan-listar", titulo: "Conferir", nota: SALVAR_DEPOIS },
    ],
  },
  {
    id: "poe-reiniciar",
    titulo: "Reiniciar um equipamento PoE",
    descricao: "Cortar e devolver a energia da porta para reiniciar câmera, antena ou telefone. Confira a porta pela descrição e pelo MAC antes.",
    passos: [
      { nucleo: "poe-estado", titulo: "Energia antes" },
      { nucleo: "poe-reiniciar", titulo: "Cortar e devolver a energia", nota: "O equipamento desliga. Espere ele voltar (câmeras levam de 1 a 3 minutos).", esperaSegundos: 15 },
      { nucleo: "poe-estado", titulo: "Energia depois" },
    ],
  },
  {
    id: "porta-reiniciar",
    titulo: "Desligar e religar uma porta",
    descricao: "Ajuda quando o link “trava”. Nunca na porta pela qual você está conectado.",
    passos: [
      { nucleo: "porta-detalhe", titulo: "Estado antes" },
      { nucleo: "porta-desligar", titulo: "Desligar a porta", nota: `O equipamento da porta perde a rede. ${PORTA_DA_CONEXAO}`, esperaSegundos: 5 },
      { nucleo: "porta-religar", titulo: "Religar a porta" },
      { nucleo: "porta-detalhe", titulo: "Estado depois" },
    ],
  },
  {
    id: "porta-nome",
    titulo: "Dar nome a uma porta",
    descricao: "Escrever na porta o que está ligado nela (sala, câmera, ramal) e conferir.",
    passos: [
      { nucleo: "porta-descricao", titulo: "Escrever a descrição" },
      { nucleo: "portas-estado", titulo: "Conferir", nota: SALVAR_DEPOIS },
    ],
  },
  {
    id: "erros-crescendo",
    titulo: "Os erros da porta estão aumentando?",
    descricao: "Anotar os contadores de erro, esperar um minuto e ver de novo: se subiram, o problema é atual (cabo, conector, velocidade). Só consulta.",
    passos: [
      { nucleo: "porta-detalhe", titulo: "Erros agora (anote os números)", esperaSegundos: 60 },
      { nucleo: "porta-detalhe", titulo: "Erros um minuto depois" },
    ],
  },
  {
    id: "salvar",
    titulo: "Salvar a configuração",
    descricao: "Gravar a configuração em uso para que ela continue depois de reiniciar.",
    passos: [
      { nucleo: "salvar", titulo: "Salvar", nota: "Salve só depois de conferir a mudança. O equipamento pode pedir confirmação — responda no terminal." },
    ],
  },
  {
    id: "backup",
    titulo: "Salvar e copiar a configuração para um servidor",
    descricao: "Gravar a configuração e mandar uma cópia para o servidor de arquivos (TFTP, SCP ou FTP, conforme o equipamento).",
    passos: [
      { nucleo: "salvar", titulo: "Salvar a configuração" },
      { nucleo: "backup", titulo: "Copiar para o servidor" },
    ],
  },
  {
    id: "visao-geral",
    titulo: "Conhecer um switch",
    descricao: "Modelo, versão, portas, VLANs e log — o primeiro contato com o equipamento. Só consulta.",
    passos: [
      { nucleo: "versao", titulo: "Modelo, versão e tempo ligado" },
      { nucleo: "portas-estado", titulo: "Estado das portas" },
      { nucleo: "vlan-listar", titulo: "VLANs" },
      { nucleo: "log", titulo: "Log" },
    ],
  },
  {
    id: "saude",
    titulo: "Checagem rápida do switch",
    descricao: "Tempo ligado (reiniciou sozinho?), vizinhos e o log recente. Só consulta.",
    passos: [
      { nucleo: "versao", titulo: "Tempo ligado e versão" },
      { nucleo: "lldp", titulo: "Vizinhos" },
      { nucleo: "log", titulo: "Log recente" },
    ],
  },
  {
    id: "configuracao-inicial",
    titulo: "Configuração inicial do switch",
    descricao: "Nome, usuário administrador, SSH, relógio e IP de gerência. Faça pelo cabo de console ou passo a passo: ao trocar o IP, a conexão pelo endereço antigo cai.",
    passos: [
      { nucleo: "hostname", titulo: "Nome do switch" },
      { nucleo: "usuario", titulo: "Usuário administrador" },
      { nucleo: "ssh", titulo: "Ligar o SSH (e desligar o Telnet)", nota: "Confira o acesso por SSH numa SEGUNDA janela antes de fechar a atual." },
      { nucleo: "ntp", titulo: "Relógio (NTP e fuso)" },
      { nucleo: "ip-gerencia", titulo: "IP de gerência e gateway", nota: "A conexão pelo IP antigo pode cair." },
      { nucleo: "salvar", titulo: "Salvar" },
    ],
  },
];
