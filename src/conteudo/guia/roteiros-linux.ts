/**
 * Roteiros de Linux do Manual de TI (FR-06): 49 passo a passo de tarefas comuns
 * em servidor (diagnóstico, disco, serviços, usuários, firewall, backup, bancos,
 * Docker). Traduzidos do russo e adaptados ao Brasil (fuso de Brasília, NTP.br;
 * Debian/Ubuntu como padrão, com a nota do Rocky quando muda). O risco de cada
 * passo é o do classificador (src/lib/rede/risco.ts).
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Gerado em 11/12/2026; daqui em diante, edite aqui mesmo.
 */
import type { RoteiroLinux } from "./tipos";

export const ROTEIROS_LINUX: readonly RoteiroLinux[] = [
  {
    "id": "inventory",
    "titulo": "Ficha do servidor (inventário)",
    "descricao": "Sistema, hardware, discos e rede, para a documentação. Só consulta.",
    "passos": [
      {
        "titulo": "Sistema operacional",
        "comando": "cat /etc/os-release"
      },
      {
        "titulo": "Kernel e nome",
        "comando": "hostnamectl"
      },
      {
        "titulo": "Processador",
        "comando": "lscpu | head -20"
      },
      {
        "titulo": "Memória",
        "comando": "free -h"
      },
      {
        "titulo": "Discos",
        "comando": "lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS",
        "nota": "Em versões antigas do lsblk a coluna se chama MOUNTPOINT (no singular)."
      },
      {
        "titulo": "Endereços",
        "comando": "ip -br a"
      },
      {
        "titulo": "Virtualização",
        "comando": "systemd-detect-virt",
        "nota": "\"none\" quer dizer máquina física; \"kvm\", \"vmware\", \"microsoft\" etc. dizem onde a máquina virtual roda."
      }
    ]
  },
  {
    "id": "quick-health",
    "titulo": "Conferência rápida do servidor (1 minuto)",
    "descricao": "Carga, memória, espaço, serviços parados e erros. Só consulta.",
    "passos": [
      {
        "titulo": "Tempo ligado e carga",
        "comando": "uptime"
      },
      {
        "titulo": "Memória",
        "comando": "free -h"
      },
      {
        "titulo": "Espaço em disco",
        "comando": "df -h -x tmpfs -x devtmpfs"
      },
      {
        "titulo": "Serviços com falha",
        "comando": "systemctl --failed --no-pager"
      },
      {
        "titulo": "Erros das últimas 24 horas",
        "comando": "journalctl -p err --since \"24 hours ago\" --no-pager | tail -30"
      }
    ]
  },
  {
    "id": "disk-full",
    "titulo": "Acabou o espaço em disco: achar o culpado",
    "descricao": "Partições, pastas e arquivos grandes, logs e arquivos apagados ainda abertos. Só consulta.",
    "passos": [
      {
        "titulo": "Ocupação das partições",
        "comando": "df -h"
      },
      {
        "titulo": "Inodes",
        "comando": "df -i",
        "nota": "Se o IUse% estiver em 100%, o problema é quantidade de arquivos pequenos, não tamanho."
      },
      {
        "titulo": "Pastas maiores em /",
        "comando": "sudo du -xh / --max-depth=1 2>/dev/null | sort -h | tail -15"
      },
      {
        "titulo": "Pastas maiores em /var",
        "comando": "sudo du -xh /var --max-depth=2 2>/dev/null | sort -h | tail -15"
      },
      {
        "titulo": "Arquivos acima de 500 MB",
        "comando": "sudo find / -xdev -type f -size +500M -exec ls -lh {} \\; 2>/dev/null"
      },
      {
        "titulo": "Tamanho do log do systemd",
        "comando": "journalctl --disk-usage"
      },
      {
        "titulo": "Arquivos apagados, mas ainda abertos",
        "comando": "sudo lsof +L1 2>/dev/null | head -20",
        "nota": "O espaço só volta quando o programa que mantém o arquivo aberto é reiniciado."
      }
    ]
  },
  {
    "id": "disk-cleanup",
    "titulo": "Liberar espaço com segurança",
    "descricao": "Reduz o log do systemd a 200 MB, limpa o cache de pacotes e remove pacotes que sobraram.",
    "passos": [
      {
        "titulo": "Espaço antes",
        "comando": "df -h /"
      },
      {
        "titulo": "Reduzir o log do systemd",
        "comando": "sudo journalctl --vacuum-size=200M"
      },
      {
        "titulo": "Limpar o cache de pacotes",
        "comando": "sudo apt clean",
        "nota": "Só Debian/Ubuntu. No Rocky: sudo dnf clean all."
      },
      {
        "titulo": "Remover dependências que sobraram",
        "comando": "sudo apt autoremove -y",
        "nota": "Só Debian/Ubuntu (no Rocky: sudo dnf autoremove). Confira na saída a lista do que vai ser removido."
      },
      {
        "titulo": "Espaço depois",
        "comando": "df -h /"
      }
    ]
  },
  {
    "id": "high-load",
    "titulo": "Servidor lento: quem está pesando",
    "descricao": "Carga, processos que mais usam CPU e memória, leitura e escrita em disco. Só consulta.",
    "passos": [
      {
        "titulo": "Carga e núcleos",
        "comando": "uptime; nproc",
        "nota": "Carga (load average) bem acima do número de núcleos indica sobrecarga."
      },
      {
        "titulo": "Os que mais usam CPU",
        "comando": "ps aux --sort=-%cpu | head -15"
      },
      {
        "titulo": "Os que mais usam memória",
        "comando": "ps aux --sort=-%mem | head -15"
      },
      {
        "titulo": "Memória e swap",
        "comando": "free -h"
      },
      {
        "titulo": "Leitura e escrita (E/S)",
        "comando": "vmstat 1 5",
        "nota": "Coluna wa alta = o processador está esperando o disco."
      },
      {
        "titulo": "Falta de memória (OOM)",
        "comando": "sudo dmesg -T | grep -iE \"out of memory|killed process\" | tail"
      }
    ]
  },
  {
    "id": "memory",
    "titulo": "Conferir a memória",
    "descricao": "Uso, swap, processos que mais consomem e falta de memória (OOM). Só consulta.",
    "passos": [
      {
        "titulo": "Memória",
        "comando": "free -h"
      },
      {
        "titulo": "Detalhes",
        "comando": "grep -E \"MemTotal|MemAvailable|SwapTotal|SwapFree\" /proc/meminfo"
      },
      {
        "titulo": "Swap",
        "comando": "swapon --show"
      },
      {
        "titulo": "Os que mais usam memória",
        "comando": "ps aux --sort=-%mem | head -10"
      },
      {
        "titulo": "Processos mortos por falta de memória",
        "comando": "sudo dmesg -T | grep -i \"killed process\" | tail"
      }
    ]
  },
  {
    "id": "network",
    "titulo": "Sem rede: conferir passo a passo",
    "descricao": "Endereço, gateway, DNS e internet. Só consulta.",
    "passos": [
      {
        "titulo": "Interfaces e endereços",
        "comando": "ip -br a"
      },
      {
        "titulo": "Rota padrão",
        "comando": "ip route"
      },
      {
        "titulo": "O gateway responde?",
        "comando": "ping -c 3 $(ip route | awk '/default/ {print $3; exit}')"
      },
      {
        "titulo": "Internet por IP",
        "comando": "ping -c 3 8.8.8.8"
      },
      {
        "titulo": "Servidores DNS",
        "comando": "resolvectl status 2>/dev/null | grep -i \"dns server\" || cat /etc/resolv.conf"
      },
      {
        "titulo": "Resolução de nome",
        "comando": "getent hosts google.com",
        "nota": "Se o ping por IP funciona e este passo não devolve nada, o problema é o DNS."
      }
    ]
  },
  {
    "id": "dns",
    "titulo": "DNS não funciona",
    "descricao": "Quais servidores DNS estão em uso e se respondem. Só consulta.",
    "passos": [
      {
        "titulo": "Configuração",
        "comando": "resolvectl status 2>/dev/null || cat /etc/resolv.conf"
      },
      {
        "titulo": "Pelo DNS do sistema",
        "comando": "dig +short google.com",
        "nota": "O dig vem no pacote dnsutils (Debian/Ubuntu) ou bind-utils (Rocky)."
      },
      {
        "titulo": "Pelo DNS 8.8.8.8",
        "comando": "dig +short @8.8.8.8 google.com",
        "nota": "Se aqui responde e no passo anterior não, o DNS configurado no servidor é que está com problema."
      },
      {
        "titulo": "Arquivo hosts",
        "comando": "cat /etc/hosts"
      }
    ]
  },
  {
    "id": "ports",
    "titulo": "Quais portas estão abertas e quem escuta",
    "descricao": "Portas em escuta, firewall e conexões ativas. Só consulta.",
    "passos": [
      {
        "titulo": "Portas em escuta",
        "comando": "sudo ss -tulpn"
      },
      {
        "titulo": "Firewall",
        "comando": "sudo ufw status verbose 2>/dev/null || sudo nft list ruleset | head -50",
        "nota": "O ufw é comum no Ubuntu. No Rocky o firewall costuma ser o firewalld: sudo firewall-cmd --list-all."
      },
      {
        "titulo": "Resumo das conexões",
        "comando": "ss -s"
      }
    ]
  },
  {
    "id": "port-check-remote",
    "titulo": "Conferir se a porta de outro servidor responde",
    "descricao": "Ping, teste da porta TCP e caminho até o servidor. Informe o endereço e a porta. Só consulta.",
    "passos": [
      {
        "titulo": "Ping",
        "comando": "ping -c 3 {{HOST}}",
        "nota": "Alguns servidores bloqueiam o ping; sem resposta aqui não quer dizer, sozinho, que estão fora do ar."
      },
      {
        "titulo": "Porta TCP",
        "comando": "nc -zv -w 3 {{HOST}} {{PORT}}",
        "nota": "\"succeeded\" ou \"open\" = a porta respondeu."
      },
      {
        "titulo": "Caminho até o servidor",
        "comando": "tracepath -n {{HOST}}"
      }
    ]
  },
  {
    "id": "site-down",
    "titulo": "O site não abre",
    "descricao": "Servidor web, portas, resposta local e log de erros. Só consulta.",
    "passos": [
      {
        "titulo": "nginx",
        "comando": "systemctl status nginx --no-pager 2>/dev/null | head -5"
      },
      {
        "titulo": "Apache",
        "comando": "systemctl status apache2 --no-pager 2>/dev/null | head -5",
        "nota": "No Rocky o serviço do Apache se chama httpd."
      },
      {
        "titulo": "Portas 80/443",
        "comando": "sudo ss -tlnp | grep -E \":80 |:443 \""
      },
      {
        "titulo": "Resposta local",
        "comando": "curl -sI http://localhost | head -5"
      },
      {
        "titulo": "Erros do nginx",
        "comando": "sudo tail -n 30 /var/log/nginx/error.log 2>/dev/null"
      },
      {
        "titulo": "Firewall",
        "comando": "sudo ufw status 2>/dev/null"
      }
    ]
  },
  {
    "id": "nginx-reload",
    "titulo": "Aplicar a configuração do nginx com segurança",
    "descricao": "Testa a configuração e recarrega o nginx sem derrubar as conexões.",
    "passos": [
      {
        "titulo": "Testar a configuração",
        "comando": "sudo nginx -t"
      },
      {
        "titulo": "Aplicar",
        "comando": "sudo systemctl reload nginx",
        "nota": "Só execute se o teste anterior terminou com \"test is successful\"."
      },
      {
        "titulo": "Situação",
        "comando": "systemctl status nginx --no-pager | head -5"
      }
    ]
  },
  {
    "id": "apache-restart",
    "titulo": "Reiniciar o Apache com segurança",
    "descricao": "Testa a configuração, reinicia e confere o log.",
    "passos": [
      {
        "titulo": "Testar a configuração",
        "comando": "sudo apache2ctl configtest",
        "nota": "Debian/Ubuntu. No Rocky: sudo apachectl configtest."
      },
      {
        "titulo": "Reiniciar",
        "comando": "sudo systemctl restart apache2",
        "nota": "Só se o teste deu \"Syntax OK\". No Rocky o serviço é httpd."
      },
      {
        "titulo": "Situação",
        "comando": "systemctl status apache2 --no-pager | head -5"
      },
      {
        "titulo": "Erros",
        "comando": "sudo tail -n 20 /var/log/apache2/error.log",
        "nota": "No Rocky o log fica em /var/log/httpd/error_log."
      }
    ]
  },
  {
    "id": "service-fix",
    "titulo": "O serviço não sobe: investigar",
    "descricao": "Situação, log, arquivo do serviço e dependências. Informe o nome do serviço. Só consulta.",
    "passos": [
      {
        "titulo": "Situação",
        "comando": "systemctl status {{SERVICE}} --no-pager"
      },
      {
        "titulo": "Log do serviço",
        "comando": "journalctl -u {{SERVICE}} -n 50 --no-pager"
      },
      {
        "titulo": "Arquivo do serviço",
        "comando": "systemctl cat {{SERVICE}}"
      },
      {
        "titulo": "Dependências",
        "comando": "systemctl list-dependencies {{SERVICE}} --no-pager | head -20"
      },
      {
        "titulo": "Espaço em disco",
        "comando": "df -h /",
        "nota": "Disco cheio é uma causa comum de serviço que não sobe."
      }
    ]
  },
  {
    "id": "service-restart",
    "titulo": "Reiniciar um serviço conferindo antes e depois",
    "descricao": "Situação, reinício e conferência do log. Informe o nome do serviço.",
    "passos": [
      {
        "titulo": "Antes",
        "comando": "systemctl status {{SERVICE}} --no-pager | head -5"
      },
      {
        "titulo": "Reiniciar",
        "comando": "sudo systemctl restart {{SERVICE}}",
        "nota": "Se o serviço aceita reload (recarregar a configuração), prefira sudo systemctl reload {{SERVICE}}."
      },
      {
        "titulo": "Depois",
        "comando": "systemctl status {{SERVICE}} --no-pager | head -10"
      },
      {
        "titulo": "Log",
        "comando": "journalctl -u {{SERVICE}} -n 20 --no-pager"
      }
    ]
  },
  {
    "id": "update",
    "titulo": "Atualizar o sistema com segurança",
    "descricao": "Lista as atualizações, atualiza e diz se precisa reiniciar.",
    "passos": [
      {
        "titulo": "Atualizar as listas",
        "comando": "sudo apt update",
        "nota": "Só Debian/Ubuntu. No Rocky: sudo dnf check-update."
      },
      {
        "titulo": "O que vai ser atualizado",
        "comando": "apt list --upgradable 2>/dev/null | head -40"
      },
      {
        "titulo": "Atualizar",
        "comando": "sudo apt upgrade -y",
        "nota": "Antes de atualizar um servidor importante, faça um snapshot ou uma cópia. No Rocky: sudo dnf upgrade."
      },
      {
        "titulo": "Precisa reiniciar?",
        "comando": "cat /var/run/reboot-required 2>/dev/null || echo \"Não precisa reiniciar\"",
        "nota": "Esse arquivo existe só no Debian/Ubuntu. No Rocky: sudo dnf needs-restarting -r."
      }
    ]
  },
  {
    "id": "reboot-check",
    "titulo": "Precisa reiniciar? Quando foi a última vez?",
    "descricao": "Aviso de reinício pendente, hora em que ligou e histórico. Só consulta.",
    "passos": [
      {
        "titulo": "Reinício pendente?",
        "comando": "cat /var/run/reboot-required 2>/dev/null || echo \"não\"",
        "nota": "Só Debian/Ubuntu. No Rocky: sudo dnf needs-restarting -r."
      },
      {
        "titulo": "Pacotes que pedem o reinício",
        "comando": "cat /var/run/reboot-required.pkgs 2>/dev/null",
        "nota": "Só Debian/Ubuntu."
      },
      {
        "titulo": "Última inicialização",
        "comando": "uptime -s"
      },
      {
        "titulo": "Histórico de reinícios",
        "comando": "last -x reboot | head -5"
      }
    ]
  },
  {
    "id": "user-new",
    "titulo": "Novo usuário com sudo",
    "descricao": "Cria o usuário, dá permissão de sudo e confere. Informe o nome.",
    "passos": [
      {
        "titulo": "Criar",
        "comando": "sudo adduser {{USERNAME}}",
        "nota": "O comando pergunta a senha e alguns dados; responda no terminal. No Rocky o adduser não pergunta nada: depois rode sudo passwd {{USERNAME}}."
      },
      {
        "titulo": "Dar sudo",
        "comando": "sudo usermod -aG sudo {{USERNAME}}",
        "nota": "Debian/Ubuntu. No Rocky o grupo é wheel: sudo usermod -aG wheel {{USERNAME}}."
      },
      {
        "titulo": "Conferir os grupos",
        "comando": "id {{USERNAME}}"
      }
    ]
  },
  {
    "id": "user-audit",
    "titulo": "Quem entrou no servidor",
    "descricao": "Sessões abertas, últimos acessos, tentativas que falharam e uso do sudo. Só consulta.",
    "passos": [
      {
        "titulo": "Quem está conectado agora",
        "comando": "w"
      },
      {
        "titulo": "Últimos acessos",
        "comando": "last -n 20"
      },
      {
        "titulo": "Tentativas que falharam",
        "comando": "sudo lastb -n 20 2>/dev/null"
      },
      {
        "titulo": "Uso do sudo",
        "comando": "sudo journalctl _COMM=sudo --since \"7 days ago\" --no-pager | tail -20"
      }
    ]
  },
  {
    "id": "ssh-security",
    "titulo": "Conferir a segurança do SSH",
    "descricao": "Principais ajustes do sshd, acesso do root, senhas e fail2ban. Só consulta.",
    "passos": [
      {
        "titulo": "Configuração em vigor",
        "comando": "sudo sshd -T | grep -E \"^(permitrootlogin|passwordauthentication|port|pubkeyauthentication|maxauthtries)\"",
        "nota": "O mais seguro: permitrootlogin no (ou prohibit-password) e passwordauthentication no, depois de configurar a chave."
      },
      {
        "titulo": "Chaves do root",
        "comando": "sudo cat /root/.ssh/authorized_keys 2>/dev/null | cut -c1-60"
      },
      {
        "titulo": "fail2ban",
        "comando": "sudo fail2ban-client status sshd 2>/dev/null"
      },
      {
        "titulo": "Senhas erradas",
        "comando": "sudo grep -c \"Failed password\" /var/log/auth.log 2>/dev/null",
        "nota": "Debian/Ubuntu. No Rocky o arquivo é /var/log/secure. Nas versões novas do Debian, sem rsyslog, o auth.log pode não existir: use journalctl -u ssh."
      }
    ]
  },
  {
    "id": "ufw-setup",
    "titulo": "Ligar o firewall sem perder o SSH",
    "descricao": "Libera o SSH, liga o UFW e confere.",
    "passos": [
      {
        "titulo": "Situação",
        "comando": "sudo ufw status",
        "nota": "O UFW vem no Ubuntu; no Debian instale com sudo apt install ufw. No Rocky o firewall padrão é o firewalld."
      },
      {
        "titulo": "Liberar o SSH",
        "comando": "sudo ufw allow OpenSSH",
        "nota": "Se o SSH usa outra porta, libere essa porta (por exemplo sudo ufw allow 2222/tcp) antes de ligar o firewall."
      },
      {
        "titulo": "Ligar",
        "comando": "sudo ufw --force enable",
        "nota": "O SSH já foi liberado no passo anterior."
      },
      {
        "titulo": "Conferir",
        "comando": "sudo ufw status verbose"
      }
    ]
  },
  {
    "id": "ufw-open",
    "titulo": "Abrir uma porta no firewall",
    "descricao": "Cria a regra e confere. Informe a porta.",
    "passos": [
      {
        "titulo": "Regras atuais",
        "comando": "sudo ufw status numbered",
        "nota": "Para servidores com UFW (comum no Ubuntu). No Rocky: sudo firewall-cmd --add-port={{PORT}}/tcp --permanent && sudo firewall-cmd --reload."
      },
      {
        "titulo": "Abrir a porta",
        "comando": "sudo ufw allow {{PORT}}/tcp"
      },
      {
        "titulo": "Conferir",
        "comando": "sudo ufw status numbered"
      }
    ]
  },
  {
    "id": "fail2ban",
    "titulo": "fail2ban: quem está bloqueado",
    "descricao": "Situação da proteção do SSH e endereços bloqueados. Só consulta.",
    "passos": [
      {
        "titulo": "Todas as jails",
        "comando": "sudo fail2ban-client status"
      },
      {
        "titulo": "SSH",
        "comando": "sudo fail2ban-client status sshd"
      },
      {
        "titulo": "Log",
        "comando": "sudo tail -n 30 /var/log/fail2ban.log"
      }
    ]
  },
  {
    "id": "time",
    "titulo": "Conferir e ligar a sincronização de horário",
    "descricao": "Hora, fuso e NTP.",
    "passos": [
      {
        "titulo": "Situação",
        "comando": "timedatectl"
      },
      {
        "titulo": "Ligar o NTP",
        "comando": "sudo timedatectl set-ntp true",
        "nota": "Para usar o NTP.br com o systemd-timesyncd, ponha NTP=a.ntp.br b.ntp.br em /etc/systemd/timesyncd.conf e reinicie o serviço systemd-timesyncd. Com chrony, use server a.ntp.br iburst no chrony.conf."
      },
      {
        "titulo": "Sincronização",
        "comando": "timedatectl timesync-status 2>/dev/null || chronyc tracking"
      }
    ]
  },
  {
    "id": "logs-incident",
    "titulo": "Investigar depois de uma pane",
    "descricao": "Erros do sistema e do kernel, reinícios e serviços com falha. Só consulta.",
    "passos": [
      {
        "titulo": "Serviços com falha",
        "comando": "systemctl --failed --no-pager"
      },
      {
        "titulo": "Erros desde que ligou",
        "comando": "journalctl -p err -b --no-pager | tail -40"
      },
      {
        "titulo": "Erros da inicialização anterior",
        "comando": "journalctl -p err -b -1 --no-pager | tail -40",
        "nota": "Só funciona se o log do systemd for guardado em disco (pasta /var/log/journal)."
      },
      {
        "titulo": "Kernel",
        "comando": "sudo dmesg -T --level=err,warn | tail -30"
      },
      {
        "titulo": "Reinícios e desligamentos",
        "comando": "last -x reboot shutdown | head -10"
      }
    ]
  },
  {
    "id": "backup-etc",
    "titulo": "Cópia de segurança das configurações (/etc)",
    "descricao": "Compacta o /etc com a data no nome e confere o arquivo.",
    "passos": [
      {
        "titulo": "Pasta das cópias",
        "comando": "sudo mkdir -p /backup"
      },
      {
        "titulo": "Compactar",
        "comando": "sudo tar -czpf /backup/etc-$(date +%F).tar.gz /etc"
      },
      {
        "titulo": "Conferir",
        "comando": "ls -lh /backup/ && sudo tar -tzf /backup/etc-$(date +%F).tar.gz | head",
        "nota": "Uma cópia que fica só no próprio servidor não protege contra perda do disco: leve-a para outro lugar."
      }
    ]
  },
  {
    "id": "backup-mysql",
    "titulo": "Cópia de segurança do MySQL / MariaDB",
    "descricao": "Dump de todos os bancos com a data no nome.",
    "passos": [
      {
        "titulo": "Pasta",
        "comando": "sudo mkdir -p /backup"
      },
      {
        "titulo": "Dump",
        "comando": "sudo mysqldump --all-databases --single-transaction --routines | gzip > /tmp/mysql-$(date +%F).sql.gz && sudo mv /tmp/mysql-$(date +%F).sql.gz /backup/",
        "nota": "O sudo mysqldump entra como root pelo socket (padrão do Debian/Ubuntu). Se o root do banco pede senha, acrescente -u root -p."
      },
      {
        "titulo": "Conferir",
        "comando": "ls -lh /backup/ | tail -5"
      }
    ]
  },
  {
    "id": "backup-pg",
    "titulo": "Cópia de segurança do PostgreSQL",
    "descricao": "Dump de todos os bancos com a data no nome.",
    "passos": [
      {
        "titulo": "Pasta",
        "comando": "sudo mkdir -p /backup"
      },
      {
        "titulo": "Dump",
        "comando": "sudo -u postgres pg_dumpall | gzip > /tmp/pg-$(date +%F).sql.gz && sudo mv /tmp/pg-$(date +%F).sql.gz /backup/"
      },
      {
        "titulo": "Conferir",
        "comando": "ls -lh /backup/ | tail -5"
      }
    ]
  },
  {
    "id": "mysql-check",
    "titulo": "Conferir o MySQL / MariaDB",
    "descricao": "Serviço, bancos, tamanhos e consultas em andamento. Só consulta.",
    "passos": [
      {
        "titulo": "Serviço",
        "comando": "systemctl status mysql mariadb --no-pager 2>/dev/null | head -8"
      },
      {
        "titulo": "Bancos",
        "comando": "sudo mysql -e \"SHOW DATABASES;\""
      },
      {
        "titulo": "Tamanho dos bancos",
        "comando": "sudo mysql -e \"SELECT table_schema, ROUND(SUM(data_length+index_length)/1024/1024) AS MB FROM information_schema.tables GROUP BY table_schema;\""
      },
      {
        "titulo": "Consultas agora",
        "comando": "sudo mysql -e \"SHOW PROCESSLIST;\""
      }
    ]
  },
  {
    "id": "pg-check",
    "titulo": "Conferir o PostgreSQL",
    "descricao": "Clusters, bancos e conexões ativas. Só consulta.",
    "passos": [
      {
        "titulo": "Clusters",
        "comando": "pg_lsclusters 2>/dev/null",
        "nota": "Só Debian/Ubuntu (pacote postgresql-common). No Rocky: systemctl status postgresql."
      },
      {
        "titulo": "Bancos",
        "comando": "sudo -u postgres psql -c \"\\l\""
      },
      {
        "titulo": "Conexões",
        "comando": "sudo -u postgres psql -c \"SELECT datname, usename, state, query_start FROM pg_stat_activity WHERE state IS NOT NULL;\""
      }
    ]
  },
  {
    "id": "docker-status",
    "titulo": "Situação do Docker",
    "descricao": "Serviço, contêineres, recursos e espaço. Só consulta.",
    "passos": [
      {
        "titulo": "Serviço",
        "comando": "systemctl status docker --no-pager | head -5"
      },
      {
        "titulo": "Contêineres",
        "comando": "docker ps -a"
      },
      {
        "titulo": "Recursos",
        "comando": "docker stats --no-stream"
      },
      {
        "titulo": "Espaço",
        "comando": "docker system df"
      }
    ]
  },
  {
    "id": "docker-compose-update",
    "titulo": "Atualizar um projeto docker compose",
    "descricao": "Baixa as imagens novas e recria os contêineres. Rode na pasta do projeto.",
    "passos": [
      {
        "titulo": "Pasta do projeto",
        "comando": "pwd && ls",
        "nota": "Confira se está na pasta que tem o arquivo compose (docker-compose.yml ou compose.yaml)."
      },
      {
        "titulo": "Baixar as imagens",
        "comando": "docker compose pull"
      },
      {
        "titulo": "Recriar",
        "comando": "docker compose up -d"
      },
      {
        "titulo": "Situação",
        "comando": "docker compose ps"
      }
    ]
  },
  {
    "id": "docker-cleanup",
    "titulo": "Limpar o Docker",
    "descricao": "Remove contêineres parados, imagens sem uso e o cache.",
    "passos": [
      {
        "titulo": "Espaço antes",
        "comando": "docker system df"
      },
      {
        "titulo": "Limpar",
        "comando": "docker system prune -f",
        "nota": "Apaga contêineres parados, redes sem uso, imagens órfãs e o cache de build. Um contêiner parado de propósito também vai embora."
      },
      {
        "titulo": "Espaço depois",
        "comando": "docker system df"
      }
    ]
  },
  {
    "id": "cert-check",
    "titulo": "Validade do certificado SSL do site",
    "descricao": "Datas de validade e quem emitiu. Informe o domínio. Só consulta.",
    "passos": [
      {
        "titulo": "Datas",
        "comando": "echo | openssl s_client -connect {{HOST}}:443 -servername {{HOST}} 2>/dev/null | openssl x509 -noout -dates -issuer -subject",
        "nota": "notAfter é a data em que o certificado vence."
      },
      {
        "titulo": "Renovação automática do certbot",
        "comando": "systemctl list-timers | grep -i certbot"
      }
    ]
  },
  {
    "id": "big-files",
    "titulo": "Achar arquivos grandes e antigos",
    "descricao": "Arquivos acima de 1 GB e logs com mais de 90 dias em /var/log. Só consulta.",
    "passos": [
      {
        "titulo": "Arquivos acima de 1 GB",
        "comando": "sudo find / -xdev -type f -size +1G -exec ls -lh {} \\; 2>/dev/null"
      },
      {
        "titulo": "Logs antigos",
        "comando": "sudo find /var/log -type f -mtime +90 | head -30"
      }
    ]
  },
  {
    "id": "disk-health",
    "titulo": "Saúde dos discos",
    "descricao": "SMART, RAID e erros do kernel. Só consulta.",
    "passos": [
      {
        "titulo": "Discos",
        "comando": "lsblk -d -o NAME,SIZE,MODEL,ROTA",
        "nota": "ROTA 1 = disco mecânico; 0 = SSD."
      },
      {
        "titulo": "SMART",
        "comando": "sudo smartctl -H /dev/sda",
        "nota": "Troque /dev/sda pelo disco que quer conferir. O smartctl vem no pacote smartmontools. Em máquina virtual o SMART normalmente não está disponível."
      },
      {
        "titulo": "RAID",
        "comando": "cat /proc/mdstat 2>/dev/null",
        "nota": "Mostra só RAID por software (mdadm). RAID de controladora se confere pela ferramenta do fabricante."
      },
      {
        "titulo": "Erros de disco",
        "comando": "sudo dmesg -T | grep -iE \"i/o error|ata.*error|nvme.*error\" | tail"
      }
    ]
  },
  {
    "id": "new-disk",
    "titulo": "Instalar um disco novo",
    "descricao": "Acha o disco, cria o sistema de arquivos e monta. Informe o dispositivo (por exemplo /dev/sdb) e a pasta.",
    "passos": [
      {
        "titulo": "Discos",
        "comando": "lsblk",
        "nota": "O disco novo é o que aparece sem partições e sem ponto de montagem."
      },
      {
        "titulo": "Sistema de arquivos",
        "comando": "sudo mkfs.ext4 {{FILE}}",
        "nota": "TODOS OS DADOS DO DISCO SERÃO APAGADOS. Confira o nome do dispositivo duas vezes."
      },
      {
        "titulo": "Pasta",
        "comando": "sudo mkdir -p {{DIRECTORY}}"
      },
      {
        "titulo": "Montar",
        "comando": "sudo mount {{FILE}} {{DIRECTORY}}"
      },
      {
        "titulo": "UUID para o fstab",
        "comando": "sudo blkid {{FILE}}",
        "nota": "Para montar sozinho ao ligar, acrescente ao /etc/fstab uma linha UUID=... {{DIRECTORY}} ext4 defaults 0 2 e teste com sudo mount -a antes de reiniciar."
      }
    ]
  },
  {
    "id": "swap-add",
    "titulo": "Criar swap de 2 GB",
    "descricao": "Cria, liga e confere um arquivo de swap.",
    "passos": [
      {
        "titulo": "Agora",
        "comando": "free -h"
      },
      {
        "titulo": "Criar e ligar",
        "comando": "sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile",
        "nota": "Em sistema de arquivos btrfs ou XFS antigo o fallocate pode não servir para swap; nesse caso use sudo dd if=/dev/zero of=/swapfile bs=1M count=2048."
      },
      {
        "titulo": "Ligar ao iniciar",
        "comando": "grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab"
      },
      {
        "titulo": "Conferir",
        "comando": "free -h"
      }
    ]
  },
  {
    "id": "hostname",
    "titulo": "Trocar o nome do servidor",
    "descricao": "hostnamectl e /etc/hosts. Informe o novo nome.",
    "passos": [
      {
        "titulo": "Agora",
        "comando": "hostnamectl"
      },
      {
        "titulo": "Novo nome",
        "comando": "sudo hostnamectl set-hostname {{DEVICE}}"
      },
      {
        "titulo": "Conferir o hosts",
        "comando": "grep -n \"127.0.1.1\" /etc/hosts",
        "nota": "Troque o nome antigo pelo novo no /etc/hosts (sudo nano /etc/hosts). A linha 127.0.1.1 é padrão do Debian/Ubuntu; no Rocky procure o nome antigo no arquivo todo."
      }
    ]
  },
  {
    "id": "timezone",
    "titulo": "Acertar o fuso de Brasília",
    "descricao": "Fuso horário e sincronização.",
    "passos": [
      {
        "titulo": "Agora",
        "comando": "timedatectl"
      },
      {
        "titulo": "Fuso",
        "comando": "sudo timedatectl set-timezone America/Sao_Paulo",
        "nota": "Em Mato Grosso use America/Cuiaba (uma hora a menos que Brasília). Para ver todos: timedatectl list-timezones | grep America."
      },
      {
        "titulo": "NTP",
        "comando": "sudo timedatectl set-ntp true",
        "nota": "Para usar os servidores do NTP.br (a.ntp.br, b.ntp.br), veja o roteiro de sincronização de horário."
      },
      {
        "titulo": "Conferir",
        "comando": "date"
      }
    ]
  },
  {
    "id": "tools",
    "titulo": "Instalar ferramentas úteis",
    "descricao": "htop, mc, ncdu, curl, wget, dnsutils, net-tools, tcpdump e unzip.",
    "passos": [
      {
        "titulo": "Atualizar as listas",
        "comando": "sudo apt update",
        "nota": "Só Debian/Ubuntu."
      },
      {
        "titulo": "Instalar",
        "comando": "sudo apt install -y htop mc ncdu curl wget dnsutils net-tools tcpdump unzip",
        "nota": "Só Debian/Ubuntu. No Rocky: sudo dnf install -y epel-release e depois sudo dnf install -y htop mc ncdu curl wget bind-utils net-tools tcpdump unzip."
      }
    ]
  },
  {
    "id": "monitoring-agent",
    "titulo": "Conferir o agente de monitoramento",
    "descricao": "Serviço, porta, configuração e log do agente que o seu sistema de monitoramento usa. Informe o nome do serviço, a porta e o arquivo de configuração. Só consulta.",
    "passos": [
      {
        "titulo": "Serviço",
        "comando": "systemctl status {{SERVICE}} --no-pager | head -8",
        "nota": "Não sabe o nome? Procure com systemctl list-units --type=service | grep -i agent."
      },
      {
        "titulo": "Porta em escuta",
        "comando": "sudo ss -tlnp | grep {{PORT}}",
        "nota": "Sem linha aqui = o agente não está escutando, e o servidor de monitoramento não consegue consultá-lo."
      },
      {
        "titulo": "Configuração em uso",
        "comando": "sudo grep -vE \"^\\s*(#|$)\" {{FILE}}",
        "nota": "Mostra só as linhas ativas. Confira o endereço do servidor de monitoramento e o nome com que este servidor está cadastrado lá."
      },
      {
        "titulo": "Firewall",
        "comando": "sudo ufw status 2>/dev/null || sudo firewall-cmd --list-all 2>/dev/null",
        "nota": "A porta do agente precisa estar liberada para o servidor de monitoramento."
      },
      {
        "titulo": "Log",
        "comando": "journalctl -u {{SERVICE}} -n 30 --no-pager"
      }
    ]
  },
  {
    "id": "samba-check",
    "titulo": "Conferir o Samba",
    "descricao": "Configuração, serviço e conexões. Só consulta.",
    "passos": [
      {
        "titulo": "Configuração",
        "comando": "testparm -s 2>/dev/null | head -40"
      },
      {
        "titulo": "Serviço",
        "comando": "systemctl status smbd --no-pager | head -5",
        "nota": "Debian/Ubuntu. No Rocky o serviço se chama smb."
      },
      {
        "titulo": "Conexões",
        "comando": "sudo smbstatus"
      }
    ]
  },
  {
    "id": "ssh-key-setup",
    "titulo": "Preparar o acesso por chave para o usuário",
    "descricao": "Pasta .ssh com as permissões certas. A chave em si você acrescenta no authorized_keys.",
    "passos": [
      {
        "titulo": "Pasta",
        "comando": "mkdir -p ~/.ssh && chmod 700 ~/.ssh",
        "nota": "Rode logado como o usuário que vai usar a chave, não como root."
      },
      {
        "titulo": "Arquivo de chaves",
        "comando": "touch ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
      },
      {
        "titulo": "Conferir",
        "comando": "ls -la ~/.ssh",
        "nota": "Do seu computador, o ssh-copy-id usuario@servidor faz tudo isso e ainda copia a chave."
      }
    ]
  },
  {
    "id": "kernel-errors",
    "titulo": "Erros do kernel e do hardware",
    "descricao": "Mensagens do kernel de nível erro e aviso. Só consulta.",
    "passos": [
      {
        "titulo": "Erros",
        "comando": "sudo dmesg -T --level=err,crit,alert,emerg | tail -30"
      },
      {
        "titulo": "Avisos",
        "comando": "sudo dmesg -T --level=warn | tail -30"
      },
      {
        "titulo": "Temperatura",
        "comando": "sensors 2>/dev/null",
        "nota": "Precisa do pacote lm-sensors. Em máquina virtual normalmente não mostra nada."
      }
    ]
  },
  {
    "id": "cron-review",
    "titulo": "O que roda agendado",
    "descricao": "cron do usuário e do sistema e timers do systemd. Só consulta.",
    "passos": [
      {
        "titulo": "Meu crontab",
        "comando": "crontab -l"
      },
      {
        "titulo": "crontab do root",
        "comando": "sudo crontab -l"
      },
      {
        "titulo": "Tarefas do sistema",
        "comando": "ls /etc/cron.d /etc/cron.daily"
      },
      {
        "titulo": "Timers do systemd",
        "comando": "systemctl list-timers --no-pager"
      }
    ]
  },
  {
    "id": "proxmox",
    "titulo": "Visão geral do nó Proxmox",
    "descricao": "Máquinas virtuais, contêineres e armazenamentos. Só consulta.",
    "passos": [
      {
        "titulo": "Máquinas virtuais",
        "comando": "sudo qm list"
      },
      {
        "titulo": "Contêineres",
        "comando": "sudo pct list"
      },
      {
        "titulo": "Armazenamentos",
        "comando": "sudo pvesm status"
      },
      {
        "titulo": "Versão",
        "comando": "pveversion"
      }
    ]
  },
  {
    "id": "linux-net",
    "titulo": "Conferir a conexão com um servidor",
    "descricao": "Interfaces, rotas, se o servidor responde e se o nome resolve. Informe o nome e o IP do servidor. Só consulta.",
    "passos": [
      {
        "titulo": "Interfaces",
        "comando": "ip -br addr"
      },
      {
        "titulo": "Rotas",
        "comando": "ip route"
      },
      {
        "titulo": "O servidor responde?",
        "comando": "ping -c 4 {{HOST}}"
      },
      {
        "titulo": "Por onde sai o tráfego até o IP",
        "comando": "ip route get {{IP}}",
        "nota": "Mostra a interface e o gateway usados para chegar ao endereço."
      },
      {
        "titulo": "Configuração de DNS",
        "comando": "resolvectl status 2>/dev/null || cat /etc/resolv.conf"
      },
      {
        "titulo": "Resolução do nome",
        "comando": "getent hosts {{HOST}}"
      }
    ]
  },
  {
    "id": "linux-logs",
    "titulo": "Ler os logs de um serviço",
    "descricao": "Erros do sistema, log do serviço na última hora e mensagens do kernel. Informe o nome do serviço. Só consulta.",
    "passos": [
      {
        "titulo": "Erros desde que ligou",
        "comando": "journalctl -p err -b --no-pager -n 50"
      },
      {
        "titulo": "Log do serviço na última hora",
        "comando": "journalctl -u {{SERVICE}} --since \"1 hour ago\" --no-pager"
      },
      {
        "titulo": "Mensagens do kernel",
        "comando": "sudo dmesg -T --level=err,warn | tail -30"
      }
    ]
  }
];
