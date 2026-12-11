/**
 * Nomes das categorias e plataformas do guia de consulta (FR-04), para a tela.
 * Seguro no navegador: só rótulos.
 */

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
};

export const PLATAFORMAS_DO_GUIA: Record<string, string> = {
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
