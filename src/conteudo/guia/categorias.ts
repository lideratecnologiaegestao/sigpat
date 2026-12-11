/**
 * Nomes das categorias e plataformas do guia de consulta (FR-04), para a tela.
 * Seguro no navegador: só rótulos.
 */
import { PLATAFORMAS } from "@/lib/rede/plataformas";

export const CATEGORIAS_DO_GUIA: Record<string, string> = {
  // Linux
  basics: "Primeiros passos",
  files: "Arquivos e diretórios",
  text: "Texto e busca em arquivos",
  editors: "Editores",
  perms: "Permissões e usuários",
  processes: "Processos",
  sysinfo: "Informações do sistema",
  time: "Data e hora",
  power: "Desligar e reiniciar",
  disks: "Discos e partições",
  packages: "Pacotes",
  systemd: "Serviços (systemd)",
  logs: "Logs",
  cron: "Agendamento (cron)",
  network: "Rede",
  dns: "DNS",
  ssh: "SSH",
  firewall: "Firewall",
  netservices: "Serviços de rede",
  dhcp: "DHCP",
  nfs: "NFS",
  samba: "Samba (compartilhamento Windows)",
  web: "Web",
  nginx: "nginx",
  apache: "Apache",
  mysql: "MySQL / MariaDB no servidor",
  postgresql: "PostgreSQL no servidor",
  docker: "Docker",
  virt: "Virtualização",
  monitoring: "Monitoramento",
  backup: "Backup",
  bash: "Scripts (bash)",
  dev: "Desenvolvimento",
  troubleshoot: "Diagnóstico de problemas",
  // SQL
  "sql-basics": "SQL: primeiros passos",
  "sql-connect": "SQL: conectar",
  "sql-databases": "SQL: bancos de dados",
  "sql-tables": "SQL: tabelas e consultas",
  "sql-change": "SQL: alterar dados",
  "sql-transactions": "SQL: transações",
  "sql-users": "SQL: usuários e permissões",
  "sql-backup": "SQL: backup e restauração",
  "sql-service": "SQL: o serviço do banco",
  "sql-config": "SQL: configuração",
  "sql-monitor": "SQL: acompanhar o banco",
  "sql-locks": "SQL: bloqueios",
  "sql-maint": "SQL: manutenção",
  "sql-replication": "SQL: replicação",
  // Redes (FR-05)
  "cli-basics": "Redes: primeiros passos na CLI",
  general: "Redes: informações gerais",
  "port-check": "Redes: estado das portas",
  "port-config": "Redes: configurar portas",
  errors: "Redes: erros nas portas",
  counters: "Redes: contadores",
  vlan: "Redes: VLAN",
  "access-trunk": "Redes: acesso e tronco",
  poe: "Redes: PoE",
  mac: "Redes: endereços MAC",
  arp: "Redes: ARP",
  lldp: "Redes: LLDP",
  cdp: "Redes: CDP",
  stp: "Redes: spanning tree",
  lacp: "Redes: agregação (LACP)",
  routing: "Redes: rotas",
  management: "Redes: gerência",
  users: "Redes: usuários",
  security: "Redes: segurança",
  ntp: "Redes: relógio (NTP)",
  // "logs" e "backup" já vêm do Linux, com nome que serve às duas
  firmware: "Redes: firmware",
  reboot: "Redes: reiniciar",
  hardware: "Redes: hardware",
  other: "Redes: outros",
};

export const PLATAFORMAS_DO_GUIA: Record<string, string> = {
  ...Object.fromEntries(PLATAFORMAS.filter((p) => p.id !== "generico").map((p) => [p.id, p.nome])),
  linux: "Linux",
  sql: "SQL (geral)",
  mysql: "MySQL / MariaDB",
  postgresql: "PostgreSQL",
};

export const TIPOS_DO_GUIA: Record<string, string> = {
  linux: "Linux",
  sql: "Bancos de dados",
  switch: "Redes",
};

export const nomeDaCategoria = (c: string) => CATEGORIAS_DO_GUIA[c] ?? c;
export const nomeDaPlataformaDoGuia = (p: string) => PLATAFORMAS_DO_GUIA[p] ?? p;

// FR-06: guias de aprendizado e roteiros
export const SECOES_DO_APRENDER: readonly { id: string; nome: string }[] = [
  { id: "inicio", nome: "Primeiros passos" },
  { id: "redes", nome: "Fundamentos de redes" },
  { id: "switch", nome: "Tarefas nos switches" },
  { id: "monitoramento", nome: "Monitoramento (SNMP)" },
  { id: "linux", nome: "Linux para iniciantes" },
  { id: "banco", nome: "Bancos de dados" },
  { id: "problemas", nome: "Resolver problemas" },
  { id: "glossario", nome: "Glossário" },
];

export const NIVEIS_DO_APRENDER: Record<string, string> = {
  iniciante: "Iniciante", basico: "Básico", experiente: "Experiente",
};

export const nomeDaSecao = (s: string) => SECOES_DO_APRENDER.find((x) => x.id === s)?.nome ?? s;
