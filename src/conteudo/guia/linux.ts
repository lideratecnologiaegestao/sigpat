/**
 * Guia de consulta: 418 comandos de Linux (Debian e Ubuntu), traduzidos do russo e adaptados ao
 * Brasil (FR-04). Todas nascem "requer conferência" até alguém da equipe
 * testar no equipamento. Vai ao banco pelo `npm run db:guia`; não é importado
 * por componente do navegador.
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Gerado das traduções em 11/12/2026; daqui em diante, edite aqui mesmo.
 */
import type { EntradaDoGuia } from "./tipos";

export const GUIA_LINUX: readonly EntradaDoGuia[] = [
  {
    "id": "t-disk-full",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Acabou o espaço em disco: o que fazer",
    "comando": "df -h && sudo du -xh / --max-depth=1 2>/dev/null | sort -h | tail",
    "descricao": "Primeiro encontre a partição cheia (df -h, Use% perto de 100%), depois o diretório maior (du, descendo os níveis). Causas comuns: logs (/var/log, journalctl), cache de pacotes (sudo apt clean), imagens do Docker (docker system df), backups antigos, arquivos apagados mas ainda abertos (sudo lsof +L1).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo journalctl --vacuum-size=200M",
          "descricao": "reduzir o log do systemd para 200 MB"
        },
        {
          "comando": "sudo apt clean",
          "descricao": "limpar o cache de pacotes"
        },
        {
          "comando": "sudo lsof +L1",
          "descricao": "arquivos apagados que ainda ocupam espaço (reiniciar o serviço resolve)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "acabou o espaço",
      "disco cheio",
      "no space left on device",
      "sem espaço",
      "disco lotado",
      "liberar espaço",
      "básico"
    ]
  },
  {
    "id": "t-inodes",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Há espaço, mas dá «No space left» (acabaram os inodes)",
    "comando": "df -i",
    "descricao": "Se o df -h mostra espaço livre, mas os arquivos não são criados, acabaram os inodes (registros de arquivos). Normalmente a culpa é de milhões de arquivos pequenos (sessões do PHP, cache, fila de e-mail). Para achar o diretório: sudo find / -xdev -type d -size +1M.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "inode",
      "no space left",
      "muitos arquivos",
      "arquivos pequenos"
    ]
  },
  {
    "id": "t-high-load",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Servidor lento: quem está gerando a carga",
    "comando": "top -o %CPU",
    "descricao": "No top, observe: load average (compare com o número de núcleos — nproc), %CPU dos processos, wa (espera de disco) na linha %Cpu, memória livre (MiB Mem avail) e swap. Teclas do top: M — ordenar por memória, P — por processador, k — encerrar processo, q — sair.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ps aux --sort=-%mem | head",
          "descricao": "quem mais consome memória"
        },
        {
          "comando": "sudo iotop -o",
          "descricao": "quem está carregando o disco"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "servidor lento",
      "lentidão",
      "carga alta",
      "travando",
      "cpu alta",
      "load average",
      "básico"
    ]
  },
  {
    "id": "t-oom",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Processo morto por falta de memória (OOM)",
    "comando": "sudo dmesg -T | grep -iE \"out of memory|killed process\"",
    "descricao": "Se um serviço cai de repente, verifique se o kernel não o encerrou por falta de memória. Soluções: aumentar a memória ou o swap, limitar o consumo do serviço, encontrar o vazamento.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "oom",
      "falta de memória",
      "serviço caindo",
      "killed",
      "memória cheia"
    ]
  },
  {
    "id": "t-add-swap",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Adicionar um arquivo de swap de 2 GB",
    "comando": "sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile",
    "descricao": "Cria e ativa um arquivo de swap. Para continuar valendo depois de reiniciar, acrescente ao /etc/fstab a linha: /swapfile none swap sw 0 0. Para conferir: free -h.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "swap",
      "memória virtual",
      "pouca memória",
      "arquivo de troca"
    ]
  },
  {
    "id": "t-site-down",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Site não abre: verificação passo a passo",
    "comando": "systemctl status nginx --no-pager; sudo ss -tlnp | grep -E \":80|:443\"; curl -I http://localhost",
    "descricao": "1) O serviço do servidor web está rodando? 2) A porta 80/443 está escutando? 3) O site responde no próprio servidor (curl localhost)? Se funciona localmente, mas não de fora — firewall (sudo ufw status), DNS do nome do site, rota. Se não funciona nem localmente — log de erros (/var/log/nginx/error.log) e verificação da configuração (sudo nginx -t).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "site não abre",
      "site fora do ar",
      "site caiu",
      "502",
      "504",
      "servidor web",
      "básico"
    ]
  },
  {
    "id": "t-ssh-cant",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "SSH não deixa entrar: verificação no servidor",
    "comando": "sudo systemctl status ssh --no-pager; sudo ss -tlnp | grep ssh; sudo tail -n 30 /var/log/auth.log",
    "descricao": "Execute pelo console da hospedagem/do hipervisor. Verifique se o serviço está rodando e escutando a porta e veja no auth.log o motivo da recusa (senha errada, root proibido, chave). Também: sudo ufw status, sudo fail2ban-client status sshd (se o seu IP não foi bloqueado).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ssh não conecta",
      "connection refused",
      "connection reset",
      "sem acesso ssh",
      "acesso negado ssh"
    ]
  },
  {
    "id": "t-fail2ban-unban",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Desbloquear um IP no fail2ban",
    "comando": "sudo fail2ban-client set sshd unbanip 203.0.113.10",
    "descricao": "Se, depois de algumas senhas erradas, o seu IP foi bloqueado, o fail2ban descarta as conexões (muitas vezes aparece como «Connection reset»). Para ver os bloqueados: sudo fail2ban-client status sshd.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "desbanir",
      "desbloquear ip",
      "fail2ban",
      "ip bloqueado",
      "unban",
      "básico"
    ]
  },
  {
    "id": "t-readonly-fs",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "O sistema de arquivos ficou «somente leitura»",
    "comando": "sudo dmesg -T | grep -iE \"error|read-only|ext4|xfs\" | tail -30",
    "descricao": "O kernel coloca a partição em read-only quando há erros no disco ou no sistema de arquivos. Veja os erros no dmesg e o estado do disco (smartctl). A correção é rodar o fsck com a partição desmontada (normalmente por um LiveCD ou no modo de recuperação). Antes, faça backup dos dados importantes.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Não rode o fsck em uma partição montada."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "read-only file system",
      "somente leitura",
      "erros de disco",
      "disco só leitura"
    ]
  },
  {
    "id": "t-dns-broken",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "DNS não funciona (os nomes não são resolvidos)",
    "comando": "resolvectl status; dig google.com; dig @8.8.8.8 google.com",
    "descricao": "Se o dig @8.8.8.8 funciona e o dig simples não, o seu servidor DNS está com defeito ou inacessível. Verifique o nameserver no /etc/resolv.conf ou nas configurações de rede (netplan/interfaces), se o servidor DNS responde (ping) e o firewall para a porta 53.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "dns não funciona",
      "temporary failure in name resolution",
      "nome não resolve",
      "sem internet dns"
    ]
  },
  {
    "id": "t-time-wrong",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Hora do servidor errada",
    "comando": "timedatectl",
    "descricao": "System clock synchronized: no — a sincronização não está funcionando. Ative: sudo timedatectl set-ntp true; informe os servidores NTP no /etc/systemd/timesyncd.conf; verifique se o servidor NTP está acessível (UDP 123). Hora errada quebra o login no domínio, os certificados e os logs.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "hora errada",
      "relógio atrasado",
      "relógio adiantado",
      "ntp",
      "horário errado"
    ]
  },
  {
    "id": "t-root-password",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Esqueceu a senha do root: recuperação (procedimento geral)",
    "comando": "# GRUB: e → na linha linux, acrescentar init=/bin/bash → Ctrl+X → mount -o remount,rw / → passwd root → exec /sbin/init",
    "descricao": "É preciso acesso físico ou o console do hipervisor. Na inicialização (boot), no menu do GRUB aperte e; no fim da linha que começa com linux, acrescente init=/bin/bash, inicie (Ctrl+X ou F10), remonte a raiz com permissão de escrita, defina a senha e reinicie. Em discos criptografados será pedida a senha da criptografia.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Faça isso só nos seus servidores. A ação fica registrada nos logs de segurança."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "esqueci a senha do root",
      "resetar senha root",
      "recuperar senha",
      "redefinir senha root"
    ]
  },
  {
    "id": "t-too-many-files",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Erro «Too many open files»",
    "comando": "ulimit -n; cat /proc/$(pidof -s nginx)/limits | grep \"open files\"",
    "descricao": "O processo não tem limite suficiente de arquivos abertos. Para um serviço do systemd, o limite é definido num override: sudo systemctl edit nome → [Service] LimitNOFILE=65535 → reiniciar o serviço.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "too many open files",
      "ulimit",
      "limite de arquivos",
      "arquivos abertos"
    ]
  },
  {
    "id": "t-kill-hung",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Processo travado: encerrar à força",
    "comando": "pkill -9 -f nome_do_processo",
    "descricao": "Primeiro tente o encerramento normal (kill PID ou pkill nome) — assim o programa consegue salvar os dados. O -9 mata na hora. Se o terminal travou — Ctrl+C; se a sessão SSH travou — aperte Enter, depois ~ e . (til, ponto).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O kill -9 não deixa o programa salvar os dados. Não use em bancos de dados sem necessidade."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "matar processo",
      "travou",
      "processo travado",
      "kill -9",
      "finalizar processo",
      "básico"
    ]
  },
  {
    "id": "t-what-changed",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "O que mudaram no servidor recentemente",
    "comando": "last -n 20; grep \" install \\| upgrade \\| remove \" /var/log/dpkg.log | tail -20; sudo find /etc -mtime -2 -type f",
    "descricao": "Quem entrou, quais pacotes foram instalados/atualizados e quais arquivos de configuração mudaram nos últimos 2 dias. Ajuda a entender a causa de uma pane repentina.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "o que mudou",
      "quem entrou",
      "o que foi atualizado",
      "histórico de alterações"
    ]
  },
  {
    "id": "t-port-busy",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Serviço acusa «Address already in use»",
    "comando": "sudo ss -tlnp | grep \":8080\"",
    "descricao": "A porta já está ocupada por outro programa. Encontre-o (ss ou lsof -i :porta) e pare-o, ou mude a porta nas configurações do serviço.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "address already in use",
      "porta ocupada",
      "porta em uso"
    ]
  },
  {
    "id": "w-nginx-reload",
    "plataforma": "linux",
    "categoria": "nginx",
    "titulo": "Aplicar novas configurações do nginx",
    "comando": "sudo nginx -t && sudo systemctl reload nginx",
    "descricao": "Primeiro verifica a configuração (deve aparecer «syntax is ok» e «test is successful»), depois recarrega sem derrubar as conexões. Se a verificação falhar, o reload não é executado e o site continua com as configurações antigas.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "aplicar configuração nginx",
      "recarregar nginx",
      "reler config",
      "básico"
    ]
  },
  {
    "id": "w-nginx-site",
    "plataforma": "linux",
    "categoria": "nginx",
    "titulo": "Ativar um site no nginx (sites-enabled)",
    "comando": "sudo ln -s /etc/nginx/sites-available/site.conf /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx",
    "descricao": "No Debian/Ubuntu as configurações dos sites ficam em sites-available e são ativadas por um link em sites-enabled. Para desativar — apague o link e faça reload.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ativar site",
      "novo site nginx",
      "virtual host nginx"
    ]
  },
  {
    "id": "w-nginx-access",
    "plataforma": "linux",
    "categoria": "nginx",
    "titulo": "Quem acessa o site (log de acesso)",
    "comando": "sudo tail -f /var/log/nginx/access.log",
    "descricao": "Cada linha é uma requisição: IP do cliente, hora, endereço da página, código de resposta (200 — ok, 404 — não encontrado, 500/502 — erro do servidor).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "log de acesso",
      "access log",
      "quem acessa",
      "acessos do site"
    ]
  },
  {
    "id": "w-apache-restart",
    "plataforma": "linux",
    "categoria": "apache",
    "titulo": "Reiniciar o Apache",
    "comando": "sudo apache2ctl configtest && sudo systemctl restart apache2",
    "descricao": "Verifica a configuração e reinicia. No CentOS/RHEL o serviço se chama httpd: sudo systemctl restart httpd. Para só reler as configurações — reload em vez de restart.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "reiniciar apache",
      "restart apache",
      "apache",
      "httpd",
      "básico"
    ]
  },
  {
    "id": "w-apache-mod",
    "plataforma": "linux",
    "categoria": "apache",
    "titulo": "Ativar um módulo do Apache",
    "comando": "sudo a2enmod rewrite && sudo systemctl reload apache2",
    "descricao": "Ativa o módulo (rewrite, ssl, headers, proxy). Para desativar — a2dismod. Lista dos ativos — apache2ctl -M.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "módulo apache",
      "mod_rewrite",
      "ativar módulo"
    ]
  },
  {
    "id": "w-apache-status",
    "plataforma": "linux",
    "categoria": "apache",
    "titulo": "O Apache está funcionando?",
    "comando": "systemctl status apache2 --no-pager",
    "descricao": "Estado do servidor web Apache. No CentOS/RHEL — systemctl status httpd.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "apache funcionando",
      "status apache",
      "apache rodando",
      "básico"
    ]
  },
  {
    "id": "w-php-version",
    "plataforma": "linux",
    "categoria": "web",
    "titulo": "Versão do PHP e do PHP-FPM",
    "comando": "php -v; systemctl list-units \"php*-fpm*\" --no-pager",
    "descricao": "Versão do PHP no console e os serviços PHP-FPM em execução (é por eles que o nginx executa o PHP).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "php",
      "versão do php",
      "php-fpm"
    ]
  },
  {
    "id": "w-cert-expire",
    "plataforma": "linux",
    "categoria": "web",
    "titulo": "Quando vence o certificado SSL do site",
    "comando": "echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -dates",
    "descricao": "notAfter — data de vencimento do certificado. Para um arquivo de certificado: openssl x509 -in cert.pem -noout -enddate.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "certificado vencendo",
      "validade do certificado",
      "ssl",
      "certificado expirado",
      "básico"
    ]
  },
  {
    "id": "w-certbot-renew",
    "plataforma": "linux",
    "categoria": "web",
    "titulo": "Renovar certificados Let’s Encrypt",
    "comando": "sudo certbot renew --dry-run",
    "descricao": "O --dry-run testa se a renovação vai funcionar, sem mudar nada. Sem ele, a renovação é feita de verdade. Normalmente a renovação é automática, pelo timer certbot.timer.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "renovar certificado",
      "letsencrypt",
      "certbot",
      "ssl grátis"
    ]
  },
  {
    "id": "db-mysql-login",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Entrar no MySQL / MariaDB",
    "comando": "sudo mysql",
    "descricao": "No Debian/Ubuntu o root entra no MySQL sem senha via sudo. Com senha — mysql -u usuário -p (a senha será pedida). Para sair — exit. Comandos SQL terminam com ponto e vírgula.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "entrar no mysql",
      "console mysql",
      "mariadb",
      "mysql",
      "básico"
    ]
  },
  {
    "id": "db-mysql-dbs",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Lista de bancos de dados do MySQL",
    "comando": "sudo mysql -e \"SHOW DATABASES;\"",
    "descricao": "Mostra os bancos de dados. Tabelas de um banco — sudo mysql -e \"SHOW TABLES;\" nome_do_banco.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "listar bancos",
      "show databases",
      "bancos mysql",
      "básico"
    ]
  },
  {
    "id": "db-mysql-create",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Criar banco de dados e usuário no MySQL",
    "comando": "sudo mysql -e \"CREATE DATABASE app CHARACTER SET utf8mb4; CREATE USER 'app'@'localhost' IDENTIFIED BY 'SENHA_FORTE'; GRANT ALL ON app.* TO 'app'@'localhost';\"",
    "descricao": "Cria o banco app e um usuário com permissões totais só nele. Coloque a sua própria senha.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "A senha digitada na linha de comando fica no histórico. É melhor executar os comandos dentro do sudo mysql."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "criar banco",
      "criar usuário mysql",
      "grant"
    ]
  },
  {
    "id": "db-mysql-restore",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Restaurar banco MySQL a partir de um dump",
    "comando": "sudo mysql app < app-2026-11-17.sql",
    "descricao": "Carrega um dump SQL no banco app já existente. Dump compactado: zcat dump.sql.gz | sudo mysql app.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Os dados do banco serão sobrescritos pelas tabelas do dump."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "restaurar banco",
      "importar dump",
      "restaurar backup mysql"
    ]
  },
  {
    "id": "db-pg-login",
    "plataforma": "linux",
    "categoria": "postgresql",
    "titulo": "Entrar no PostgreSQL",
    "comando": "sudo -u postgres psql",
    "descricao": "Entra com o usuário de sistema postgres. Úteis dentro do psql: \\l — bancos, \\c nome — conectar a um banco, \\dt — tabelas, \\du — usuários, \\q — sair.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "entrar no postgres",
      "psql",
      "postgres",
      "postgresql",
      "básico"
    ]
  },
  {
    "id": "db-pg-restore",
    "plataforma": "linux",
    "categoria": "postgresql",
    "titulo": "Restaurar banco PostgreSQL a partir de um dump",
    "comando": "sudo -u postgres pg_restore -d app app.dump",
    "descricao": "Para dump no formato custom (-Fc). Dump SQL comum: sudo -u postgres psql app < app.sql.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "restaurar banco postgres",
      "pg_restore",
      "importar dump postgres"
    ]
  },
  {
    "id": "db-redis-ping",
    "plataforma": "linux",
    "categoria": "netservices",
    "titulo": "Verificar o Redis",
    "comando": "redis-cli ping",
    "descricao": "Resposta PONG — o Redis está funcionando. redis-cli info memory — uso de memória.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "redis",
      "redis funcionando"
    ]
  },
  {
    "id": "d-run",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Iniciar um contêiner",
    "comando": "docker run -d --name web -p 8080:80 --restart unless-stopped nginx",
    "descricao": "-d — em segundo plano, --name — nome, -p 8080:80 — porta 8080 do servidor → porta 80 do contêiner, --restart unless-stopped — subir de novo depois de reiniciar. A imagem é baixada automaticamente.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "iniciar contêiner",
      "subir container",
      "docker run",
      "docker",
      "básico"
    ]
  },
  {
    "id": "d-stop",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Parar e remover um contêiner",
    "comando": "docker stop web && docker rm web",
    "descricao": "O stop para, o rm remove o contêiner (os dados dentro do contêiner se perdem; os volumes ficam). Para iniciar um contêiner parado — docker start web.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "parar contêiner",
      "remover contêiner",
      "derrubar container",
      "básico"
    ]
  },
  {
    "id": "d-pull",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Baixar / atualizar uma imagem",
    "comando": "docker pull nginx:latest",
    "descricao": "Baixa a imagem. Lista de imagens — docker images.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "imagem",
      "baixar imagem",
      "docker pull"
    ]
  },
  {
    "id": "d-compose-up",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Subir um projeto do docker compose",
    "comando": "docker compose up -d",
    "descricao": "Sobe em segundo plano todos os contêineres do docker-compose.yml (compose.yaml) do diretório atual. Parar e remover — docker compose down. Atualizar as imagens e reiniciar — docker compose pull && docker compose up -d.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "docker compose",
      "compose",
      "subir projeto",
      "básico"
    ]
  },
  {
    "id": "d-compose-logs",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Logs dos contêineres do compose",
    "comando": "docker compose logs -f --tail 100",
    "descricao": "As últimas 100 linhas de log de todos os serviços do projeto e as novas linhas à medida que aparecem (Ctrl+C — sair).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "logs dos contêineres",
      "docker compose logs",
      "ver log do container"
    ]
  },
  {
    "id": "d-shell",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Entrar no contêiner",
    "comando": "docker exec -it web sh",
    "descricao": "Abre um shell dentro do contêiner em execução (bash, se houver; senão, sh). Para sair — exit (o contêiner continua rodando).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "entrar no contêiner",
      "console do contêiner",
      "docker exec",
      "básico"
    ]
  },
  {
    "id": "d-install",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Instalar o Docker (Debian/Ubuntu)",
    "comando": "sudo apt install -y docker.io docker-compose-v2",
    "descricao": "Docker do repositório da distribuição. Para rodar o docker sem sudo: sudo usermod -aG docker $USER e faça login de novo (isso dá permissões equivalentes às do root).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Ubuntu 22.04+; no Debian o pacote do compose pode se chamar docker-compose",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "instalar docker",
      "docker.io"
    ]
  },
  {
    "id": "dev-git-clone",
    "plataforma": "linux",
    "categoria": "dev",
    "titulo": "Baixar um repositório Git",
    "comando": "git clone https://github.com/user/repo.git",
    "descricao": "Baixa o repositório num diretório novo. Para atualizar depois — git pull nesse diretório. Pacote git.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "git",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "git",
      "clonar repositório",
      "baixar repositório",
      "básico"
    ]
  },
  {
    "id": "dev-git-status",
    "plataforma": "linux",
    "categoria": "dev",
    "titulo": "O que mudou no repositório Git",
    "comando": "git status && git log --oneline -10",
    "descricao": "Arquivos alterados e os últimos 10 commits. Para desfazer as alterações locais de um arquivo — git checkout -- arquivo (git restore arquivo).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "git status",
      "alterações",
      "commits"
    ]
  },
  {
    "id": "dev-python",
    "plataforma": "linux",
    "categoria": "dev",
    "titulo": "Versão do Python e execução de script",
    "comando": "python3 --version && python3 script.py",
    "descricao": "Nos sistemas atuais o comando é python3. Os pacotes são instalados num ambiente virtual: python3 -m venv venv; . venv/bin/activate; pip install nome.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "python",
      "versão do python",
      "rodar script python",
      "básico"
    ]
  },
  {
    "id": "dev-http-server",
    "plataforma": "linux",
    "categoria": "dev",
    "titulo": "Compartilhar arquivos rapidamente por HTTP",
    "comando": "python3 -m http.server 8000",
    "descricao": "Serve o diretório atual no endereço http://servidor:8000 — prático para baixar um arquivo do servidor pelo navegador. Para parar — Ctrl+C. Não deixe rodando.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O diretório fica acessível para qualquer um que consiga se conectar à porta."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "compartilhar arquivos",
      "servidor http",
      "baixar arquivo do servidor"
    ]
  },
  {
    "id": "dev-java",
    "plataforma": "linux",
    "categoria": "dev",
    "titulo": "Versão do Java",
    "comando": "java -version",
    "descricao": "Versão do Java instalada. Para alternar entre várias versões: sudo update-alternatives --config java.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "java",
      "versão do java"
    ]
  },
  {
    "id": "dev-node",
    "plataforma": "linux",
    "categoria": "dev",
    "titulo": "Versão do Node.js e do npm",
    "comando": "node -v && npm -v",
    "descricao": "Versões do Node.js e do gerenciador de pacotes npm.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "node",
      "npm",
      "nodejs"
    ]
  },
  {
    "id": "f-ufw-enable",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Ativar o firewall UFW (sem perder o SSH)",
    "comando": "sudo ufw allow OpenSSH && sudo ufw enable",
    "descricao": "Primeiro libere o SSH, depois ative o UFW — senão o acesso remoto cai. Para conferir — sudo ufw status verbose.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Sem uma regra para o SSH, ao ativar o UFW você perde o acesso ao servidor remoto."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "ativar firewall",
      "ligar firewall",
      "ufw",
      "firewall",
      "básico"
    ]
  },
  {
    "id": "f-ufw-port",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Abrir uma porta no UFW",
    "comando": "sudo ufw allow 443/tcp",
    "descricao": "Abre a porta para todos. Só para a sua rede: sudo ufw allow from 192.168.1.0/24 to any port 22. Para fechar — sudo ufw deny 443/tcp.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "abrir porta",
      "liberar porta",
      "ufw allow",
      "básico"
    ]
  },
  {
    "id": "f-ufw-delete",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Apagar uma regra do UFW",
    "comando": "sudo ufw status numbered",
    "descricao": "Mostra as regras com números; depois apague a desejada: sudo ufw delete NÚMERO.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "apagar regra",
      "remover regra do firewall",
      "ufw delete"
    ]
  },
  {
    "id": "f-firewalld",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Abrir uma porta no firewalld (CentOS/RHEL)",
    "comando": "sudo firewall-cmd --permanent --add-port=443/tcp && sudo firewall-cmd --reload",
    "descricao": "Na família Red Hat usa-se o firewalld em vez do UFW. Lista de regras — sudo firewall-cmd --list-all.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "CentOS, RHEL, Rocky, AlmaLinux",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "firewalld",
      "firewall-cmd",
      "abrir porta centos",
      "liberar porta rhel"
    ]
  },
  {
    "id": "f-ssh-root",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Proibir o login do root por SSH",
    "comando": "sudo nano /etc/ssh/sshd_config.d/10-local.conf",
    "descricao": "Acrescente a linha PermitRootLogin no (e, se o login for por chaves, PasswordAuthentication no). Verifique: sudo sshd -t; aplique: sudo systemctl reload ssh. Antes, confirme que você consegue entrar com um usuário comum com sudo.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Não feche a sessão atual até testar o login em outra janela."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "bloquear root ssh",
      "proibir root",
      "segurança ssh",
      "permitrootlogin"
    ]
  },
  {
    "id": "v-detect",
    "plataforma": "linux",
    "categoria": "virt",
    "titulo": "É máquina virtual ou servidor físico?",
    "comando": "systemd-detect-virt",
    "descricao": "none — servidor físico; kvm, vmware, microsoft (Hyper-V), oracle, lxc — tipo de virtualização/contêiner.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "máquina virtual",
      "servidor físico",
      "hipervisor",
      "vm",
      "básico"
    ]
  },
  {
    "id": "v-virsh-list",
    "plataforma": "linux",
    "categoria": "virt",
    "titulo": "Máquinas virtuais KVM (virsh)",
    "comando": "sudo virsh list --all",
    "descricao": "Lista de VMs no host KVM/libvirt. Iniciar — virsh start nome, desligar corretamente — virsh shutdown nome, à força — virsh destroy nome.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "kvm",
      "virsh",
      "vms",
      "máquinas virtuais"
    ]
  },
  {
    "id": "v-qm-list",
    "plataforma": "linux",
    "categoria": "virt",
    "titulo": "Máquinas virtuais do Proxmox (qm, pct)",
    "comando": "sudo qm list && sudo pct list",
    "descricao": "VMs (qm) e contêineres LXC (pct) no nó do Proxmox VE. Iniciar — qm start ID, desligar — qm shutdown ID.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Proxmox VE",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "proxmox",
      "qm",
      "pct",
      "vms proxmox"
    ]
  },
  {
    "id": "m-mailq",
    "plataforma": "linux",
    "categoria": "netservices",
    "titulo": "Fila de e-mail (Postfix)",
    "comando": "mailq",
    "descricao": "Mensagens aguardando envio. Tentar enviar de novo — sudo postqueue -f. Log — /var/log/mail.log.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "e-mail",
      "fila de e-mails",
      "postfix",
      "email preso"
    ]
  },
  {
    "id": "m-samba-share",
    "plataforma": "linux",
    "categoria": "samba",
    "titulo": "Pasta compartilhada simples no Samba",
    "comando": "sudo nano /etc/samba/smb.conf",
    "descricao": "Exemplo para o fim do arquivo:\n[share]\n   path = /srv/share\n   read only = no\n   valid users = joao\nDepois: sudo smbpasswd -a joao (senha do Samba), testparm (verificação), sudo systemctl restart smbd. Pelo Windows: \\\\servidor\\share.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "pasta compartilhada",
      "compartilhamento",
      "samba",
      "acesso pelo windows",
      "smb"
    ]
  },
  {
    "id": "m-cifs-fstab",
    "plataforma": "linux",
    "categoria": "samba",
    "titulo": "Montar pasta de rede do Windows na inicialização",
    "comando": "sudo nano /etc/fstab",
    "descricao": "Linha: //fileserver/share /mnt/share cifs credentials=/root/.smbcred,uid=1000,iconv=utf8,nofail 0 0. No /root/.smbcred: username=..., password=..., domain=... (permissões 600). Para conferir — sudo mount -a.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Um erro no fstab pode impedir a inicialização (boot). Acrescente nofail e teste com mount -a."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "unidade de rede",
      "mapear compartilhamento",
      "fstab cifs",
      "montar pasta do windows"
    ]
  },
  {
    "id": "dk-usb",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Conectar pendrive ou disco novo",
    "comando": "lsblk && sudo mkdir -p /mnt/usb && sudo mount /dev/sdb1 /mnt/usb",
    "descricao": "O lsblk mostra o disco novo (por exemplo sdb, partição sdb1). Depois crie o diretório e monte a partição. Para desconectar — sudo umount /mnt/usb.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "pendrive",
      "conectar disco",
      "usb",
      "montar disco",
      "básico"
    ]
  },
  {
    "id": "dk-fstab-uuid",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Montar o disco automaticamente na inicialização",
    "comando": "sudo blkid /dev/sdb1",
    "descricao": "Descubra o UUID da partição e acrescente ao /etc/fstab a linha: UUID=xxxx /data ext4 defaults,nofail 0 2. Teste sem reiniciar: sudo mount -a (não deve dar erro).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Um erro no fstab pode impedir a inicialização (boot) do sistema. Use nofail."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "montagem automática",
      "fstab",
      "disco no boot",
      "uuid"
    ]
  },
  {
    "id": "dk-health",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "O disco está saudável? (SMART)",
    "comando": "sudo smartctl -H /dev/sda",
    "descricao": "PASSED — o disco se considera em bom estado. Detalhes — smartctl -a: atenção a Reallocated_Sector_Ct, Pending_Sector e erros de CRC. Pacote smartmontools. Em discos virtuais o SMART não está disponível.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "smartmontools",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "saúde do disco",
      "smart",
      "disco morrendo",
      "disco com defeito",
      "básico"
    ]
  },
  {
    "id": "b-prompt",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "O que significa a linha do prompt (user@host:~$)",
    "comando": "echo \"$USER@$HOSTNAME:$PWD\"",
    "descricao": "Uma linha como admin@srv01:~$ é o prompt: admin — o seu usuário, srv01 — o nome do servidor, ~ — o diretório atual (~ = pasta pessoal), $ — usuário comum, # — root (administrador). O comando é digitado depois do prompt e confirmado com Enter.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "prompt",
      "linha de comando",
      "primeiros passos",
      "como usar o terminal",
      "básico"
    ]
  },
  {
    "id": "b-help",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Ajuda de qualquer comando (--help)",
    "comando": "ls --help",
    "descricao": "Quase todo comando mostra uma ajuda curta com a opção --help (às vezes -h). É o jeito mais rápido de lembrar os parâmetros sem internet.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ls --help | less",
          "descricao": "rolar uma ajuda longa (q — sair)"
        },
        {
          "comando": "ip help",
          "descricao": "em alguns comandos a ajuda é chamada com a palavra help"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "man",
        "tldr"
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "ajuda",
      "help",
      "parâmetros do comando",
      "opções do comando",
      "básico"
    ]
  },
  {
    "id": "b-man",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Manual (man) de um comando",
    "comando": "man ls",
    "descricao": "Abre o manual completo do comando. Rolar — setas e espaço, buscar — /palavra e Enter, próxima ocorrência — n, sair — q.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "man -k disk",
          "descricao": "achar manuais que mencionam disk"
        },
        {
          "comando": "man 5 fstab",
          "descricao": "manual de um formato de arquivo (seção 5)"
        }
      ],
      "saida": "Se o man não estiver instalado (imagens mínimas): sudo apt install man-db.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "manual",
      "ajuda",
      "documentação",
      "man",
      "básico"
    ]
  },
  {
    "id": "b-clear",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Limpar a tela do terminal",
    "comando": "clear",
    "descricao": "Limpa a tela. O mesmo que o atalho Ctrl+L. O histórico de comandos não é apagado.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "limpar tela",
      "cls",
      "clear",
      "básico"
    ]
  },
  {
    "id": "b-keys",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Principais atalhos de teclado no terminal",
    "comando": "# Ctrl+C — interromper; Tab — completar; ↑ — comando anterior; Ctrl+R — buscar no histórico",
    "descricao": "Ctrl+C — interrompe o comando em execução. Tab — completa o nome do comando ou do arquivo (Tab duas vezes — mostra as opções). Setas ↑/↓ — comandos anteriores. Ctrl+R — busca no histórico de comandos. Ctrl+A / Ctrl+E — início / fim da linha. Ctrl+U — apaga a linha até o cursor. Ctrl+D — sai da sessão (como exit). Ctrl+Z — suspende o comando (para retomar — fg).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "atalhos de teclado",
      "ctrl+c",
      "tab",
      "autocompletar",
      "histórico de comandos",
      "interromper",
      "cancelar comando",
      "básico"
    ]
  },
  {
    "id": "b-history",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Histórico de comandos digitados",
    "comando": "history | tail -30",
    "descricao": "Mostra os últimos comandos com números. Repetir um comando pelo número — !número; repetir o último — !!; repetir o último com sudo — sudo !!.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "history | grep apt",
          "descricao": "achar no histórico os comandos com apt"
        },
        {
          "comando": "sudo !!",
          "descricao": "repetir o comando anterior como root"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Senhas digitadas direto na linha de comando ficam no histórico. Não coloque senhas em comandos como texto aberto."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "histórico",
      "comandos anteriores",
      "history",
      "básico"
    ]
  },
  {
    "id": "b-exit",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Sair da sessão / sair do root",
    "comando": "exit",
    "descricao": "Encerra o shell atual: se você entrou por su ou sudo -i, volta para o seu usuário; se é uma sessão SSH, fecha a conexão. O mesmo que Ctrl+D.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "sair",
      "logout",
      "fechar sessão",
      "exit",
      "básico"
    ]
  },
  {
    "id": "b-echo",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Exibir texto ou o valor de uma variável",
    "comando": "echo $PATH",
    "descricao": "O echo imprime texto. $NOME insere o valor da variável: $HOME — pasta pessoal, $PATH — onde o sistema procura os programas, $USER — nome do usuário.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "echo \"Olá\"",
          "descricao": "só um texto"
        },
        {
          "comando": "echo $HOME",
          "descricao": "pasta pessoal"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "exibir texto",
      "imprimir",
      "variável",
      "echo",
      "básico"
    ]
  },
  {
    "id": "b-which",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Onde fica um programa (which, type)",
    "comando": "which nginx",
    "descricao": "Mostra o caminho completo do programa. Se não aparecer nada, o programa não está instalado ou não está no PATH. O type mostra também os aliases e os comandos embutidos.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "type ll",
          "descricao": "se é alias, função ou programa"
        },
        {
          "comando": "whereis nginx",
          "descricao": "o programa, suas páginas de man e os fontes"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "onde está o programa",
      "caminho do programa",
      "está instalado",
      "básico"
    ]
  },
  {
    "id": "b-alias",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Apelido para um comando longo (alias)",
    "comando": "alias ll='ls -lah'",
    "descricao": "Cria um nome curto para o comando na sessão atual. Para o alias ficar salvo, acrescente a linha ao ~/.bashrc e execute source ~/.bashrc.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "alias",
          "descricao": "mostrar todos os aliases"
        },
        {
          "comando": "unalias ll",
          "descricao": "remover o alias"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "alias",
      "apelido",
      "atalho de comando",
      "básico"
    ]
  },
  {
    "id": "b-bashrc",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Reler as configurações do shell (~/.bashrc)",
    "comando": "source ~/.bashrc",
    "descricao": "Aplica as alterações do ~/.bashrc sem sair da sessão (aliases, variáveis, PATH).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "bashrc",
      "perfil",
      "aplicar configurações"
    ]
  },
  {
    "id": "b-export",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Definir uma variável de ambiente",
    "comando": "export HTTP_PROXY=http://10.0.0.1:3128",
    "descricao": "A variável definida com export fica visível para os programas iniciados a partir desse shell. Vale até o fim da sessão; para ficar permanente — no ~/.bashrc ou no /etc/environment.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "printenv | sort",
          "descricao": "todas as variáveis de ambiente"
        },
        {
          "comando": "unset HTTP_PROXY",
          "descricao": "remover a variável"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "variável de ambiente",
      "proxy",
      "export"
    ]
  },
  {
    "id": "b-pipe",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Passar a saída de um comando para outro ( | )",
    "comando": "ps aux | grep nginx",
    "descricao": "A barra vertical | (pipe) passa a saída do comando da esquerda para a entrada do comando da direita. É assim que se filtra uma saída longa: comando | grep palavra, comando | less, comando | wc -l.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "pipe",
      "barra vertical",
      "filtrar saída",
      "básico"
    ]
  },
  {
    "id": "b-redirect",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Gravar a saída em arquivo (> e >>)",
    "comando": "df -h > /tmp/disk-report.txt",
    "descricao": "> grava a saída do comando num arquivo, SUBSTITUINDO o conteúdo dele. >> acrescenta ao fim do arquivo. 2> — grava os erros. &> — grava a saída e os erros.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "echo \"linha\" >> notes.txt",
          "descricao": "acrescentar uma linha ao arquivo"
        },
        {
          "comando": "comando 2>/dev/null",
          "descricao": "esconder as mensagens de erro"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Um único > apaga o conteúdo anterior do arquivo. Para acrescentar, use >>."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "redirecionamento",
      "salvar saída",
      "gravar em arquivo",
      "básico"
    ]
  },
  {
    "id": "b-and",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Vários comandos em sequência (; && ||)",
    "comando": "sudo apt update && sudo apt upgrade",
    "descricao": "; — executa os comandos um depois do outro. && — executa o seguinte só se o anterior deu certo. || — executa o seguinte só se o anterior terminou com erro.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "vários comandos",
      "em sequência",
      "encadear comandos"
    ]
  },
  {
    "id": "b-background",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Rodar em segundo plano, jobs (&, jobs, fg)",
    "comando": "long-command &",
    "descricao": "O & no fim roda o comando em segundo plano. jobs — lista os jobs em segundo plano, fg — traz o job de volta para o primeiro plano, bg — continua em segundo plano um job suspenso (Ctrl+Z). Ao fechar o SSH, os jobs em segundo plano são encerrados — para tarefas longas use tmux ou nohup.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "segundo plano",
      "background",
      "jobs",
      "fg",
      "nohup"
    ]
  },
  {
    "id": "b-sleep",
    "plataforma": "linux",
    "categoria": "basics",
    "titulo": "Pausa (sleep)",
    "comando": "sleep 10",
    "descricao": "Espera o tempo indicado: sleep 10 — 10 segundos, sleep 5m — 5 minutos. Útil em scripts e entre comandos.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "pausa",
      "esperar",
      "aguardar"
    ]
  },
  {
    "id": "b-date",
    "plataforma": "linux",
    "categoria": "time",
    "titulo": "Data e hora atuais",
    "comando": "date",
    "descricao": "Mostra a data, a hora e o fuso horário do sistema.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "date \"+%Y-%m-%d %H:%M:%S\"",
          "descricao": "no formato que você quiser"
        },
        {
          "comando": "date -d \"yesterday\" +%F",
          "descricao": "data de ontem"
        },
        {
          "comando": "cal",
          "descricao": "calendário do mês (pacote ncal)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "data",
      "hora",
      "que horas são",
      "básico"
    ]
  },
  {
    "id": "b-timezone",
    "plataforma": "linux",
    "categoria": "time",
    "titulo": "Mudar o fuso horário",
    "comando": "sudo timedatectl set-timezone America/Sao_Paulo",
    "descricao": "Define o fuso horário do sistema. Lista de fusos: timedatectl list-timezones | grep America.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "conferir": "timedatectl",
      "relacionados": [
        "timedatectl"
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "fuso horário",
      "timezone",
      "horário de brasília"
    ]
  },
  {
    "id": "b-ntp-on",
    "plataforma": "linux",
    "categoria": "time",
    "titulo": "Ativar a sincronização de hora (NTP)",
    "comando": "sudo timedatectl set-ntp true",
    "descricao": "Ativa o systemd-timesyncd. Os servidores de hora são definidos no /etc/systemd/timesyncd.conf (NTP=10.0.0.1 10.0.0.2); depois, sudo systemctl restart systemd-timesyncd.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "conferir": "timedatectl timesync-status",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ntp",
      "sincronizar hora",
      "hora desregulando",
      "relógio errado"
    ]
  },
  {
    "id": "b-set-time",
    "plataforma": "linux",
    "categoria": "time",
    "titulo": "Acertar a hora manualmente",
    "comando": "sudo timedatectl set-time \"2026-11-17 10:30:00\"",
    "descricao": "Define a hora manualmente. Antes, desative a sincronização (sudo timedatectl set-ntp false), senão a hora será sobrescrita.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Uma mudança brusca de hora afeta os logs, o Kerberos/domínio e os certificados."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "acertar hora",
      "mudar data e hora",
      "ajustar relógio"
    ]
  },
  {
    "id": "b-locale",
    "plataforma": "linux",
    "categoria": "time",
    "titulo": "Idioma do sistema e layout do teclado (localectl)",
    "comando": "localectl status",
    "descricao": "Mostra o idioma do sistema (LANG) e o layout do teclado. Para ativar a localidade em português: sudo dpkg-reconfigure locales (marque pt_BR.UTF-8).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo localectl set-locale LANG=pt_BR.UTF-8",
          "descricao": "idioma do sistema — português do Brasil"
        },
        {
          "comando": "locale",
          "descricao": "configurações de idioma atuais"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "idioma",
      "locale",
      "localidade",
      "codificação",
      "acentos errados",
      "caracteres estranhos",
      "teclado abnt2"
    ]
  },
  {
    "id": "b-pwd",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Onde estou (diretório atual)",
    "comando": "pwd",
    "descricao": "Imprime o caminho completo do diretório atual, por exemplo /home/admin. No Linux os caminhos começam na raiz /, e o separador é a barra normal /.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "diretório atual",
      "pasta atual",
      "onde estou",
      "caminho",
      "básico"
    ]
  },
  {
    "id": "b-cd",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Entrar em um diretório (cd)",
    "comando": "cd /var/log",
    "descricao": "Muda o diretório atual. cd sem parâmetros ou cd ~ — vai para a pasta pessoal. cd .. — sobe um nível. cd - — volta ao diretório anterior. O Tab completa os nomes dos diretórios.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "cd ..",
          "descricao": "subir um nível"
        },
        {
          "comando": "cd ~",
          "descricao": "ir para a pasta pessoal"
        },
        {
          "comando": "cd -",
          "descricao": "voltar ao anterior"
        },
        {
          "comando": "cd \"/srv/My Files\"",
          "descricao": "caminho com espaços — entre aspas"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "entrar na pasta",
      "mudar de diretório",
      "abrir pasta",
      "cd",
      "básico"
    ]
  },
  {
    "id": "b-ls",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Listar os arquivos do diretório (ls)",
    "comando": "ls -l",
    "descricao": "O ls mostra o conteúdo do diretório. -l — detalhado (permissões, dono, tamanho, data), -a — com os arquivos ocultos (nomes que começam com ponto), -h — tamanhos em K/M/G, -t — mais novos primeiro, -r — em ordem inversa.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ls -lah /etc",
          "descricao": "detalhado, com ocultos, tamanhos legíveis"
        },
        {
          "comando": "ls -lt | head",
          "descricao": "os 10 alterados por último"
        },
        {
          "comando": "ls *.log",
          "descricao": "só os arquivos .log"
        }
      ],
      "saida": "Primeiro caractere da linha: d — diretório, - — arquivo, l — link. Depois vêm as permissões rwx do dono, do grupo e dos demais.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "listar arquivos",
      "conteúdo da pasta",
      "dir",
      "ls",
      "básico"
    ]
  },
  {
    "id": "b-tree-paths",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Principais diretórios do Linux",
    "comando": "ls /",
    "descricao": "/etc — configurações dos programas; /var/log — logs; /home — pastas pessoais dos usuários; /root — pasta pessoal do administrador; /tmp — arquivos temporários; /usr/bin — programas; /opt — programas de terceiros; /srv e /var/www — dados de serviços e sites; /mnt e /media — discos montados; /proc e /sys — informações do sistema (virtuais).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "estrutura de diretórios",
      "sistema de arquivos",
      "onde ficam as configurações",
      "onde ficam os logs",
      "básico"
    ]
  },
  {
    "id": "b-cat",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Mostrar o conteúdo de um arquivo (cat)",
    "comando": "cat /etc/hostname",
    "descricao": "Exibe o arquivo inteiro na tela. Para arquivos longos use o less; para o início/fim — head/tail.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "cat -n file.txt",
          "descricao": "com números de linha"
        },
        {
          "comando": "cat file1 file2 > all.txt",
          "descricao": "juntar arquivos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "ler arquivo",
      "abrir arquivo",
      "ver arquivo",
      "cat",
      "básico"
    ]
  },
  {
    "id": "b-less",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Rolar um arquivo grande (less)",
    "comando": "less /var/log/syslog",
    "descricao": "Abre o arquivo para leitura. Espaço/PageDown — descer, b — subir, g — início, G — fim, /texto — buscar, n — próxima ocorrência, F — acompanhar o que vai sendo acrescentado, q — sair.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "rolar arquivo",
      "ver arquivo",
      "página por página",
      "less",
      "básico"
    ]
  },
  {
    "id": "b-mkdir",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Criar diretório (pasta)",
    "comando": "mkdir backups",
    "descricao": "Cria um diretório. O -p cria toda a cadeia de diretórios aninhados e não reclama se o diretório já existir.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "mkdir -p /srv/data/2026/11",
          "descricao": "diretórios aninhados de uma vez"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "criar pasta",
      "nova pasta",
      "novo diretório",
      "mkdir",
      "básico"
    ]
  },
  {
    "id": "b-touch",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Criar arquivo vazio",
    "comando": "touch notes.txt",
    "descricao": "Cria um arquivo vazio (ou atualiza a data de modificação de um arquivo que já existe).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "criar arquivo",
      "novo arquivo",
      "touch",
      "básico"
    ]
  },
  {
    "id": "b-cp",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Copiar arquivo",
    "comando": "cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak",
    "descricao": "cp ORIGEM DESTINO. Antes de mexer nas configurações, faça uma cópia do arquivo — assim fica mais fácil voltar como estava.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "cp file.txt /tmp/",
          "descricao": "copiar para um diretório"
        },
        {
          "comando": "cp -i a.txt b.txt",
          "descricao": "perguntar antes de sobrescrever"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Se o arquivo de destino existir, ele será sobrescrito sem perguntar (a não ser que se use -i)."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "copiar arquivo",
      "copiar",
      "backup de arquivo",
      "cp",
      "básico"
    ]
  },
  {
    "id": "b-cp-r",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Copiar um diretório com todo o conteúdo",
    "comando": "cp -r /etc/nginx /root/nginx-backup",
    "descricao": "O -r (recursivo) copia o diretório com os arquivos de dentro. O -a faz o mesmo, mas mantém as permissões, os donos e as datas (melhor para backups).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "copiar pasta",
      "copiar diretório",
      "cp -r",
      "básico"
    ]
  },
  {
    "id": "b-mv",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Mover ou renomear",
    "comando": "mv old-name.txt new-name.txt",
    "descricao": "O mv move um arquivo ou diretório. Se o destino estiver no mesmo diretório, é uma renomeação.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "mv report.txt /srv/reports/",
          "descricao": "mover para um diretório"
        },
        {
          "comando": "mv -i a b",
          "descricao": "perguntar antes de sobrescrever"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "renomear",
      "mover",
      "rename",
      "mv",
      "básico"
    ]
  },
  {
    "id": "b-rm",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Apagar arquivo",
    "comando": "rm -i old.log",
    "descricao": "Apaga o arquivo. Não existe lixeira: o que foi apagado não volta. -i pede confirmação para cada arquivo.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "A exclusão é irreversível. Confira o caminho com ls antes de apagar."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "apagar arquivo",
      "excluir arquivo",
      "deletar arquivo",
      "rm",
      "básico"
    ]
  },
  {
    "id": "b-rm-r",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Apagar diretório com todo o conteúdo",
    "comando": "rm -r /tmp/old-folder",
    "descricao": "rm -r apaga o diretório junto com o conteúdo. Diretório vazio pode ser apagado com rmdir. rm -rf apaga sem perguntar: use só quando tiver certeza absoluta do caminho.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Nunca rode rm -rf com os caminhos /, /*, ~ ou com uma variável que possa estar vazia.",
        "A exclusão é irreversível."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "apagar pasta",
      "apagar diretório",
      "excluir pasta",
      "rmdir",
      "básico"
    ]
  },
  {
    "id": "b-find-name",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Procurar arquivo pelo nome",
    "comando": "sudo find / -name \"nginx.conf\" 2>/dev/null",
    "descricao": "Procura arquivos com esse nome no sistema inteiro. -iname ignora maiúsculas/minúsculas, * casa com quaisquer caracteres. 2>/dev/null esconde os erros \"Permission denied\" (permissão negada).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "find /var/log -name \"*.gz\"",
          "descricao": "logs compactados"
        },
        {
          "comando": "find . -iname \"*relatorio*\"",
          "descricao": "no diretório atual, sem diferenciar maiúsculas/minúsculas"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "procurar arquivo",
      "onde está o arquivo",
      "achar arquivo",
      "find",
      "básico"
    ]
  },
  {
    "id": "b-find-big",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Procurar arquivos grandes",
    "comando": "sudo find / -xdev -type f -size +500M -exec ls -lh {} \\; 2>/dev/null",
    "descricao": "Encontra arquivos maiores que 500 MB na partição raiz (-xdev não entra em outros discos). Ajuda quando o espaço acabou.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "du -sh",
        "ncdu"
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "arquivos grandes",
      "disco cheio",
      "o que está ocupando espaço",
      "básico"
    ]
  },
  {
    "id": "b-find-recent",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Procurar arquivos alterados recentemente",
    "comando": "find /etc -type f -mtime -1",
    "descricao": "Arquivos alterados nas últimas 24 horas (-mtime -1). -mmin -30 mostra os dos últimos 30 minutos. Ajuda a descobrir o que mudou.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "arquivos alterados",
      "o que mudou",
      "modificados recentemente"
    ]
  },
  {
    "id": "b-grep-file",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Procurar texto dentro de arquivo",
    "comando": "grep -i \"error\" /var/log/syslog",
    "descricao": "Mostra as linhas do arquivo em que o texto aparece. -i ignora maiúsculas/minúsculas, -n mostra o número da linha, -v mostra as linhas SEM o texto, -r procura em todos os arquivos do diretório, -c mostra só a contagem.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "grep -rn \"listen\" /etc/nginx/",
          "descricao": "em todos os arquivos do diretório"
        },
        {
          "comando": "grep -v \"^#\" file.conf | grep -v \"^$\"",
          "descricao": "arquivo de configuração sem comentários e sem linhas em branco"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "procurar texto",
      "buscar no arquivo",
      "achar linha",
      "grep",
      "básico"
    ]
  },
  {
    "id": "b-head-tail",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Início e fim do arquivo",
    "comando": "tail -n 50 /var/log/syslog",
    "descricao": "head -n 20 mostra as 20 primeiras linhas, tail -n 50 as 50 últimas. tail -f vai mostrando as linhas novas conforme aparecem (sair: Ctrl+C), bom para acompanhar um log \"ao vivo\".",
    "detalhes": {
      "exemplos": [
        {
          "comando": "tail -f /var/log/nginx/error.log",
          "descricao": "acompanhar os erros em tempo real"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "últimas linhas",
      "início do arquivo",
      "acompanhar log",
      "tail",
      "básico"
    ]
  },
  {
    "id": "b-wc",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Contar linhas, palavras, arquivos",
    "comando": "wc -l /etc/passwd",
    "descricao": "wc -l mostra o número de linhas. Com pipe: ls | wc -l mostra quantos arquivos há no diretório.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "contar",
      "quantidade de linhas",
      "wc"
    ]
  },
  {
    "id": "b-sort-uniq",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Linhas mais frequentes (sort | uniq -c)",
    "comando": "cut -d\" \" -f1 /var/log/nginx/access.log | sort | uniq -c | sort -rn | head",
    "descricao": "Truque clássico: ordenar, contar as linhas iguais e mostrar as mais frequentes. Exemplo: os IPs que mais fizeram requisições ao site.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ranking",
      "mais frequentes",
      "estatística",
      "top ips"
    ]
  },
  {
    "id": "b-zip",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Arquivo ZIP: compactar e descompactar",
    "comando": "zip -r archive.zip folder/",
    "descricao": "zip -r compacta o diretório em .zip (prático para quem usa Windows). unzip archive.zip descompacta, unzip -l mostra o conteúdo. Pacotes zip e unzip.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "unzip archive.zip -d /tmp/out",
          "descricao": "descompactar num diretório"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "zip, unzip",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "zip",
      "compactar",
      "descompactar zip",
      "zipar",
      "unzip",
      "básico"
    ]
  },
  {
    "id": "b-tar-simple",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Arquivo tar.gz: compactar e descompactar",
    "comando": "tar -czf backup.tar.gz /etc/nginx",
    "descricao": "tar -czf NOME.tar.gz ORIGEM compacta (c = criar, z = comprimir com gzip, f = nome do arquivo). tar -xzf NOME.tar.gz descompacta no diretório atual. tar -tzf mostra o conteúdo.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "tar -xzf backup.tar.gz -C /tmp/restore",
          "descricao": "descompactar no diretório indicado"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "descompactar",
      "compactar",
      "tar.gz",
      "tar",
      "extrair",
      "básico"
    ]
  },
  {
    "id": "b-ln",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Criar atalho (link simbólico)",
    "comando": "ln -s /srv/data/reports ~/reports",
    "descricao": "Cria um link, uma espécie de \"atalho\" para um arquivo ou diretório. Primeiro vem o destino (para onde o link aponta), depois o lugar onde o link será criado.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "atalho",
      "link",
      "symlink",
      "link simbólico"
    ]
  },
  {
    "id": "b-du-here",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Quanto espaço ocupa cada pasta do diretório atual",
    "comando": "du -sh * | sort -h",
    "descricao": "Tamanho de cada arquivo e diretório daqui, em ordem crescente. Bom para ir descendo pelos diretórios até achar o que ocupou o espaço.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "tamanho das pastas",
      "o que está ocupando espaço",
      "tamanho do diretório",
      "du",
      "básico"
    ]
  },
  {
    "id": "b-df",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Quanto espaço livre há nos discos",
    "comando": "df -h",
    "descricao": "Tamanho, espaço usado e livre por partição. Use% acima de 90% é hora de limpar. A partição raiz é a linha com Mounted on /.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "espaço livre",
      "espaço em disco",
      "disco cheio",
      "df",
      "básico"
    ]
  },
  {
    "id": "b-md5",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Soma de verificação (checksum) do arquivo",
    "comando": "sha256sum file.iso",
    "descricao": "Calcula a soma de verificação. Se ela bater com a publicada, o arquivo foi baixado sem corrupção. md5sum faz o mesmo para sistemas antigos.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "checksum",
      "hash",
      "conferir arquivo",
      "sha256"
    ]
  },
  {
    "id": "e-nano",
    "plataforma": "linux",
    "categoria": "editors",
    "titulo": "Editar arquivo no nano (o mais simples)",
    "comando": "sudo nano /etc/hosts",
    "descricao": "nano é um editor simples: você digita o texto como num bloco de notas. Ctrl+O e depois Enter salva. Ctrl+X sai (pergunta se quer salvar: Y = sim, N = não). Ctrl+W procura, Ctrl+K recorta a linha, Ctrl+U cola. Arquivos do sistema exigem sudo.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "editor",
      "editar arquivo",
      "alterar arquivo",
      "bloco de notas",
      "como salvar arquivo",
      "nano",
      "básico"
    ]
  },
  {
    "id": "e-nano-lines",
    "plataforma": "linux",
    "categoria": "editors",
    "titulo": "nano com números de linha",
    "comando": "nano -l /etc/ssh/sshd_config",
    "descricao": "-l mostra os números de linha. Para ir a uma linha: Ctrl+_ (Ctrl+Shift+-) e o número.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "número da linha",
      "ir para linha"
    ]
  },
  {
    "id": "e-vim",
    "plataforma": "linux",
    "categoria": "editors",
    "titulo": "Sair e salvar no vim (vi)",
    "comando": "vim /etc/hosts",
    "descricao": "O vim abre no modo de comandos. i começa a digitar texto, Esc termina a digitação. Depois: :w salva, :q sai, :wq salva e sai, :q! sai SEM salvar. /texto procura. dd apaga a linha, u desfaz.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "vim",
      "vi",
      "como sair do vim",
      "salvar no vim",
      "básico"
    ]
  },
  {
    "id": "e-editor",
    "plataforma": "linux",
    "categoria": "editors",
    "titulo": "Escolher o editor padrão",
    "comando": "sudo update-alternatives --config editor",
    "descricao": "Define o editor usado por crontab -e, visudo e outros comandos. Normalmente se escolhe o nano.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "editor padrão",
      "trocar editor"
    ]
  },
  {
    "id": "e-mc",
    "plataforma": "linux",
    "categoria": "editors",
    "titulo": "Gerenciador de arquivos Midnight Commander",
    "comando": "mc",
    "descricao": "Gerenciador de arquivos de dois painéis no terminal (como o Far/Norton Commander). F5 copia, F6 move, F8 apaga, F4 edita, F10 sai. Pacote mc.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "mc",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "gerenciador de arquivos",
      "mc",
      "far",
      "norton commander"
    ]
  },
  {
    "id": "p-reboot",
    "plataforma": "linux",
    "categoria": "power",
    "titulo": "Reiniciar o servidor",
    "comando": "sudo reboot",
    "descricao": "Reinicia o computador na hora. A conexão SSH cai; conecte de novo depois de 1 a 3 minutos.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Todos os serviços do servidor param. Avise os usuários.",
        "Se o servidor for remoto, garanta que ele volte sozinho (sem erros no /etc/fstab, com acesso ao console do provedor)."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "reiniciar servidor",
      "reiniciar computador",
      "reboot",
      "restart server",
      "básico"
    ]
  },
  {
    "id": "p-shutdown-r",
    "plataforma": "linux",
    "categoria": "power",
    "titulo": "Reinicialização agendada / cancelar",
    "comando": "sudo shutdown -r +10 \"Reinicialização programada\"",
    "descricao": "Reinicia daqui a 10 minutos e avisa os usuários. shutdown -r 23:00 reinicia no horário indicado. Para cancelar: sudo shutdown -c.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "reiniciar daqui a",
      "reinicialização agendada",
      "cancelar reboot"
    ]
  },
  {
    "id": "p-poweroff",
    "plataforma": "linux",
    "categoria": "power",
    "titulo": "Desligar o servidor",
    "comando": "sudo poweroff",
    "descricao": "Desliga o computador. Um servidor remoto só volta a ligar pelo console do provedor, por IPMI/iLO ou pelo botão.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Servidor remoto desligado não liga sozinho."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "desligar",
      "desligar servidor",
      "shutdown",
      "poweroff",
      "básico"
    ]
  },
  {
    "id": "p-last-boot",
    "plataforma": "linux",
    "categoria": "power",
    "titulo": "Quando o servidor foi ligado pela última vez",
    "comando": "uptime -s",
    "descricao": "Data e hora da última inicialização (boot). who -b faz o mesmo de outro jeito; last -x reboot mostra o histórico de reinicializações.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "último reboot",
      "quando reiniciou",
      "uptime"
    ]
  },
  {
    "id": "pk-install-simple",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Instalar programa",
    "comando": "sudo apt update && sudo apt install -y htop",
    "descricao": "Primeiro atualize a lista de pacotes (apt update), depois instale (apt install nome). Para achar o nome do pacote: apt search palavra. No CentOS/RHEL use dnf ou yum no lugar do apt.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "instalar programa",
      "instalar pacote",
      "install",
      "apt install",
      "básico"
    ]
  },
  {
    "id": "pk-remove-simple",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Remover programa",
    "comando": "sudo apt remove htop",
    "descricao": "Remove o pacote, mantendo as configurações dele. sudo apt purge remove junto com as configurações. sudo apt autoremove tira as dependências que ficaram sem uso.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "remover programa",
      "desinstalar",
      "apt remove",
      "básico"
    ]
  },
  {
    "id": "pk-update-all",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Atualizar o sistema inteiro",
    "comando": "sudo apt update && sudo apt full-upgrade",
    "descricao": "Atualiza todos os pacotes instalados. Antes de atualizar um servidor importante, faça snapshot/backup. Depois de atualizar o kernel é preciso reiniciar (confira: ls /var/run/reboot-required).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "atualizar sistema",
      "atualizações",
      "upgrade",
      "básico"
    ]
  },
  {
    "id": "pk-installed",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Se o programa está instalado e qual versão",
    "comando": "apt policy nginx",
    "descricao": "Mostra a versão instalada (Installed) e a disponível (Candidate). Installed: (none) significa que não está instalado.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "dpkg -l | grep nginx",
          "descricao": "lista dos pacotes instalados com a palavra nginx"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "está instalado",
      "versão do programa",
      "qual versão",
      "básico"
    ]
  },
  {
    "id": "pk-dnf",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Pacotes no CentOS / RHEL / Rocky (dnf, yum)",
    "comando": "sudo dnf install -y htop",
    "descricao": "Nas distribuições da família Red Hat quem instala pacotes é o dnf (nas antigas, yum): dnf install, dnf remove, dnf update, dnf search, dnf list installed.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "CentOS, RHEL, Rocky, AlmaLinux, Fedora",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "centos",
      "rhel",
      "rocky",
      "almalinux",
      "yum",
      "dnf"
    ]
  },
  {
    "id": "pk-deb-local",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Instalar arquivo .deb baixado",
    "comando": "sudo apt install ./package.deb",
    "descricao": "apt com o caminho do arquivo (o ./ é obrigatório) instala o pacote e traz as dependências.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "instalar deb",
      "arquivo deb",
      "pacote baixado"
    ]
  },
  {
    "id": "pk-snap",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Pacotes snap (Ubuntu)",
    "comando": "snap list",
    "descricao": "No Ubuntu, alguns programas são instalados via snap: snap find, sudo snap install, sudo snap remove.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Ubuntu",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "snap"
    ]
  },
  {
    "id": "s-status-simple",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Se o serviço está rodando",
    "comando": "systemctl status ssh",
    "descricao": "Active: active (running) = rodando; inactive (dead) = parado; failed = caiu com erro. Embaixo aparecem as últimas linhas do log do serviço. Para sair: q.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "serviço está rodando",
      "status do serviço",
      "verificar serviço",
      "systemctl status",
      "básico"
    ]
  },
  {
    "id": "s-restart-simple",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Reiniciar serviço",
    "comando": "sudo systemctl restart nginx",
    "descricao": "Para e inicia o serviço de novo. Normalmente necessário depois de alterar as configurações dele. Se o serviço não subir, veja systemctl status e journalctl -u nome.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "reiniciar serviço",
      "restart",
      "reiniciar daemon",
      "básico"
    ]
  },
  {
    "id": "s-autostart",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Ativar serviço na inicialização e iniciar",
    "comando": "sudo systemctl enable --now nginx",
    "descricao": "enable faz o serviço iniciar no boot do sistema, --now também inicia agora mesmo. Para desativar a inicialização automática: sudo systemctl disable nome.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "iniciar automaticamente",
      "iniciar no boot",
      "inicialização automática",
      "enable",
      "básico"
    ]
  },
  {
    "id": "s-find-unit",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Qual é o nome do serviço",
    "comando": "systemctl list-units --type=service | grep -i apache",
    "descricao": "Ajuda a achar o nome exato do serviço (apache2 no Debian/Ubuntu e httpd no CentOS, ssh ou sshd).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "nome do serviço",
      "procurar serviço",
      "listar serviços"
    ]
  },
  {
    "id": "s-why-failed",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Por que o serviço não sobe",
    "comando": "journalctl -u nginx -n 50 --no-pager",
    "descricao": "As últimas 50 linhas do log do serviço, onde geralmente aparece o motivo (erro na configuração, porta ocupada, falta de permissão). No nginx/apache confira também a configuração: nginx -t, apache2ctl configtest.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "serviço não sobe",
      "erro no serviço",
      "failed",
      "journalctl",
      "básico"
    ]
  },
  {
    "id": "n-ip-a",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Meu endereço IP (ip a)",
    "comando": "ip a",
    "descricao": "Mostra as interfaces de rede e seus endereços. Procure as linhas inet 192.168.x.x/24 da interface eth0/ens18/enp3s0. lo (127.0.0.1) é a interface interna, não mexa nela. Versão resumida: ip -br a.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "meu ip",
      "ip do servidor",
      "ifconfig",
      "endereço do servidor",
      "básico"
    ]
  },
  {
    "id": "n-gateway",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Gateway padrão",
    "comando": "ip route | grep default",
    "descricao": "A linha default via 192.168.1.1 dev eth0 mostra o gateway (roteador) pelo qual o servidor sai para outras redes e para a internet.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "gateway",
      "rota padrão",
      "roteador",
      "básico"
    ]
  },
  {
    "id": "n-ping-simple",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Verificar se um host responde (ping)",
    "comando": "ping -c 4 8.8.8.8",
    "descricao": "Envia 4 pacotes e mostra o tempo de resposta. 0% packet loss = host acessível. Sem -c o ping roda sem parar; interrompa com Ctrl+C. Um host pode não responder ao ping por causa do firewall e mesmo assim estar funcionando.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "ping",
      "testar conexão",
      "host acessível",
      "tem internet",
      "básico"
    ]
  },
  {
    "id": "n-internet",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Se há internet e se o DNS funciona",
    "comando": "ping -c 2 8.8.8.8 && ping -c 2 google.com",
    "descricao": "Se o primeiro ping passa e o segundo dá \"Temporary failure in name resolution\", há internet mas o DNS não funciona (veja /etc/resolv.conf, resolvectl status).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "sem internet",
      "testar internet",
      "dns não funciona",
      "não resolve nome",
      "básico"
    ]
  },
  {
    "id": "n-dns-servers",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Quais servidores DNS estão em uso",
    "comando": "resolvectl status | grep -i \"dns server\"",
    "descricao": "Mostra os servidores DNS. Em sistemas sem systemd-resolved: cat /etc/resolv.conf (linhas nameserver).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "servidor dns",
      "resolv.conf",
      "qual dns",
      "básico"
    ]
  },
  {
    "id": "n-port-check",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Se uma porta está aberta em outro servidor",
    "comando": "nc -zv 10.0.0.5 22",
    "descricao": "succeeded/open = porta aberta; refused = porta fechada (serviço não está rodando); timeout = o firewall está bloqueando o caminho. Sem nc dá para fazer assim: timeout 3 bash -c \"</dev/tcp/10.0.0.5/22\" && echo aberta.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "testar porta",
      "porta aberta",
      "telnet porta",
      "nc",
      "básico"
    ]
  },
  {
    "id": "n-listen-simple",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Quais portas o servidor está escutando",
    "comando": "sudo ss -tlnp",
    "descricao": "Lista as portas TCP em que o servidor espera conexões e os programas (users:((\"nginx\",...))). 0.0.0.0:80 = acessível de qualquer endereço, 127.0.0.1:3306 = só do próprio servidor.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "portas abertas",
      "qual porta está escutando",
      "quem está usando a porta",
      "ss",
      "netstat",
      "básico"
    ]
  },
  {
    "id": "n-who-port",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Qual programa está usando a porta",
    "comando": "sudo lsof -i :80",
    "descricao": "Mostra o processo que escuta ou usa a porta 80. Ajuda quando o serviço reclama \"Address already in use\".",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "porta ocupada",
      "porta em uso",
      "address already in use",
      "lsof"
    ]
  },
  {
    "id": "n-hosts",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Definir nome de host na mão (/etc/hosts)",
    "comando": "sudo nano /etc/hosts",
    "descricao": "A linha \"10.0.0.5  srv-app.local srv-app\" faz este servidor usar o endereço indicado para esse nome, sem passar pelo DNS. Vale só neste computador.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "hosts",
      "nome no lugar do ip",
      "apontar nome",
      "básico"
    ]
  },
  {
    "id": "n-static-netplan",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "IP fixo no Ubuntu (netplan)",
    "comando": "sudo nano /etc/netplan/50-cloud-init.yaml",
    "descricao": "Exemplo:\nnetwork:\n  version: 2\n  ethernets:\n    ens18:\n      addresses: [192.168.1.10/24]\n      routes: [{to: default, via: 192.168.1.1}]\n      nameservers: {addresses: [192.168.1.1, 8.8.8.8]}\nPara testar: sudo netplan try (desfaz em 120 s se a conexão cair); para aplicar: sudo netplan apply. Indentação só com espaços.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Ubuntu 18.04+",
      "avisos": [
        "Um erro na configuração de rede de um servidor remoto corta o acesso por SSH. Use netplan try."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ip fixo",
      "ip estático",
      "configurar rede",
      "netplan"
    ]
  },
  {
    "id": "n-static-debian",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "IP fixo no Debian (/etc/network/interfaces)",
    "comando": "sudo nano /etc/network/interfaces",
    "descricao": "Exemplo:\nauto ens18\niface ens18 inet static\n    address 192.168.1.10/24\n    gateway 192.168.1.1\n    dns-nameservers 192.168.1.1\nPara aplicar: sudo systemctl restart networking (ou ifdown ens18 && ifup ens18).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian (ifupdown)",
      "avisos": [
        "Em servidor remoto, um erro aqui derruba o acesso. Garanta acesso ao console."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ip fixo",
      "ip estático",
      "interfaces",
      "configurar rede debian"
    ]
  },
  {
    "id": "n-dhcp-renew",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Pegar endereço por DHCP de novo",
    "comando": "sudo dhclient -r ens18 && sudo dhclient ens18",
    "descricao": "Libera e pede o endereço de novo. Em sistemas com NetworkManager: nmcli connection up nome.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "renovar ip",
      "dhcp",
      "pegar ip"
    ]
  },
  {
    "id": "n-link-updown",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Desativar / ativar interface de rede",
    "comando": "sudo ip link set ens19 down",
    "descricao": "down desativa, up ativa. Não desative a interface pela qual você está conectado via SSH.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Desativar a interface de gerência derruba a sessão SSH."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "desativar interface",
      "derrubar interface",
      "subir interface"
    ]
  },
  {
    "id": "n-public-ip",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Endereço IP externo (público)",
    "comando": "curl -s https://ifconfig.me; echo",
    "descricao": "Mostra o endereço com que o servidor aparece na internet (precisa de acesso à internet). É diferente do ip a quando o servidor está atrás de NAT.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ip externo",
      "ip público",
      "ip válido",
      "endereço público"
    ]
  },
  {
    "id": "n-download",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Baixar arquivo por link",
    "comando": "wget https://example.com/file.zip",
    "descricao": "Baixa o arquivo no diretório atual. curl -O link faz o mesmo com o curl. -c no wget continua um download interrompido.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "baixar",
      "baixar arquivo",
      "download",
      "wget",
      "básico"
    ]
  },
  {
    "id": "sh-connect",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Conectar ao servidor por SSH",
    "comando": "ssh admin@10.0.0.5",
    "descricao": "Na primeira conexão o SSH mostra a impressão digital (fingerprint) da chave do servidor; confira e responda yes. Porta diferente de 22: ssh -p 2222 admin@10.0.0.5. Para sair: exit.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "conectar",
      "ssh",
      "acesso remoto",
      "entrar no servidor",
      "básico"
    ]
  },
  {
    "id": "sh-host-changed",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Erro \"REMOTE HOST IDENTIFICATION HAS CHANGED\"",
    "comando": "ssh-keygen -R 10.0.0.5",
    "descricao": "O SSH avisa que a chave do servidor mudou. Se o servidor foi reinstalado ou trocado, apague a chave antiga com este comando e conecte de novo. Se não foi, pode ser um ataque de interceptação: investigue antes de conectar.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Não apague a chave sem descobrir o motivo da troca."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "chave mudou",
      "host identification has changed",
      "known_hosts",
      "básico"
    ]
  },
  {
    "id": "sh-copy-dir",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Copiar arquivo do servidor para a sua máquina (scp)",
    "comando": "scp admin@10.0.0.5:/var/log/syslog ./",
    "descricao": "scp ORIGEM DESTINO. O caminho remoto se escreve usuario@servidor:/caminho. -r copia o diretório inteiro, -P 2222 usa outra porta. No Windows 10/11 o scp vem no PowerShell.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "scp report.txt admin@10.0.0.5:/tmp/",
          "descricao": "enviar arquivo para o servidor"
        },
        {
          "comando": "scp -r admin@10.0.0.5:/etc/nginx ./nginx",
          "descricao": "trazer o diretório"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "copiar para o servidor",
      "baixar do servidor",
      "transferir arquivo",
      "scp",
      "básico"
    ]
  },
  {
    "id": "sh-key-login",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Login por chave sem senha (configuração em 2 comandos)",
    "comando": "ssh-keygen -t ed25519 && ssh-copy-id admin@10.0.0.5",
    "descricao": "O primeiro comando cria o par de chaves na sua máquina (~/.ssh/id_ed25519 é a privada, .pub a pública). O segundo copia a chave pública para o servidor. Depois disso o SSH entra sem senha. Nunca passe a chave privada para ninguém.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "login sem senha",
      "chave ssh",
      "autenticação por chave",
      "ssh-copy-id",
      "básico"
    ]
  },
  {
    "id": "u-adduser",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Criar usuário (jeito simples)",
    "comando": "sudo adduser joao",
    "descricao": "Cria o usuário de forma interativa, com diretório home, e pergunta a senha. No Debian/Ubuntu é mais prático que o useradd.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "criar usuário",
      "adicionar usuário",
      "novo usuário",
      "adduser",
      "básico"
    ]
  },
  {
    "id": "u-sudo-group",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Dar permissões de administrador (sudo) ao usuário",
    "comando": "sudo usermod -aG sudo joao",
    "descricao": "Coloca o usuário no grupo sudo (no CentOS/RHEL, wheel). As permissões valem depois que o usuário entrar de novo.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Não esqueça o -a: sem ele o usuário sai de todos os outros grupos."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "permissão de administrador",
      "dar sudo",
      "tornar admin",
      "básico"
    ]
  },
  {
    "id": "u-passwd-other",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Trocar a senha de outro usuário",
    "comando": "sudo passwd joao",
    "descricao": "Define uma nova senha para o usuário (a sua própria: só passwd). A senha não aparece enquanto você digita; isso é normal.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "trocar senha",
      "resetar senha de usuário",
      "passwd",
      "básico"
    ]
  },
  {
    "id": "u-deluser",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Remover usuário",
    "comando": "sudo deluser --remove-home joao",
    "descricao": "Remove o usuário e o diretório home dele. Sem --remove-home o diretório fica.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Os arquivos do usuário serão apagados sem volta."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "remover usuário",
      "apagar usuário",
      "excluir usuário"
    ]
  },
  {
    "id": "u-lock",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Bloquear / desbloquear usuário",
    "comando": "sudo usermod -L joao",
    "descricao": "-L bloqueia o login por senha, -U desbloqueia. Para bloquear de vez (inclusive por chave): sudo usermod -s /usr/sbin/nologin joao.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "bloquear usuário",
      "desbloquear usuário",
      "desativar conta"
    ]
  },
  {
    "id": "u-list",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Lista de usuários do sistema",
    "comando": "awk -F: '$3>=1000 && $3<65000 {print $1}' /etc/passwd",
    "descricao": "Usuários comuns (não de sistema), com UID a partir de 1000. Lista completa: cat /etc/passwd.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "lista de usuários",
      "quais usuários",
      "listar usuários",
      "básico"
    ]
  },
  {
    "id": "u-sudo-i",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Virar root (administrador)",
    "comando": "sudo -i",
    "descricao": "Abre um shell como root (o prompt termina em #). Para voltar: exit. Use o root só quando precisar: um erro como root pode quebrar o sistema.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "virar root",
      "superusuário",
      "entrar como root",
      "sudo -i",
      "básico"
    ]
  },
  {
    "id": "u-chmod-x",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Tornar o script executável",
    "comando": "chmod +x script.sh",
    "descricao": "Permite rodar o arquivo como programa. Para rodar a partir do diretório atual: ./script.sh.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "rodar script",
      "executável",
      "permission denied",
      "chmod +x",
      "básico"
    ]
  },
  {
    "id": "u-chmod-num",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Permissões em números (755, 644, 600)",
    "comando": "chmod 644 /var/www/html/index.html",
    "descricao": "Os três dígitos são as permissões do dono, do grupo e de todos os demais. 4 = leitura, 2 = escrita, 1 = execução; os valores se somam. 755 para diretórios e programas, 644 para arquivos comuns, 600 para arquivos secretos (chaves, senhas). -R aplica a todos os arquivos dentro do diretório.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Não use 777: isso dá permissão de escrita para todo mundo."
      ],
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "permissões",
      "chmod",
      "permissão de arquivo",
      "rwx",
      "básico"
    ]
  },
  {
    "id": "u-chown-r",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Trocar o dono dos arquivos",
    "comando": "sudo chown -R www-data:www-data /var/www/site",
    "descricao": "Torna o usuário www-data dono do diretório e de tudo o que há dentro (-R). Formato: usuario:grupo.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "dono",
      "trocar dono",
      "chown",
      "proprietário",
      "básico"
    ]
  },
  {
    "id": "u-permission-denied",
    "plataforma": "linux",
    "categoria": "troubleshoot",
    "titulo": "Erro \"Permission denied\" (permissão negada)",
    "comando": "ls -l /caminho/do/arquivo && id",
    "descricao": "Compare o dono e as permissões do arquivo (ls -l) com o seu usuário e grupos (id). Soluções: rodar o comando com sudo; dar permissão (chmod); trocar o dono (chown); para script, chmod +x. Chaves SSH exigem permissões restritas: chmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "basico": true,
    "tags": [
      "permission denied",
      "permissão negada",
      "sem permissão",
      "acesso negado",
      "básico"
    ]
  },
  {
    "id": "df",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Espaço livre nos sistemas de arquivos",
    "comando": "df -hT -x tmpfs -x devtmpfs",
    "descricao": "Tamanho, usado, livre e percentual de ocupação por ponto de montagem. -T mostra o tipo de sistema de arquivos, -x exclui tipos.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "df -h /",
          "descricao": "só o sistema de arquivos raiz"
        },
        {
          "comando": "df -i",
          "descricao": "ocupação de inodes (muitos arquivos pequenos)"
        },
        {
          "comando": "df -P | awk 'NR>1 && $5+0>85'",
          "descricao": "sistemas de arquivos com mais de 85% ocupados"
        }
      ],
      "saida": "Com 100% de ocupação, os serviços param de gravar logs e dados. Se o df mostra o disco cheio e o du não, procure arquivos apagados que continuam abertos: lsof +L1.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "du",
        "lsblk",
        "lsof +L1"
      ],
      "documentacao": "man 1 df",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "espaço livre",
      "verificar espaço em disco",
      "verificar discos",
      "disco cheio"
    ]
  },
  {
    "id": "lsblk",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Dispositivos de bloco",
    "comando": "lsblk -f",
    "descricao": "Discos e partições em árvore; -f mostra os sistemas de arquivos, UUID e pontos de montagem.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "blkid",
        "fdisk -l"
      ],
      "documentacao": "man 8 lsblk",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "blkid",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "UUID e tipo dos sistemas de arquivos",
    "comando": "sudo blkid",
    "descricao": "UUID, rótulos e tipos dos sistemas de arquivos, necessários para o /etc/fstab.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "lsblk -f"
      ],
      "documentacao": "man 8 blkid",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "fdisk-l",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Tabelas de partição (visualização)",
    "comando": "sudo fdisk -l",
    "descricao": "Mostra discos e partições. O modo interativo fdisk /dev/sdX altera a tabela de partição.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "No fdisk interativo as alterações só são gravadas com o comando w; antes disso dá para sair com q sem alterar nada."
      ],
      "relacionados": [
        "parted -l",
        "lsblk"
      ],
      "documentacao": "man 8 fdisk",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "parted",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Particionamento de discos (parted)",
    "comando": "sudo parted -l",
    "descricao": "Visualiza (-l / print) e altera partições; suporta GPT e discos acima de 2 TB.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo parted /dev/sdb mklabel gpt",
          "descricao": "criar tabela GPT (destrói a existente!)"
        },
        {
          "comando": "sudo parted /dev/sdb mkpart primary ext4 0% 100%",
          "descricao": "partição ocupando o disco inteiro"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O parted aplica as alterações na hora, sem comando separado de gravação."
      ],
      "relacionados": [
        "fdisk",
        "growpart"
      ],
      "documentacao": "man 8 parted",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mount",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Montagem de sistemas de arquivos",
    "comando": "findmnt",
    "descricao": "findmnt mostra a árvore dos sistemas de arquivos montados com as opções. mount dispositivo diretório monta.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo mount /dev/sdb1 /mnt/data",
          "descricao": "montar partição"
        },
        {
          "comando": "sudo mount -a",
          "descricao": "montar tudo o que está no /etc/fstab (teste do fstab depois de editar)"
        },
        {
          "comando": "sudo mount -o remount,ro /mnt/data",
          "descricao": "remontar só para leitura"
        },
        {
          "comando": "findmnt -T /var/lib/mysql",
          "descricao": "em qual sistema de arquivos fica o diretório"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "umount",
        "fstab"
      ],
      "documentacao": "man 8 mount",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "umount",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Desmontagem",
    "comando": "sudo umount /mnt/data",
    "descricao": "Desmonta o sistema de arquivos. \"target is busy\" = alguém está usando o diretório (lsof +D /mnt/data ou fuser -vm).",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "lsof",
        "fuser"
      ],
      "documentacao": "man 8 umount",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "fstab",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Montagem automática (/etc/fstab)",
    "comando": "cat /etc/fstab",
    "descricao": "Formato da linha: UUID=… /ponto ext4 defaults,noatime 0 2. Use o UUID, não /dev/sdX (os nomes podem mudar).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo findmnt --verify",
          "descricao": "procurar erros no fstab"
        },
        {
          "comando": "sudo mount -a",
          "descricao": "aplicar sem reiniciar"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Um erro no fstab pode travar a inicialização (boot) em modo de emergência. Para discos não críticos, acrescente a opção nofail."
      ],
      "relacionados": [
        "blkid",
        "mount"
      ],
      "documentacao": "man 5 fstab",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mkfs",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Criar sistema de arquivos",
    "comando": "sudo mkfs.ext4 -L data /dev/sdb1",
    "descricao": "Formata a partição. Variantes: mkfs.ext4, mkfs.xfs, mkfs.vfat.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Todos os dados da partição serão destruídos. Confira três vezes o nome do dispositivo (lsblk)."
      ],
      "relacionados": [
        "lsblk",
        "blkid"
      ],
      "documentacao": "man 8 mkfs.ext4",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "critical",
    "tags": []
  },
  {
    "id": "fsck",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Verificar sistema de arquivos",
    "comando": "sudo fsck -n /dev/sdb1",
    "descricao": "Verifica e corrige o sistema de arquivos. -n só verifica, sem alterar nada. Correção só com o sistema de arquivos desmontado.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Rodar o fsck corrigindo num sistema de arquivos montado pode corromper os dados."
      ],
      "relacionados": [
        "tune2fs",
        "xfs_repair"
      ],
      "documentacao": "man 8 fsck",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "smartctl",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Saúde do disco (S.M.A.R.T.)",
    "comando": "sudo smartctl -H -A /dev/sda",
    "descricao": "Saúde do disco: -H status geral, -A atributos, -a tudo, -t short faz um autoteste curto.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo smartctl -a /dev/nvme0",
          "descricao": "disco NVMe"
        },
        {
          "comando": "sudo smartctl -t short /dev/sda",
          "descricao": "iniciar teste curto"
        },
        {
          "comando": "sudo smartctl -a -d megaraid,0 /dev/sda",
          "descricao": "disco atrás de controladora RAID MegaRAID"
        }
      ],
      "saida": "Atributos preocupantes: Reallocated_Sector_Ct, Current_Pending_Sector, Offline_Uncorrectable (valores diferentes de zero e crescendo); no NVMe, Percentage Used e Media and Data Integrity Errors.",
      "privilegios": "root (sudo)",
      "compatibilidade": "Em máquinas virtuais o SMART normalmente não está disponível.",
      "pacote": "smartmontools",
      "relacionados": [
        "dmesg",
        "badblocks"
      ],
      "documentacao": "man 8 smartctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "verificar saúde do disco",
      "smart",
      "disco com defeito",
      "hd falhando"
    ]
  },
  {
    "id": "lvm-show",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "LVM: visão geral dos volumes",
    "comando": "sudo lvs && sudo vgs && sudo pvs",
    "descricao": "pvs mostra os volumes físicos, vgs os grupos de volumes (espaço livre em VFree), lvs os volumes lógicos.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "lvm2",
      "relacionados": [
        "lvextend",
        "pvdisplay"
      ],
      "documentacao": "man 8 lvm",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "lvm",
      "volumes"
    ]
  },
  {
    "id": "lvextend",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "LVM: aumentar o volume junto com o sistema de arquivos",
    "comando": "sudo lvextend -r -L +10G /dev/vg0/data",
    "descricao": "Aumenta o volume lógico; -r já expande o sistema de arquivos (ext4, xfs).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo lvextend -r -l +100%FREE /dev/vg0/data",
          "descricao": "usar todo o espaço livre do grupo"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "lvm2",
      "conferir": "df -h",
      "relacionados": [
        "vgs",
        "resize2fs",
        "xfs_growfs"
      ],
      "documentacao": "man 8 lvextend",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "growpart",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Expandir partição depois de aumentar o disco virtual",
    "comando": "sudo growpart /dev/sda 1",
    "descricao": "Expande a partição para o espaço que sobrou (depois de aumentar o disco no hypervisor). Em seguida expanda o sistema de arquivos: resize2fs ou xfs_growfs.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo resize2fs /dev/sda1",
          "descricao": "expandir ext4"
        },
        {
          "comando": "sudo xfs_growfs /",
          "descricao": "expandir xfs (pelo ponto de montagem)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "cloud-guest-utils",
      "relacionados": [
        "lvextend",
        "lsblk"
      ],
      "documentacao": "man 1 growpart",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mdadm",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "RAID por software (mdadm)",
    "comando": "cat /proc/mdstat",
    "descricao": "Estado dos arrays RAID por software. [UU] = os dois discos funcionando, [U_] = array degradado.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo mdadm --detail /dev/md0",
          "descricao": "detalhes do array"
        },
        {
          "comando": "sudo mdadm --manage /dev/md0 --add /dev/sdc1",
          "descricao": "adicionar disco no lugar do que falhou"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "mdadm",
      "relacionados": [
        "smartctl",
        "lsblk"
      ],
      "documentacao": "man 8 mdadm",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "raid",
      "raid degradado",
      "mdadm"
    ]
  },
  {
    "id": "swap",
    "plataforma": "linux",
    "categoria": "disks",
    "titulo": "Swap: estado",
    "comando": "swapon --show",
    "descricao": "Áreas de swap ativas. Para criar um arquivo de swap: fallocate, chmod 600, mkswap, swapon e uma linha no fstab.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile",
          "descricao": "criar e ativar arquivo de swap de 2 GB"
        },
        {
          "comando": "cat /proc/sys/vm/swappiness",
          "descricao": "tendência de uso do swap (swappiness)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "free"
      ],
      "documentacao": "man 8 swapon",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dd",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Cópia byte a byte (dd)",
    "comando": "sudo dd if=/dev/sda of=/mnt/backup/sda.img bs=4M status=progress conv=fsync",
    "descricao": "Copia discos e imagens. if = origem, of = destino.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Trocar if por of destrói os dados da origem. Com of=/dev/… o aplicativo marca o comando como crítico."
      ],
      "relacionados": [
        "lsblk",
        "rsync"
      ],
      "documentacao": "man 1 dd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "apt-update",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Atualizar as listas de pacotes",
    "comando": "sudo apt update",
    "descricao": "Baixa as listas de pacotes atualizadas dos repositórios. Os pacotes em si não são atualizados. Mostra quantos pacotes podem ser atualizados.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt list --upgradable",
        "apt upgrade"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "verificar atualizações",
      "apt update"
    ]
  },
  {
    "id": "apt-upgradable",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Quais pacotes podem ser atualizados",
    "comando": "apt list --upgradable",
    "descricao": "Lista os pacotes com atualização disponível (segundo o último apt update). Não altera nada.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt update",
        "apt upgrade"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "verificar atualizações",
      "atualizações pendentes"
    ]
  },
  {
    "id": "apt-upgrade",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Atualizar os pacotes instalados",
    "comando": "sudo apt upgrade",
    "descricao": "Atualiza os pacotes sem remover os existentes. full-upgrade resolve dependências (pode remover pacotes).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo apt upgrade -s",
          "descricao": "simulação: o que será atualizado"
        },
        {
          "comando": "sudo apt full-upgrade",
          "descricao": "atualização completa (leia com atenção a lista do que será removido)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "A atualização pode reiniciar serviços (needrestart) e exigir reinicialização (arquivo /var/run/reboot-required)."
      ],
      "relacionados": [
        "apt update",
        "needrestart"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apt-install",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Instalar pacote",
    "comando": "sudo apt install htop",
    "modelo": "sudo apt install {{VALUE}}",
    "descricao": "Instala o pacote com as dependências. --no-install-recommends instala sem os pacotes recomendados.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo apt install ./package.deb",
          "descricao": "instalar .deb local com as dependências"
        },
        {
          "comando": "sudo apt install --reinstall openssh-server",
          "descricao": "reinstalar o pacote"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt search",
        "dpkg -i"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apt-remove",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Remover pacote",
    "comando": "sudo apt remove apache2",
    "descricao": "remove apaga o pacote e mantém a configuração; purge apaga junto com a configuração; autoremove tira as dependências sem uso.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo apt purge apache2",
          "descricao": "remover junto com a configuração"
        },
        {
          "comando": "sudo apt autoremove",
          "descricao": "remover dependências sem uso (confira a lista!)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O apt pode propor remover pacotes dependentes: leia a lista antes de confirmar."
      ],
      "relacionados": [
        "dpkg -r"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "apt-search",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Procurar pacote nos repositórios",
    "comando": "apt search nginx",
    "descricao": "Busca por nome e descrição. apt show mostra detalhes do pacote, apt policy as versões e de onde ele é instalado.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "apt show nginx",
          "descricao": "descrição e dependências"
        },
        {
          "comando": "apt policy nginx",
          "descricao": "versão instalada e disponíveis, prioridades dos repositórios"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt-cache"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apt-cache",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Informações do cache do APT",
    "comando": "apt-cache depends nginx",
    "descricao": "Dependências (depends), dependências reversas (rdepends), política de versões (policy).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt show"
      ],
      "documentacao": "man 8 apt-cache",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dpkg-l",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Pacotes instalados",
    "comando": "dpkg -l | grep -i ssh",
    "descricao": "Lista de pacotes do dpkg. ii = instalado, rc = removido, mas as configurações ficaram.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "dpkg-query -W -f='${Package} ${Version}\\n' openssh-server",
          "descricao": "versão do pacote"
        },
        {
          "comando": "dpkg -L openssh-server",
          "descricao": "arquivos do pacote"
        },
        {
          "comando": "dpkg -S /usr/sbin/sshd",
          "descricao": "a qual pacote pertence o arquivo"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt list --installed"
      ],
      "documentacao": "man 1 dpkg-query",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "procurar programas instalados",
      "pacotes instalados",
      "dpkg"
    ]
  },
  {
    "id": "dpkg-i",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Instalar arquivo .deb (dpkg)",
    "comando": "sudo dpkg -i package.deb",
    "descricao": "Instala um pacote local sem baixar as dependências. Se faltarem dependências: sudo apt -f install.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt install ./file.deb"
      ],
      "documentacao": "man 1 dpkg",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apt-fix",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Corrigir instalação interrompida",
    "comando": "sudo dpkg --configure -a",
    "descricao": "Termina a configuração dos pacotes depois de uma operação interrompida. Em seguida, sudo apt -f install instala as dependências que faltam.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo apt -f install",
          "descricao": "corrigir dependências"
        },
        {
          "comando": "sudo apt clean",
          "descricao": "limpar o cache de pacotes baixados"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O erro \"Could not get lock /var/lib/dpkg/lock\" costuma ser causado por um apt ou unattended-upgrades em execução: espere terminar, não apague os arquivos de lock."
      ],
      "relacionados": [
        "apt"
      ],
      "documentacao": "man 1 dpkg",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "corrigir apt",
      "apt travado",
      "dpkg interrompido",
      "could not get lock"
    ]
  },
  {
    "id": "sources",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Fontes dos repositórios",
    "comando": "grep -rhE \"^(deb|URIs|Suites)\" /etc/apt/sources.list /etc/apt/sources.list.d/ 2>/dev/null",
    "descricao": "Repositórios configurados. No Debian 12+/Ubuntu 24.04+ é usado o formato deb822 (*.sources).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt policy"
      ],
      "documentacao": "man 5 sources.list",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "repositórios apt",
      "verificar repositórios",
      "sources.list",
      "apt"
    ]
  },
  {
    "id": "apt-history",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Histórico de operações do APT",
    "comando": "less /var/log/apt/history.log",
    "descricao": "O que foi instalado ou removido pelo apt, quando e por quem.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "dpkg.log"
      ],
      "documentacao": "man 8 apt",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "unattended",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Atualizações automáticas de segurança",
    "comando": "sudo unattended-upgrade --dry-run -d",
    "descricao": "Testa o funcionamento das atualizações automáticas. Configuração: /etc/apt/apt.conf.d/50unattended-upgrades e 20auto-upgrades.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo dpkg-reconfigure -plow unattended-upgrades",
          "descricao": "ativar as atualizações automáticas"
        },
        {
          "comando": "ls /var/log/unattended-upgrades/",
          "descricao": "logs"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "unattended-upgrades",
      "relacionados": [
        "apt"
      ],
      "documentacao": "man 8 unattended-upgrade",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "reboot-required",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "É preciso reiniciar depois das atualizações?",
    "comando": "cat /var/run/reboot-required 2>/dev/null || echo \"Não é necessário reiniciar\"",
    "descricao": "O arquivo é criado depois da atualização do kernel e de bibliotecas essenciais. reboot-required.pkgs mostra quais pacotes exigem a reinicialização.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo needrestart -r l",
          "descricao": "quais serviços usam bibliotecas desatualizadas (pacote needrestart)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "needrestart"
      ],
      "documentacao": "man 8 needrestart",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apt-hold",
    "plataforma": "linux",
    "categoria": "packages",
    "titulo": "Impedir a atualização de um pacote",
    "comando": "sudo apt-mark hold docker-ce",
    "descricao": "Congela a versão do pacote. unhold — libera o congelamento, showhold — lista os congelados.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "apt policy"
      ],
      "documentacao": "man 8 apt-mark",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ip-addr",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Endereços IP das interfaces",
    "comando": "ip -br addr",
    "modelo": "ip addr show dev {{INTERFACE}}",
    "descricao": "Mostra os endereços das interfaces. -br — resumido, uma linha por interface.",
    "detalhes": {
      "sintaxe": "ip [-br] [-4|-6] addr [show [dev INTERFACE]]",
      "exemplos": [
        {
          "comando": "ip addr show dev ens18",
          "descricao": "detalhes de uma interface"
        },
        {
          "comando": "ip -4 -br addr",
          "descricao": "só IPv4"
        },
        {
          "comando": "sudo ip addr add 192.168.10.5/24 dev ens19",
          "descricao": "adicionar um endereço temporariamente (até reiniciar)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Alterações feitas com ip não sobrevivem à reinicialização. Para configuração permanente: netplan (Ubuntu), /etc/network/interfaces (Debian) ou NetworkManager."
      ],
      "relacionados": [
        "ip link",
        "ip route",
        "nmcli"
      ],
      "documentacao": "man 8 ip-address",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "interfaces de rede",
      "endereço ip",
      "ver ip",
      "placa de rede"
    ]
  },
  {
    "id": "ip-link",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Estado das interfaces de rede",
    "comando": "ip -br link",
    "modelo": "ip -s link show {{INTERFACE}}",
    "descricao": "Estado (UP/DOWN), endereço MAC e MTU das interfaces.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ip -s link show ens18",
          "descricao": "com contadores de pacotes e erros"
        },
        {
          "comando": "sudo ip link set ens19 up",
          "descricao": "subir a interface"
        },
        {
          "comando": "sudo ip link set ens19 mtu 9000",
          "descricao": "alterar o MTU"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "ip link set … down na interface pela qual você está conectado derruba a sessão SSH."
      ],
      "relacionados": [
        "ethtool",
        "ip addr"
      ],
      "documentacao": "man 8 ip-link",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "verificar interfaces de rede",
      "interface caída",
      "link de rede",
      "mtu"
    ]
  },
  {
    "id": "ip-route",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Tabela de roteamento",
    "comando": "ip route",
    "modelo": "ip route get {{IP}}",
    "descricao": "Rotas; default via … é o gateway padrão. ip route get mostra qual rota será escolhida para um endereço.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ip route get 8.8.8.8",
          "descricao": "por qual interface e gateway o tráfego vai sair"
        },
        {
          "comando": "sudo ip route add 10.20.0.0/16 via 192.168.1.1",
          "descricao": "rota estática temporária"
        },
        {
          "comando": "ip -6 route",
          "descricao": "rotas IPv6"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Remover a rota padrão num servidor remoto corta o acesso."
      ],
      "relacionados": [
        "ip rule",
        "traceroute"
      ],
      "documentacao": "man 8 ip-route",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "rotas",
      "gateway",
      "verificar rotas",
      "rota padrão"
    ]
  },
  {
    "id": "ip-neigh",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Tabela ARP (vizinhos)",
    "comando": "ip neigh",
    "descricao": "Tabela de vizinhos: IP ↔ MAC. REACHABLE/STALE — registro válido/desatualizado, FAILED — o vizinho não respondeu.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ip neigh show dev ens18",
          "descricao": "por interface"
        },
        {
          "comando": "sudo ip neigh flush dev ens18",
          "descricao": "limpar a tabela da interface"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "arp -n",
        "arping"
      ],
      "documentacao": "man 8 ip-neighbour",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "arp",
      "mac",
      "tabela arp",
      "vizinhos de rede"
    ]
  },
  {
    "id": "arp",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Tabela ARP (ferramenta legada)",
    "comando": "arp -n",
    "descricao": "Utilitário clássico para ver a tabela ARP. O substituto moderno é o ip neigh.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "net-tools",
      "relacionados": [
        "ip neigh"
      ],
      "documentacao": "man 8 arp",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ss",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Portas abertas e conexões",
    "comando": "sudo ss -tulpn",
    "descricao": "Sockets: -t TCP, -u UDP, -l em escuta, -p processo, -n sem resolver nomes. Sem sudo, os nomes dos processos de outros usuários não aparecem.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ss -tn state established",
          "descricao": "conexões TCP estabelecidas"
        },
        {
          "comando": "ss -s",
          "descricao": "estatística resumida"
        },
        {
          "comando": "sudo ss -tlnp 'sport = :443'",
          "descricao": "quem escuta na 443"
        },
        {
          "comando": "ss -tn dst 10.0.0.5",
          "descricao": "conexões para um host"
        }
      ],
      "saida": "Local Address:Port 0.0.0.0:22 — o serviço atende em todos os endereços, 127.0.0.1:… — só localmente.",
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "netstat",
        "lsof -i"
      ],
      "documentacao": "man 8 ss",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "portas",
      "verificar portas abertas",
      "conexões ativas",
      "porta em escuta",
      "quem está usando a porta"
    ]
  },
  {
    "id": "netstat",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Portas e conexões (ferramenta legada)",
    "comando": "sudo netstat -tulpn",
    "descricao": "Equivalente ao ss, do pacote net-tools. Não vem instalado por padrão nos sistemas novos.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "net-tools",
      "relacionados": [
        "ss"
      ],
      "documentacao": "man 8 netstat",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ping",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Verificar se o host está acessível",
    "comando": "ping -c 4 8.8.8.8",
    "modelo": "ping -c 4 {{HOST}}",
    "descricao": "Envia ICMP echo. -c — número de pacotes (sem ele, roda sem parar, até o Ctrl+C).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-c N",
          "descricao": "número de requisições"
        },
        {
          "nome": "-i SEG",
          "descricao": "intervalo"
        },
        {
          "nome": "-s TAMANHO",
          "descricao": "tamanho dos dados"
        },
        {
          "nome": "-M do -s 1472",
          "descricao": "teste de MTU sem fragmentação"
        },
        {
          "nome": "-I INTERFACE",
          "descricao": "a partir de uma interface específica"
        }
      ],
      "saida": "Perdas (packet loss) e tempo de resposta (rtt). Ausência de resposta nem sempre significa que o host está inacessível — o ICMP pode estar filtrado.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "mtr",
        "traceroute"
      ],
      "documentacao": "man 8 ping",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "verificar conexão de rede",
      "ping",
      "host não responde",
      "testar rede"
    ]
  },
  {
    "id": "traceroute",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Rastrear a rota",
    "comando": "traceroute -n 8.8.8.8",
    "modelo": "traceroute -n {{HOST}}",
    "descricao": "Mostra os saltos no caminho até o endereço. -n — sem DNS, -T — TCP SYN (contorna filtragem de UDP/ICMP, requer root).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "traceroute",
      "relacionados": [
        "tracepath",
        "mtr"
      ],
      "documentacao": "man 8 traceroute",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tracepath",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Rastreamento com detecção de MTU",
    "comando": "tracepath -n 8.8.8.8",
    "descricao": "Rastreamento sem privilégios de root; mostra o Path MTU.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "iputils-tracepath",
      "relacionados": [
        "traceroute"
      ],
      "documentacao": "man 8 tracepath",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mtr",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Rastreamento com perdas em cada salto",
    "comando": "mtr -rwbzc 50 8.8.8.8",
    "descricao": "Junta ping e traceroute: perdas e latência em cada trecho. -r relatório, -c número de ciclos, -w saída larga.",
    "detalhes": {
      "saida": "Perda só num salto intermediário, sem perdas nos saltos seguintes, geralmente é limitação de ICMP no roteador, e não um problema.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "mtr-tiny",
      "relacionados": [
        "ping",
        "traceroute"
      ],
      "documentacao": "man 8 mtr",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dig",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Consultas DNS",
    "comando": "dig example.com A +short",
    "modelo": "dig {{HOST}} +short",
    "descricao": "Consulta registros DNS. @servidor — pergunta a um servidor específico.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "dig @192.168.1.10 srv01.example.local +short",
          "descricao": "verificar pelo seu próprio DNS"
        },
        {
          "comando": "dig -x 192.168.1.10 +short",
          "descricao": "registro reverso (PTR)"
        },
        {
          "comando": "dig example.com MX",
          "descricao": "registros de e-mail"
        },
        {
          "comando": "dig +trace example.com",
          "descricao": "caminho completo da resolução"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "dnsutils (Debian 12+: bind9-dnsutils)",
      "relacionados": [
        "nslookup",
        "host",
        "resolvectl"
      ],
      "documentacao": "man 1 dig",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "dns",
      "verificar dns",
      "resolução de nomes",
      "registro dns"
    ]
  },
  {
    "id": "nslookup",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Consulta DNS (nslookup)",
    "comando": "nslookup example.com",
    "descricao": "Teste simples de resolução de nome. Dá para indicar o servidor como segundo argumento.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "dnsutils (bind9-dnsutils)",
      "relacionados": [
        "dig"
      ],
      "documentacao": "man 1 nslookup",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "host",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Consulta DNS (host)",
    "comando": "host example.com",
    "descricao": "Saída curta dos registros A/AAAA/MX; host IP — consulta reversa.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "bind9-host",
      "relacionados": [
        "dig"
      ],
      "documentacao": "man 1 host",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "resolvectl",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Configuração do cliente DNS (systemd-resolved)",
    "comando": "resolvectl status",
    "descricao": "Quais servidores DNS e domínios de busca são usados em cada interface. Funciona quando o systemd-resolved está em uso (padrão no Ubuntu).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "resolvectl query example.com",
          "descricao": "resolver um nome pelo resolved"
        },
        {
          "comando": "sudo resolvectl flush-caches",
          "descricao": "limpar o cache de DNS"
        },
        {
          "comando": "cat /etc/resolv.conf",
          "descricao": "para sistemas sem o resolved"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "No Debian, o systemd-resolved não vem instalado por padrão — veja o /etc/resolv.conf.",
      "relacionados": [
        "dig",
        "getent hosts"
      ],
      "documentacao": "man 1 resolvectl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tcpdump",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Captura de tráfego de rede",
    "comando": "sudo tcpdump -ni ens18 host 10.0.0.5 and port 443",
    "descricao": "Captura pacotes com filtros BPF.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-i INTERFACE",
          "descricao": "interface (any — todas)"
        },
        {
          "nome": "-n",
          "descricao": "sem resolver nomes"
        },
        {
          "nome": "-c N",
          "descricao": "parar depois de N pacotes"
        },
        {
          "nome": "-w arquivo.pcap",
          "descricao": "gravar para abrir no Wireshark"
        },
        {
          "nome": "-A",
          "descricao": "mostrar o conteúdo em ASCII"
        }
      ],
      "exemplos": [
        {
          "comando": "sudo tcpdump -ni any port 53",
          "descricao": "consultas DNS"
        },
        {
          "comando": "sudo tcpdump -ni ens18 -c 200 -w /tmp/cap.pcap",
          "descricao": "gravar 200 pacotes em arquivo"
        },
        {
          "comando": "sudo tcpdump -ni ens18 \"tcp[tcpflags] & tcp-syn != 0\"",
          "descricao": "só SYN"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "tcpdump",
      "avisos": [
        "A captura pode conter senhas e dados pessoais — guarde os arquivos pcap com cuidado."
      ],
      "relacionados": [
        "ss",
        "tshark"
      ],
      "documentacao": "man 8 tcpdump",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "curl",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Requisições HTTP e teste de serviços web",
    "comando": "curl -I https://example.com",
    "modelo": "curl -I {{VALUE}}",
    "descricao": "Cliente HTTP universal.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-I",
          "descricao": "só os cabeçalhos"
        },
        {
          "nome": "-v",
          "descricao": "detalhado (TLS, cabeçalhos)"
        },
        {
          "nome": "-k",
          "descricao": "não verificar o certificado (só para diagnóstico)"
        },
        {
          "nome": "-o arquivo / -O",
          "descricao": "salvar em arquivo"
        },
        {
          "nome": "-L",
          "descricao": "seguir redirecionamentos"
        },
        {
          "nome": "-x proxy:port",
          "descricao": "via proxy"
        },
        {
          "nome": "--resolve host:443:IP",
          "descricao": "usar um IP específico para o nome"
        }
      ],
      "exemplos": [
        {
          "comando": "curl -s -o /dev/null -w \"%{http_code} %{time_total}\\n\" https://site.local",
          "descricao": "código de resposta e tempo"
        },
        {
          "comando": "curl -v telnet://10.0.0.5:3306",
          "descricao": "verificar se a porta TCP está aberta"
        },
        {
          "comando": "curl --resolve site.com.br:443:10.0.0.7 https://site.com.br",
          "descricao": "testar um backend específico"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "wget",
        "nc"
      ],
      "documentacao": "man 1 curl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "web",
      "http",
      "testar site",
      "cabeçalhos http",
      "requisição http"
    ]
  },
  {
    "id": "wget",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Baixar arquivos",
    "comando": "wget https://example.com/file.tar.gz",
    "descricao": "Download por HTTP/HTTPS/FTP. -c — retoma o download, -O — nome do arquivo, -q — silencioso.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "curl"
      ],
      "documentacao": "man 1 wget",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nc",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Testar portas TCP/UDP (netcat)",
    "comando": "nc -zv 10.0.0.5 22",
    "modelo": "nc -zv -w 3 {{HOST}} {{PORT}}",
    "descricao": "Testa se uma porta está acessível e faz transferência simples de dados. -z — só testa, -v — detalhado, -u — UDP, -w N — tempo limite.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "nc -zv -w 3 10.0.0.5 20-25",
          "descricao": "faixa de portas"
        },
        {
          "comando": "nc -l 9000",
          "descricao": "escutar numa porta (para testar o firewall do outro lado)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "netcat-openbsd",
      "relacionados": [
        "curl telnet://",
        "nmap"
      ],
      "documentacao": "man 1 nc",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nmap",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Varredura de portas",
    "comando": "nmap -sT -p 22,80,443 10.0.0.5",
    "modelo": "nmap -sT -p {{PORT}} {{HOST}}",
    "descricao": "Scanner de portas e serviços. -sT — TCP connect (sem root), -sS — SYN (root), -sV — versões dos serviços, -Pn — sem ping.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nmap",
      "avisos": [
        "Faça varredura só nas suas redes ou com autorização do dono — a varredura pode disparar alertas nos sistemas de segurança."
      ],
      "relacionados": [
        "nc",
        "ss"
      ],
      "documentacao": "man 1 nmap",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ethtool",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Velocidade, duplex e erros da placa de rede",
    "comando": "sudo ethtool ens18",
    "modelo": "sudo ethtool {{INTERFACE}}",
    "descricao": "Parâmetros do link: velocidade, duplex, autonegociação, Link detected. -S — estatísticas do driver (erros, descartes).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo ethtool -S ens18 | grep -i -E \"err|drop|crc\"",
          "descricao": "erros na interface"
        },
        {
          "comando": "sudo ethtool -i ens18",
          "descricao": "driver e firmware"
        }
      ],
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "ethtool",
      "relacionados": [
        "ip -s link"
      ],
      "documentacao": "man 8 ethtool",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nmcli",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "NetworkManager: conexões e dispositivos",
    "comando": "nmcli device status",
    "descricao": "Gerência de rede pelo NetworkManager (desktops e alguns servidores).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "nmcli connection show",
          "descricao": "perfis de conexão"
        },
        {
          "comando": "nmcli dev show ens18",
          "descricao": "parâmetros do dispositivo"
        },
        {
          "comando": "sudo nmcli connection reload",
          "descricao": "recarregar os perfis"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Em servidores Debian costuma-se usar o ifupdown (/etc/network/interfaces); no Ubuntu Server, o netplan com systemd-networkd.",
      "pacote": "network-manager",
      "relacionados": [
        "netplan",
        "ip"
      ],
      "documentacao": "man 1 nmcli",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "netplan",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Netplan: aplicar a configuração de rede (Ubuntu)",
    "comando": "sudo netplan try",
    "descricao": "Configuração em /etc/netplan/*.yaml. try — aplica com reversão automática em 120 segundos se você não confirmar (proteção contra perder o acesso).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo netplan get",
          "descricao": "configuração atual"
        },
        {
          "comando": "sudo netplan apply",
          "descricao": "aplicar sem reversão (cuidado)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Ubuntu 18.04+. No Debian não é usado por padrão.",
      "avisos": [
        "Em servidor remoto, use netplan try, e não apply."
      ],
      "relacionados": [
        "ip addr"
      ],
      "documentacao": "man 8 netplan-try",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "interfaces",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Configuração de rede do Debian (ifupdown)",
    "comando": "cat /etc/network/interfaces",
    "descricao": "Configuração clássica da rede no Debian. Para aplicar numa interface: ifdown/ifup (pode derrubar o SSH).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo ifup ens19",
          "descricao": "subir a interface conforme a configuração"
        },
        {
          "comando": "ls /etc/network/interfaces.d/",
          "descricao": "arquivos adicionais"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ip addr"
      ],
      "documentacao": "man 5 interfaces",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ss-summary",
    "plataforma": "linux",
    "categoria": "monitoring",
    "titulo": "Resumo dos sockets",
    "comando": "ss -s",
    "descricao": "Quantas conexões TCP há em cada estado — ajuda a perceber um pico de conexões ou de TIME-WAIT.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ss -tan"
      ],
      "documentacao": "man 8 ss",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "iperf3",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Medir a largura de banda",
    "comando": "iperf3 -c 10.0.0.5 -t 10",
    "descricao": "Teste de velocidade entre dois hosts: num deles iperf3 -s, no outro iperf3 -c endereço.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "iperf3 -s",
          "descricao": "iniciar o servidor"
        },
        {
          "comando": "iperf3 -c 10.0.0.5 -R",
          "descricao": "sentido inverso"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "iperf3",
      "relacionados": [
        "ethtool"
      ],
      "documentacao": "man 1 iperf3",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "arping",
    "plataforma": "linux",
    "categoria": "network",
    "titulo": "Testar um host na camada de enlace (ARP)",
    "comando": "sudo arping -c 3 -I ens18 192.168.1.10",
    "descricao": "Envia requisições ARP — ajuda a achar IP duplicado e a testar um host que bloqueia ICMP.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "iputils-arping",
      "relacionados": [
        "ip neigh"
      ],
      "documentacao": "man 8 arping",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "openssl-sclient",
    "plataforma": "linux",
    "categoria": "web",
    "titulo": "Verificar o certificado TLS do servidor",
    "comando": "openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates",
    "descricao": "Conecta via TLS e mostra o titular (subject), o emissor e a validade do certificado.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "openssl x509 -in cert.pem -noout -text",
          "descricao": "decodificar um arquivo de certificado"
        },
        {
          "comando": "openssl x509 -in cert.pem -noout -enddate",
          "descricao": "data de vencimento"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "curl -v",
        "certbot certificates"
      ],
      "documentacao": "man 1 openssl-s_client",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "certificado",
      "ssl",
      "tls",
      "validade do certificado",
      "certificado vencido"
    ]
  },
  {
    "id": "ssh",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Conectar por SSH",
    "comando": "ssh admin@10.0.0.5",
    "modelo": "ssh {{USERNAME}}@{{HOST}}",
    "descricao": "Cliente OpenSSH.",
    "detalhes": {
      "sintaxe": "ssh [-p PORTA] [-i CHAVE] [-J JUMP] usuário@host [comando]",
      "parametros": [
        {
          "nome": "-p PORTA",
          "descricao": "porta do servidor"
        },
        {
          "nome": "-i ARQUIVO",
          "descricao": "chave privada"
        },
        {
          "nome": "-J host",
          "descricao": "por um servidor intermediário (ProxyJump)"
        },
        {
          "nome": "-L l:h:p",
          "descricao": "encaminhamento de porta local"
        },
        {
          "nome": "-v",
          "descricao": "depurar a conexão"
        },
        {
          "nome": "-o StrictHostKeyChecking=ask",
          "descricao": "opção de configuração"
        }
      ],
      "exemplos": [
        {
          "comando": "ssh -p 2222 admin@10.0.0.5",
          "descricao": "porta não padrão"
        },
        {
          "comando": "ssh admin@10.0.0.5 \"df -h\"",
          "descricao": "executar um único comando"
        },
        {
          "comando": "ssh -vvv admin@10.0.0.5",
          "descricao": "descobrir por que não conecta"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh-keygen",
        "ssh-copy-id",
        "~/.ssh/config"
      ],
      "documentacao": "man 1 ssh",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ssh",
      "acesso remoto",
      "conectar no servidor",
      "terminal remoto"
    ]
  },
  {
    "id": "ssh-keygen",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Criar chave SSH",
    "comando": "ssh-keygen -t ed25519 -C \"admin@workstation\"",
    "descricao": "Cria um par de chaves (~/.ssh/id_ed25519 e .pub). Defina uma frase secreta para a chave privada.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ssh-keygen -t rsa -b 4096",
          "descricao": "chave RSA para equipamento antigo sem suporte a ed25519"
        },
        {
          "comando": "ssh-keygen -lf ~/.ssh/id_ed25519.pub",
          "descricao": "impressão digital (fingerprint) da chave"
        },
        {
          "comando": "ssh-keygen -p -f ~/.ssh/id_ed25519",
          "descricao": "trocar a frase secreta"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh-copy-id",
        "ssh-agent"
      ],
      "documentacao": "man 1 ssh-keygen",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "chave ssh",
      "gerenciar chaves ssh",
      "gerar chave ssh",
      "par de chaves"
    ]
  },
  {
    "id": "ssh-copy-id",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Instalar a chave pública no servidor",
    "comando": "ssh-copy-id -i ~/.ssh/id_ed25519.pub admin@10.0.0.5",
    "modelo": "ssh-copy-id -i ~/.ssh/id_ed25519.pub {{USERNAME}}@{{HOST}}",
    "descricao": "Adiciona a chave ao ~/.ssh/authorized_keys no servidor e acerta as permissões.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh-keygen"
      ],
      "documentacao": "man 1 ssh-copy-id",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "known-hosts",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Trabalhar com o known_hosts",
    "comando": "ssh-keygen -F 10.0.0.5",
    "descricao": "Procura a chave do host em ~/.ssh/known_hosts (-F) e remove o registro antigo (-R) depois de reinstalar o servidor.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ssh-keygen -R 10.0.0.5",
          "descricao": "remover o registro (só se tiver certeza de que a chave mudou de forma legítima)"
        },
        {
          "comando": "ssh-keyscan -t ed25519 10.0.0.5",
          "descricao": "obter a chave do host"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O aviso “REMOTE HOST IDENTIFICATION HAS CHANGED” pode indicar um ataque man-in-the-middle. Confira a impressão digital com o servidor por outro canal."
      ],
      "relacionados": [
        "ssh-keyscan"
      ],
      "documentacao": "man 1 ssh-keygen",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "host-key-fp",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Impressões digitais das chaves do servidor SSH (no próprio servidor)",
    "comando": "for f in /etc/ssh/ssh_host_*_key.pub; do ssh-keygen -lf \"$f\"; done",
    "descricao": "Mostra as impressões digitais SHA256 das chaves do host — compare com a que o cliente exibe na primeira conexão.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "known_hosts"
      ],
      "documentacao": "man 1 ssh-keygen",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ssh-agent",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Agente SSH",
    "comando": "ssh-add -l",
    "descricao": "O agente guarda as chaves descriptografadas na memória. ssh-add adiciona uma chave, -l — lista, -D — remove todas.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "eval \"$(ssh-agent -s)\"",
          "descricao": "iniciar o agente no shell atual"
        },
        {
          "comando": "ssh-add ~/.ssh/id_ed25519",
          "descricao": "adicionar uma chave"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh -A"
      ],
      "documentacao": "man 1 ssh-add",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ssh-config",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Configuração do cliente ~/.ssh/config",
    "comando": "cat ~/.ssh/config",
    "descricao": "Apelidos de hosts, usuários, chaves, ProxyJump. Exemplo de bloco:\nHost core-sw\n  HostName 192.168.1.1\n  User admin\n  KexAlgorithms +diffie-hellman-group14-sha1",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ssh -G core-sw",
          "descricao": "parâmetros finais aplicados ao host"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh"
      ],
      "documentacao": "man 5 ssh_config",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "proxyjump",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Conectar por um servidor intermediário (ProxyJump)",
    "comando": "ssh -J admin@bastion.local admin@10.10.0.5",
    "descricao": "Conexão a um host interno passando pelo bastion. No ~/.ssh/config: ProxyJump bastion.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh -L",
        "ssh_config"
      ],
      "documentacao": "man 1 ssh",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "jump host",
      "configurar proxyjump",
      "bastion",
      "servidor de salto"
    ]
  },
  {
    "id": "ssh-tunnel",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Encaminhamento de portas via SSH",
    "comando": "ssh -N -L 8080:10.10.0.20:80 admin@bastion.local",
    "descricao": "-L — porta local → endereço remoto; -R — porta remota → endereço local; -D — proxy SOCKS; -N — sem executar comando.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "ssh -N -D 1080 admin@bastion.local",
          "descricao": "proxy SOCKS5 em localhost:1080"
        },
        {
          "comando": "ssh -N -R 2222:localhost:22 admin@public.server",
          "descricao": "túnel reverso"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "proxyjump"
      ],
      "documentacao": "man 1 ssh",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "túnel",
      "túnel ssh",
      "redirecionar porta",
      "port forwarding"
    ]
  },
  {
    "id": "sshd-test",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Verificar a configuração do sshd",
    "comando": "sudo sshd -t",
    "descricao": "Verifica a sintaxe do /etc/ssh/sshd_config. sshd -T — parâmetros finais (considerando os arquivos de sshd_config.d).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo sshd -T | grep -Ei '^(port|permitrootlogin|passwordauthentication|pubkeyauthentication) '",
          "descricao": "principais parâmetros de segurança"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl reload ssh"
      ],
      "documentacao": "man 8 sshd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "configurar sshd",
      "verificar configuração do ssh",
      "sshd_config",
      "testar ssh"
    ]
  },
  {
    "id": "sshd-config",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Configurar o servidor SSH",
    "comando": "sudo nano /etc/ssh/sshd_config.d/10-hardening.conf",
    "descricao": "Prefira colocar seus parâmetros em /etc/ssh/sshd_config.d/. Os mais comuns: PermitRootLogin no, PasswordAuthentication no, AllowUsers.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Antes do reload, rode sshd -t e não feche a sessão atual até confirmar que uma nova conexão funciona.",
        "Desativar as senhas sem ter uma chave instalada deixa você sem acesso."
      ],
      "conferir": "sudo sshd -t && sudo systemctl reload ssh",
      "relacionados": [
        "sshd -t"
      ],
      "documentacao": "man 5 sshd_config",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "scp",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Copiar arquivos por SSH (scp)",
    "comando": "scp backup.tgz admin@10.0.0.5:/srv/backup/",
    "descricao": "Cópia entre hosts. -r — diretórios, -P — porta (maiúsculo), -p — preserva datas e permissões.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "scp admin@10.0.0.5:/etc/nginx/nginx.conf .",
          "descricao": "trazer um arquivo do servidor"
        },
        {
          "comando": "scp -r -P 2222 ./site admin@10.0.0.5:/var/www/",
          "descricao": "diretório para uma porta não padrão"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "No OpenSSH 9+, o scp usa por padrão o protocolo SFTP.",
      "relacionados": [
        "rsync",
        "sftp"
      ],
      "documentacao": "man 1 scp",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sftp",
    "plataforma": "linux",
    "categoria": "ssh",
    "titulo": "Transferência interativa de arquivos (sftp)",
    "comando": "sftp admin@10.0.0.5",
    "descricao": "Comandos internos: ls, cd, get, put, mkdir, rm, lcd (diretório local), bye.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "scp",
        "rsync"
      ],
      "documentacao": "man 1 sftp",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "rsync",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Sincronizar diretórios (rsync)",
    "comando": "rsync -avh --progress /srv/data/ admin@10.0.0.6:/backup/data/",
    "descricao": "Copia só as alterações — localmente ou por SSH. A barra no fim da origem significa “o conteúdo do diretório”.",
    "detalhes": {
      "sintaxe": "rsync [OPÇÕES] ORIGEM… DESTINO",
      "parametros": [
        {
          "nome": "-a",
          "descricao": "modo arquivo (recursivo, permissões, datas, links)"
        },
        {
          "nome": "-v",
          "descricao": "detalhado"
        },
        {
          "nome": "-h",
          "descricao": "tamanhos legíveis"
        },
        {
          "nome": "-n",
          "descricao": "simulação (não altera nada)"
        },
        {
          "nome": "--delete",
          "descricao": "apagar no destino o que não existe na origem (perigoso)"
        },
        {
          "nome": "-e \"ssh -p 2222\"",
          "descricao": "opções do SSH"
        },
        {
          "nome": "--exclude",
          "descricao": "exclusões"
        },
        {
          "nome": "-z",
          "descricao": "compressão na transferência"
        }
      ],
      "exemplos": [
        {
          "comando": "rsync -avhn --delete /srv/data/ /mnt/backup/data/",
          "descricao": "ver primeiro o que será feito"
        },
        {
          "comando": "rsync -a --exclude \"*.log\" /etc/ /backup/etc/",
          "descricao": "com exclusões"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "rsync",
      "avisos": [
        "--delete com origem e destino trocados apaga dados. Sempre rode antes com -n."
      ],
      "relacionados": [
        "scp",
        "tar"
      ],
      "documentacao": "man 1 rsync",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "sincronizar diretórios",
      "backup",
      "cópia de segurança",
      "copiar pasta",
      "rsync"
    ]
  },
  {
    "id": "chmod",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Alterar permissões",
    "comando": "chmod 640 /etc/app/secret.conf",
    "descricao": "Altera as permissões: em número (r=4, w=2, x=1 para dono, grupo e outros) ou em símbolos (u+x, g-w, o=).",
    "detalhes": {
      "sintaxe": "chmod [OPÇÕES] MODO ARQUIVO…",
      "parametros": [
        {
          "nome": "755",
          "descricao": "rwxr-xr-x — diretórios, scripts"
        },
        {
          "nome": "644",
          "descricao": "rw-r--r-- — arquivos comuns"
        },
        {
          "nome": "600",
          "descricao": "rw------- — chaves, segredos"
        },
        {
          "nome": "u+x",
          "descricao": "dar ao dono permissão de execução"
        },
        {
          "nome": "-R",
          "descricao": "recursivo (perigoso)"
        }
      ],
      "exemplos": [
        {
          "comando": "chmod 600 ~/.ssh/id_ed25519",
          "descricao": "permissões corretas da chave privada"
        },
        {
          "comando": "chmod +x deploy.sh",
          "descricao": "tornar o script executável"
        },
        {
          "comando": "find /srv/site -type d -exec chmod 755 {} +",
          "descricao": "permissões só nos diretórios, sem recursão nos arquivos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "chmod -R 777 é um erro grave de segurança. Defina as permissões de diretórios e de arquivos separadamente, com find."
      ],
      "conferir": "stat -c \"%a %n\" ARQUIVO",
      "relacionados": [
        "chown",
        "umask",
        "stat"
      ],
      "documentacao": "man 1 chmod",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "permissões",
      "permissão de arquivo",
      "permissão negada",
      "chmod"
    ]
  },
  {
    "id": "chown",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Trocar dono e grupo",
    "comando": "sudo chown www-data:www-data /var/www/site -R",
    "descricao": "Altera o dono e/ou o grupo dos arquivos.",
    "detalhes": {
      "parametros": [
        {
          "nome": "DONO:GRUPO",
          "descricao": "os dois de uma vez"
        },
        {
          "nome": ":GRUPO",
          "descricao": "só o grupo"
        },
        {
          "nome": "-R",
          "descricao": "recursivo"
        },
        {
          "nome": "--reference=ARQUIVO",
          "descricao": "igual ao de outro arquivo"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Trocar o dono recursivamente em diretórios do sistema (/etc, /usr, /var) pode quebrar o sistema."
      ],
      "conferir": "ls -l",
      "relacionados": [
        "chmod",
        "chgrp"
      ],
      "documentacao": "man 1 chown",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "chgrp",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Trocar o grupo do arquivo",
    "comando": "chgrp adm /var/log/app.log",
    "descricao": "Altera o grupo dono do arquivo.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "chown"
      ],
      "documentacao": "man 1 chgrp",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "umask",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Máscara de permissões para arquivos novos",
    "comando": "umask",
    "descricao": "Mostra ou define a máscara: quais permissões são retiradas dos arquivos novos. 022 → arquivos 644, diretórios 755; 027 → 640/750.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "umask 027",
          "descricao": "para a sessão atual: arquivos novos ficam inacessíveis para os “outros”"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "chmod"
      ],
      "documentacao": "man 1 umask (comando interno do bash)",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "id",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "UID, GID e grupos do usuário",
    "comando": "id",
    "modelo": "id {{USERNAME}}",
    "descricao": "Mostra os identificadores e os grupos do usuário atual ou do usuário indicado.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "id www-data",
          "descricao": "grupos do usuário www-data"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "groups",
        "getent"
      ],
      "documentacao": "man 1 id",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "who-w",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Quem está logado agora",
    "comando": "w",
    "descricao": "w — usuários conectados, de onde, tempo ocioso e o que estão executando; who — lista resumida.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "who",
        "last"
      ],
      "documentacao": "man 1 w",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "verificar usuários",
      "usuários logados",
      "quem está conectado",
      "sessões abertas"
    ]
  },
  {
    "id": "whoami",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Usuário atual",
    "comando": "whoami",
    "descricao": "Nome do usuário efetivo (com o qual os comandos são executados).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "id"
      ],
      "documentacao": "man 1 whoami",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "last",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Histórico de logins",
    "comando": "last -n 20",
    "descricao": "Últimos logins dos usuários (de /var/log/wtmp). lastb — tentativas malsucedidas (requer root).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "No Debian 13, last e lastb vêm do pacote wtmpdb.",
      "relacionados": [
        "lastlog",
        "journalctl -u ssh"
      ],
      "documentacao": "man 1 last",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "passwd",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Trocar a senha do usuário",
    "comando": "passwd",
    "descricao": "Troca a sua senha; como root, a de qualquer usuário. -l/-u — bloquear/desbloquear o login por senha, -S — status.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo passwd joao",
          "descricao": "definir a senha do usuário"
        },
        {
          "comando": "sudo passwd -S joao",
          "descricao": "status da senha"
        },
        {
          "comando": "sudo passwd -l joao",
          "descricao": "bloquear a senha"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "chage",
        "usermod"
      ],
      "documentacao": "man 1 passwd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "chage",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Validade da senha",
    "comando": "sudo chage -l joao",
    "descricao": "Mostra e define os prazos de validade da senha e da conta.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "passwd"
      ],
      "documentacao": "man 1 chage",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "useradd",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Criar usuário",
    "comando": "sudo useradd -m -s /bin/bash -G sudo joao",
    "modelo": "sudo useradd -m -s /bin/bash {{USERNAME}}",
    "descricao": "Criação de usuário em baixo nível. No Debian/Ubuntu existe o adduser, interativo e mais amigável.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-m",
          "descricao": "criar o diretório home"
        },
        {
          "nome": "-s",
          "descricao": "shell de login"
        },
        {
          "nome": "-G",
          "descricao": "grupos adicionais"
        },
        {
          "nome": "-r",
          "descricao": "usuário de sistema"
        },
        {
          "nome": "-e AAAA-MM-DD",
          "descricao": "data de expiração da conta"
        }
      ],
      "exemplos": [
        {
          "comando": "sudo adduser joao",
          "descricao": "criação interativa (Debian/Ubuntu)"
        },
        {
          "comando": "sudo useradd -r -s /usr/sbin/nologin svc-backup",
          "descricao": "usuário de serviço sem login"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "conferir": "id joao",
      "relacionados": [
        "usermod",
        "userdel",
        "passwd"
      ],
      "documentacao": "man 8 useradd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "usermod",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Alterar usuário (grupos, bloqueio)",
    "comando": "sudo usermod -aG docker joao",
    "modelo": "sudo usermod -aG {{VALUE}} {{USERNAME}}",
    "descricao": "Altera a conta. -aG — adiciona a grupos sem remover dos atuais.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-aG GRUPOS",
          "descricao": "adicionar a grupos (sempre com -a!)"
        },
        {
          "nome": "-L / -U",
          "descricao": "bloquear / desbloquear"
        },
        {
          "nome": "-s",
          "descricao": "trocar o shell"
        },
        {
          "nome": "-e 1",
          "descricao": "desativar a conta (expirada)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "-G sem -a substitui todos os grupos adicionais do usuário (dá para perder o sudo).",
        "Os grupos novos só valem depois de um novo login."
      ],
      "conferir": "id joao",
      "relacionados": [
        "useradd",
        "gpasswd"
      ],
      "documentacao": "man 8 usermod",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "userdel",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Remover usuário",
    "comando": "sudo userdel joao",
    "descricao": "Remove a conta. -r — junto com o diretório home e a caixa de correio.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Com -r, os dados do diretório home são apagados sem volta. Faça um arquivo compactado antes.",
        "Os arquivos do usuário fora do home ficam com um UID “órfão”."
      ],
      "relacionados": [
        "deluser",
        "find / -nouser"
      ],
      "documentacao": "man 8 userdel",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "groupadd",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Criar grupo",
    "comando": "sudo groupadd backup-operators",
    "descricao": "Cria um grupo.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "groups",
        "usermod -aG"
      ],
      "documentacao": "man 8 groupadd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "groups",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Grupos do usuário",
    "comando": "groups",
    "descricao": "Grupos do usuário atual (ou do indicado).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "id"
      ],
      "documentacao": "man 1 groups",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "getent",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Registros das bases NSS (passwd, group, hosts)",
    "comando": "getent passwd joao",
    "descricao": "Consulta as bases NSS levando em conta LDAP/SSSD/AD: usuários, grupos, hosts.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "getent group sudo",
          "descricao": "membros do grupo sudo"
        },
        {
          "comando": "getent hosts example.com",
          "descricao": "resolução de nome igual à dos aplicativos"
        },
        {
          "comando": "getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1}'",
          "descricao": "usuários comuns (não de sistema)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "id",
        "cat /etc/passwd"
      ],
      "documentacao": "man 1 getent",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sudo",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Executar como root",
    "comando": "sudo -l",
    "descricao": "Executa comandos com as permissões de outro usuário (geralmente root). -l — quais comandos o usuário atual pode executar.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo -i",
          "descricao": "shell interativo de root"
        },
        {
          "comando": "sudo -u postgres psql",
          "descricao": "comando como o usuário postgres"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "visudo",
        "su"
      ],
      "documentacao": "man 8 sudo",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "visudo",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Editar o sudoers com segurança",
    "comando": "sudo visudo -c",
    "descricao": "Edita o /etc/sudoers com verificação de sintaxe. -c — só verifica. Prefira colocar suas regras em /etc/sudoers.d/.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo visudo -f /etc/sudoers.d/backup",
          "descricao": "arquivo de regras separado"
        },
        {
          "comando": "sudo visudo -c",
          "descricao": "verificar todos os arquivos sudoers"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Um erro no sudoers pode tirar seu acesso ao sudo. Mantenha uma sessão root aberta até conferir."
      ],
      "relacionados": [
        "sudo"
      ],
      "documentacao": "man 8 visudo",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "su",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "Trocar de usuário",
    "comando": "su - postgres",
    "descricao": "Passa para outro usuário. “-” — carrega o ambiente completo dele.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "sudo -i"
      ],
      "documentacao": "man 1 su",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "setfacl",
    "plataforma": "linux",
    "categoria": "perms",
    "titulo": "ACL do sistema de arquivos",
    "comando": "getfacl /srv/share",
    "descricao": "getfacl mostra e setfacl define permissões estendidas para usuários e grupos específicos.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "setfacl -m u:joao:rwx /srv/share",
          "descricao": "dar permissões a um usuário no diretório"
        },
        {
          "comando": "setfacl -d -m g:devs:rwx /srv/share",
          "descricao": "permissões padrão para arquivos novos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "acl",
      "relacionados": [
        "chmod"
      ],
      "documentacao": "man 1 setfacl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ps",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Lista de processos",
    "comando": "ps aux --sort=-%cpu | head -15",
    "descricao": "Retrato dos processos: usuário, PID, %CPU, %MEM, estado, comando.",
    "detalhes": {
      "parametros": [
        {
          "nome": "aux",
          "descricao": "todos os processos no formato BSD"
        },
        {
          "nome": "-ef",
          "descricao": "todos os processos no formato padrão, com PPID"
        },
        {
          "nome": "--sort=-%mem",
          "descricao": "ordenar por memória"
        },
        {
          "nome": "-o pid,ppid,cmd",
          "descricao": "colunas personalizadas"
        },
        {
          "nome": "-p PID",
          "descricao": "processo específico"
        }
      ],
      "exemplos": [
        {
          "comando": "ps aux --sort=-%mem | head",
          "descricao": "os que mais consomem memória"
        },
        {
          "comando": "ps -ef --forest",
          "descricao": "árvore de processos"
        },
        {
          "comando": "ps -o pid,etime,cmd -p 1234",
          "descricao": "há quanto tempo o processo está rodando"
        }
      ],
      "saida": "STAT: R — executando, S — dormindo, D — espera não interrompível (geralmente disco/NFS), Z — zumbi.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "top",
        "pgrep",
        "pstree"
      ],
      "documentacao": "man 1 ps",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "processos",
      "uso de cpu",
      "listar processos",
      "processo travado"
    ]
  },
  {
    "id": "top",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Monitorar processos em tempo real",
    "comando": "top",
    "descricao": "Tabela interativa de processos e carga. Teclas: P — por CPU, M — por memória, 1 — por núcleo, k — encerrar processo, q — sair.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "top -b -n 1 | head -20",
          "descricao": "um retrato em modo batch (para relatórios)"
        }
      ],
      "saida": "Na linha %Cpu: wa — espera de entrada/saída (valor alto indica problema nos discos), st — tempo roubado pelo hipervisor.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "htop",
        "ps",
        "vmstat"
      ],
      "documentacao": "man 1 top",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "carga",
      "cpu",
      "servidor lento",
      "uso de memória",
      "monitorar processos"
    ]
  },
  {
    "id": "htop",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Monitor de processos interativo e prático",
    "comando": "htop",
    "descricao": "Monitor colorido com árvore de processos, busca (F3), filtro (F4) e ordenação (F6).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "htop",
      "relacionados": [
        "top",
        "btop"
      ],
      "documentacao": "man 1 htop",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "kill",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Enviar sinal a um processo",
    "comando": "kill 1234",
    "descricao": "Por padrão envia SIGTERM (encerramento limpo). SIGKILL (-9) — mata na hora, sem salvar dados.",
    "detalhes": {
      "sintaxe": "kill [-SINAL] PID…",
      "parametros": [
        {
          "nome": "-15 / -TERM",
          "descricao": "encerramento limpo (padrão)"
        },
        {
          "nome": "-9 / -KILL",
          "descricao": "forçado"
        },
        {
          "nome": "-1 / -HUP",
          "descricao": "recarregar a configuração (em muitos daemons)"
        },
        {
          "nome": "-l",
          "descricao": "lista de sinais"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "kill -9 não deixa o processo fechar arquivos e transações. Use só se o TERM não resolver.",
        "Para serviços do systemd, use systemctl stop/restart."
      ],
      "relacionados": [
        "pkill",
        "systemctl"
      ],
      "documentacao": "man 1 kill",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "pkill-pgrep",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Encontrar e encerrar processos pelo nome",
    "comando": "pgrep -a nginx",
    "descricao": "pgrep mostra o PID dos processos por nome/padrão (-a — com a linha de comando); pkill envia um sinal a eles.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "pgrep -u www-data -a",
          "descricao": "processos do usuário"
        },
        {
          "comando": "pkill -HUP rsyslogd",
          "descricao": "recarregar a configuração do rsyslog"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "pkill com padrão curto pode atingir processos que não têm nada a ver. Confira antes com pgrep -a."
      ],
      "relacionados": [
        "ps",
        "kill"
      ],
      "documentacao": "man 1 pgrep",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nice-renice",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Prioridade do processo",
    "comando": "nice -n 10 tar czf /backup/etc.tgz /etc",
    "descricao": "nice roda um comando com prioridade de CPU reduzida (valor positivo); renice muda a prioridade de um processo em execução.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo renice -n 5 -p 1234",
          "descricao": "baixar a prioridade do processo"
        },
        {
          "comando": "ionice -c3 rsync -a /src /dst",
          "descricao": "prioridade baixa de entrada/saída"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ionice",
        "top"
      ],
      "documentacao": "man 1 nice",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "vmstat",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Estatísticas de memória, swap, entrada/saída e CPU",
    "comando": "vmstat 2 5",
    "descricao": "Mostra linhas de estatística a cada N segundos. A primeira linha traz as médias desde a inicialização (boot).",
    "detalhes": {
      "saida": "r — processos na fila da CPU, b — aguardando entrada/saída, si/so — swap (valores diferentes de zero indicam falta de memória), wa — espera dos discos.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "iostat",
        "free",
        "top"
      ],
      "documentacao": "man 8 vmstat",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "iostat",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Carga nos discos",
    "comando": "iostat -xz 2",
    "descricao": "Estatísticas estendidas dos discos: IOPS, latência (await), ocupação do dispositivo (%util).",
    "detalhes": {
      "saida": "%util perto de 100% e await alto — o disco está sobrecarregado.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "sysstat",
      "relacionados": [
        "iotop",
        "vmstat"
      ],
      "documentacao": "man 1 iostat",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "iotop",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Quais processos estão pesando no disco",
    "comando": "sudo iotop -o",
    "descricao": "Processos que estão fazendo entrada/saída neste momento (-o).",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "iotop",
      "relacionados": [
        "iostat"
      ],
      "documentacao": "man 8 iotop",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "lsof",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Arquivos e sockets abertos",
    "comando": "sudo lsof -i :443",
    "descricao": "Mostra quais processos abriram arquivos, diretórios e sockets.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo lsof +L1",
          "descricao": "arquivos apagados mas ainda abertos (ocupam espaço no disco)"
        },
        {
          "comando": "sudo lsof /var/log/syslog",
          "descricao": "quem está segurando o arquivo"
        },
        {
          "comando": "sudo lsof -u www-data",
          "descricao": "arquivos do usuário"
        },
        {
          "comando": "sudo lsof +D /mnt/usb",
          "descricao": "por que o diretório não desmonta"
        }
      ],
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "lsof",
      "relacionados": [
        "fuser",
        "ss"
      ],
      "documentacao": "man 8 lsof",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "fuser",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Processos que usam um arquivo ou porta",
    "comando": "sudo fuser -vm /mnt/data",
    "descricao": "Mostra o PID dos processos que usam um arquivo, sistema de arquivos ou porta. -k — encerra esses processos (perigoso).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo fuser -v 80/tcp",
          "descricao": "quem escuta na porta 80"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "lsof"
      ],
      "documentacao": "man 1 fuser",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "pstree",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Árvore de processos",
    "comando": "pstree -p",
    "descricao": "Processos em forma de árvore, com PID.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "psmisc",
      "relacionados": [
        "ps -ef --forest"
      ],
      "documentacao": "man 1 pstree",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "loadavg",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Carga média (load average)",
    "comando": "cat /proc/loadavg",
    "descricao": "Load average de 1/5/15 min, número de threads em execução/total, último PID.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "uptime",
        "nproc"
      ],
      "documentacao": "man 5 proc",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sar",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Dados históricos de carga",
    "comando": "sar -u 1 5",
    "descricao": "Coleta e mostra estatísticas (CPU, memória, rede, discos). Para ter histórico, ative a coleta: ENABLED=\"true\" em /etc/default/sysstat.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sar -r",
          "descricao": "memória de hoje"
        },
        {
          "comando": "sar -n DEV 1 3",
          "descricao": "interfaces de rede"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "sysstat",
      "relacionados": [
        "iostat",
        "vmstat"
      ],
      "documentacao": "man 1 sar",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "watch",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Executa um comando periodicamente",
    "comando": "watch -n 2 \"ss -s\"",
    "descricao": "Executa o comando a cada N segundos e mostra o resultado em tela cheia. -d destaca as mudanças.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "top"
      ],
      "documentacao": "man 1 watch",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "timeout",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Limita o tempo de execução",
    "comando": "timeout 10 curl -s http://10.0.0.5/health",
    "descricao": "Encerra o comando se ele rodar por mais tempo que o indicado. Código de retorno 124: o tempo se esgotou.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "kill"
      ],
      "documentacao": "man 1 timeout",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nohup",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Execução que não depende da sessão SSH",
    "comando": "nohup ./long-job.sh > job.log 2>&1 &",
    "descricao": "O processo continua rodando depois que o terminal é fechado. Para trabalho interativo, tmux ou screen são mais práticos.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tmux",
        "systemd-run"
      ],
      "documentacao": "man 1 nohup",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tmux",
    "plataforma": "linux",
    "categoria": "processes",
    "titulo": "Multiplexador de terminal (sessões sobrevivem à queda do SSH)",
    "comando": "tmux new -s work",
    "descricao": "Sessões, janelas e painéis dentro de uma única conexão SSH. Para desconectar: Ctrl+b d; para voltar: tmux attach -t work.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "tmux ls",
          "descricao": "lista as sessões"
        },
        {
          "comando": "tmux attach -t work",
          "descricao": "conecta à sessão"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "tmux",
      "relacionados": [
        "screen",
        "nohup"
      ],
      "documentacao": "man 1 tmux",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ufw-status",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "UFW: estado e regras",
    "comando": "sudo ufw status verbose",
    "descricao": "Mostra se o UFW está ativo, as políticas padrão e as regras. status numbered mostra as regras numeradas, para excluir pelo número.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "O UFW vem instalado no Ubuntu por padrão (mas desativado); no Debian é um pacote separado.",
      "pacote": "ufw",
      "relacionados": [
        "ufw allow",
        "nft list ruleset"
      ],
      "documentacao": "man 8 ufw",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "firewall",
      "ufw",
      "estado do firewall",
      "regras do firewall",
      "portas liberadas"
    ]
  },
  {
    "id": "ufw-allow",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "UFW: libera porta",
    "comando": "sudo ufw allow from 192.168.0.0/16 to any port 22 proto tcp",
    "modelo": "sudo ufw allow from {{IP}} to any port {{PORT}} proto tcp",
    "descricao": "Adiciona uma regra de liberação. Antes do ufw enable, libere obrigatoriamente o SSH, senão você perde o acesso.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo ufw allow 443/tcp",
          "descricao": "HTTPS para todos"
        },
        {
          "comando": "sudo ufw allow OpenSSH",
          "descricao": "pelo perfil do aplicativo"
        },
        {
          "comando": "sudo ufw delete 3",
          "descricao": "exclui a regra pelo número (veja status numbered)"
        },
        {
          "comando": "sudo ufw enable",
          "descricao": "ativa o UFW"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "ufw",
      "avisos": [
        "Alterar regras de firewall em servidor remoto pode cortar o seu acesso."
      ],
      "conferir": "sudo ufw status numbered",
      "relacionados": [
        "ufw status"
      ],
      "documentacao": "man 8 ufw",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": [
      "firewall",
      "ufw",
      "liberar porta",
      "abrir porta",
      "regras de rede"
    ]
  },
  {
    "id": "nft-list",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "nftables: regras atuais",
    "comando": "sudo nft list ruleset",
    "descricao": "Todas as tabelas, chains e regras do nftables (o firewall principal no Debian 10+). Regras permanentes: /etc/nftables.conf.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo nft list table inet filter",
          "descricao": "uma tabela"
        },
        {
          "comando": "sudo nft -c -f /etc/nftables.conf",
          "descricao": "verifica o arquivo sem aplicar"
        },
        {
          "comando": "sudo systemctl status nftables",
          "descricao": "se as regras são carregadas na inicialização (boot)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "iptables -L",
        "ufw status"
      ],
      "documentacao": "man 8 nft",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "iptables-list",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "iptables: mostra as regras",
    "comando": "sudo iptables -L -n -v --line-numbers",
    "descricao": "Regras da tabela filter com contadores. -t nat: tabela NAT. iptables-save: todas as regras em forma de comandos.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo iptables -t nat -L -n -v",
          "descricao": "regras de NAT"
        },
        {
          "comando": "sudo iptables-save > /root/iptables.$(date +%F).rules",
          "descricao": "salva as regras atuais"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Nos Debian/Ubuntu atuais, o iptables funciona sobre o nftables (iptables-nft).",
      "relacionados": [
        "nft list ruleset"
      ],
      "documentacao": "man 8 iptables",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "iptables-add",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "iptables: adiciona regra",
    "comando": "sudo iptables -I INPUT -s 192.168.0.0/16 -p tcp --dport 22 -j ACCEPT",
    "descricao": "-I insere no início da chain, -A no fim, -D remove. Sem o iptables-persistent, as regras se perdem na reinicialização.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Uma regra DROP errada para o SSH corta o acesso. Teste com reversão agendada: echo \"iptables-restore < /root/saved.rules\" | at now + 5 min."
      ],
      "relacionados": [
        "iptables-save",
        "netfilter-persistent"
      ],
      "documentacao": "man 8 iptables",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "fail2ban",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Fail2ban: endereços bloqueados",
    "comando": "sudo fail2ban-client status sshd",
    "descricao": "Estado da \"jail\" sshd: número de tentativas malsucedidas e IPs bloqueados.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo fail2ban-client status",
          "descricao": "lista as jails ativas"
        },
        {
          "comando": "sudo fail2ban-client set sshd unbanip 192.168.1.50",
          "descricao": "desbloqueia um endereço"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "No Debian 12, para ler o log do systemd, defina backend = systemd no jail.local.",
      "pacote": "fail2ban",
      "relacionados": [
        "journalctl -u ssh"
      ],
      "documentacao": "man 1 fail2ban-client",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apparmor",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "AppArmor: perfis e modos",
    "comando": "sudo aa-status",
    "descricao": "Perfis do AppArmor carregados e modos enforce/complain. As negações aparecem no log como apparmor=\"DENIED\".",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo journalctl -k | grep -i apparmor",
          "descricao": "negações do AppArmor"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "apparmor-utils (para aa-complain/aa-enforce)",
      "relacionados": [
        "dmesg"
      ],
      "documentacao": "man 8 aa-status",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sudo-log",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Quem executou o quê via sudo",
    "comando": "sudo journalctl _COMM=sudo --since \"7 days ago\" --no-pager",
    "descricao": "Log dos comandos executados via sudo.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "last",
        "auth.log"
      ],
      "documentacao": "man 8 sudo",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "users-audit",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Usuários com UID 0 e com shell de login",
    "comando": "awk -F: '$3==0 || $7 !~ /(nologin|false)$/ {print $1, $3, $7}' /etc/passwd",
    "descricao": "Auditoria: contas com privilégios de root (UID 0) e todos que podem entrar no shell.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "getent passwd",
        "last"
      ],
      "documentacao": "man 5 passwd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "auditoria de usuários",
      "verificar usuários",
      "uid 0",
      "root",
      "shell de login"
    ]
  },
  {
    "id": "listening-audit",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Serviços escutando em todos os endereços",
    "comando": "sudo ss -tulpn | grep -vE '127\\.0\\.0\\.1|\\[::1\\]'",
    "descricao": "Portas acessíveis de fora (não só em localhost): candidatas a fechar no firewall.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ss"
      ],
      "documentacao": "man 8 ss",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "portas abertas",
      "verificar portas abertas",
      "auditoria de portas",
      "ss"
    ]
  },
  {
    "id": "authorized-keys",
    "plataforma": "linux",
    "categoria": "firewall",
    "titulo": "Chaves de acesso dos usuários",
    "comando": "sudo find /home /root -name authorized_keys -exec sh -c 'echo \"== $1\"; cat \"$1\"' _ {} \\;",
    "descricao": "Todos os authorized_keys do servidor: para conferir quem tem acesso por chave.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ssh-keygen -lf"
      ],
      "documentacao": "man 8 sshd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "crontab-l",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Tarefas do cron do usuário",
    "comando": "crontab -l",
    "descricao": "Tarefas do usuário atual. sudo crontab -l -u NOME: de outro usuário. Tarefas do sistema: /etc/crontab e /etc/cron.d/.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo crontab -l -u www-data",
          "descricao": "tarefas do usuário www-data"
        },
        {
          "comando": "ls /etc/cron.d /etc/cron.daily",
          "descricao": "tarefas do sistema"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "crontab -e",
        "systemctl list-timers"
      ],
      "documentacao": "man 1 crontab",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "cron",
      "crontab",
      "agendamento de tarefas",
      "tarefas agendadas"
    ]
  },
  {
    "id": "crontab-e",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Edita as tarefas do cron",
    "comando": "crontab -e",
    "descricao": "Formato: minuto hora dia mês dia_da_semana comando. Exemplo: 30 2 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "O cron roda com ambiente mínimo (PATH, variáveis): use caminhos completos. crontab -r apaga todas as tarefas sem pedir confirmação."
      ],
      "relacionados": [
        "crontab -l",
        "journalctl -u cron"
      ],
      "documentacao": "man 5 crontab",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "cron-log",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Log das execuções do cron",
    "comando": "journalctl -u cron --since today --no-pager",
    "descricao": "Quando e quais tarefas do cron foram executadas.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "crontab -l"
      ],
      "documentacao": "man 8 cron",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "at",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Execução única em horário marcado",
    "comando": "echo \"systemctl restart app\" | sudo at 03:00",
    "descricao": "Executa uma única vez. atq: fila; atrm N: remove a tarefa.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "echo \"/root/restore-fw.sh\" | sudo at now + 10 minutes",
          "descricao": "seguro: reverte o firewall em 10 minutos"
        },
        {
          "comando": "atq",
          "descricao": "fila de tarefas"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "at",
      "relacionados": [
        "systemd-run",
        "cron"
      ],
      "documentacao": "man 1 at",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemd-timer-unit",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Cria um timer do systemd",
    "comando": "systemctl cat logrotate.timer",
    "descricao": "Timer = unit .service (o que fazer) + .timer (quando). Exemplo de [Timer]: OnCalendar=*-*-* 02:30:00, Persistent=true. Para ativar: systemctl enable --now nome.timer.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl list-timers"
      ],
      "documentacao": "man 5 systemd.timer",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bash-shebang",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Esqueleto de script robusto",
    "comando": "head -5 /usr/local/bin/backup.sh",
    "descricao": "Início recomendado do script:\n#!/usr/bin/env bash\nset -euo pipefail\n-e: sai ao primeiro erro; -u: erro com variável não definida; -o pipefail: erro em qualquer etapa do pipeline.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "bash -n script.sh",
          "descricao": "verifica a sintaxe sem executar"
        },
        {
          "comando": "bash -x script.sh",
          "descricao": "executa com rastreamento dos comandos"
        },
        {
          "comando": "shellcheck script.sh",
          "descricao": "análise estática (pacote shellcheck)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "shellcheck"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bash-vars",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Variáveis e substituições",
    "comando": "echo \"${HOSTNAME} $(date +%F)\"",
    "descricao": "VAR=valor (sem espaços em volta do =), \"$VAR\" sempre entre aspas, $(comando) substitui pela saída do comando, ${VAR:-padrão}.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "TS=$(date +%Y%m%d-%H%M); echo \"$TS\"",
          "descricao": "carimbo de data/hora para nomes de arquivo"
        },
        {
          "comando": "echo \"${DIR:?variável DIR não definida}\"",
          "descricao": "erro se a variável estiver vazia"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "env",
        "export"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bash-if",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Condições",
    "comando": "if [ -f /etc/nginx/nginx.conf ]; then echo \"existe\"; else echo \"não existe\"; fi",
    "descricao": "Testes: -f arquivo, -d diretório, -z string vazia, -n não vazia, = igualdade de strings, -eq/-lt/-gt números. [[ … ]]: variante estendida do bash.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "[[ $(df --output=pcent / | tail -1 | tr -d \" %\") -gt 90 ]] && echo \"Pouco espaço\"",
          "descricao": "verifica a ocupação do disco"
        },
        {
          "comando": "systemctl is-active --quiet nginx || systemctl restart nginx",
          "descricao": "reinicia se o serviço não estiver ativo"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "test"
      ],
      "documentacao": "man 1 test",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bash-loops",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Laços",
    "comando": "for h in 10.0.0.5 10.0.0.6; do ping -c1 -W1 \"$h\" >/dev/null && echo \"$h up\" || echo \"$h down\"; done",
    "descricao": "for … in …; do …; done: percorre uma lista; while read -r line; do …; done < arquivo: percorre as linhas de um arquivo.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "while read -r ip; do nc -zv -w2 \"$ip\" 22; done < hosts.txt",
          "descricao": "verifica a porta 22 numa lista de endereços"
        },
        {
          "comando": "for f in /var/log/*.log; do echo \"$f: $(wc -l < \"$f\")\"; done",
          "descricao": "número de linhas nos logs"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "xargs"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bash-redirect",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Redirecionamento de saída e pipelines",
    "comando": "command > out.log 2>&1",
    "descricao": "> grava no arquivo (sobrescreve), >> acrescenta, 2> fluxo de erros, 2>&1 erros para o mesmo destino, | passa a saída para o próximo comando, < entrada a partir de arquivo.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "./script.sh >> /var/log/script.log 2>&1",
          "descricao": "acrescenta saída e erros ao log"
        },
        {
          "comando": "cmd 2>/dev/null",
          "descricao": "esconde os erros"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tee"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "pipeline",
      "pipe",
      "redirecionamento de saída",
      "stderr",
      "stdout"
    ]
  },
  {
    "id": "bash-exit",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Código de saída do comando",
    "comando": "echo $?",
    "descricao": "$?: código de saída do último comando: 0 é sucesso, qualquer outro valor é erro. && executa em caso de sucesso, || em caso de erro.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "grep -q \"^PermitRootLogin no\" /etc/ssh/sshd_config && echo OK || echo \"Verifique a configuração\"",
          "descricao": "verificação com exibição do resultado"
        },
        {
          "comando": "set -o pipefail",
          "descricao": "considera os erros dentro do pipeline"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "test"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "exit code",
      "código de saída",
      "código de retorno",
      "$?"
    ]
  },
  {
    "id": "bash-functions",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Funções e log em scripts",
    "comando": "log() { echo \"$(date \"+%F %T\") $*\" | tee -a /var/log/myscript.log; }",
    "descricao": "Declaração da função e chamada: log \"Início do backup\". local VAR: variável local da função.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "logger"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bash-trap",
    "plataforma": "linux",
    "categoria": "bash",
    "titulo": "Limpeza na saída (trap)",
    "comando": "trap 'rm -f \"$TMP\"' EXIT",
    "descricao": "Executa um comando quando o script termina (inclusive por erro ou Ctrl+C): útil para apagar arquivos temporários e arquivos de lock.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "TMP=$(mktemp); trap 'rm -f \"$TMP\"' EXIT",
          "descricao": "arquivo temporário com remoção garantida"
        },
        {
          "comando": "exec 9>/run/lock/backup.lock; flock -n 9 || exit 1",
          "descricao": "proteção contra execução em paralelo"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "mktemp",
        "flock"
      ],
      "documentacao": "man 1 bash",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tar-create",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Compacta um diretório (tar.gz)",
    "comando": "sudo tar -czpf /backup/etc-$(date +%F).tar.gz /etc",
    "descricao": "Cria um arquivo compactado: -c cria, -z gzip, -J xz, -p preserva as permissões, -f nome do arquivo, -v modo detalhado.",
    "detalhes": {
      "sintaxe": "tar -c[z|J]f ARQUIVO_TAR ARQUIVOS…",
      "parametros": [
        {
          "nome": "-c",
          "descricao": "cria o arquivo tar"
        },
        {
          "nome": "-z / -J",
          "descricao": "compressão gzip / xz"
        },
        {
          "nome": "-p",
          "descricao": "preserva as permissões"
        },
        {
          "nome": "--exclude=PADRÃO",
          "descricao": "exclui"
        },
        {
          "nome": "-C DIRETÓRIO",
          "descricao": "entra no diretório antes de compactar"
        }
      ],
      "exemplos": [
        {
          "comando": "tar -czf site.tgz -C /var/www site",
          "descricao": "arquivo sem o caminho completo"
        },
        {
          "comando": "sudo tar -cJf /backup/srv.tar.xz --exclude=\"*.log\" /srv",
          "descricao": "xz com exclusões"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tar -x",
        "rsync"
      ],
      "documentacao": "man 1 tar",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "tar",
      "tar.gz",
      "compactar diretório",
      "compactar pasta",
      "backup"
    ]
  },
  {
    "id": "tar-list",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Mostra o conteúdo de um arquivo tar",
    "comando": "tar -tzvf backup.tar.gz | head",
    "descricao": "Lista os arquivos dentro do tar sem extrair: confirma que o arquivo pode ser lido.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tar -x"
      ],
      "documentacao": "man 1 tar",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tar-extract",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Extrai arquivo tar / restaura arquivos",
    "comando": "tar -xzf backup.tar.gz -C /tmp/restore",
    "descricao": "-x extrai, -C para onde. Dá para extrair um único arquivo, indicando o caminho dentro do tar.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "tar -xzf etc-2024-05-01.tar.gz -C /tmp/restore etc/nginx/nginx.conf",
          "descricao": "restaura um arquivo num diretório temporário"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Extrair em / sobrescreve os arquivos existentes. Extraia primeiro num diretório temporário e compare."
      ],
      "relacionados": [
        "tar -t"
      ],
      "documentacao": "man 1 tar",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "restaurar arquivos",
      "restaurar backup",
      "descompactar",
      "extrair tar"
    ]
  },
  {
    "id": "gzip",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Compressão gzip",
    "comando": "gzip -k big.log",
    "descricao": "Comprime o arquivo (por padrão, troca o original pelo .gz; -k mantém o original). gunzip/zcat: descompacta/lê.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "zcat access.log.2.gz | grep 404",
          "descricao": "busca em log comprimido"
        },
        {
          "comando": "gzip -t file.gz",
          "descricao": "verifica a integridade"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "xz",
        "tar"
      ],
      "documentacao": "man 1 gzip",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "xz",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Compressão xz (mais forte que o gzip)",
    "comando": "xz -T0 -k dump.sql",
    "descricao": "Compressão melhor, à custa de tempo. -T0: todos os núcleos, -d: descompacta, -9: compressão máxima.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "gzip",
        "zstd"
      ],
      "documentacao": "man 1 xz",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "backup-config-dirs",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Backup da configuração do servidor",
    "comando": "sudo tar -czpf /root/config-$(hostname)-$(date +%F).tgz /etc /var/spool/cron /usr/local/bin",
    "descricao": "Conjunto típico para restaurar a configuração: /etc, tarefas do cron, scripts próprios. Mais a lista de pacotes: dpkg --get-selections > packages.list.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "dpkg --get-selections > /root/packages-$(date +%F).list",
          "descricao": "lista de pacotes instalados"
        },
        {
          "comando": "scp /root/config-*.tgz backup@10.0.0.6:/backup/",
          "descricao": "leva a cópia para outro servidor"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tar",
        "rsync"
      ],
      "documentacao": "man 1 tar",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sha256sum",
    "plataforma": "linux",
    "categoria": "backup",
    "titulo": "Somas de verificação (checksums)",
    "comando": "sha256sum backup.tar.gz > backup.tar.gz.sha256",
    "descricao": "Calcula o SHA-256. Para conferir: sha256sum -c arquivo.sha256.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sha256sum -c backup.tar.gz.sha256",
          "descricao": "verifica a integridade depois da cópia"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "md5sum"
      ],
      "documentacao": "man 1 sha256sum",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-ps",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Contêineres",
    "comando": "docker ps -a",
    "descricao": "Lista os contêineres: -a inclui os parados. Status: Up = rodando, Exited (código) = encerrado.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "docker ps --format \"table {{.Names}}\\t{{.Status}}\\t{{.Ports}}\"",
          "descricao": "tabela compacta"
        },
        {
          "comando": "docker ps -a --filter status=exited",
          "descricao": "só os encerrados"
        }
      ],
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Funciona sem sudo se o usuário estiver no grupo docker (o que equivale a permissões de root).",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker logs",
        "docker stats"
      ],
      "documentacao": "docker ps --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "contêineres",
      "containers",
      "verificar docker",
      "docker ps"
    ]
  },
  {
    "id": "docker-logs",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Log do contêiner",
    "comando": "docker logs --tail 100 -f app",
    "modelo": "docker logs --tail 100 {{VALUE}}",
    "descricao": "Saída do contêiner. --tail N: últimas N linhas, -f: acompanha, --since 1h: última hora, -t: com data e hora.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker ps"
      ],
      "documentacao": "docker logs --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-stats",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Consumo de recursos dos contêineres",
    "comando": "docker stats --no-stream",
    "descricao": "CPU, memória, rede e disco por contêiner. Sem --no-stream: em tempo real.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker ps"
      ],
      "documentacao": "docker stats --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-exec",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Executa um comando no contêiner",
    "comando": "docker exec -it app sh",
    "descricao": "Roda um comando dentro de um contêiner em execução; -it: modo interativo, com terminal.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker logs"
      ],
      "documentacao": "docker exec --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-inspect",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Informações detalhadas do contêiner",
    "comando": "docker inspect app",
    "descricao": "JSON com todos os parâmetros: volumes, redes, variáveis de ambiente, política de reinício.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "docker inspect -f '{{.State.Status}} {{.RestartCount}}' app",
          "descricao": "estado e número de reinícios"
        },
        {
          "comando": "docker inspect -f '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{\"\\n\"}}{{end}}' app",
          "descricao": "volumes montados"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "avisos": [
        "A saída pode conter senhas vindas das variáveis de ambiente."
      ],
      "relacionados": [
        "docker ps"
      ],
      "documentacao": "docker inspect --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-restart",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Reinicia o contêiner",
    "comando": "docker restart app",
    "descricao": "Para e inicia de novo o contêiner.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker stop",
        "docker start"
      ],
      "documentacao": "docker restart --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-images",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Imagens e espaço ocupado",
    "comando": "docker system df",
    "descricao": "Quanto espaço ocupam imagens, contêineres, volumes e cache de build. docker images: lista as imagens.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "docker images",
          "descricao": "lista as imagens"
        },
        {
          "comando": "docker image prune",
          "descricao": "remove imagens \"órfãs\" (dangling), pedindo confirmação"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker system prune"
      ],
      "documentacao": "docker system df --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-prune",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Limpa dados não usados do Docker",
    "comando": "docker system prune",
    "descricao": "Remove contêineres parados, redes não usadas, imagens \"órfãs\" (dangling) e cache de build. -a: todas as imagens não usadas; --volumes: também os volumes.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "avisos": [
        "Com --volumes, os dados dos volumes não usados são apagados (por exemplo, bancos de contêineres parados)."
      ],
      "relacionados": [
        "docker system df"
      ],
      "documentacao": "docker system prune --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "docker-compose",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Docker Compose: estado e gerenciamento",
    "comando": "docker compose ps",
    "descricao": "Trabalha com o projeto do compose.yaml no diretório atual: ps, logs, up -d, down, pull.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "docker compose logs -f --tail 50",
          "descricao": "logs de todos os serviços"
        },
        {
          "comando": "docker compose pull && docker compose up -d",
          "descricao": "atualiza as imagens e recria os contêineres"
        },
        {
          "comando": "docker compose config",
          "descricao": "verifica a configuração final"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "A versão antiga é o comando separado docker-compose (com hífen).",
      "pacote": "docker-compose-plugin (ou docker-compose v1)",
      "relacionados": [
        "docker ps"
      ],
      "documentacao": "docker compose --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-networks",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Redes do Docker",
    "comando": "docker network ls",
    "descricao": "Redes do Docker; docker network inspect NOME: contêineres conectados e endereços.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "docker.io ou docker-ce",
      "relacionados": [
        "docker inspect"
      ],
      "documentacao": "docker network --help",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "docker-service",
    "plataforma": "linux",
    "categoria": "docker",
    "titulo": "Serviço do Docker",
    "comando": "systemctl status docker --no-pager",
    "descricao": "Estado do daemon do Docker e o log dele (journalctl -u docker).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl -u docker"
      ],
      "documentacao": "man 8 dockerd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nginx-t",
    "plataforma": "linux",
    "categoria": "nginx",
    "titulo": "Verifica a configuração do Nginx",
    "comando": "sudo nginx -t",
    "descricao": "Verifica a sintaxe e se os arquivos estão acessíveis. Rode antes de reload/restart. -T: verifica e mostra a configuração final.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo nginx -T | less",
          "descricao": "configuração final com todos os include"
        },
        {
          "comando": "sudo nginx -t && sudo systemctl reload nginx",
          "descricao": "aplicação segura"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nginx",
      "relacionados": [
        "systemctl reload nginx"
      ],
      "documentacao": "man 8 nginx",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nginx-sites",
    "plataforma": "linux",
    "categoria": "nginx",
    "titulo": "Sites do Nginx (Debian/Ubuntu)",
    "comando": "ls -l /etc/nginx/sites-enabled/",
    "descricao": "No Debian/Ubuntu, as configurações dos sites ficam em sites-available; para ativar um site, crie um link simbólico em sites-enabled.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nginx",
      "relacionados": [
        "ln -s",
        "nginx -t"
      ],
      "documentacao": "man 8 nginx",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nginx-logs",
    "plataforma": "linux",
    "categoria": "nginx",
    "titulo": "Logs do Nginx",
    "comando": "sudo tail -n 100 /var/log/nginx/error.log",
    "descricao": "error.log: erros; access.log: requisições.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo awk '$9 ~ /^5/' /var/log/nginx/access.log | tail",
          "descricao": "requisições com erro 5xx"
        },
        {
          "comando": "sudo awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head",
          "descricao": "clientes mais ativos"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nginx",
      "relacionados": [
        "tail -f"
      ],
      "documentacao": "man 8 nginx",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apache-test",
    "plataforma": "linux",
    "categoria": "apache",
    "titulo": "Verifica a configuração do Apache",
    "comando": "sudo apache2ctl configtest",
    "descricao": "Verifica a sintaxe. -S: hosts virtuais e em quais portas eles escutam.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo apache2ctl -S",
          "descricao": "lista os hosts virtuais"
        },
        {
          "comando": "sudo apache2ctl -M",
          "descricao": "módulos carregados"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "apache2",
      "relacionados": [
        "systemctl reload apache2"
      ],
      "documentacao": "man 8 apache2ctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apache-sites",
    "plataforma": "linux",
    "categoria": "apache",
    "titulo": "Ativa sites e módulos do Apache",
    "comando": "sudo a2ensite site.conf",
    "descricao": "Debian/Ubuntu: a2ensite/a2dissite para sites, a2enmod/a2dismod para módulos. Depois, faça reload.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo a2enmod rewrite ssl",
          "descricao": "ativa módulos"
        },
        {
          "comando": "sudo a2dissite 000-default.conf",
          "descricao": "desativa o site padrão"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "apache2",
      "relacionados": [
        "apache2ctl configtest"
      ],
      "documentacao": "man 8 a2ensite",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "apache-logs",
    "plataforma": "linux",
    "categoria": "apache",
    "titulo": "Logs do Apache",
    "comando": "sudo tail -n 100 /var/log/apache2/error.log",
    "descricao": "Erros e requisições do Apache (/var/log/apache2/).",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "apache2",
      "relacionados": [
        "tail -f"
      ],
      "documentacao": "man 8 apache2",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mysql-status",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Estado do servidor MySQL/MariaDB",
    "comando": "sudo mysqladmin status",
    "descricao": "Tempo no ar, número de threads e de consultas. No Debian/Ubuntu, o root entra pelo socket sem senha (sudo).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo mysql -e \"SHOW PROCESSLIST;\"",
          "descricao": "consultas em andamento"
        },
        {
          "comando": "sudo mysql -e \"SHOW DATABASES;\"",
          "descricao": "bancos de dados"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "mariadb-server ou mysql-server",
      "relacionados": [
        "mysqldump"
      ],
      "documentacao": "man 1 mysqladmin",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mysqldump",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Backup de banco MySQL/MariaDB",
    "comando": "sudo mysqldump --single-transaction --routines db_name | gzip > db_name-$(date +%F).sql.gz",
    "descricao": "Dump lógico do banco. --single-transaction: cópia consistente do InnoDB sem bloqueio (lock) das tabelas.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo mysqldump --all-databases --single-transaction | gzip > all-$(date +%F).sql.gz",
          "descricao": "todos os bancos"
        },
        {
          "comando": "gunzip < db.sql.gz | sudo mysql db_name",
          "descricao": "restauração (sobrescreve os dados!)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "mariadb-client ou mysql-client",
      "relacionados": [
        "mysql"
      ],
      "documentacao": "man 1 mysqldump",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mysql-size",
    "plataforma": "linux",
    "categoria": "mysql",
    "titulo": "Tamanho dos bancos MySQL",
    "comando": "sudo mysql -e \"SELECT table_schema, ROUND(SUM(data_length+index_length)/1024/1024,1) AS mb FROM information_schema.tables GROUP BY table_schema ORDER BY mb DESC;\"",
    "descricao": "Tamanho de cada banco de dados em megabytes.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "mariadb-client ou mysql-client",
      "relacionados": [
        "du -sh /var/lib/mysql"
      ],
      "documentacao": "man 1 mysql",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "pg-status",
    "plataforma": "linux",
    "categoria": "postgresql",
    "titulo": "Clusters PostgreSQL (Debian/Ubuntu)",
    "comando": "pg_lsclusters",
    "descricao": "Versões, portas, estado e diretórios de dados dos clusters PostgreSQL (utilitários do postgresql-common).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo -u postgres psql -c \"SELECT version();\"",
          "descricao": "versão do servidor"
        },
        {
          "comando": "sudo -u postgres psql -c \"\\l\"",
          "descricao": "lista os bancos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "postgresql",
      "relacionados": [
        "pg_dump"
      ],
      "documentacao": "man 1 pg_lsclusters",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "pg-activity",
    "plataforma": "linux",
    "categoria": "postgresql",
    "titulo": "Consultas ativas no PostgreSQL",
    "comando": "sudo -u postgres psql -c \"SELECT pid, usename, state, now()-query_start AS dur, left(query,80) FROM pg_stat_activity WHERE state <> 'idle' ORDER BY dur DESC;\"",
    "descricao": "Consultas em execução, com a duração de cada uma.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "postgresql",
      "relacionados": [
        "pg_lsclusters"
      ],
      "documentacao": "https://www.postgresql.org/docs/current/monitoring-stats.html",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "pg-dump",
    "plataforma": "linux",
    "categoria": "postgresql",
    "titulo": "Backup de banco PostgreSQL",
    "comando": "sudo -u postgres pg_dump -Fc db_name > /backup/db_name-$(date +%F).dump",
    "descricao": "Dump no formato próprio (-Fc): restaurado com pg_restore, permite escolher objetos. pg_dumpall: todos os bancos e roles.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo -u postgres pg_restore -l /backup/db.dump | head",
          "descricao": "conteúdo do dump"
        },
        {
          "comando": "sudo -u postgres pg_restore -d db_name --clean /backup/db.dump",
          "descricao": "restauração (sobrescreve objetos!)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "postgresql-client",
      "relacionados": [
        "pg_restore"
      ],
      "documentacao": "man 1 pg_dump",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "samba-test",
    "plataforma": "linux",
    "categoria": "samba",
    "titulo": "Verifica a configuração do Samba",
    "comando": "testparm -s",
    "descricao": "Verifica o /etc/samba/smb.conf e mostra os parâmetros finais.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "samba",
      "relacionados": [
        "smbstatus"
      ],
      "documentacao": "man 1 testparm",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "smbstatus",
    "plataforma": "linux",
    "categoria": "samba",
    "titulo": "Conexões ao Samba",
    "comando": "sudo smbstatus",
    "descricao": "Sessões ativas, compartilhamentos conectados e arquivos bloqueados (lock).",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "samba",
      "relacionados": [
        "testparm"
      ],
      "documentacao": "man 1 smbstatus",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "smbclient",
    "plataforma": "linux",
    "categoria": "samba",
    "titulo": "Lista os compartilhamentos SMB",
    "comando": "smbclient -L //fileserver -U joao",
    "descricao": "Mostra os compartilhamentos de um servidor SMB (teste de acesso a partir do Linux).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "smbclient",
      "relacionados": [
        "mount -t cifs"
      ],
      "documentacao": "man 1 smbclient",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mount-cifs",
    "plataforma": "linux",
    "categoria": "samba",
    "titulo": "Monta pasta de rede do Windows (CIFS)",
    "comando": "sudo mount -t cifs //fileserver/share /mnt/share -o credentials=/root/.smbcred,vers=3.0,uid=1000",
    "descricao": "Monta um compartilhamento SMB. Guarde as credenciais num arquivo com permissões 600 (username=…, password=…, domain=…).",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "cifs-utils",
      "avisos": [
        "Não passe a senha na linha de comando: ela fica visível na lista de processos e no histórico."
      ],
      "relacionados": [
        "smbclient",
        "fstab"
      ],
      "documentacao": "man 8 mount.cifs",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "nfs-exports",
    "plataforma": "linux",
    "categoria": "nfs",
    "titulo": "Exports do servidor NFS",
    "comando": "sudo exportfs -v",
    "descricao": "Diretórios exportados e opções. Depois de editar o /etc/exports: exportfs -ra.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo exportfs -ra",
          "descricao": "aplica as mudanças do /etc/exports"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nfs-kernel-server",
      "relacionados": [
        "showmount"
      ],
      "documentacao": "man 8 exportfs",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "showmount",
    "plataforma": "linux",
    "categoria": "nfs",
    "titulo": "Exports de um servidor NFS remoto",
    "comando": "showmount -e 10.0.0.20",
    "descricao": "Quais diretórios o servidor exporta (NFSv3).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nfs-common",
      "relacionados": [
        "mount -t nfs"
      ],
      "documentacao": "man 8 showmount",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mount-nfs",
    "plataforma": "linux",
    "categoria": "nfs",
    "titulo": "Monta NFS",
    "comando": "sudo mount -t nfs4 10.0.0.20:/export/data /mnt/data",
    "descricao": "Monta um compartilhamento NFS. Para o fstab: 10.0.0.20:/export/data /mnt/data nfs4 defaults,_netdev,nofail 0 0",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "nfs-common",
      "relacionados": [
        "showmount",
        "fstab"
      ],
      "documentacao": "man 5 nfs",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "bind-check",
    "plataforma": "linux",
    "categoria": "dns",
    "titulo": "Verifica a configuração do BIND",
    "comando": "sudo named-checkconf",
    "descricao": "Verifica o named.conf; named-checkzone verifica um arquivo de zona.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo named-checkzone example.local /etc/bind/db.example.local",
          "descricao": "verifica a zona"
        },
        {
          "comando": "sudo rndc reload",
          "descricao": "relê as zonas"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "bind9",
      "relacionados": [
        "dig"
      ],
      "documentacao": "man 1 named-checkconf",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dhcp-leases",
    "plataforma": "linux",
    "categoria": "dhcp",
    "titulo": "Concessões DHCP (ISC DHCP / Kea)",
    "comando": "sudo cat /var/lib/dhcp/dhcpd.leases | tail -40",
    "descricao": "Endereços entregues pelo ISC DHCP. No Kea: /var/lib/kea/kea-leases4.csv.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "O ISC DHCP não é mais desenvolvido; em instalações novas, recomenda-se o Kea.",
      "pacote": "isc-dhcp-server ou kea",
      "relacionados": [
        "dhcpd -t"
      ],
      "documentacao": "man 5 dhcpd.leases",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dhcp-client",
    "plataforma": "linux",
    "categoria": "dhcp",
    "titulo": "Renova o endereço DHCP no cliente",
    "comando": "sudo dhclient -v ens18",
    "descricao": "Pede endereço por DHCP (ifupdown). Em sistemas com systemd-networkd: networkctl renew ens18.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "isc-dhcp-client",
      "avisos": [
        "dhclient -r libera o endereço: num servidor remoto, isso derruba a conexão."
      ],
      "relacionados": [
        "networkctl",
        "ip addr"
      ],
      "documentacao": "man 8 dhclient",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "certbot",
    "plataforma": "linux",
    "categoria": "web",
    "titulo": "Certificados Let's Encrypt",
    "comando": "sudo certbot certificates",
    "descricao": "Lista os certificados e as validades. renew --dry-run: testa a renovação automática.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo certbot renew --dry-run",
          "descricao": "testa a renovação"
        },
        {
          "comando": "systemctl list-timers | grep certbot",
          "descricao": "timer da renovação"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "certbot",
      "relacionados": [
        "openssl s_client"
      ],
      "documentacao": "man 1 certbot",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "http-check",
    "plataforma": "linux",
    "categoria": "web",
    "titulo": "Código e tempo de resposta do site",
    "comando": "curl -o /dev/null -s -w \"%{http_code} %{time_total}s\\n\" https://site.local/",
    "descricao": "Verificação rápida de que o serviço web está funcionando.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "curl"
      ],
      "documentacao": "man 1 curl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "serviços web",
      "site fora do ar",
      "código http",
      "tempo de resposta",
      "curl"
    ]
  },
  {
    "id": "zabbix-agent",
    "plataforma": "linux",
    "categoria": "monitoring",
    "titulo": "Zabbix agent: verificação",
    "comando": "systemctl status zabbix-agent2 --no-pager",
    "descricao": "Estado do agente Zabbix. zabbix_agent2 -t chave: testa um item localmente.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "zabbix_agent2 -t system.cpu.load[all,avg1]",
          "descricao": "testa a chave"
        },
        {
          "comando": "grep -E \"^(Server|ServerActive|Hostname)=\" /etc/zabbix/zabbix_agent2.conf",
          "descricao": "endereços do servidor e nome do host"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Para o agente clássico: serviço zabbix-agent e zabbix_agentd -t.",
      "pacote": "zabbix-agent2",
      "relacionados": [
        "journalctl -u zabbix-agent2"
      ],
      "documentacao": "https://www.zabbix.com/documentation",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sensors",
    "plataforma": "linux",
    "categoria": "monitoring",
    "titulo": "Temperaturas e ventoinhas",
    "comando": "sensors",
    "descricao": "Leituras dos sensores da placa-mãe e da CPU. Antes da primeira execução: sudo sensors-detect.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "lm-sensors",
      "relacionados": [
        "ipmitool"
      ],
      "documentacao": "man 1 sensors",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "temperatura",
      "sensores",
      "ventoinha",
      "cooler",
      "superaquecimento"
    ]
  },
  {
    "id": "ipmitool",
    "plataforma": "linux",
    "categoria": "monitoring",
    "titulo": "IPMI: sensores e log do servidor",
    "comando": "sudo ipmitool sdr",
    "descricao": "Sensores do BMC (iLO/iDRAC/IPMI): temperaturas, ventoinhas, fontes de alimentação. sel list: log de eventos do hardware.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo ipmitool sel list | tail",
          "descricao": "últimos eventos do hardware"
        },
        {
          "comando": "sudo ipmitool lan print 1",
          "descricao": "configurações de rede do BMC"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "ipmitool",
      "relacionados": [
        "sensors",
        "dmidecode"
      ],
      "documentacao": "man 1 ipmitool",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "chrony",
    "plataforma": "linux",
    "categoria": "netservices",
    "titulo": "Sincronização de horário (chrony)",
    "comando": "chronyc tracking",
    "descricao": "Desvio do relógio e fonte de horário. sources -v: lista dos servidores NTP, com a qualidade de cada um.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "chronyc sources -v",
          "descricao": "servidores de horário"
        },
        {
          "comando": "sudo chronyc makestep",
          "descricao": "corrige o horário imediatamente"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "chrony",
      "relacionados": [
        "timedatectl"
      ],
      "documentacao": "man 1 chronyc",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "ntp",
      "horário",
      "hora certa",
      "relógio",
      "sincronizar hora"
    ]
  },
  {
    "id": "snmpwalk",
    "plataforma": "linux",
    "categoria": "netservices",
    "titulo": "Consulta SNMP a um dispositivo",
    "comando": "snmpwalk -v2c -c public 192.168.1.1 system",
    "descricao": "Lê a árvore SNMP. Útil para verificar se o SNMP responde nos switches.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "snmp",
      "avisos": [
        "A community string é uma senha; não a deixe no histórico de comandos."
      ],
      "relacionados": [
        "snmpget"
      ],
      "documentacao": "man 1 snmpwalk",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tftp-server",
    "plataforma": "linux",
    "categoria": "netservices",
    "titulo": "Servidor TFTP para configurações de switches",
    "comando": "systemctl status tftpd-hpa --no-pager",
    "descricao": "tftpd-hpa: o diretório é definido por TFTP_DIRECTORY em /etc/default/tftpd-hpa (padrão: /srv/tftp). Para receber arquivos dos switches, acrescente --create em TFTP_OPTIONS e dê permissão de escrita ao usuário tftp.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "cat /etc/default/tftpd-hpa",
          "descricao": "configurações"
        },
        {
          "comando": "ls -lt /srv/tftp | head",
          "descricao": "últimas configurações recebidas"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "tftpd-hpa",
      "relacionados": [
        "ufw allow 69/udp"
      ],
      "documentacao": "man 8 in.tftpd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "rsyslog-remote",
    "plataforma": "linux",
    "categoria": "netservices",
    "titulo": "Recebe syslog de equipamentos de rede",
    "comando": "sudo ss -ulpn | grep \":514\"",
    "descricao": "Verifica se o rsyslog escuta na porta UDP 514. Para ativar o recebimento: module(load=\"imudp\") e input(type=\"imudp\" port=\"514\") em /etc/rsyslog.d/.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "rsyslog",
      "relacionados": [
        "logger",
        "tcpdump port 514"
      ],
      "documentacao": "man 5 rsyslog.conf",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "os-release",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Versão da distribuição Linux",
    "comando": "cat /etc/os-release",
    "descricao": "Mostra o nome e a versão da distribuição (NAME, VERSION, VERSION_ID, VERSION_CODENAME). Arquivo padrão do systemd, presente em todas as distribuições atuais.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "cat /etc/os-release",
          "descricao": "informações completas da distribuição"
        },
        {
          "comando": "grep PRETTY_NAME /etc/os-release",
          "descricao": "só o nome com a versão"
        },
        {
          "comando": "cat /etc/debian_version",
          "descricao": "versão exata do Debian (no Ubuntu, a base Debian)"
        }
      ],
      "saida": "Linhas chave=valor. VERSION_CODENAME: codinome da versão (bookworm, jammy, noble).",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "lsb_release",
        "hostnamectl",
        "uname"
      ],
      "documentacao": "man 5 os-release",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "versão do linux",
      "distribuição",
      "distro",
      "qual linux",
      "os-release"
    ]
  },
  {
    "id": "lsb-release",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Versão da distribuição (lsb_release)",
    "comando": "lsb_release -a",
    "descricao": "Mostra o identificador da distribuição, a descrição, o número da versão e o codinome.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-a",
          "descricao": "todas as informações"
        },
        {
          "nome": "-d",
          "descricao": "só a descrição"
        },
        {
          "nome": "-c",
          "descricao": "codinome"
        },
        {
          "nome": "-r",
          "descricao": "número da versão"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Vem instalado no Ubuntu por padrão; no Debian mínimo pode faltar (pacote lsb-release).",
      "pacote": "lsb-release",
      "relacionados": [
        "cat /etc/os-release"
      ],
      "documentacao": "man 1 lsb_release",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "uname",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Informações do kernel",
    "comando": "uname -a",
    "descricao": "Mostra a versão do kernel, o nome do host e a arquitetura.",
    "detalhes": {
      "sintaxe": "uname [-a|-r|-m|-n]",
      "parametros": [
        {
          "nome": "-a",
          "descricao": "tudo de uma vez"
        },
        {
          "nome": "-r",
          "descricao": "versão do kernel (release)"
        },
        {
          "nome": "-m",
          "descricao": "arquitetura (x86_64, aarch64)"
        },
        {
          "nome": "-n",
          "descricao": "nome de rede do host"
        }
      ],
      "exemplos": [
        {
          "comando": "uname -r",
          "descricao": "só a versão do kernel, por exemplo 6.1.0-18-amd64"
        },
        {
          "comando": "uname -m",
          "descricao": "arquitetura do processador"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "hostnamectl",
        "cat /proc/version",
        "dpkg -l linux-image*"
      ],
      "documentacao": "man 1 uname",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "kernel",
      "núcleo",
      "versão do kernel",
      "uname"
    ]
  },
  {
    "id": "hostnamectl",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Nome do host, SO, kernel, tipo de virtualização",
    "comando": "hostnamectl",
    "descricao": "Resumo: nome estático do host, tipo de máquina (vm/physical), virtualização, SO, kernel, arquitetura. Para definir o nome: hostnamectl set-hostname.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "hostnamectl",
          "descricao": "informações resumidas"
        },
        {
          "comando": "sudo hostnamectl set-hostname srv-app01",
          "descricao": "troca o nome do host (altera o /etc/hostname)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Depois de trocar o nome, confira o /etc/hosts: o nome precisa ser resolvido localmente, senão o sudo vai mostrar avisos."
      ],
      "relacionados": [
        "hostname",
        "uname"
      ],
      "documentacao": "man 1 hostnamectl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "hostname",
      "nome do host",
      "trocar nome do servidor",
      "virtualização"
    ]
  },
  {
    "id": "hostname",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Nome do host e endereços IP do host",
    "comando": "hostname -I",
    "descricao": "hostname sem parâmetros: nome do host; -f: nome completo (FQDN); -I: todos os endereços IP do host, separados por espaço.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-f",
          "descricao": "nome de domínio completo"
        },
        {
          "nome": "-I",
          "descricao": "todos os endereços do host"
        },
        {
          "nome": "-s",
          "descricao": "nome curto"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "hostnamectl",
        "ip -br addr"
      ],
      "documentacao": "man 1 hostname",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "uptime",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Tempo ligado e carga média",
    "comando": "uptime",
    "descricao": "Há quanto tempo o sistema roda sem reiniciar, número de usuários e load average de 1, 5 e 15 minutos.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "uptime -p",
          "descricao": "tempo ligado em formato legível"
        },
        {
          "comando": "uptime -s",
          "descricao": "data e hora da última inicialização (boot)"
        }
      ],
      "saida": "Compare o load average com o número de núcleos (nproc): valor sempre acima do número de núcleos indica sobrecarga ou espera de E/S.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "nproc",
        "top",
        "cat /proc/loadavg"
      ],
      "documentacao": "man 1 uptime",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "carga",
      "load average",
      "tempo ligado",
      "servidor lento",
      "uptime"
    ]
  },
  {
    "id": "lscpu",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Informações do processador",
    "comando": "lscpu",
    "descricao": "Modelo da CPU, número de sockets, núcleos e threads, frequências, cache, flags de virtualização.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "nproc",
          "descricao": "número de processadores disponíveis (threads)"
        },
        {
          "comando": "grep -c ^processor /proc/cpuinfo",
          "descricao": "o mesmo via /proc"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "nproc",
        "cat /proc/cpuinfo",
        "top"
      ],
      "documentacao": "man 1 lscpu",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "cpu",
      "processador",
      "núcleos",
      "cores"
    ]
  },
  {
    "id": "free",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Memória RAM e swap",
    "comando": "free -h",
    "descricao": "Memória total, usada e disponível; swap.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-h",
          "descricao": "em unidades legíveis"
        },
        {
          "nome": "-m",
          "descricao": "em megabytes"
        },
        {
          "nome": "-s N",
          "descricao": "atualiza a cada N segundos"
        }
      ],
      "saida": "Guie-se pela coluna available: quanta memória pode ser alocada sem jogar para o swap. buff/cache alto é normal: é cache, liberado quando falta memória.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "vmstat",
        "top",
        "cat /proc/meminfo"
      ],
      "documentacao": "man 1 free",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "memória",
      "ram",
      "memória ram",
      "verificar memória",
      "swap"
    ]
  },
  {
    "id": "meminfo",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Estatísticas detalhadas de memória",
    "comando": "cat /proc/meminfo",
    "descricao": "Contadores detalhados de memória do kernel: MemTotal, MemAvailable, Cached, Dirty, SwapTotal, HugePages etc.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "free",
        "vmstat"
      ],
      "documentacao": "man 5 proc",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "lsblk-info",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Discos e partições (visão geral)",
    "comando": "lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS,MODEL",
    "descricao": "Árvore de dispositivos de bloco: discos, partições, LVM, RAID, pontos de montagem.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "A coluna MOUNTPOINTS existe no util-linux 2.37+ (Debian 12, Ubuntu 22.04+); em versões antigas, use MOUNTPOINT.",
      "relacionados": [
        "df -h",
        "blkid",
        "fdisk -l"
      ],
      "documentacao": "man 8 lsblk",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "discos",
      "partições",
      "informações dos discos",
      "ponto de montagem",
      "hd",
      "ssd",
      "lsblk"
    ]
  },
  {
    "id": "lshw",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Resumo do hardware",
    "comando": "sudo lshw -short",
    "descricao": "Lista o hardware: processador, memória, discos, placas de rede, controladoras.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-short",
          "descricao": "tabela resumida"
        },
        {
          "nome": "-class network",
          "descricao": "somente dispositivos de rede"
        },
        {
          "nome": "-html",
          "descricao": "relatório em HTML"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "lshw",
      "relacionados": [
        "dmidecode",
        "lspci",
        "lsusb"
      ],
      "documentacao": "man 1 lshw",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dmidecode",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Modelo do servidor, número de série, módulos de memória (DMI)",
    "comando": "sudo dmidecode -t system",
    "descricao": "Lê as tabelas DMI/SMBIOS: fabricante, modelo e número de série do servidor, BIOS, slots e módulos de memória.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-t system",
          "descricao": "plataforma e número de série"
        },
        {
          "nome": "-t memory",
          "descricao": "módulos de memória"
        },
        {
          "nome": "-t bios",
          "descricao": "versão da BIOS"
        },
        {
          "nome": "-s system-serial-number",
          "descricao": "somente o número de série"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Em máquinas virtuais, mostra os dados do hipervisor.",
      "pacote": "dmidecode",
      "relacionados": [
        "lshw"
      ],
      "documentacao": "man 8 dmidecode",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "número de série",
      "serial",
      "patrimônio",
      "modelo do servidor",
      "pentes de memória",
      "bios",
      "dmidecode"
    ]
  },
  {
    "id": "lspci",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Dispositivos PCI",
    "comando": "lspci",
    "descricao": "Lista os dispositivos PCI: placas de rede, controladoras RAID, vídeo. -k mostra o driver em uso.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "lspci -k | grep -A3 -i ethernet",
          "descricao": "placas de rede e seus drivers"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "pciutils",
      "relacionados": [
        "lsusb",
        "lshw"
      ],
      "documentacao": "man 8 lspci",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "lsusb",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Dispositivos USB",
    "comando": "lsusb",
    "descricao": "Lista os dispositivos USB conectados.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "usbutils",
      "relacionados": [
        "lspci",
        "dmesg"
      ],
      "documentacao": "man 8 lsusb",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "env",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Variáveis de ambiente",
    "comando": "env",
    "descricao": "Lista as variáveis de ambiente da sessão atual. printenv NOME — valor de uma única variável.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "printenv PATH",
          "descricao": "valor de PATH"
        },
        {
          "comando": "echo \"$HOME\"",
          "descricao": "diretório pessoal (home)"
        },
        {
          "comando": "export HTTP_PROXY=http://proxy:3128",
          "descricao": "define a variável para a sessão atual e os processos filhos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "export",
        "set"
      ],
      "documentacao": "man 1 env",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "variáveis de ambiente",
      "env",
      "path",
      "proxy"
    ]
  },
  {
    "id": "timedatectl",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Data, hora, fuso horário, sincronização NTP",
    "comando": "timedatectl",
    "descricao": "Mostra a hora local, o UTC, o fuso horário e o status da sincronização de hora (systemd-timesyncd/chrony).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "timedatectl",
          "descricao": "estado atual"
        },
        {
          "comando": "sudo timedatectl set-timezone America/Sao_Paulo",
          "descricao": "define o fuso horário"
        },
        {
          "comando": "timedatectl timesync-status",
          "descricao": "detalhes da sincronização (somente systemd-timesyncd)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "date",
        "chronyc tracking"
      ],
      "documentacao": "man 1 timedatectl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "hora",
      "data",
      "ntp",
      "fuso horário",
      "relógio errado",
      "hora errada",
      "timezone"
    ]
  },
  {
    "id": "last-reboot",
    "plataforma": "linux",
    "categoria": "sysinfo",
    "titulo": "Histórico de reinicializações",
    "comando": "last -x reboot shutdown | head -20",
    "descricao": "Lê /var/log/wtmp e mostra as reinicializações e os desligamentos.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "No Debian 13, o last faz parte do pacote wtmpdb (se precisar: apt install wtmpdb). Alternativa: journalctl --list-boots.",
      "relacionados": [
        "journalctl --list-boots",
        "uptime -s"
      ],
      "documentacao": "man 1 last",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ls",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Lista arquivos e diretórios",
    "comando": "ls -lah",
    "descricao": "Mostra o conteúdo de um diretório.",
    "detalhes": {
      "sintaxe": "ls [OPÇÕES] [CAMINHO…]",
      "parametros": [
        {
          "nome": "-l",
          "descricao": "formato detalhado: permissões, dono, tamanho, data"
        },
        {
          "nome": "-a",
          "descricao": "inclui os ocultos (que começam com ponto)"
        },
        {
          "nome": "-h",
          "descricao": "tamanhos em K/M/G"
        },
        {
          "nome": "-t",
          "descricao": "ordena pela data de modificação"
        },
        {
          "nome": "-r",
          "descricao": "ordem inversa"
        },
        {
          "nome": "-S",
          "descricao": "ordena por tamanho"
        },
        {
          "nome": "-d",
          "descricao": "informações do próprio diretório, não do conteúdo"
        }
      ],
      "exemplos": [
        {
          "comando": "ls -lah /var/log",
          "descricao": "todos os arquivos de log com os tamanhos"
        },
        {
          "comando": "ls -lt /etc | head",
          "descricao": "arquivos modificados por último em /etc"
        },
        {
          "comando": "ls -ld /srv/data",
          "descricao": "permissões do próprio diretório"
        }
      ],
      "saida": "Primeiro caractere das permissões: - arquivo, d diretório, l link. Em seguida vêm as permissões do dono, do grupo e dos demais.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tree",
        "stat",
        "find"
      ],
      "documentacao": "man 1 ls",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "arquivos",
      "listar arquivos",
      "ver pasta",
      "conteúdo da pasta",
      "dir",
      "ls"
    ]
  },
  {
    "id": "cd-pwd",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Navega entre diretórios e mostra o diretório atual",
    "comando": "pwd",
    "descricao": "pwd — diretório atual; cd — muda de diretório (comando interno do shell).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "cd /etc/nginx",
          "descricao": "entra no diretório"
        },
        {
          "comando": "cd -",
          "descricao": "volta ao diretório anterior"
        },
        {
          "comando": "cd ~",
          "descricao": "vai para o diretório pessoal (home)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ls"
      ],
      "documentacao": "man 1 pwd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "find",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Busca arquivos",
    "comando": "find /etc -name \"*.conf\"",
    "modelo": "find {{DIRECTORY}} -name \"{{FILE}}\"",
    "descricao": "Busca recursiva de arquivos por nome, tipo, tamanho, data, dono, com a possibilidade de executar uma ação.",
    "detalhes": {
      "sintaxe": "find [CAMINHO…] [CONDIÇÕES] [AÇÕES]",
      "parametros": [
        {
          "nome": "-name / -iname",
          "descricao": "por nome (diferenciando/sem diferenciar maiúsculas e minúsculas), padrões entre aspas"
        },
        {
          "nome": "-type f|d|l",
          "descricao": "arquivos, diretórios, links"
        },
        {
          "nome": "-size +100M",
          "descricao": "maior que 100 MB"
        },
        {
          "nome": "-mtime -1",
          "descricao": "modificados nas últimas 24 horas"
        },
        {
          "nome": "-user NOME",
          "descricao": "por dono"
        },
        {
          "nome": "-maxdepth N",
          "descricao": "profundidade da busca"
        },
        {
          "nome": "-exec COMANDO {} \\;",
          "descricao": "executa o comando para cada item encontrado"
        },
        {
          "nome": "-delete",
          "descricao": "apaga o que for encontrado (perigoso)"
        }
      ],
      "exemplos": [
        {
          "comando": "find / -xdev -type f -size +500M 2>/dev/null",
          "descricao": "arquivos grandes no sistema de arquivos raiz"
        },
        {
          "comando": "find /var/log -name \"*.gz\" -mtime +30",
          "descricao": "logs compactados antigos"
        },
        {
          "comando": "find /srv -type f -perm -o+w",
          "descricao": "arquivos com permissão de escrita para todos"
        },
        {
          "comando": "find /etc -newer /etc/hostname -type f",
          "descricao": "arquivos mais novos que o indicado"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Com -delete e -exec rm, rode antes o mesmo comando sem a ação e confira a lista."
      ],
      "relacionados": [
        "locate",
        "grep -r",
        "du"
      ],
      "documentacao": "man 1 find",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "buscar arquivo",
      "procurar arquivo",
      "achar arquivo",
      "localizar arquivo",
      "find"
    ]
  },
  {
    "id": "locate",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Busca rápida pela base de nomes de arquivos",
    "comando": "locate nginx.conf",
    "descricao": "Busca numa base montada previamente — muito rápido, mas não enxerga arquivos criados depois da última atualização da base (updatedb).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo updatedb",
          "descricao": "atualiza a base"
        },
        {
          "comando": "locate -i ssh_config",
          "descricao": "sem diferenciar maiúsculas e minúsculas"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "plocate (ou mlocate)",
      "relacionados": [
        "find"
      ],
      "documentacao": "man 1 locate",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "cat",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Exibe o conteúdo de um arquivo",
    "comando": "cat /etc/hosts",
    "descricao": "Exibe o arquivo inteiro. Para arquivos grandes, use less, head, tail.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-n",
          "descricao": "numera as linhas"
        },
        {
          "nome": "-A",
          "descricao": "mostra caracteres não imprimíveis (tabulações, CR no fim das linhas)"
        }
      ],
      "exemplos": [
        {
          "comando": "cat -A file.txt | head",
          "descricao": "confere os finais de linha (^M — CRLF do Windows)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "less",
        "head",
        "tail"
      ],
      "documentacao": "man 1 cat",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "less",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Visualiza página por página",
    "comando": "less /var/log/syslog",
    "descricao": "Visualização com rolagem e busca. Teclas: / — busca para frente, n — próxima ocorrência, G — vai para o fim, F — acompanha o crescimento do arquivo, q — sai.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "No Debian 12+ e no Ubuntu 22.04+, o arquivo /var/log/syslog pode não existir se o rsyslog não estiver instalado — use journalctl.",
      "relacionados": [
        "cat",
        "tail -f",
        "journalctl"
      ],
      "documentacao": "man 1 less",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "head",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Início do arquivo",
    "comando": "head -n 20 /etc/passwd",
    "descricao": "As primeiras N linhas (padrão: 10).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-n N",
          "descricao": "número de linhas"
        },
        {
          "nome": "-c N",
          "descricao": "número de bytes"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "tail"
      ],
      "documentacao": "man 1 head",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tail",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Fim do arquivo e acompanhamento de log",
    "comando": "tail -f /var/log/nginx/error.log",
    "modelo": "tail -n 100 {{FILE}}",
    "descricao": "As últimas linhas do arquivo; -f — exibe as linhas novas à medida que são gravadas (Ctrl+C para sair).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-n N",
          "descricao": "número de linhas"
        },
        {
          "nome": "-f",
          "descricao": "acompanha o arquivo"
        },
        {
          "nome": "-F",
          "descricao": "acompanha mesmo depois da rotação do arquivo"
        }
      ],
      "exemplos": [
        {
          "comando": "tail -n 100 /var/log/auth.log",
          "descricao": "últimas 100 linhas do log de autenticação"
        },
        {
          "comando": "tail -F /var/log/nginx/access.log | grep \" 500 \"",
          "descricao": "acompanha os erros 500"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl -f",
        "less"
      ],
      "documentacao": "man 1 tail",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "cp",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Copia arquivos e diretórios",
    "comando": "cp -a /etc/nginx /root/nginx.bak",
    "descricao": "Copia arquivos e diretórios.",
    "detalhes": {
      "sintaxe": "cp [OPÇÕES] ORIGEM… DESTINO",
      "parametros": [
        {
          "nome": "-a",
          "descricao": "modo arquivo: recursivo, preservando permissões, donos, datas e links"
        },
        {
          "nome": "-r",
          "descricao": "recursivo"
        },
        {
          "nome": "-i",
          "descricao": "pergunta antes de sobrescrever"
        },
        {
          "nome": "-v",
          "descricao": "mostra os arquivos copiados"
        },
        {
          "nome": "--backup=numbered",
          "descricao": "guarda os arquivos sobrescritos com numeração"
        }
      ],
      "exemplos": [
        {
          "comando": "cp file.conf file.conf.$(date +%F)",
          "descricao": "backup do arquivo de configuração com a data"
        },
        {
          "comando": "cp -a /srv/site /srv/site.bak",
          "descricao": "cópia do diretório preservando os atributos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Sem -i, o arquivo de destino existente é sobrescrito sem aviso."
      ],
      "relacionados": [
        "rsync",
        "mv"
      ],
      "documentacao": "man 1 cp",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "mv",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Move e renomeia",
    "comando": "mv old.conf new.conf",
    "descricao": "Move ou renomeia arquivos e diretórios.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-i",
          "descricao": "pergunta antes de sobrescrever"
        },
        {
          "nome": "-n",
          "descricao": "não sobrescreve os existentes"
        },
        {
          "nome": "-v",
          "descricao": "mostra o que está sendo feito"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Mover por cima de um arquivo existente destrói o conteúdo dele."
      ],
      "relacionados": [
        "cp",
        "rename"
      ],
      "documentacao": "man 1 mv",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "rm",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Apaga arquivos",
    "comando": "rm -i file.txt",
    "descricao": "Apaga arquivos (e diretórios, com -r). Não há lixeira — normalmente não dá para recuperar.",
    "detalhes": {
      "sintaxe": "rm [OPÇÕES] ARQUIVO…",
      "parametros": [
        {
          "nome": "-i",
          "descricao": "confirma cada exclusão"
        },
        {
          "nome": "-r",
          "descricao": "recursivo (diretórios)"
        },
        {
          "nome": "-f",
          "descricao": "sem perguntas e sem erro para o que não existe"
        },
        {
          "nome": "-I",
          "descricao": "uma única pergunta ao apagar mais de três arquivos"
        }
      ],
      "exemplos": [
        {
          "comando": "rm -i *.tmp",
          "descricao": "apaga arquivos temporários com confirmação"
        },
        {
          "comando": "rm -rf /tmp/build-123",
          "descricao": "apaga o diretório inteiro (confira o caminho!)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "rm -rf com variável no caminho (rm -rf \"$DIR\"/*) pode apagar a coisa errada se a variável estiver vazia. Sempre confira o caminho com ls.",
        "Arquivos apagados que ainda estão abertos por um processo continuam ocupando espaço até o processo ser reiniciado (veja lsof +L1)."
      ],
      "relacionados": [
        "find -delete",
        "trash-cli"
      ],
      "documentacao": "man 1 rm",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "mkdir",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Cria diretórios",
    "comando": "mkdir -p /srv/backup/daily",
    "modelo": "mkdir -p {{DIRECTORY}}",
    "descricao": "Cria diretórios. -p — cria todos os intermediários e não dá erro se o diretório já existir.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-p",
          "descricao": "com os diretórios pais"
        },
        {
          "nome": "-m 750",
          "descricao": "já define as permissões"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "rmdir",
        "install -d"
      ],
      "documentacao": "man 1 mkdir",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "touch",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Cria arquivo vazio / atualiza a data",
    "comando": "touch /tmp/test.flag",
    "descricao": "Cria um arquivo vazio, se ele não existir, ou atualiza a data de modificação de um arquivo existente.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "stat"
      ],
      "documentacao": "man 1 touch",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "stat",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Atributos detalhados do arquivo",
    "comando": "stat /etc/passwd",
    "descricao": "Tamanho, permissões (em forma simbólica e numérica), dono, inode, datas de acesso/modificação.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "stat -c \"%a %U:%G %n\" /etc/shadow",
          "descricao": "permissões em número e dono"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ls -l",
        "file"
      ],
      "documentacao": "man 1 stat",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "file",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Identifica o tipo de arquivo",
    "comando": "file /usr/bin/ls",
    "descricao": "Identifica o tipo pelo conteúdo: texto (e a codificação), executável, arquivo compactado, imagem etc.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "file -i report.txt",
          "descricao": "tipo MIME e codificação"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "stat"
      ],
      "documentacao": "man 1 file",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "diff",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Compara arquivos",
    "comando": "diff -u nginx.conf.bak nginx.conf",
    "descricao": "Mostra as diferenças entre arquivos ou diretórios. -u — formato unificado (como nos patches).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-u",
          "descricao": "formato unificado"
        },
        {
          "nome": "-r",
          "descricao": "recursivo para diretórios"
        },
        {
          "nome": "-q",
          "descricao": "só informa se há diferença"
        },
        {
          "nome": "-w",
          "descricao": "ignora espaços"
        }
      ],
      "saida": "Linhas com - existem só no primeiro arquivo; com +, só no segundo.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "cmp",
        "vimdiff"
      ],
      "documentacao": "man 1 diff",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tree",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Árvore de diretórios",
    "comando": "tree -L 2 /etc/nginx",
    "descricao": "Mostra a estrutura de diretórios em forma de árvore.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-L N",
          "descricao": "profundidade"
        },
        {
          "nome": "-a",
          "descricao": "inclui os ocultos"
        },
        {
          "nome": "-d",
          "descricao": "somente diretórios"
        },
        {
          "nome": "-h",
          "descricao": "com tamanhos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "tree",
      "relacionados": [
        "ls",
        "find"
      ],
      "documentacao": "man 1 tree",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "ln",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Links simbólicos e físicos",
    "comando": "ln -s /etc/nginx/sites-available/site.conf /etc/nginx/sites-enabled/",
    "descricao": "Cria links. -s — simbólico (aponta para um caminho); sem -s — físico (hard link).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-s",
          "descricao": "link simbólico"
        },
        {
          "nome": "-f",
          "descricao": "substitui o existente"
        },
        {
          "nome": "-n",
          "descricao": "não segue o destino quando ele é um link para diretório"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "readlink -f",
        "ls -l"
      ],
      "documentacao": "man 1 ln",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "readlink",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Para onde o link aponta",
    "comando": "readlink -f /usr/bin/python3",
    "descricao": "Mostra o caminho final para o qual um link simbólico aponta.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "ln",
        "realpath"
      ],
      "documentacao": "man 1 readlink",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "du",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Tamanho dos diretórios",
    "comando": "du -sh /var/* 2>/dev/null | sort -h",
    "modelo": "du -sh {{DIRECTORY}}",
    "descricao": "Estima o espaço ocupado. Útil para descobrir o que \"comeu\" o disco.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-s",
          "descricao": "total de cada argumento"
        },
        {
          "nome": "-h",
          "descricao": "em unidades legíveis"
        },
        {
          "nome": "-x",
          "descricao": "não passa para outros sistemas de arquivos"
        },
        {
          "nome": "-d N / --max-depth=N",
          "descricao": "profundidade"
        }
      ],
      "exemplos": [
        {
          "comando": "du -xh / --max-depth=1 2>/dev/null | sort -h",
          "descricao": "diretórios grandes do sistema de arquivos raiz"
        },
        {
          "comando": "du -sh /var/log/journal",
          "descricao": "tamanho do log do systemd (journal)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "df",
        "ncdu",
        "find -size"
      ],
      "documentacao": "man 1 du",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "espaço em disco",
      "disco cheio",
      "tamanho de pasta",
      "verificar disco",
      "du"
    ]
  },
  {
    "id": "ncdu",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Análise interativa do espaço ocupado",
    "comando": "ncdu -x /",
    "descricao": "Analisador de espaço em modo texto: navegação pelas setas, exclusão com a tecla d (com confirmação).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "ncdu",
      "relacionados": [
        "du"
      ],
      "documentacao": "man 1 ncdu",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "chattr-lsattr",
    "plataforma": "linux",
    "categoria": "files",
    "titulo": "Atributos de arquivo no ext4 (imutabilidade)",
    "comando": "lsattr /etc/resolv.conf",
    "descricao": "lsattr mostra os atributos; chattr +i torna o arquivo imutável até para o root (para retirar: chattr -i).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo chattr +i /etc/resolv.conf",
          "descricao": "impede a alteração do arquivo"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Um arquivo imutável não pode ser alterado nem pelo gerenciador de pacotes nem pelos serviços — não se esqueça de retirar o atributo."
      ],
      "relacionados": [
        "stat"
      ],
      "documentacao": "man 1 chattr",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "grep",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Busca linhas por padrão",
    "comando": "grep -rn \"listen\" /etc/nginx/",
    "modelo": "grep -rn \"{{VALUE}}\" {{DIRECTORY}}",
    "descricao": "Procura linhas que correspondem a um padrão (expressão regular).",
    "detalhes": {
      "sintaxe": "grep [OPÇÕES] PADRÃO [ARQUIVO…]",
      "parametros": [
        {
          "nome": "-i",
          "descricao": "sem diferenciar maiúsculas e minúsculas"
        },
        {
          "nome": "-r",
          "descricao": "recursivo"
        },
        {
          "nome": "-n",
          "descricao": "números das linhas"
        },
        {
          "nome": "-v",
          "descricao": "inverte (linhas sem correspondência)"
        },
        {
          "nome": "-E",
          "descricao": "expressões regulares estendidas"
        },
        {
          "nome": "-c",
          "descricao": "só a quantidade"
        },
        {
          "nome": "-l",
          "descricao": "só os nomes dos arquivos"
        },
        {
          "nome": "-A/-B/-C N",
          "descricao": "N linhas depois/antes/em volta da correspondência"
        },
        {
          "nome": "-w",
          "descricao": "palavra inteira"
        }
      ],
      "exemplos": [
        {
          "comando": "grep -i \"failed password\" /var/log/auth.log | tail",
          "descricao": "tentativas de login por SSH que falharam"
        },
        {
          "comando": "grep -Ev \"^\\s*(#|$)\" /etc/ssh/sshd_config",
          "descricao": "arquivo de configuração sem comentários e sem linhas em branco"
        },
        {
          "comando": "ps aux | grep -i [n]ginx",
          "descricao": "processos do nginx (sem o próprio grep)"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "awk",
        "sed",
        "find"
      ],
      "documentacao": "man 1 grep",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "buscar texto",
      "procurar texto",
      "filtrar linhas",
      "regex",
      "grep"
    ]
  },
  {
    "id": "sed",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Edita texto em fluxo",
    "comando": "sed -n '1,20p' /etc/fstab",
    "descricao": "Substituição e filtragem de texto. Com -i, altera o arquivo no próprio lugar.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-n",
          "descricao": "não imprime as linhas automaticamente"
        },
        {
          "nome": "'s/antigo/novo/g'",
          "descricao": "substitui todas as ocorrências"
        },
        {
          "nome": "-i",
          "descricao": "edita o arquivo no próprio lugar"
        },
        {
          "nome": "-i.bak",
          "descricao": "no próprio lugar, com cópia de segurança"
        },
        {
          "nome": "'/padrão/d'",
          "descricao": "apaga as linhas"
        }
      ],
      "exemplos": [
        {
          "comando": "sed 's/^#Port 22/Port 2222/' /etc/ssh/sshd_config | grep Port",
          "descricao": "confere a substituição sem alterar o arquivo"
        },
        {
          "comando": "sudo sed -i.bak 's/old.example.com/new.example.com/g' /etc/app.conf",
          "descricao": "substitui no arquivo, com cópia .bak"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "sed -i sem cópia de segurança é irreversível. Confira o resultado antes, sem -i."
      ],
      "relacionados": [
        "awk",
        "grep"
      ],
      "documentacao": "man 1 sed",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "awk",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Processa colunas de texto",
    "comando": "awk -F: '{print $1, $7}' /etc/passwd",
    "descricao": "Linguagem de processamento de texto por campos. $1, $2… — campos, NR — número da linha, -F — separador.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "df -P | awk 'NR>1 && $5+0 > 80 {print $6, $5}'",
          "descricao": "sistemas de arquivos com mais de 80% de ocupação"
        },
        {
          "comando": "awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head",
          "descricao": "ranking de endereços IP por número de requisições"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "No Debian/Ubuntu o padrão é o mawk; para as extensões GNU, instale o gawk.",
      "relacionados": [
        "cut",
        "sed",
        "grep"
      ],
      "documentacao": "man 1 awk",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "sort-uniq",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Ordena e conta repetições",
    "comando": "sort file.txt | uniq -c | sort -rn",
    "descricao": "sort ordena as linhas, uniq remove ou conta repetições vizinhas (por isso, sort primeiro).",
    "detalhes": {
      "parametros": [
        {
          "nome": "sort -n",
          "descricao": "numérica"
        },
        {
          "nome": "sort -h",
          "descricao": "por tamanhos 1K, 2M"
        },
        {
          "nome": "sort -k2",
          "descricao": "pelo segundo campo"
        },
        {
          "nome": "uniq -c",
          "descricao": "com a quantidade"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "awk",
        "wc"
      ],
      "documentacao": "man 1 sort",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "cut",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Extrai campos",
    "comando": "cut -d: -f1 /etc/passwd",
    "descricao": "Recorta campos por separador ou caracteres por posição.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-d",
          "descricao": "separador"
        },
        {
          "nome": "-f",
          "descricao": "números dos campos"
        },
        {
          "nome": "-c",
          "descricao": "posições dos caracteres"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "awk"
      ],
      "documentacao": "man 1 cut",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "wc",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Conta linhas, palavras, bytes",
    "comando": "wc -l /var/log/auth.log",
    "descricao": "Conta linhas (-l), palavras (-w), bytes (-c).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "grep -c"
      ],
      "documentacao": "man 1 wc",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "tee",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Exibe na tela e grava em arquivo ao mesmo tempo",
    "comando": "echo \"nameserver 1.1.1.1\" | sudo tee -a /etc/resolv.conf",
    "descricao": "Copia a entrada para um arquivo e para a tela. Útil para gravar, via sudo, em arquivos que exigem root (sudo echo > arquivo não funciona).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-a",
          "descricao": "acrescenta em vez de sobrescrever"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Sem -a, o arquivo é sobrescrito."
      ],
      "relacionados": [
        "sudo",
        "echo"
      ],
      "documentacao": "man 1 tee",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "xargs",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Passa uma lista de argumentos para um comando",
    "comando": "find /tmp -name \"*.log\" -print0 | xargs -0 ls -lh",
    "descricao": "Monta a linha de comando a partir de uma lista de entrada. Com -0, funciona corretamente com nomes que contêm espaços.",
    "detalhes": {
      "parametros": [
        {
          "nome": "-0",
          "descricao": "separador — byte nulo (com find -print0)"
        },
        {
          "nome": "-n N",
          "descricao": "N argumentos por vez"
        },
        {
          "nome": "-P N",
          "descricao": "N processos em paralelo"
        },
        {
          "nome": "-r",
          "descricao": "não executa se a entrada estiver vazia"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "find -exec"
      ],
      "documentacao": "man 1 xargs",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "jq",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Analisa JSON",
    "comando": "curl -s http://localhost:9200/_cluster/health | jq .",
    "descricao": "Formata e filtra JSON.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "jq -r '.items[].name' file.json",
          "descricao": "extrai campos de um array"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "jq",
      "relacionados": [
        "curl"
      ],
      "documentacao": "man 1 jq",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "iconv",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Converte a codificação de texto (CP1252 ↔ UTF-8)",
    "comando": "iconv -f cp1252 -t utf-8 in.txt > out.txt",
    "descricao": "Converte a codificação do texto. Útil para arquivos vindos do Windows.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "file -i",
        "dos2unix"
      ],
      "documentacao": "man 1 iconv",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "dos2unix",
    "plataforma": "linux",
    "categoria": "text",
    "titulo": "Converte finais de linha Windows → Unix",
    "comando": "dos2unix script.sh",
    "descricao": "Remove os caracteres CR (\\r) — causa comum do erro \"/bin/bash^M: bad interpreter\" em scripts criados no Windows.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "pacote": "dos2unix",
      "relacionados": [
        "cat -A",
        "sed -i 's/\\r$//'"
      ],
      "documentacao": "man 1 dos2unix",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemctl-status",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Estado do serviço",
    "comando": "systemctl status nginx",
    "modelo": "systemctl status {{SERVICE}} --no-pager",
    "descricao": "Mostra se o serviço está ativo, desde quando, o PID, o consumo de memória e as últimas linhas do log.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "systemctl status ssh --no-pager -l",
          "descricao": "sem paginador e sem cortar as linhas"
        },
        {
          "comando": "systemctl is-active nginx",
          "descricao": "só o estado (para scripts)"
        },
        {
          "comando": "systemctl is-enabled nginx",
          "descricao": "se a inicialização automática está ativada"
        }
      ],
      "saida": "Active: active (running) — rodando; failed — terminou com erro; inactive (dead) — parado. Loaded: …; enabled — inicialização automática ativada.",
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl -u",
        "systemctl list-units"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "serviço",
      "status do serviço",
      "verificar serviços",
      "serviço caiu",
      "systemctl"
    ]
  },
  {
    "id": "systemctl-start",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Inicia um serviço",
    "comando": "sudo systemctl start nginx",
    "modelo": "sudo systemctl start {{SERVICE}}",
    "descricao": "Inicia o serviço (sem ativar a inicialização automática).",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "conferir": "systemctl is-active nginx",
      "relacionados": [
        "systemctl enable --now"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemctl-stop",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Para um serviço",
    "comando": "sudo systemctl stop nginx",
    "modelo": "sudo systemctl stop {{SERVICE}}",
    "descricao": "Para o serviço. Ele deixa de atender os clientes.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Parar o ssh/sshd num servidor remoto impede novas conexões. Parar a rede ou o firewall pode cortar o seu acesso."
      ],
      "conferir": "systemctl is-active nginx",
      "relacionados": [
        "systemctl disable"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemctl-restart",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Reinicia um serviço",
    "comando": "sudo systemctl restart nginx",
    "modelo": "sudo systemctl restart {{SERVICE}}",
    "descricao": "Para e inicia de novo o serviço (breve indisponibilidade). Se o serviço sabe reler a configuração, use reload.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "avisos": [
        "Antes de reiniciar, teste a configuração (nginx -t, apachectl configtest, sshd -t) — senão o serviço pode não subir."
      ],
      "conferir": "systemctl status nginx --no-pager",
      "relacionados": [
        "systemctl reload",
        "systemctl reload-or-restart"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemctl-reload",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Recarrega a configuração do serviço",
    "comando": "sudo systemctl reload nginx",
    "modelo": "sudo systemctl reload {{SERVICE}}",
    "descricao": "Pede ao serviço que releia a configuração sem parar (se o serviço suportar). reload-or-restart — faz reload e, se não houver suporte, restart.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl restart"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemctl-enable",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Ativa a inicialização automática do serviço",
    "comando": "sudo systemctl enable --now nginx",
    "modelo": "sudo systemctl enable --now {{SERVICE}}",
    "descricao": "Faz o serviço iniciar junto com o sistema (boot); --now — também o inicia na hora.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "conferir": "systemctl is-enabled nginx",
      "relacionados": [
        "systemctl disable"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemctl-disable",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Desativa a inicialização automática do serviço",
    "comando": "sudo systemctl disable nginx",
    "modelo": "sudo systemctl disable {{SERVICE}}",
    "descricao": "Desativa o início junto com o sistema (boot); o serviço continua rodando até ser parado (--now — para na hora). mask — proíbe totalmente a inicialização.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo systemctl disable --now cups",
          "descricao": "desativa e para"
        },
        {
          "comando": "sudo systemctl mask bluetooth",
          "descricao": "proíbe a inicialização de vez (unmask — desfaz)"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl enable"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "risco": "danger",
    "tags": []
  },
  {
    "id": "systemctl-failed",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Serviços que terminaram com erro",
    "comando": "systemctl --failed",
    "descricao": "Lista as units no estado failed — a primeira coisa a verificar ao diagnosticar um servidor.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo systemctl reset-failed",
          "descricao": "limpa as marcas de failed depois de resolver a causa"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl -p err -b"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "erros de inicialização",
      "serviço com falha",
      "serviço não sobe",
      "failed"
    ]
  },
  {
    "id": "systemctl-list",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Lista os serviços",
    "comando": "systemctl list-units --type=service --state=running",
    "descricao": "Serviços em execução. list-unit-files --state=enabled — serviços com inicialização automática.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "systemctl list-unit-files --type=service --state=enabled",
          "descricao": "o que inicia junto com o sistema (boot)"
        },
        {
          "comando": "systemctl list-units --type=service --all",
          "descricao": "todos os serviços, inclusive os inativos"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl status"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "inicialização automática",
      "serviços no boot",
      "listar serviços",
      "autostart"
    ]
  },
  {
    "id": "systemctl-cat",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Arquivo da unit e sobreposições (overrides)",
    "comando": "systemctl cat nginx",
    "descricao": "Mostra o arquivo de unit final com as sobreposições drop-in. edit — cria uma sobreposição em /etc/systemd/system/<unit>.d/override.conf.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo systemctl edit nginx",
          "descricao": "adiciona uma sobreposição (por exemplo, LimitNOFILE)"
        },
        {
          "comando": "systemctl show nginx -p Restart,MainPID",
          "descricao": "propriedades específicas"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl daemon-reload"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "daemon-reload",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Relê os arquivos de unit",
    "comando": "sudo systemctl daemon-reload",
    "descricao": "Necessário depois de alterar manualmente arquivos de unit em /etc/systemd/system.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl edit"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "list-dependencies",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Dependências do serviço",
    "comando": "systemctl list-dependencies nginx",
    "descricao": "Árvore de dependências da unit. --reverse — quem depende desta unit.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemd-analyze critical-chain"
      ],
      "documentacao": "man 1 systemctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "dependências",
      "análise de dependências",
      "systemd"
    ]
  },
  {
    "id": "systemd-analyze",
    "plataforma": "linux",
    "categoria": "systemd",
    "titulo": "Análise do tempo de inicialização (boot)",
    "comando": "systemd-analyze blame | head -20",
    "descricao": "Quanto tempo cada serviço levou para iniciar; critical-chain — a cadeia que determinou o tempo de boot.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "systemd-analyze",
          "descricao": "tempo total de boot"
        },
        {
          "comando": "systemd-analyze critical-chain",
          "descricao": "cadeia crítica"
        },
        {
          "comando": "systemd-analyze verify /etc/systemd/system/app.service",
          "descricao": "verifica um arquivo de unit"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl -b"
      ],
      "documentacao": "man 1 systemd-analyze",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "boot lento",
      "análise da inicialização do sistema",
      "tempo de boot",
      "systemd-analyze"
    ]
  },
  {
    "id": "systemd-timers",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Timers do systemd",
    "comando": "systemctl list-timers --all",
    "descricao": "Tarefas agendadas do systemd (substituto do cron): quando rodaram e quando vão rodar.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "crontab -l",
        "systemd-run --on-calendar"
      ],
      "documentacao": "man 5 systemd.timer",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "systemd-run",
    "plataforma": "linux",
    "categoria": "cron",
    "titulo": "Execução avulsa em segundo plano ou por timer",
    "comando": "sudo systemd-run --on-active=30min /usr/local/bin/cleanup.sh",
    "descricao": "Executa um comando como unit temporária do systemd: em segundo plano, depois de um tempo definido ou por calendário. Log — journalctl -u <nome da unit>.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "at",
        "systemctl list-timers"
      ],
      "documentacao": "man 1 systemd-run",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "journalctl-unit",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Log do serviço",
    "comando": "journalctl -u nginx -n 100 --no-pager",
    "modelo": "journalctl -u {{SERVICE}} -n 100 --no-pager",
    "descricao": "Mensagens de um serviço específico no log do systemd (journal).",
    "detalhes": {
      "parametros": [
        {
          "nome": "-u UNIT",
          "descricao": "serviço"
        },
        {
          "nome": "-n N",
          "descricao": "últimas N linhas"
        },
        {
          "nome": "-f",
          "descricao": "acompanha em tempo real"
        },
        {
          "nome": "--since \"1 hour ago\"",
          "descricao": "da última hora"
        },
        {
          "nome": "-b",
          "descricao": "desde o boot atual"
        },
        {
          "nome": "-p err",
          "descricao": "só erros e mais graves"
        },
        {
          "nome": "-o cat",
          "descricao": "só o texto das mensagens"
        }
      ],
      "exemplos": [
        {
          "comando": "journalctl -u ssh --since today",
          "descricao": "eventos de SSH de hoje"
        },
        {
          "comando": "journalctl -u nginx -f",
          "descricao": "acompanha o log do serviço"
        },
        {
          "comando": "journalctl -u app --since \"2024-05-01 10:00\" --until \"2024-05-01 11:00\"",
          "descricao": "num intervalo de tempo"
        }
      ],
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "systemctl status",
        "journalctl -p"
      ],
      "documentacao": "man 1 journalctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "logs",
      "log",
      "journal",
      "log do serviço",
      "erros de serviço",
      "journalctl"
    ]
  },
  {
    "id": "journalctl-err",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Erros desde o boot",
    "comando": "journalctl -p err -b --no-pager",
    "descricao": "Todas as mensagens de nível err e acima (crit, alert, emerg) desde o boot atual.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "journalctl -p warning --since \"1 hour ago\"",
          "descricao": "avisos da última hora"
        },
        {
          "comando": "journalctl -b -1 -p err",
          "descricao": "erros do boot anterior (exige log persistente)"
        }
      ],
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "dmesg",
        "systemctl --failed"
      ],
      "documentacao": "man 1 journalctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "erros do sistema",
      "verificar erros",
      "journalctl"
    ]
  },
  {
    "id": "journalctl-boots",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Lista de boots no log",
    "comando": "journalctl --list-boots",
    "descricao": "Boots registrados no log. Se só aparece o atual, o log não está sendo gravado em disco (crie /var/log/journal).",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "last reboot"
      ],
      "documentacao": "man 1 journalctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "journalctl-disk",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Tamanho do log e limpeza",
    "comando": "journalctl --disk-usage",
    "descricao": "Quanto espaço o log (journal) ocupa. Limpeza — --vacuum-size / --vacuum-time. Limite permanente — SystemMaxUse em /etc/systemd/journald.conf.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo journalctl --vacuum-size=500M",
          "descricao": "mantém no máximo 500 MB"
        },
        {
          "comando": "sudo journalctl --vacuum-time=14d",
          "descricao": "apaga registros com mais de 14 dias"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "du -sh /var/log/journal"
      ],
      "documentacao": "man 1 journalctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "journalctl-ssh",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Eventos de SSH e autenticação",
    "comando": "journalctl -u ssh --since today --no-pager",
    "descricao": "Logins, tentativas que falharam e erros do SSH. No Debian o serviço se chama ssh; em algumas distribuições, sshd.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "journalctl -u ssh | grep -i \"failed password\"",
          "descricao": "senhas erradas"
        },
        {
          "comando": "journalctl _COMM=sshd -n 50",
          "descricao": "pelo nome do processo"
        }
      ],
      "privilegios": "usuário comum; parte dos dados só com sudo",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "last",
        "grep auth.log",
        "fail2ban-client status sshd"
      ],
      "documentacao": "man 1 journalctl",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "eventos ssh",
      "tentativas de login",
      "verificar autenticações",
      "quem entrou no servidor"
    ]
  },
  {
    "id": "auth-log",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Log de autenticação (auth.log)",
    "comando": "sudo grep -Ei \"failed|invalid|accepted\" /var/log/auth.log | tail -50",
    "descricao": "Arquivo do rsyslog com eventos de login, sudo e SSH.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Existe se o rsyslog estiver instalado. No Debian 12+, o rsyslog pode não vir instalado por padrão — use journalctl.",
      "relacionados": [
        "journalctl -u ssh",
        "last",
        "lastb"
      ],
      "documentacao": "man 8 rsyslogd",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "var-log",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Visão geral do diretório de logs",
    "comando": "sudo ls -lh /var/log",
    "descricao": "Arquivos principais: syslog/messages, auth.log, kern.log, dpkg.log, apt/history.log, logs de aplicações (nginx, apache2, mysql).",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo tail -n 50 /var/log/dpkg.log",
          "descricao": "últimas operações com pacotes"
        },
        {
          "comando": "zgrep \"error\" /var/log/syslog.2.gz",
          "descricao": "busca nos logs rotacionados e compactados"
        }
      ],
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl",
        "logrotate"
      ],
      "documentacao": "man 7 hier",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": [
      "/var/log",
      "logs de aplicações",
      "análise de logs",
      "onde ficam os logs"
    ]
  },
  {
    "id": "dmesg",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Mensagens do kernel",
    "comando": "sudo dmesg -T --level=err,warn | tail -50",
    "descricao": "Buffer circular do kernel: erros de disco, de drivers, OOM killer, placas de rede. -T — hora legível.",
    "detalhes": {
      "exemplos": [
        {
          "comando": "sudo dmesg -T | grep -i -E \"oom|killed process\"",
          "descricao": "se o kernel matou processos por falta de memória"
        },
        {
          "comando": "sudo dmesg -T | grep -i -E \"i/o error|ata|nvme\"",
          "descricao": "erros de disco"
        },
        {
          "comando": "sudo dmesg -w",
          "descricao": "acompanha em tempo real"
        }
      ],
      "privilegios": "root (sudo)",
      "compatibilidade": "No Debian, o acesso ao dmesg é bloqueado para o usuário comum (kernel.dmesg_restrict=1).",
      "relacionados": [
        "journalctl -k"
      ],
      "documentacao": "man 1 dmesg",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "logrotate",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Confere a rotação de logs",
    "comando": "sudo logrotate -d /etc/logrotate.d/nginx",
    "descricao": "O logrotate compacta e apaga logs antigos conforme as regras de /etc/logrotate.d. -d — simulação sem alterar nada, -f — força a rotação.",
    "detalhes": {
      "privilegios": "root (sudo)",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "du -sh /var/log"
      ],
      "documentacao": "man 8 logrotate",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  },
  {
    "id": "logger",
    "plataforma": "linux",
    "categoria": "logs",
    "titulo": "Grava uma mensagem no log do sistema",
    "comando": "logger -t backup \"Backup concluído\"",
    "descricao": "Grava uma mensagem no syslog/journald — útil em scripts.",
    "detalhes": {
      "privilegios": "usuário comum",
      "compatibilidade": "Debian e Ubuntu; nas outras distribuições, em geral igual",
      "relacionados": [
        "journalctl -t backup"
      ],
      "documentacao": "man 1 logger",
      "onde": "No terminal (bash) do servidor Linux."
    },
    "tags": []
  }
];
