/**
 * Guia de consulta: 198 comandos de bancos de dados (MySQL, MariaDB e PostgreSQL), traduzidos do russo e adaptados ao
 * Brasil (FR-04). Todas nascem "requer conferência" até alguém da equipe
 * testar no equipamento. Vai ao banco pelo `npm run db:guia`; não é importado
 * por componente do navegador.
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * Gerado das traduções em 11/12/2026; daqui em diante, edite aqui mesmo.
 */
import type { EntradaDoGuia } from "./tipos";

export const GUIA_SQL: readonly EntradaDoGuia[] = [
  {
    "id": "my-connect-user",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Entra no MySQL / MariaDB com um usuário",
    "comando": "mysql -u app_user -p",
    "modelo": "mysql -u {{USERNAME}} -p",
    "descricao": "Abre o cliente mysql. A senha é pedida depois do Enter (ela não aparece enquanto você digita — é normal). Para sair: exit ou \\q. No Debian/Ubuntu, o administrador entra sem senha: sudo mysql.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No MariaDB 11 o cliente se chama mariadb; o comando mysql continua existindo como link para ele."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "entrar no banco",
      "conectar no mysql",
      "cliente mysql",
      "login mysql",
      "básico"
    ]
  },
  {
    "id": "my-connect-db",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Entra direto no banco desejado",
    "comando": "mysql -u app_user -p shop",
    "modelo": "mysql -u {{USERNAME}} -p {{DATABASE}}",
    "descricao": "O mesmo que entrar, mas já com o banco selecionado — não precisa escrever USE.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "entrar no banco",
      "conectar no banco"
    ]
  },
  {
    "id": "my-connect-remote",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Conecta a um servidor MySQL remoto",
    "comando": "mysql -h 192.168.1.20 -P 3306 -u app_user -p",
    "modelo": "mysql -h {{HOST}} -P 3306 -u {{USERNAME}} -p",
    "descricao": "Conexão pela rede com outro servidor. A porta padrão do MySQL/MariaDB é 3306. Se não conectar: o servidor escuta só em 127.0.0.1 (parâmetro bind-address), o usuário foi criado só para localhost ou a porta está bloqueada no firewall.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Sem TLS, a senha e os dados trafegam pela rede em texto puro. É mais seguro usar um túnel SSH (seção “Sessões → Túneis”)."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "conexão remota",
      "porta 3306",
      "acesso remoto mysql",
      "mysql remoto"
    ]
  },
  {
    "id": "my-exec-e",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Executa uma única consulta pelo terminal",
    "comando": "sudo mysql -e \"SELECT VERSION();\"",
    "descricao": "A opção -e executa a consulta e sai em seguida — útil para verificações e scripts. Dentro das aspas duplas, as strings do SQL vão entre aspas simples.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "exemplos": [
        {
          "comando": "sudo mysql -e \"SHOW PROCESSLIST;\"",
          "descricao": "conexões atuais"
        },
        {
          "comando": "sudo mysql -N -B -e \"SELECT COUNT(*) FROM shop.orders;\"",
          "descricao": "só o número, sem bordas (para scripts)"
        }
      ],
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "mysql -e",
      "consulta pelo bash",
      "consulta pelo terminal",
      "sql em script",
      "básico"
    ]
  },
  {
    "id": "my-run-file",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Executa um script SQL a partir de um arquivo",
    "comando": "mysql -u app_user -p shop < script.sql",
    "modelo": "mysql -u {{USERNAME}} -p {{DATABASE}} < {{FILE}}",
    "descricao": "Executa todos os comandos do arquivo no banco indicado. Dentro do cliente, o comando source script.sql faz o mesmo.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "O script pode alterar e apagar dados — veja o conteúdo dele antes (less script.sql)."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "executar script",
      "rodar arquivo sql",
      "importar sql",
      "source"
    ]
  },
  {
    "id": "my-status",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Quem sou, onde estou conectado, versão (status)",
    "comando": "status",
    "descricao": "Mostra a versão do servidor, o banco atual, o usuário, a codificação e o tempo de atividade. Forma curta — \\s.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "versão do mysql",
      "usuário atual",
      "status",
      "básico"
    ]
  },
  {
    "id": "my-use",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Muda para um banco (USE)",
    "comando": "USE shop;",
    "modelo": "USE {{DATABASE}};",
    "descricao": "Todas as consultas seguintes sem nome de banco vão para ele. Banco atual — SELECT DATABASE();.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No PostgreSQL não existe USE: para trocar, use \\c nome_do_banco (é uma nova conexão)."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "selecionar banco",
      "trocar de banco",
      "use",
      "básico"
    ]
  },
  {
    "id": "my-vertical",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Exibição vertical de linhas largas (\\G)",
    "comando": "SELECT * FROM orders LIMIT 1\\G",
    "modelo": "SELECT * FROM {{TABLE}} LIMIT 1\\G",
    "descricao": "Terminar com \\G em vez de \";\" mostra cada campo numa linha separada — útil quando há muitas colunas.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql, o mesmo é ativado com o comando \\x."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "saída vertical",
      "exibição vertical",
      "muitas colunas"
    ]
  },
  {
    "id": "my-cnf-client",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Arquivo ~/.my.cnf: login sem digitar a senha",
    "comando": "nano ~/.my.cnf",
    "descricao": "A seção [client] com user= e password= permite que scripts e o mysqldump entrem sem passar a senha na linha de comando. Restrinja as permissões logo em seguida: chmod 600 ~/.my.cnf.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "A senha fica gravada no arquivo em texto puro — permissões 600 são obrigatórias; melhor ainda é o login pelo socket (sudo mysql)."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "my.cnf",
      "senha em arquivo",
      "login sem senha",
      "mysqldump sem senha"
    ]
  },
  {
    "id": "my-mariadb-client",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Cliente mariadb (MariaDB 10.4+ / 11)",
    "comando": "sudo mariadb",
    "descricao": "Nas versões novas do MariaDB, o comando principal é mariadb (assim como mariadb-dump e mariadb-admin). Os nomes antigos mysql, mysqldump e mysqladmin funcionam como links.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MySQL: só mysql, mysqldump, mysqladmin."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "cliente mariadb"
    ]
  },
  {
    "id": "my-help",
    "plataforma": "mysql",
    "categoria": "sql-connect",
    "titulo": "Ajuda de um comando no cliente",
    "comando": "HELP 'CREATE USER';",
    "descricao": "Ajuda embutida sobre a sintaxe de um comando (se as tabelas de ajuda estiverem instaladas). Lista de seções — HELP CONTENTS;.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "ajuda",
      "help",
      "sintaxe"
    ]
  },
  {
    "id": "pg-connect-user",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Entra no PostgreSQL com um usuário",
    "comando": "psql -h localhost -U app_user -d shop",
    "modelo": "psql -h localhost -U {{USERNAME}} -d {{DATABASE}}",
    "descricao": "Conecta a um banco com um usuário do banco de dados. A senha é pedida. Para sair: \\q. Sem -h localhost, o psql usa o socket e confere o usuário do sistema (peer) — por isso o administrador entra assim: sudo -u postgres psql.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "entrar no postgres",
      "conectar no postgres",
      "login postgres",
      "básico"
    ]
  },
  {
    "id": "pg-connect-remote",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Conecta a um servidor PostgreSQL remoto",
    "comando": "psql -h 192.168.1.20 -p 5432 -U app_user -d shop",
    "modelo": "psql -h {{HOST}} -p 5432 -U {{USERNAME}} -d {{DATABASE}}",
    "descricao": "A porta padrão é 5432. Se não conectar: o servidor escuta só em localhost (listen_addresses), não há linha para o seu endereço no pg_hba.conf ou a porta está bloqueada.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Sem TLS, os dados trafegam em texto puro — é mais seguro usar um túnel SSH."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "conexão remota",
      "porta 5432",
      "postgres remoto",
      "acesso remoto postgres"
    ]
  },
  {
    "id": "pg-exec-c",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Executa uma única consulta pelo terminal",
    "comando": "sudo -u postgres psql -c \"SELECT version();\"",
    "descricao": "A opção -c executa a consulta e sai. Para um banco específico, acrescente -d nome_do_banco. As opções -At tiram bordas e cabeçalhos — prático em scripts.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "exemplos": [
        {
          "comando": "sudo -u postgres psql -d shop -Atc \"SELECT count(*) FROM orders;\"",
          "descricao": "só o número"
        }
      ],
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "psql -c",
      "consulta pelo bash",
      "sql no terminal",
      "rodar consulta",
      "básico"
    ]
  },
  {
    "id": "pg-run-file",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Executa um script SQL a partir de arquivo",
    "comando": "psql -h localhost -U app_user -d shop -v ON_ERROR_STOP=1 -f script.sql",
    "modelo": "psql -h localhost -U {{USERNAME}} -d {{DATABASE}} -v ON_ERROR_STOP=1 -f {{FILE}}",
    "descricao": "Executa os comandos do arquivo; -v ON_ERROR_STOP=1 interrompe a execução no primeiro erro. O -h localhost é necessário para entrar com senha: sem ele o psql vai pelo socket com verificação peer e só aceita o usuário do sistema de mesmo nome (erro «Peer authentication failed»). Como administrador: sudo -u postgres psql -d shop -f script.sql. Dentro do psql — \\i script.sql.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Confira antes o conteúdo do script."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "executar script",
      "rodar arquivo sql",
      "importar sql",
      "psql -f"
    ]
  },
  {
    "id": "pg-conninfo",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Onde estou conectado (\\conninfo)",
    "comando": "\\conninfo",
    "descricao": "Banco, usuário, endereço e porta da conexão atual.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "conexão atual",
      "onde estou conectado",
      "conninfo",
      "básico"
    ]
  },
  {
    "id": "pg-switch-db",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Troca para outro banco (\\c)",
    "comando": "\\c shop",
    "modelo": "\\c {{DATABASE}}",
    "descricao": "Abre uma nova conexão com o banco indicado. No PostgreSQL não dá para acessar tabelas de outro banco na mesma consulta.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL usa-se USE nome_do_banco;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "trocar de banco",
      "mudar banco",
      "use",
      "conectar banco",
      "básico"
    ]
  },
  {
    "id": "pg-quit",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Sai do psql",
    "comando": "\\q",
    "descricao": "Sai do cliente. Também funcionam exit e quit (PostgreSQL 11+) e Ctrl+D.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No mysql — exit ou \\q."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "sair",
      "fechar psql",
      "quit",
      "básico"
    ]
  },
  {
    "id": "pg-help",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Ajuda do psql: comandos e sintaxe SQL",
    "comando": "\\?",
    "descricao": "\\? — todos os comandos internos do psql. \\h — lista de comandos SQL, \\h CREATE USER — sintaxe de um comando específico.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "exemplos": [
        {
          "comando": "\\h CREATE ROLE",
          "descricao": "sintaxe do comando"
        }
      ],
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "ajuda",
      "help",
      "sintaxe"
    ]
  },
  {
    "id": "pg-expanded",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Saída vertical (\\x)",
    "comando": "\\x auto",
    "descricao": "Linhas largas são exibidas campo a campo, «campo | valor». \\x — liga/desliga, \\x auto — automático, quando não cabe na tela.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No mysql — terminar a consulta com \\G em vez de «;»."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "saída vertical",
      "modo expandido",
      "\\x"
    ]
  },
  {
    "id": "pg-timing",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Mostra o tempo de execução das consultas",
    "comando": "\\timing on",
    "descricao": "Depois de cada consulta o psql escreve «Time: … ms». Útil para achar consultas lentas.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "O mysql sempre mostra o tempo de execução."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "tempo da consulta",
      "consulta lenta",
      "timing"
    ]
  },
  {
    "id": "pg-pgpass",
    "plataforma": "postgresql",
    "categoria": "sql-connect",
    "titulo": "Arquivo ~/.pgpass: entrar sem digitar senha",
    "comando": "nano ~/.pgpass",
    "descricao": "Linhas no formato host:porta:banco:usuário:senha. O arquivo precisa ter chmod 600, senão o psql o ignora.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "A senha fica no arquivo em texto puro."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "pgpass",
      "senha em arquivo",
      "login sem senha"
    ]
  },
  {
    "id": "sql-version",
    "plataforma": "sql",
    "categoria": "sql-connect",
    "titulo": "Versão do servidor de banco de dados",
    "comando": "SELECT version();",
    "descricao": "Mostra a versão: por exemplo «8.0.39», «10.11.6-MariaDB» ou «PostgreSQL 16.4 …». Por ela você sabe se está diante de um MySQL ou de um MariaDB.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "versão",
      "qual versão",
      "version",
      "básico"
    ]
  },
  {
    "id": "my-show-dbs",
    "plataforma": "mysql",
    "categoria": "sql-databases",
    "titulo": "Lista os bancos de dados (no cliente)",
    "comando": "SHOW DATABASES;",
    "descricao": "Todos os bancos a que o usuário tem acesso. Os de sistema — mysql, information_schema, performance_schema, sys — não mexa neles.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql — \\l."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "listar bancos",
      "quais bancos existem",
      "show databases",
      "básico"
    ]
  },
  {
    "id": "my-create-db",
    "plataforma": "mysql",
    "categoria": "sql-databases",
    "titulo": "Cria um banco de dados",
    "comando": "CREATE DATABASE shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;",
    "modelo": "CREATE DATABASE {{DATABASE}} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;",
    "descricao": "utf8mb4 é Unicode completo (acentos, emojis). A codificação antiga utf8 do MySQL não guarda todos os caracteres. As permissões do usuário precisam ser concedidas à parte (seção «Usuários e permissões»).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: CREATE DATABASE shop OWNER app_user ENCODING 'UTF8';"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "criar banco",
      "novo banco",
      "create database",
      "básico"
    ]
  },
  {
    "id": "my-drop-db",
    "plataforma": "mysql",
    "categoria": "sql-databases",
    "titulo": "Apaga um banco de dados",
    "comando": "DROP DATABASE shop;",
    "modelo": "DROP DATABASE {{DATABASE}};",
    "descricao": "Apaga o banco com todas as tabelas e dados, sem perguntar e sem «lixeira».",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Não tem como desfazer. Faça antes um backup (mysqldump) e confirme que o banco não está em uso."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "apagar banco",
      "excluir banco",
      "drop database"
    ]
  },
  {
    "id": "my-current-db",
    "plataforma": "mysql",
    "categoria": "sql-databases",
    "titulo": "Banco atual",
    "comando": "SELECT DATABASE();",
    "descricao": "NULL — nenhum banco selecionado (falta o USE).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: SELECT current_database();"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "banco atual",
      "qual banco estou"
    ]
  },
  {
    "id": "my-show-create-db",
    "plataforma": "mysql",
    "categoria": "sql-databases",
    "titulo": "Codificação do banco (SHOW CREATE DATABASE)",
    "comando": "SHOW CREATE DATABASE shop;",
    "modelo": "SHOW CREATE DATABASE {{DATABASE}};",
    "descricao": "Mostra com qual codificação e collation o banco foi criado. Se não for utf8mb4, podem aparecer caracteres embaralhados (acentos quebrados) e erros com emojis.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "codificação do banco",
      "charset",
      "collation",
      "acentos quebrados"
    ]
  },
  {
    "id": "pg-list-dbs",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Lista os bancos de dados (\\l)",
    "comando": "\\l",
    "descricao": "Bancos, seus donos e codificações. \\l+ — mostra também o tamanho. Não apague os bancos de sistema template0, template1 e postgres.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL — SHOW DATABASES;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "listar bancos",
      "quais bancos existem",
      "\\l",
      "básico"
    ]
  },
  {
    "id": "pg-list-dbs-size",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Lista os bancos com tamanhos (\\l+)",
    "comando": "\\l+",
    "descricao": "O mesmo que \\l, mais o tamanho de cada banco e o tablespace.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "tamanho dos bancos",
      "espaço em disco",
      "tablespace"
    ]
  },
  {
    "id": "pg-create-db",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Cria um banco de dados",
    "comando": "CREATE DATABASE shop OWNER app_user ENCODING 'UTF8';",
    "modelo": "CREATE DATABASE {{DATABASE}} OWNER {{USERNAME}} ENCODING 'UTF8';",
    "descricao": "O dono (OWNER) recebe todas as permissões sobre o banco. O usuário precisa existir (CREATE ROLE). Pelo terminal, o mesmo se faz com sudo -u postgres createdb -O app_user shop.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: CREATE DATABASE shop CHARACTER SET utf8mb4;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "criar banco",
      "novo banco",
      "create database",
      "básico"
    ]
  },
  {
    "id": "pg-createdb-sh",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Cria um banco pelo terminal (createdb)",
    "comando": "sudo -u postgres createdb -O app_user shop",
    "modelo": "sudo -u postgres createdb -O {{USERNAME}} {{DATABASE}}",
    "descricao": "Utilitário que encapsula o CREATE DATABASE. Para apagar — dropdb (cuidado!).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "createdb",
      "criar banco pelo terminal",
      "dropdb"
    ]
  },
  {
    "id": "pg-drop-db",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Apaga um banco de dados",
    "comando": "DROP DATABASE shop;",
    "modelo": "DROP DATABASE {{DATABASE}};",
    "descricao": "Apaga o banco inteiro. Não funciona enquanto houver alguém conectado nele (PostgreSQL 13+: DROP DATABASE shop WITH (FORCE); — desconecta todos).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Não tem como desfazer. Faça antes um pg_dump."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "apagar banco",
      "excluir banco",
      "drop database",
      "derrubar conexões"
    ]
  },
  {
    "id": "pg-rename-db",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Renomeia um banco",
    "comando": "ALTER DATABASE shop RENAME TO shop_old;",
    "descricao": "Só é possível renomear quando ninguém está conectado ao banco (nem você — conecte-se ao banco postgres).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL não existe renomear banco: cria-se um novo e transfere-se o dump."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "renomear banco",
      "mudar nome do banco"
    ]
  },
  {
    "id": "pg-current-db",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Banco e usuário atuais",
    "comando": "SELECT current_database(), current_user;",
    "descricao": "Em qual banco e com qual usuário você está trabalhando agora.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: SELECT DATABASE(), CURRENT_USER();"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "banco atual",
      "usuário atual"
    ]
  },
  {
    "id": "pg-schemas",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Schemas dentro do banco (\\dn)",
    "comando": "\\dn",
    "descricao": "O schema é uma «pasta» para tabelas dentro do banco. Por padrão tudo fica no schema public. Tabelas de outro schema: \\dt nome_do_schema.*",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL a palavra SCHEMA é só sinônimo de DATABASE."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "schemas",
      "schema",
      "esquema"
    ]
  },
  {
    "id": "pg-search-path",
    "plataforma": "postgresql",
    "categoria": "sql-databases",
    "titulo": "Onde procurar as tabelas (search_path)",
    "comando": "SHOW search_path;",
    "descricao": "Ordem dos schemas em que são procuradas as tabelas sem schema explícito. Para mudar na sessão: SET search_path TO app, public;",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "search_path",
      "schema padrão",
      "tabela não encontrada"
    ]
  },
  {
    "id": "my-show-tables",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Lista as tabelas",
    "comando": "SHOW TABLES;",
    "descricao": "Tabelas do banco atual (antes, USE nome_do_banco;). Tabelas de outro banco — SHOW TABLES FROM shop;",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql — \\dt."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "listar tabelas",
      "quais tabelas",
      "show tables",
      "básico"
    ]
  },
  {
    "id": "my-describe",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Estrutura da tabela (DESCRIBE)",
    "comando": "DESCRIBE orders;",
    "modelo": "DESCRIBE {{TABLE}};",
    "descricao": "Colunas, seus tipos, se aceitam NULL, chaves e valores padrão. Forma curta — DESC orders;",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql — \\d orders."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "estrutura da tabela",
      "colunas",
      "describe",
      "campos",
      "básico"
    ]
  },
  {
    "id": "my-show-create-table",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Descrição completa da tabela (SHOW CREATE TABLE)",
    "comando": "SHOW CREATE TABLE orders\\G",
    "modelo": "SHOW CREATE TABLE {{TABLE}}\\G",
    "descricao": "O comando CREATE TABLE pronto: tipos, índices, chaves estrangeiras, engine (InnoDB/MyISAM) e codificação.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "create table",
      "engine da tabela",
      "ddl da tabela"
    ]
  },
  {
    "id": "my-show-index",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Índices da tabela",
    "comando": "SHOW INDEX FROM orders;",
    "modelo": "SHOW INDEX FROM {{TABLE}};",
    "descricao": "Quais índices existem e em quais colunas. Falta de índice na coluna usada no WHERE é causa comum de consultas lentas.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql — \\d orders (índices no fim) ou \\di."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "índices",
      "index",
      "consulta lenta"
    ]
  },
  {
    "id": "my-table-status",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Tabelas: engine, número de linhas, tamanho",
    "comando": "SHOW TABLE STATUS;",
    "descricao": "Para cada tabela do banco atual: engine, número aproximado de linhas (no InnoDB é estimativa), tamanho dos dados e dos índices.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "tamanho das tabelas",
      "engine",
      "espaço em disco"
    ]
  },
  {
    "id": "my-create-table",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Cria uma tabela (exemplo)",
    "comando": "CREATE TABLE customers (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(255) UNIQUE,\n  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;",
    "descricao": "Exemplo de tabela com número que cresce sozinho (AUTO_INCREMENT), nome obrigatório e e-mail único. Use a engine InnoDB — ela suporta transações e se recupera após falhas.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: id SERIAL PRIMARY KEY (ou GENERATED ALWAYS AS IDENTITY), tipo TIMESTAMP em vez de DATETIME, sem ENGINE e CHARSET."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "criar tabela",
      "auto_increment",
      "create table"
    ]
  },
  {
    "id": "my-add-column",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Adiciona uma coluna",
    "comando": "ALTER TABLE customers ADD COLUMN phone VARCHAR(20) NULL AFTER email;",
    "descricao": "Adiciona uma coluna. AFTER — posição (só no MySQL/MariaDB). Em tabelas grandes a operação pode demorar.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: ALTER TABLE customers ADD COLUMN phone VARCHAR(20); — sem AFTER, a coluna sempre vai para o fim."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "adicionar coluna",
      "novo campo",
      "alter table"
    ]
  },
  {
    "id": "my-modify-column",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Altera o tipo da coluna",
    "comando": "ALTER TABLE customers MODIFY COLUMN name VARCHAR(200) NOT NULL;",
    "descricao": "Muda o tipo ou o tamanho da coluna. A tabela pode ser reconstruída e ficar bloqueada durante a operação.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Diminuir o tamanho pode cortar dados."
      ],
      "diferencas": "PostgreSQL: ALTER TABLE customers ALTER COLUMN name TYPE VARCHAR(200);"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "alterar coluna",
      "mudar tipo",
      "modify column"
    ]
  },
  {
    "id": "my-rename-table",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Renomeia uma tabela",
    "comando": "RENAME TABLE customers TO clients;",
    "descricao": "Renomeia a tabela; permissões e índices são mantidos. Aplicações que usam o nome antigo vão parar de funcionar.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: ALTER TABLE customers RENAME TO clients;"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "renomear tabela",
      "rename table"
    ]
  },
  {
    "id": "my-drop-table",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Apaga uma tabela",
    "comando": "DROP TABLE customers;",
    "modelo": "DROP TABLE {{TABLE}};",
    "descricao": "Apaga a tabela junto com os dados.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Não tem como desfazer. Antes: mysqldump banco tabela > copia.sql."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "apagar tabela",
      "excluir tabela",
      "drop table"
    ]
  },
  {
    "id": "my-truncate",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Esvazia a tabela (TRUNCATE)",
    "comando": "TRUNCATE TABLE sessions;",
    "modelo": "TRUNCATE TABLE {{TABLE}};",
    "descricao": "Apaga todas as linhas instantaneamente e zera o contador do AUTO_INCREMENT. A estrutura da tabela continua.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Não tem como desfazer, o ROLLBACK não ajuda."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "esvaziar tabela",
      "limpar tabela",
      "truncate"
    ]
  },
  {
    "id": "sql-create-index",
    "plataforma": "sql",
    "categoria": "sql-tables",
    "titulo": "Cria um índice",
    "comando": "CREATE INDEX idx_orders_customer ON orders (customer_id);",
    "descricao": "O índice acelera a busca pela coluna (WHERE customer_id = …), mas deixa a escrita um pouco mais lenta. Criá-lo numa tabela grande pode bloqueá-la.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "PostgreSQL sem bloquear a escrita: CREATE INDEX CONCURRENTLY …; MySQL 8 / MariaDB — em geral online no InnoDB."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "índice",
      "criar índice",
      "acelerar consulta",
      "consulta lenta"
    ]
  },
  {
    "id": "sql-drop-index",
    "plataforma": "mysql",
    "categoria": "sql-tables",
    "titulo": "Apaga um índice",
    "comando": "DROP INDEX idx_orders_customer ON orders;",
    "descricao": "Apaga o índice (os dados não são afetados). As consultas que o usavam ficarão mais lentas. No MySQL / MariaDB é obrigatório indicar a tabela (ON nome_da_tabela).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: DROP INDEX idx_orders_customer; — sem ON nome_da_tabela (veja o verbete do PostgreSQL)."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "apagar índice",
      "drop index"
    ]
  },
  {
    "id": "pg-drop-index",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Apaga um índice",
    "comando": "DROP INDEX idx_orders_customer;",
    "descricao": "Apaga o índice (os dados não são afetados). Não precisa indicar a tabela — o nome do índice é único no schema. Numa tabela muito usada é mais seguro DROP INDEX CONCURRENTLY idx_orders_customer; (não bloqueia a escrita, mas não funciona dentro de transação).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL / MariaDB: DROP INDEX idx_orders_customer ON orders;"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "apagar índice",
      "drop index"
    ]
  },
  {
    "id": "pg-list-tables",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Lista as tabelas (\\dt)",
    "comando": "\\dt",
    "descricao": "Tabelas do banco atual (schema public). \\dt+ — com tamanhos, \\dt *.* — em todos os schemas.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL — SHOW TABLES;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "listar tabelas",
      "quais tabelas",
      "\\dt",
      "básico"
    ]
  },
  {
    "id": "pg-describe",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Estrutura da tabela (\\d)",
    "comando": "\\d orders",
    "modelo": "\\d {{TABLE}}",
    "descricao": "Colunas, tipos, valores padrão, índices, restrições e chaves estrangeiras. \\d+ — também o tamanho e a descrição.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL — DESCRIBE orders;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "estrutura da tabela",
      "colunas",
      "describe",
      "campos",
      "básico"
    ]
  },
  {
    "id": "pg-list-indexes",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Índices (\\di)",
    "comando": "\\di",
    "descricao": "Todos os índices do banco atual. Os índices de uma tabela aparecem no fim da saída de \\d nome_da_tabela.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "índices",
      "index",
      "\\di"
    ]
  },
  {
    "id": "pg-list-views",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Views e sequences (\\dv, \\ds)",
    "comando": "\\dv",
    "descricao": "\\dv — views, \\ds — sequences (contadores para id), \\df — funções.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "view",
      "sequence",
      "funções",
      "visões"
    ]
  },
  {
    "id": "pg-create-table",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Cria uma tabela (exemplo)",
    "comando": "CREATE TABLE customers (\n  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(255) UNIQUE,\n  created_at TIMESTAMP DEFAULT now()\n);",
    "descricao": "Exemplo de tabela com número automático (IDENTITY; em exemplos antigos aparece SERIAL — tem o mesmo efeito na prática).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: id INT AUTO_INCREMENT PRIMARY KEY, tipo DATETIME, ENGINE=InnoDB."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "criar tabela",
      "serial",
      "identity",
      "create table"
    ]
  },
  {
    "id": "pg-alter-type",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Altera o tipo da coluna",
    "comando": "ALTER TABLE customers ALTER COLUMN name TYPE VARCHAR(200);",
    "descricao": "Muda o tipo da coluna. Se a conversão não for óbvia, acrescente USING name::novo_tipo. A tabela fica bloqueada enquanto é reescrita.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: ALTER TABLE customers MODIFY COLUMN name VARCHAR(200);"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "alterar coluna",
      "mudar tipo",
      "alter column"
    ]
  },
  {
    "id": "pg-rename-table",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Renomeia uma tabela ou coluna",
    "comando": "ALTER TABLE customers RENAME TO clients;",
    "descricao": "Coluna: ALTER TABLE clients RENAME COLUMN name TO full_name;",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: RENAME TABLE customers TO clients;"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "renomear tabela",
      "renomear coluna",
      "rename"
    ]
  },
  {
    "id": "pg-drop-table",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Apaga uma tabela",
    "comando": "DROP TABLE customers;",
    "modelo": "DROP TABLE {{TABLE}};",
    "descricao": "Apaga a tabela com os dados. Se outras tabelas apontam para ela, é preciso CASCADE (apaga também as referências!).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Não tem como desfazer (a não ser dentro de uma transação BEGIN aberta — no PostgreSQL o DROP pode ser desfeito com ROLLBACK antes do COMMIT)."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "apagar tabela",
      "excluir tabela",
      "drop table",
      "cascade"
    ]
  },
  {
    "id": "pg-truncate",
    "plataforma": "postgresql",
    "categoria": "sql-tables",
    "titulo": "Esvazia a tabela (TRUNCATE)",
    "comando": "TRUNCATE TABLE sessions RESTART IDENTITY;",
    "modelo": "TRUNCATE TABLE {{TABLE}} RESTART IDENTITY;",
    "descricao": "Apaga todas as linhas instantaneamente; RESTART IDENTITY zera o contador do id.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Não tem como desfazer depois do COMMIT."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "esvaziar tabela",
      "limpar tabela",
      "truncate"
    ]
  },
  {
    "id": "sql-select-limit",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Mostra as primeiras linhas da tabela",
    "comando": "SELECT * FROM orders LIMIT 10;",
    "modelo": "SELECT * FROM {{TABLE}} LIMIT 10;",
    "descricao": "O jeito mais seguro de espiar uma tabela: * — todas as colunas, LIMIT 10 — no máximo 10 linhas. Sem LIMIT, uma tabela grande pode demorar muito para ser exibida.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "ver tabela",
      "select",
      "primeiras linhas",
      "limit",
      "básico"
    ]
  },
  {
    "id": "sql-count",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Quantas linhas tem a tabela",
    "comando": "SELECT COUNT(*) FROM orders;",
    "modelo": "SELECT COUNT(*) FROM {{TABLE}};",
    "descricao": "Número exato de linhas. Em tabelas muito grandes a contagem pode demorar.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "quantidade de linhas",
      "contar registros",
      "count",
      "básico"
    ]
  },
  {
    "id": "sql-select-where",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Seleciona linhas por condição (WHERE)",
    "comando": "SELECT id, status, total FROM orders WHERE status = 'new';",
    "descricao": "As colunas indicadas das linhas cujo status é igual a «new». Textos e datas vão entre aspas simples. Várias condições — AND / OR.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "exemplos": [
        {
          "comando": "SELECT * FROM orders WHERE total > 1000 AND status <> 'cancelled';",
          "descricao": "várias condições"
        }
      ],
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "where",
      "filtro",
      "condição",
      "filtrar registros",
      "básico"
    ]
  },
  {
    "id": "sql-like",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Busca por parte do texto (LIKE)",
    "comando": "SELECT * FROM customers WHERE email LIKE '%@example.com';",
    "descricao": "% — qualquer quantidade de quaisquer caracteres, _ — um caractere.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "MySQL/MariaDB: o LIKE em geral não diferencia maiúsculas de minúsculas (depende da collation da coluna). PostgreSQL: o LIKE diferencia; sem diferenciar — ILIKE."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "buscar texto",
      "like",
      "ilike",
      "contém",
      "pesquisa parcial",
      "básico"
    ]
  },
  {
    "id": "sql-order",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Ordenação (ORDER BY)",
    "comando": "SELECT * FROM orders ORDER BY created_at DESC LIMIT 20;",
    "descricao": "Os últimos 20 pedidos: DESC — decrescente (mais novos no topo), ASC — crescente.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "ordenar",
      "order by",
      "últimos registros",
      "básico"
    ]
  },
  {
    "id": "sql-group-by",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Agrupamento e contagem (GROUP BY)",
    "comando": "SELECT status, COUNT(*) AS n, SUM(total) AS sum FROM orders GROUP BY status ORDER BY n DESC;",
    "descricao": "Quantos pedidos e qual o valor total em cada status. Condição sobre os grupos — HAVING COUNT(*) > 10.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "agrupar",
      "estatística",
      "group by",
      "totais"
    ]
  },
  {
    "id": "sql-join",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Junta duas tabelas (JOIN)",
    "comando": "SELECT o.id, c.name, o.total\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nLIMIT 20;",
    "descricao": "Pedidos com os nomes dos clientes. O JOIN só mantém as linhas que têm par; LEFT JOIN — todos os pedidos, mesmo sem cliente (os campos do cliente virão NULL).",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "join",
      "juntar tabelas",
      "relacionar tabelas",
      "left join"
    ]
  },
  {
    "id": "sql-distinct",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Valores únicos (DISTINCT)",
    "comando": "SELECT DISTINCT status FROM orders;",
    "descricao": "Quais valores aparecem de fato na coluna.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "valores únicos",
      "distinct",
      "sem repetição"
    ]
  },
  {
    "id": "sql-null",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Valores vazios (IS NULL)",
    "comando": "SELECT * FROM customers WHERE email IS NULL;",
    "descricao": "NULL significa «sem valor». A comparação = NULL nunca funciona, só IS NULL / IS NOT NULL.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "null",
      "vazios",
      "campo vazio"
    ]
  },
  {
    "id": "sql-in-between",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Lista de valores e intervalo (IN, BETWEEN)",
    "comando": "SELECT * FROM orders WHERE status IN ('new', 'paid') AND created_at BETWEEN '2026-01-01' AND '2026-01-31';",
    "descricao": "IN — um dos valores listados; BETWEEN — intervalo inclusive. Para data e hora, é melhor definir o fim do intervalo como < '2026-02-01'.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "in",
      "between",
      "intervalo de datas",
      "período"
    ]
  },
  {
    "id": "sql-dates",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Registros das últimas 24 horas",
    "comando": "SELECT * FROM orders WHERE created_at > NOW() - INTERVAL '1' DAY;",
    "descricao": "A hora atual é NOW(). A escrita do intervalo INTERVAL '1' DAY (número entre aspas, unidade sem aspas) é padrão SQL e funciona tanto no MySQL / MariaDB quanto no PostgreSQL. Unidades: MINUTE, HOUR, DAY, MONTH, YEAR.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "Formas curtas que só funcionam em um SGBD: MySQL / MariaDB — INTERVAL 1 DAY (sem aspas), PostgreSQL — INTERVAL '1 day' (tudo entre aspas)."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "últimas 24 horas",
      "data",
      "interval",
      "ontem"
    ]
  },
  {
    "id": "sql-offset",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Paginação (LIMIT … OFFSET)",
    "comando": "SELECT * FROM orders ORDER BY id LIMIT 50 OFFSET 100;",
    "descricao": "Pula 100 linhas e mostra as 50 seguintes. Sem ORDER BY a ordem das linhas não é garantida.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "O MySQL também entende a forma curta LIMIT 100, 50; o PostgreSQL — só LIMIT … OFFSET …"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "offset",
      "paginação",
      "páginas"
    ]
  },
  {
    "id": "sql-concat",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Concatena textos (CONCAT)",
    "comando": "SELECT CONCAT(name, ' <', email, '>') FROM customers LIMIT 10;",
    "descricao": "O CONCAT funciona nos dois SGBDs.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "No PostgreSQL existe também o operador ||. No MySQL, por padrão, || significa OU lógico — use CONCAT."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "concat",
      "concatenar",
      "juntar texto"
    ]
  },
  {
    "id": "sql-explain",
    "plataforma": "sql",
    "categoria": "sql-basics",
    "titulo": "Por que a consulta está lenta (EXPLAIN)",
    "comando": "EXPLAIN SELECT * FROM orders WHERE customer_id = 42;",
    "descricao": "Plano de execução: mostra se a consulta usa índice. No MySQL procure type = ALL (varredura completa da tabela), no PostgreSQL — Seq Scan numa tabela grande.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "O EXPLAIN ANALYZE executa de verdade a consulta (inclusive UPDATE/DELETE!) — use-o só com SELECT."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "explain",
      "consulta lenta",
      "plano de execução",
      "lentidão"
    ]
  },
  {
    "id": "sql-identifiers",
    "plataforma": "mysql",
    "categoria": "sql-basics",
    "titulo": "Nomes com caracteres especiais e aspas",
    "comando": "SELECT `order` FROM `my-table`;",
    "descricao": "Se o nome da tabela ou coluna coincide com uma palavra reservada ou contém hífen, no MySQL / MariaDB ele vai entre crases `nome` (no teclado ABNT2: Shift + tecla do acento agudo, depois espaço). Valores de texto sempre entre aspas simples.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL — aspas duplas \"nome\" (veja o verbete do PostgreSQL). No MySQL, aspas duplas para nomes só funcionam no modo ANSI_QUOTES."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "aspas",
      "crase",
      "backtick",
      "palavra reservada"
    ]
  },
  {
    "id": "pg-identifiers",
    "plataforma": "postgresql",
    "categoria": "sql-basics",
    "titulo": "Nomes com caracteres especiais e aspas",
    "comando": "SELECT \"order\" FROM \"my-table\";",
    "descricao": "Se o nome da tabela ou coluna coincide com uma palavra reservada ou contém hífen, no PostgreSQL ele vai entre aspas duplas. Nome entre aspas diferencia maiúsculas de minúsculas: \"Orders\" e orders são tabelas diferentes. Valores de texto sempre entre aspas simples.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL / MariaDB — crases `nome`."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "aspas",
      "aspas duplas",
      "palavra reservada"
    ]
  },
  {
    "id": "sql-insert",
    "plataforma": "sql",
    "categoria": "sql-change",
    "titulo": "Insere uma linha (INSERT)",
    "comando": "INSERT INTO customers (name, email) VALUES ('João Silva', 'joao@example.com');",
    "descricao": "Liste as colunas e os valores na mesma ordem. Colunas com AUTO_INCREMENT/IDENTITY e com valor padrão podem ser omitidas.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "inserir registro",
      "insert",
      "adicionar linha",
      "básico"
    ]
  },
  {
    "id": "sql-update",
    "plataforma": "sql",
    "categoria": "sql-change",
    "titulo": "Altera linhas (UPDATE … WHERE)",
    "comando": "UPDATE orders SET status = 'paid' WHERE id = 1001;",
    "descricao": "Muda os valores nas linhas que atendem ao WHERE. Regra: execute antes um SELECT com o mesmo WHERE e confirme que foram selecionadas exatamente as linhas certas.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "avisos": [
        "UPDATE sem WHERE altera TODAS as linhas da tabela.",
        "Mais seguro: BEGIN; UPDATE …; conferir com SELECT; COMMIT; (ou ROLLBACK;)."
      ]
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "alterar registro",
      "update",
      "atualizar dados",
      "básico"
    ]
  },
  {
    "id": "sql-delete",
    "plataforma": "sql",
    "categoria": "sql-change",
    "titulo": "Apaga linhas (DELETE … WHERE)",
    "comando": "DELETE FROM sessions WHERE created_at < '2026-01-01';",
    "descricao": "Apaga as linhas que atendem à condição. Confira antes: SELECT COUNT(*) FROM sessions WHERE created_at < '2026-01-01';",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "avisos": [
        "DELETE sem WHERE apaga TODAS as linhas.",
        "Exclusões grandes é melhor fazer em lotes (MySQL: … LIMIT 10000)."
      ]
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "apagar registros",
      "excluir linhas",
      "delete",
      "básico"
    ]
  },
  {
    "id": "my-upsert",
    "plataforma": "mysql",
    "categoria": "sql-change",
    "titulo": "Insere ou atualiza (ON DUPLICATE KEY)",
    "comando": "INSERT INTO settings (name, value) VALUES ('mode', 'on')\n  ON DUPLICATE KEY UPDATE value = VALUES(value);",
    "descricao": "Se já existe uma linha com essa chave, atualiza; senão, insere. Precisa de PRIMARY KEY ou UNIQUE em name.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: … ON CONFLICT (name) DO UPDATE SET value = EXCLUDED.value;"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "upsert",
      "inserir ou atualizar",
      "on duplicate key"
    ]
  },
  {
    "id": "pg-upsert",
    "plataforma": "postgresql",
    "categoria": "sql-change",
    "titulo": "Insere ou atualiza (ON CONFLICT)",
    "comando": "INSERT INTO settings (name, value) VALUES ('mode', 'on')\n  ON CONFLICT (name) DO UPDATE SET value = EXCLUDED.value;",
    "descricao": "Se já existe uma linha com esse name, atualiza o valor. EXCLUDED — os valores que se tentou inserir. ON CONFLICT DO NOTHING — simplesmente ignora.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: ON DUPLICATE KEY UPDATE."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "upsert",
      "inserir ou atualizar",
      "on conflict"
    ]
  },
  {
    "id": "pg-returning",
    "plataforma": "postgresql",
    "categoria": "sql-change",
    "titulo": "Devolve as linhas alteradas (RETURNING)",
    "comando": "UPDATE orders SET status = 'paid' WHERE id = 1001 RETURNING id, status;",
    "descricao": "Mostra na hora o que mudou (funciona com INSERT, UPDATE, DELETE).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MariaDB 10.5+ o RETURNING existe no INSERT e no DELETE; no MySQL não existe."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "returning",
      "linhas alteradas"
    ]
  },
  {
    "id": "sql-transaction",
    "plataforma": "sql",
    "categoria": "sql-transactions",
    "titulo": "Alteração segura dentro de transação",
    "comando": "BEGIN;\nUPDATE orders SET status = 'cancelled' WHERE id = 1001;\nSELECT id, status FROM orders WHERE id = 1001;\nCOMMIT;",
    "descricao": "Tudo entre BEGIN e COMMIT é aplicado por inteiro ou nada é aplicado. Se o resultado do SELECT não for o esperado, em vez de COMMIT escreva ROLLBACK; e as alterações serão desfeitas.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "diferencas": "MySQL: tabelas MyISAM não têm transação — o ROLLBACK não ajuda. No MySQL pode-se escrever START TRANSACTION em vez de BEGIN. No PostgreSQL até CREATE/DROP TABLE são desfeitos na transação."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "transação",
      "begin",
      "commit",
      "rollback",
      "desfazer alterações",
      "básico"
    ]
  },
  {
    "id": "sql-rollback",
    "plataforma": "sql",
    "categoria": "sql-transactions",
    "titulo": "Desfaz as alterações da transação (ROLLBACK)",
    "comando": "ROLLBACK;",
    "descricao": "Desfaz tudo o que foi feito depois do BEGIN e ainda não confirmado com COMMIT. Depois do COMMIT não dá mais para desfazer.",
    "detalhes": {
      "onde": "Dentro do cliente do banco: mysql (prompt mysql> ou MariaDB [(none)]>) ou psql (prompt nome_do_banco=#). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "desfazer",
      "rollback",
      "cancelar alteração"
    ]
  },
  {
    "id": "my-autocommit",
    "plataforma": "mysql",
    "categoria": "sql-transactions",
    "titulo": "Modo de confirmação automática (autocommit)",
    "comando": "SELECT @@autocommit;",
    "descricao": "1 — cada comando é confirmado na hora (é o padrão). Para o modo manual na sessão: SET autocommit = 0; (depois, COMMIT obrigatório).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql: \\set AUTOCOMMIT off."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "autocommit",
      "confirmação automática"
    ]
  },
  {
    "id": "my-users-list",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Lista os usuários",
    "comando": "SELECT user, host FROM mysql.user;",
    "descricao": "No MySQL o usuário é o par «nome@host»: 'app_user'@'localhost' e 'app_user'@'%' são dois usuários diferentes, com senhas e permissões diferentes. % — qualquer endereço.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "administrador (root)",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No psql — \\du."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "listar usuários",
      "quem existe",
      "mysql.user",
      "básico"
    ]
  },
  {
    "id": "my-whoami",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Com qual usuário estou trabalhando",
    "comando": "SELECT CURRENT_USER(), USER();",
    "descricao": "CURRENT_USER — a conta pela qual as permissões são verificadas; USER — como você se identificou ao entrar.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "usuário atual",
      "whoami",
      "quem sou eu"
    ]
  },
  {
    "id": "my-create-user",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Cria um usuário",
    "comando": "CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'SENHA_FORTE';",
    "modelo": "CREATE USER '{{USERNAME}}'@'localhost' IDENTIFIED BY '{{PASSWORD}}';",
    "descricao": "Usuário que só entra a partir deste mesmo servidor. Para entrar de outro computador — 'app_user'@'192.168.1.%' (sub-rede) ou '%' (qualquer endereço, menos seguro). Depois de criar, conceda as permissões (GRANT).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "administrador (root)",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: CREATE ROLE app_user WITH LOGIN PASSWORD '…';"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "criar usuário",
      "novo usuário",
      "create user",
      "básico"
    ]
  },
  {
    "id": "my-grant-all",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Dá ao usuário todas as permissões no banco",
    "comando": "GRANT ALL PRIVILEGES ON shop.* TO 'app_user'@'localhost';",
    "modelo": "GRANT ALL PRIVILEGES ON {{DATABASE}}.* TO '{{USERNAME}}'@'localhost';",
    "descricao": "Acesso total a todas as tabelas do banco shop (mas não a outros bancos). shop.* — todas as tabelas do banco.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "administrador (root)",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "conceder permissões",
      "grant",
      "dar acesso",
      "básico"
    ]
  },
  {
    "id": "my-grant-ro",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Permissão só de leitura",
    "comando": "GRANT SELECT ON shop.* TO 'report_user'@'%';",
    "modelo": "GRANT SELECT ON {{DATABASE}}.* TO '{{USERNAME}}'@'%';",
    "descricao": "O usuário só poderá ler (SELECT) as tabelas do banco — serve para relatórios e monitoramento.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "administrador (root)",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "somente leitura",
      "readonly",
      "usuário de relatório"
    ]
  },
  {
    "id": "my-show-grants",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Quais permissões o usuário tem",
    "comando": "SHOW GRANTS FOR 'app_user'@'localhost';",
    "modelo": "SHOW GRANTS FOR '{{USERNAME}}'@'localhost';",
    "descricao": "Todas as permissões concedidas. USAGE significa «pode entrar, mas não tem permissões».",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: \\du (roles) e \\dp nome_da_tabela (permissões na tabela)."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "permissões do usuário",
      "show grants",
      "privilégios",
      "básico"
    ]
  },
  {
    "id": "my-revoke",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Revoga permissões",
    "comando": "REVOKE ALL PRIVILEGES ON shop.* FROM 'app_user'@'localhost';",
    "descricao": "Retira as permissões sobre o banco. A conta continua existindo.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "revogar permissões",
      "revoke",
      "tirar acesso"
    ]
  },
  {
    "id": "my-change-pass",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Troca a senha do usuário",
    "comando": "ALTER USER 'app_user'@'localhost' IDENTIFIED BY 'NOVA_SENHA';",
    "modelo": "ALTER USER '{{USERNAME}}'@'localhost' IDENTIFIED BY '{{PASSWORD}}';",
    "descricao": "Troca a senha. Não esqueça de atualizá-la na configuração da aplicação que usa essa conta.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "administrador ou o próprio usuário",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "Versões muito antigas (MySQL 5.6 e anteriores): SET PASSWORD FOR … = PASSWORD('…'). PostgreSQL: \\password app_user."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "trocar senha",
      "alterar senha",
      "resetar senha",
      "básico"
    ]
  },
  {
    "id": "my-drop-user",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Apaga um usuário",
    "comando": "DROP USER 'app_user'@'localhost';",
    "modelo": "DROP USER '{{USERNAME}}'@'localhost';",
    "descricao": "Apaga a conta e suas permissões. Os dados nos bancos não são afetados.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "As aplicações que usam esse usuário vão deixar de conectar."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "apagar usuário",
      "excluir usuário",
      "drop user"
    ]
  },
  {
    "id": "my-flush-priv",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Recarrega as tabelas de permissões (FLUSH PRIVILEGES)",
    "comando": "FLUSH PRIVILEGES;",
    "descricao": "Só é necessário depois de alterar manualmente as tabelas mysql.* via UPDATE/INSERT. Depois de CREATE USER, GRANT, ALTER USER não precisa.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "flush privileges",
      "recarregar permissões"
    ]
  },
  {
    "id": "my-secure-install",
    "plataforma": "mysql",
    "categoria": "sql-users",
    "titulo": "Proteção inicial do servidor após a instalação",
    "comando": "sudo mysql_secure_installation",
    "descricao": "Assistente: remove usuários anônimos e o banco de teste, proíbe o login do root pela rede. Responda às perguntas; na dúvida, aceite a opção padrão.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MariaDB 11: mariadb-secure-installation."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "proteger mysql",
      "pós-instalação",
      "mysql_secure_installation",
      "básico"
    ]
  },
  {
    "id": "pg-roles",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Lista usuários e roles (\\du)",
    "comando": "\\du",
    "descricao": "No PostgreSQL o usuário é uma role com direito de login (LOGIN). Atributos: Superuser, Create DB etc.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: SELECT user, host FROM mysql.user;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "listar usuários",
      "roles",
      "papéis",
      "\\du",
      "básico"
    ]
  },
  {
    "id": "pg-create-role",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Cria um usuário",
    "comando": "CREATE ROLE app_user WITH LOGIN PASSWORD 'SENHA_FORTE';",
    "modelo": "CREATE ROLE {{USERNAME}} WITH LOGIN PASSWORD '{{PASSWORD}}';",
    "descricao": "Cria um usuário com direito de login. Em seguida — CREATE DATABASE … OWNER app_user ou GRANT. Pelo terminal: sudo -u postgres createuser --pwprompt app_user.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: CREATE USER 'app_user'@'localhost' IDENTIFIED BY '…';"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "criar usuário",
      "create user",
      "create role",
      "novo usuário",
      "básico"
    ]
  },
  {
    "id": "pg-grant-db",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Dá ao usuário permissões no banco",
    "comando": "GRANT ALL PRIVILEGES ON DATABASE shop TO app_user;\n\\c shop\nGRANT ALL ON SCHEMA public TO app_user;",
    "modelo": "GRANT ALL PRIVILEGES ON DATABASE {{DATABASE}} TO {{USERNAME}};\n\\c {{DATABASE}}\nGRANT ALL ON SCHEMA public TO {{USERNAME}};",
    "descricao": "Permissões no banco em si não dão acesso às tabelas dele! É preciso também permissão no schema (a partir do PostgreSQL 15, por padrão só o dono do banco pode criar tabelas no public). O mais simples é tornar o usuário dono do banco: ALTER DATABASE shop OWNER TO app_user;",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: um único comando GRANT ALL ON shop.* TO …"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "conceder permissões",
      "grant",
      "permission denied",
      "dar acesso",
      "básico"
    ]
  },
  {
    "id": "pg-grant-ro",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Permissão só de leitura",
    "comando": "GRANT CONNECT ON DATABASE shop TO report_user;\n\\c shop\nGRANT USAGE ON SCHEMA public TO report_user;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO report_user;\nALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO report_user;",
    "descricao": "Leitura de todas as tabelas existentes e das que forem criadas depois (ALTER DEFAULT PRIVILEGES).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "somente leitura",
      "readonly",
      "usuário de relatório"
    ]
  },
  {
    "id": "pg-password",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Troca a senha (\\password)",
    "comando": "\\password app_user",
    "modelo": "\\password {{USERNAME}}",
    "descricao": "O psql pede a nova senha duas vezes e não a mostra na tela. É mais seguro que ALTER USER … PASSWORD '…' — a senha não vai parar no histórico de comandos.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: ALTER USER 'app_user'@'localhost' IDENTIFIED BY '…';"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "trocar senha",
      "alterar senha",
      "resetar senha",
      "básico"
    ]
  },
  {
    "id": "pg-alter-pass",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Troca a senha por comando SQL",
    "comando": "ALTER USER app_user WITH PASSWORD 'NOVA_SENHA';",
    "modelo": "ALTER USER {{USERNAME}} WITH PASSWORD '{{PASSWORD}}';",
    "descricao": "O mesmo que \\password, mas a senha fica visível no comando. Serve para scripts.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "trocar senha",
      "alter user"
    ]
  },
  {
    "id": "pg-owner",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Troca o dono do banco",
    "comando": "ALTER DATABASE shop OWNER TO app_user;",
    "descricao": "O dono do banco pode criar objetos nele. Dono da tabela: ALTER TABLE orders OWNER TO app_user;",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "dono",
      "owner",
      "proprietário"
    ]
  },
  {
    "id": "pg-table-priv",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Permissões nas tabelas (\\dp)",
    "comando": "\\dp orders",
    "modelo": "\\dp {{TABLE}}",
    "descricao": "Quem pode fazer o quê com a tabela: r — leitura, a — inserção, w — alteração, d — exclusão.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "permissões na tabela",
      "\\dp",
      "privilégios"
    ]
  },
  {
    "id": "pg-drop-role",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Apaga um usuário",
    "comando": "REASSIGN OWNED BY app_user TO postgres;\nDROP OWNED BY app_user;\nDROP ROLE app_user;",
    "descricao": "Se o usuário é dono de objetos, primeiro transfira-os para outro (REASSIGN), depois retire as permissões (DROP OWNED) e apague a role. Deve ser executado em cada banco onde havia objetos.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "O DROP OWNED apaga os objetos de que o usuário é dono, se eles não tiverem sido transferidos."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "apagar usuário",
      "excluir usuário",
      "drop role"
    ]
  },
  {
    "id": "pg-hba",
    "plataforma": "postgresql",
    "categoria": "sql-users",
    "titulo": "Quem pode se conectar (pg_hba.conf)",
    "comando": "sudo nano /etc/postgresql/16/main/pg_hba.conf",
    "descricao": "Cada linha: tipo, banco, usuário, endereço, método. Exemplo para uma sub-rede: host shop app_user 192.168.1.0/24 scram-sha-256. Depois de editar: sudo systemctl reload postgresql. O número no caminho é a sua versão (pg_lsclusters).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "O método trust deixa entrar sem senha — não use para conexões pela rede."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "pg_hba",
      "acesso pela rede",
      "no pg_hba.conf entry",
      "liberar acesso remoto"
    ]
  },
  {
    "id": "my-dump-all",
    "plataforma": "mysql",
    "categoria": "sql-backup",
    "titulo": "Backup de todos os bancos",
    "comando": "sudo mysqldump --all-databases --single-transaction --routines --events | gzip > all-$(date +%F).sql.gz",
    "descricao": "Todos os bancos, incluindo usuários e permissões (banco mysql), procedures e eventos, num único arquivo compactado.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MariaDB 11: mariadb-dump (mysqldump é um link)."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "backup de todos os bancos",
      "cópia de segurança",
      "mysqldump",
      "dump completo"
    ]
  },
  {
    "id": "my-dump-nodata",
    "plataforma": "mysql",
    "categoria": "sql-backup",
    "titulo": "Cópia só da estrutura (sem dados)",
    "comando": "sudo mysqldump --no-data shop > shop-schema.sql",
    "modelo": "sudo mysqldump --no-data {{DATABASE}} > {{FILE}}",
    "descricao": "Só os comandos CREATE TABLE — para comparar estruturas ou montar uma cópia vazia.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "estrutura do banco",
      "no-data",
      "schema",
      "só estrutura"
    ]
  },
  {
    "id": "my-dump-table",
    "plataforma": "mysql",
    "categoria": "sql-backup",
    "titulo": "Cópia de uma tabela",
    "comando": "sudo mysqldump --single-transaction shop orders > shop-orders.sql",
    "descricao": "Antes de alterações arriscadas na tabela. Restauração: sudo mysql shop < shop-orders.sql (a tabela será recriada!).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "backup de tabela",
      "dump de tabela"
    ]
  },
  {
    "id": "my-restore-gz",
    "plataforma": "mysql",
    "categoria": "sql-backup",
    "titulo": "Restaura de uma cópia compactada",
    "comando": "zcat shop-2026-01-15.sql.gz | sudo mysql shop",
    "descricao": "Descompacta na hora e carrega no banco shop (o banco precisa existir: CREATE DATABASE shop;).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "As tabelas da cópia vão substituir as existentes."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "restaurar banco",
      "restore",
      "importar dump"
    ]
  },
  {
    "id": "my-mariabackup",
    "plataforma": "mysql",
    "categoria": "sql-backup",
    "titulo": "Cópia física a quente do MariaDB (mariabackup)",
    "comando": "sudo mariabackup --backup --target-dir=/backup/full-$(date +%F)",
    "descricao": "Copia os arquivos de dados sem parar o servidor — mais rápido que o mysqldump em bancos grandes. Antes de restaurar, a cópia precisa ser preparada: mariabackup --prepare --target-dir=…",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "pacote": "mariadb-backup",
      "diferencas": "No MySQL, o equivalente é o Percona XtraBackup (xtrabackup). A cópia física só é restaurada na mesma versão principal do servidor."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "mariabackup",
      "xtrabackup",
      "backup a quente",
      "hot backup"
    ]
  },
  {
    "id": "my-export-csv",
    "plataforma": "mysql",
    "categoria": "sql-backup",
    "titulo": "Exporta o resultado de uma consulta para arquivo",
    "comando": "sudo mysql -B -e \"SELECT id, status, total FROM shop.orders;\" > orders.tsv",
    "descricao": "Resultado separado por tabulação — abre no Excel/LibreOffice. O arquivo é criado no servidor, no diretório atual.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "exportar csv",
      "exportar para excel",
      "planilha"
    ]
  },
  {
    "id": "pg-dump-plain",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "Backup do banco em SQL",
    "comando": "sudo -u postgres pg_dump shop | gzip > shop-$(date +%F).sql.gz",
    "modelo": "sudo -u postgres pg_dump {{DATABASE}} | gzip > {{FILE}}",
    "descricao": "Texto SQL comum — dá para ler, restaura pelo psql. Para bancos grandes, o formato -Fc (pg_restore) é mais prático.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "backup do banco",
      "pg_dump",
      "cópia de segurança",
      "dump"
    ]
  },
  {
    "id": "pg-dumpall",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "Cópia de todos os bancos e usuários",
    "comando": "sudo -u postgres pg_dumpall | gzip > all-$(date +%F).sql.gz",
    "descricao": "Todos os bancos do cluster e as roles (usuários com senhas) num só arquivo. Só as roles: pg_dumpall --globals-only > roles.sql — o pg_dump não as salva!",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "backup de todos os bancos",
      "pg_dumpall",
      "roles",
      "usuários"
    ]
  },
  {
    "id": "pg-restore-plain",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "Restaura de uma cópia SQL",
    "comando": "zcat shop-2026-01-15.sql.gz | sudo -u postgres psql -d shop",
    "descricao": "O banco shop precisa existir (createdb). Acrescente -v ON_ERROR_STOP=1 para parar no primeiro erro.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Objetos da cópia podem conflitar com os existentes — restaure num banco vazio."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "restaurar banco",
      "restore",
      "importar dump"
    ]
  },
  {
    "id": "pg-restore-create",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "Restaura uma cópia -Fc num banco novo",
    "comando": "sudo -u postgres createdb shop_restore\nsudo -u postgres pg_restore -d shop_restore shop.dump",
    "descricao": "O jeito seguro: restaurar ao lado, conferir os dados e só depois apontar a aplicação para ele.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "restaurar em banco novo",
      "pg_restore"
    ]
  },
  {
    "id": "pg-restore-list",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "O que tem dentro da cópia -Fc",
    "comando": "pg_restore -l shop.dump | head -50",
    "descricao": "Lista os objetos da cópia — para conferir que ela não está vazia e tem as tabelas esperadas.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "conferir backup",
      "testar backup",
      "pg_restore"
    ]
  },
  {
    "id": "pg-basebackup",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "Cópia física do cluster inteiro (pg_basebackup)",
    "comando": "sudo -u postgres pg_basebackup -D /backup/base-$(date +%F) -Ft -z -P -c fast",
    "descricao": "Cópia dos arquivos de dados sem parar o servidor; base para uma réplica ou para restaurar a um ponto no tempo (junto com o arquivo de WAL). -c fast — faz o checkpoint na hora: sem ele, o pg_basebackup pode ficar vários minutos parado em «waiting for checkpoint» (não é erro). O diretório /backup precisa existir e ter permissão de escrita para o usuário postgres.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "pg_basebackup",
      "cópia física",
      "backup a quente"
    ]
  },
  {
    "id": "pg-copy-csv",
    "plataforma": "postgresql",
    "categoria": "sql-backup",
    "titulo": "Exporta uma tabela para CSV (\\copy)",
    "comando": "\\copy (SELECT id, status, total FROM orders) TO 'orders.csv' CSV HEADER",
    "descricao": "O \\copy grava o arquivo no computador onde o psql está rodando, com as permissões do usuário atual. Para carregar de volta: \\copy orders FROM 'orders.csv' CSV HEADER.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: mysql -B -e \"SELECT …\" > arquivo."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "exportar csv",
      "exportar para excel",
      "importar csv",
      "planilha"
    ]
  },
  {
    "id": "sql-backup-rotate",
    "plataforma": "sql",
    "categoria": "sql-backup",
    "titulo": "Apaga cópias com mais de 14 dias",
    "comando": "find /backup -name \"*.sql.gz\" -mtime +14 -print",
    "descricao": "Primeiro veja a lista (-print), depois troque -print por -delete. Normalmente vai no cron, depois do dump diário.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x, PostgreSQL 12+",
      "avisos": [
        "Com -delete os arquivos são apagados sem lixeira — confira o caminho e a máscara."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "postgresql",
      "rotação de backups",
      "cópias antigas",
      "limpar backups"
    ]
  },
  {
    "id": "my-processlist",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Quem está conectado e o que está executando",
    "comando": "SHOW FULL PROCESSLIST;",
    "descricao": "Id — número da conexão (para o KILL), User, Host, db, Command (Sleep — ociosa, Query — executando), Time — há quantos segundos, Info — texto da consulta.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: SELECT * FROM pg_stat_activity;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "quem está conectado",
      "processlist",
      "consultas em execução",
      "básico"
    ]
  },
  {
    "id": "my-connections",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Conexões agora e o máximo",
    "comando": "SHOW GLOBAL STATUS LIKE 'Threads_connected';\nSHOW GLOBAL STATUS LIKE 'Max_used_connections';\nSHOW VARIABLES LIKE 'max_connections';",
    "descricao": "Se Max_used_connections chega perto de max_connections, os novos clientes recebem o erro «Too many connections». Causas: vazamento de conexões na aplicação, consultas travadas, limite baixo demais.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "too many connections",
      "conexões",
      "max_connections",
      "básico"
    ]
  },
  {
    "id": "my-uptime",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Há quanto tempo o servidor está no ar",
    "comando": "SHOW GLOBAL STATUS LIKE 'Uptime';",
    "descricao": "Tempo no ar em segundos. Valor baixo sem reinício programado — o servidor caiu (veja o log de erros).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "uptime",
      "reiniciou",
      "caiu"
    ]
  },
  {
    "id": "my-slow-count",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Quantas consultas lentas houve",
    "comando": "SHOW GLOBAL STATUS LIKE 'Slow_queries';",
    "descricao": "Consultas mais demoradas que long_query_time. Para ver as consultas em si, ligue o log de consultas lentas (seção «Configuração»).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "consultas lentas",
      "slow",
      "lentidão"
    ]
  },
  {
    "id": "my-aborted",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Conexões interrompidas e recusadas",
    "comando": "SHOW GLOBAL STATUS LIKE 'Aborted_%';",
    "descricao": "Aborted_connects subindo — senhas erradas ou varredura de porta; Aborted_clients — aplicações que derrubam a conexão sem fechá-la.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "aborted",
      "login falhou",
      "senha errada"
    ]
  },
  {
    "id": "my-innodb-status",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Estado detalhado do InnoDB",
    "comando": "SHOW ENGINE INNODB STATUS\\G",
    "descricao": "Último deadlock (LATEST DETECTED DEADLOCK), transações ativas, esperas por bloqueio, buffer pool.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "innodb",
      "deadlock",
      "travamento"
    ]
  },
  {
    "id": "my-table-sizes",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Maiores tabelas",
    "comando": "SELECT table_schema, table_name, ROUND((data_length + index_length)/1024/1024, 1) AS mb\nFROM information_schema.tables\nORDER BY (data_length + index_length) DESC LIMIT 20;",
    "descricao": "As 20 maiores tabelas do servidor, em megabytes — por onde começar quando o disco está acabando.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "tamanho das tabelas",
      "espaço em disco",
      "tabelas grandes",
      "disco cheio",
      "básico"
    ]
  },
  {
    "id": "my-buffer-pool",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "A memória do InnoDB é suficiente?",
    "comando": "SHOW GLOBAL STATUS LIKE 'Innodb_buffer_pool_read%';",
    "descricao": "Innodb_buffer_pool_reads — leituras do disco, …_read_requests — todas as leituras. Se as leituras do disco passam de 1–2 %, o buffer tem pouca memória (innodb_buffer_pool_size).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "buffer pool",
      "memória",
      "ram"
    ]
  },
  {
    "id": "my-admin-status",
    "plataforma": "mysql",
    "categoria": "sql-monitor",
    "titulo": "Resumo rápido pelo terminal",
    "comando": "sudo mysqladmin -i 5 status",
    "descricao": "A cada 5 segundos: tempo no ar, threads, consultas por segundo, consultas lentas. Para parar — Ctrl+C.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "mysqladmin",
      "status"
    ]
  },
  {
    "id": "pg-activity-all",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Quem está conectado agora",
    "comando": "SELECT pid, usename, datname, client_addr, state, now() - query_start AS duration, left(query, 60) AS query\nFROM pg_stat_activity\nWHERE backend_type = 'client backend'\nORDER BY duration DESC NULLS LAST;",
    "descricao": "pid — número do processo (para o pg_cancel_backend), state: active — executando, idle — ociosa, idle in transaction — abriu uma transação e «travou» (segura bloqueios!).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: SHOW FULL PROCESSLIST;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "quem está conectado",
      "consultas em execução",
      "pg_stat_activity",
      "básico"
    ]
  },
  {
    "id": "pg-connections",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Conexões agora e o máximo",
    "comando": "SELECT count(*) AS now, current_setting('max_connections') AS max FROM pg_stat_activity;",
    "descricao": "Quando as conexões chegam perto de max_connections, as novas recebem «too many clients already» / «remaining connection slots are reserved». A solução usual é um pool de conexões (PgBouncer), e não só aumentar o limite.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "too many clients",
      "conexões",
      "max_connections",
      "pgbouncer",
      "básico"
    ]
  },
  {
    "id": "pg-conn-by-state",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Conexões por estado e por banco",
    "comando": "SELECT datname, state, count(*) FROM pg_stat_activity GROUP BY datname, state ORDER BY count(*) DESC;",
    "descricao": "Muitas idle in transaction — a aplicação não fecha as transações; muitas active — carga alta ou bloqueios.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "estado das conexões",
      "conexões"
    ]
  },
  {
    "id": "pg-db-sizes",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Tamanho dos bancos de dados",
    "comando": "SELECT datname, pg_size_pretty(pg_database_size(datname)) AS size\nFROM pg_database ORDER BY pg_database_size(datname) DESC;",
    "descricao": "Tamanho de cada banco em unidades legíveis.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "tamanho do banco",
      "espaço em disco",
      "básico"
    ]
  },
  {
    "id": "pg-table-sizes",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Maiores tabelas",
    "comando": "SELECT relname, pg_size_pretty(pg_total_relation_size(relid)) AS total\nFROM pg_catalog.pg_statio_user_tables\nORDER BY pg_total_relation_size(relid) DESC LIMIT 20;",
    "descricao": "Tamanho das tabelas do banco atual, incluindo índices e TOAST.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "tamanho das tabelas",
      "tabelas grandes",
      "espaço em disco"
    ]
  },
  {
    "id": "pg-long-queries",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Consultas com mais de um minuto",
    "comando": "SELECT pid, now() - query_start AS duration, state, left(query, 100)\nFROM pg_stat_activity\nWHERE state <> 'idle' AND now() - query_start > interval '1 minute'\nORDER BY duration DESC;",
    "descricao": "Consultas demoradas seguram bloqueios e atrapalham o VACUUM. Para cancelar: SELECT pg_cancel_backend(pid);",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "consultas demoradas",
      "consultas travadas",
      "lentidão"
    ]
  },
  {
    "id": "pg-cache-hit",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Acerto no cache",
    "comando": "SELECT round(sum(heap_blks_hit) * 100.0 / nullif(sum(heap_blks_hit) + sum(heap_blks_read), 0), 2) AS hit_pct\nFROM pg_statio_user_tables;",
    "descricao": "Percentual de leituras feitas da memória. Abaixo de 95–99 % num banco em produção — a memória (shared_buffers / RAM do servidor) é pouca para o volume de dados mais usados.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "cache",
      "shared_buffers",
      "memória"
    ]
  },
  {
    "id": "pg-dead-tuples",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Linhas mortas e autovacuum",
    "comando": "SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze\nFROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 10;",
    "descricao": "Depois de UPDATE/DELETE as versões antigas das linhas ficam até o autovacuum removê-las. Muitas dead e last_autovacuum antigo — a tabela está «inchando».",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "autovacuum",
      "inchaço",
      "bloat",
      "linhas mortas"
    ]
  },
  {
    "id": "pg-top-queries",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Consultas mais pesadas (pg_stat_statements)",
    "comando": "SELECT calls, round(total_exec_time) AS total_ms, round(mean_exec_time::numeric, 1) AS avg_ms, left(query, 80)\nFROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;",
    "descricao": "Requer a extensão pg_stat_statements (shared_preload_libraries e CREATE EXTENSION pg_stat_statements;).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No PostgreSQL 12 as colunas se chamam total_time e mean_time. MySQL: performance_schema.events_statements_summary_by_digest."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "consultas pesadas",
      "pg_stat_statements",
      "lentidão"
    ]
  },
  {
    "id": "pg-uptime",
    "plataforma": "postgresql",
    "categoria": "sql-monitor",
    "titulo": "Quando o servidor foi iniciado",
    "comando": "SELECT pg_postmaster_start_time(), now() - pg_postmaster_start_time() AS uptime;",
    "descricao": "Hora de início recente sem motivo — o servidor reiniciou ou caiu (veja o log).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "uptime",
      "reiniciou",
      "caiu"
    ]
  },
  {
    "id": "my-kill",
    "plataforma": "mysql",
    "categoria": "sql-locks",
    "titulo": "Derruba uma conexão travada (KILL)",
    "comando": "KILL 1234;",
    "modelo": "KILL {{PID}};",
    "descricao": "O número vem do SHOW PROCESSLIST (coluna Id). KILL QUERY 1234; — interrompe só a consulta e mantém a conexão.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "A transação inacabada será desfeita (rollback) — em alterações grandes isso pode demorar."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "kill",
      "matar consulta",
      "consulta travada",
      "derrubar conexão"
    ]
  },
  {
    "id": "my-trx",
    "plataforma": "mysql",
    "categoria": "sql-locks",
    "titulo": "Transações InnoDB abertas",
    "comando": "SELECT trx_id, trx_state, trx_started, trx_mysql_thread_id, LEFT(trx_query, 80)\nFROM information_schema.innodb_trx ORDER BY trx_started;",
    "descricao": "Uma transação aberta há muito tempo (trx_started de horas atrás) segura bloqueios. trx_mysql_thread_id — número para o KILL.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "transações",
      "bloqueios",
      "lock"
    ]
  },
  {
    "id": "my-lock-waits-8",
    "plataforma": "mysql",
    "categoria": "sql-locks",
    "titulo": "Quem está bloqueando quem (MySQL 8)",
    "comando": "SELECT * FROM sys.innodb_lock_waits\\G",
    "descricao": "Pares «esperando — bloqueando» com o texto das consultas e o comando pronto para derrubar (sql_kill_blocking_query).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MariaDB e MySQL 5.7: SELECT * FROM information_schema.INNODB_LOCK_WAITS; (o MariaDB não tem as tabelas performance_schema.data_lock_waits)."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "bloqueios",
      "lock wait",
      "deadlock",
      "travamento"
    ]
  },
  {
    "id": "my-lock-waits-maria",
    "plataforma": "mysql",
    "categoria": "sql-locks",
    "titulo": "Quem está bloqueando quem (MariaDB)",
    "comando": "SELECT r.trx_mysql_thread_id AS waiting, b.trx_mysql_thread_id AS blocking, LEFT(b.trx_query, 80) AS blocking_query\nFROM information_schema.innodb_lock_waits w\nJOIN information_schema.innodb_trx r ON r.trx_id = w.requesting_trx_id\nJOIN information_schema.innodb_trx b ON b.trx_id = w.blocking_trx_id;",
    "descricao": "blocking — número da conexão que segura o bloqueio (para o KILL).",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "No MySQL 8 essas tabelas não existem no information_schema — use sys.innodb_lock_waits."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "bloqueios",
      "lock wait",
      "travamento"
    ]
  },
  {
    "id": "my-metadata-lock",
    "plataforma": "mysql",
    "categoria": "sql-locks",
    "titulo": "Espera por bloqueio de metadados",
    "comando": "SELECT id, time, state, LEFT(info, 80) FROM information_schema.processlist WHERE state LIKE 'Waiting for%lock%';",
    "descricao": "«Waiting for table metadata lock» — o ALTER TABLE espera as outras transações com essa tabela terminarem; enquanto isso, todas as consultas novas à tabela entram na fila.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "metadata lock",
      "alter travado",
      "alter table"
    ]
  },
  {
    "id": "pg-cancel",
    "plataforma": "postgresql",
    "categoria": "sql-locks",
    "titulo": "Cancela uma consulta (pg_cancel_backend)",
    "comando": "SELECT pg_cancel_backend(12345);",
    "modelo": "SELECT pg_cancel_backend({{PID}});",
    "descricao": "Jeito suave: interrompe a consulta atual, a conexão continua. O pid vem do pg_stat_activity.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "cancelar consulta",
      "matar consulta",
      "consulta travada"
    ]
  },
  {
    "id": "pg-terminate",
    "plataforma": "postgresql",
    "categoria": "sql-locks",
    "titulo": "Derruba a conexão (pg_terminate_backend)",
    "comando": "SELECT pg_terminate_backend(12345);",
    "modelo": "SELECT pg_terminate_backend({{PID}});",
    "descricao": "Jeito bruto: fecha a conexão inteira, e a transação dela é desfeita (rollback). Use se o pg_cancel_backend não resolveu.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "A aplicação vai receber um erro de conexão."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "derrubar conexão",
      "derrubar sessão",
      "kill",
      "matar processo"
    ]
  },
  {
    "id": "pg-blocked",
    "plataforma": "postgresql",
    "categoria": "sql-locks",
    "titulo": "Quem está bloqueando quem",
    "comando": "SELECT pid, pg_blocking_pids(pid) AS blocked_by, now() - query_start AS waiting, left(query, 80)\nFROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0;",
    "descricao": "blocked_by — números dos processos que seguram o bloqueio. Muitas vezes é um «idle in transaction».",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "bloqueios",
      "lock",
      "travamento"
    ]
  },
  {
    "id": "pg-idle-trx",
    "plataforma": "postgresql",
    "categoria": "sql-locks",
    "titulo": "Transações travadas (idle in transaction)",
    "comando": "SELECT pid, usename, now() - xact_start AS trx_age, left(query, 80)\nFROM pg_stat_activity WHERE state LIKE 'idle in transaction%' ORDER BY trx_age DESC;",
    "descricao": "A aplicação abriu uma transação e não fechou. Segura bloqueios e atrapalha o VACUUM. Proteção: o parâmetro idle_in_transaction_session_timeout.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "idle in transaction",
      "transação travada",
      "transação aberta"
    ]
  },
  {
    "id": "pg-locks",
    "plataforma": "postgresql",
    "categoria": "sql-locks",
    "titulo": "Bloqueios não concedidos",
    "comando": "SELECT locktype, relation::regclass, mode, pid FROM pg_locks WHERE NOT granted;",
    "descricao": "Quem está esperando um bloqueio agora e em qual tabela.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "pg_locks",
      "bloqueios",
      "lock"
    ]
  },
  {
    "id": "my-check-table",
    "plataforma": "mysql",
    "categoria": "sql-maint",
    "titulo": "Verifica se a tabela está corrompida",
    "comando": "CHECK TABLE orders;",
    "modelo": "CHECK TABLE {{TABLE}};",
    "descricao": "Msg_text = OK — a tabela está íntegra. No InnoDB corrupção é rara; no MyISAM, depois de queda de energia, é uma verificação comum.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "verificar tabela",
      "tabela corrompida",
      "crashed"
    ]
  },
  {
    "id": "my-mysqlcheck",
    "plataforma": "mysql",
    "categoria": "sql-maint",
    "titulo": "Verifica todos os bancos (mysqlcheck)",
    "comando": "sudo mysqlcheck --all-databases --check",
    "descricao": "Verifica todas as tabelas. Com --auto-repair tenta consertar as tabelas MyISAM corrompidas (faça uma cópia antes).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MariaDB 11: mariadb-check."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "mysqlcheck",
      "verificar bancos",
      "tabela corrompida"
    ]
  },
  {
    "id": "my-analyze",
    "plataforma": "mysql",
    "categoria": "sql-maint",
    "titulo": "Atualiza as estatísticas da tabela (ANALYZE)",
    "comando": "ANALYZE TABLE orders;",
    "modelo": "ANALYZE TABLE {{TABLE}};",
    "descricao": "Recalcula as estatísticas que o servidor usa para escolher índices. Ajuda quando uma consulta ficou lenta de repente depois de uma carga grande de dados.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "analyze",
      "estatísticas",
      "lentidão"
    ]
  },
  {
    "id": "my-optimize",
    "plataforma": "mysql",
    "categoria": "sql-maint",
    "titulo": "Compacta a tabela depois de exclusões (OPTIMIZE)",
    "comando": "OPTIMIZE TABLE sessions;",
    "modelo": "OPTIMIZE TABLE {{TABLE}};",
    "descricao": "Reconstrói a tabela e devolve o espaço depois de DELETEs grandes. No InnoDB isso é feito recriando a tabela.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Em tabelas grandes demora e exige espaço livre do tamanho da tabela. Faça fora do expediente."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "optimize",
      "liberar espaço",
      "espaço em disco"
    ]
  },
  {
    "id": "my-repair",
    "plataforma": "mysql",
    "categoria": "sql-maint",
    "titulo": "Conserta uma tabela MyISAM (REPAIR)",
    "comando": "REPAIR TABLE logs;",
    "descricao": "Só para MyISAM/Aria («Table is marked as crashed»). InnoDB não se conserta assim — ela é restaurada do backup.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Faça antes uma cópia dos arquivos da tabela."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "repair",
      "marked as crashed",
      "tabela corrompida"
    ]
  },
  {
    "id": "my-upgrade",
    "plataforma": "mysql",
    "categoria": "sql-maint",
    "titulo": "Atualiza as tabelas de sistema depois de atualizar o MariaDB",
    "comando": "sudo mariadb-upgrade",
    "descricao": "Depois de passar para uma nova versão principal do MariaDB. O nome antigo é mysql_upgrade.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "O MySQL 8.0.16+ faz isso sozinho ao iniciar; não precisa de comando separado."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "atualização do mariadb",
      "upgrade",
      "mysql_upgrade"
    ]
  },
  {
    "id": "pg-vacuum-analyze",
    "plataforma": "postgresql",
    "categoria": "sql-maint",
    "titulo": "Limpeza e estatísticas (VACUUM ANALYZE)",
    "comando": "VACUUM (VERBOSE, ANALYZE) orders;",
    "modelo": "VACUUM (VERBOSE, ANALYZE) {{TABLE}};",
    "descricao": "Remove as linhas mortas (o espaço é reaproveitado dentro da tabela) e atualiza as estatísticas. Não bloqueia leitura nem escrita. Sem o nome da tabela — vale para o banco inteiro.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "No MySQL não há equivalente; o mais próximo é ANALYZE TABLE e OPTIMIZE TABLE."
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "vacuum",
      "analyze",
      "limpeza",
      "básico"
    ]
  },
  {
    "id": "pg-vacuum-full",
    "plataforma": "postgresql",
    "categoria": "sql-maint",
    "titulo": "Devolve o espaço ao sistema operacional (VACUUM FULL)",
    "comando": "VACUUM FULL orders;",
    "modelo": "VACUUM FULL {{TABLE}};",
    "descricao": "Reescreve a tabela inteira e devolve o espaço livre ao SO.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "A tabela fica totalmente bloqueada (até para leitura) durante toda a execução, e é preciso espaço livre do tamanho da tabela. Só em janela de manutenção."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "vacuum full",
      "liberar espaço",
      "espaço em disco"
    ]
  },
  {
    "id": "pg-reindex",
    "plataforma": "postgresql",
    "categoria": "sql-maint",
    "titulo": "Reconstrói os índices (REINDEX)",
    "comando": "REINDEX TABLE CONCURRENTLY orders;",
    "modelo": "REINDEX TABLE CONCURRENTLY {{TABLE}};",
    "descricao": "Reconstrói os índices da tabela sem bloquear a escrita (CONCURRENTLY, PostgreSQL 12+). Necessário quando os índices estão «inchados» ou corrompidos.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "reindex",
      "índices",
      "bloat"
    ]
  },
  {
    "id": "pg-vacuumdb",
    "plataforma": "postgresql",
    "categoria": "sql-maint",
    "titulo": "Estatísticas de todos os bancos (vacuumdb)",
    "comando": "sudo -u postgres vacuumdb --all --analyze-in-stages",
    "descricao": "Obrigatório depois de atualizar o PostgreSQL pelo pg_upgrade e depois de uma carga grande — senão as consultas ficam lentas até as estatísticas serem coletadas.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "vacuumdb",
      "depois da atualização",
      "pg_upgrade"
    ]
  },
  {
    "id": "pg-vacuum-stats",
    "plataforma": "postgresql",
    "categoria": "sql-maint",
    "titulo": "Quando as tabelas foram limpas pela última vez",
    "comando": "SELECT relname, last_vacuum, last_autovacuum, last_analyze, last_autoanalyze\nFROM pg_stat_user_tables ORDER BY last_autovacuum NULLS FIRST LIMIT 20;",
    "descricao": "last_autovacuum vazio em tabelas movimentadas — o autovacuum não está dando conta ou está desligado.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "autovacuum",
      "vacuum"
    ]
  },
  {
    "id": "my-var",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Valor de um parâmetro do servidor",
    "comando": "SHOW VARIABLES LIKE 'max_connections';",
    "descricao": "Valor atual da configuração. % é o curinga: SHOW VARIABLES LIKE '%timeout%';",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "PostgreSQL: SHOW max_connections;"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "parâmetros",
      "show variables",
      "configuração",
      "básico"
    ]
  },
  {
    "id": "my-datadir",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Onde ficam os arquivos do banco e em que endereço ele escuta",
    "comando": "SHOW VARIABLES WHERE Variable_name IN ('datadir', 'bind_address', 'port', 'socket', 'log_error');",
    "descricao": "datadir — diretório de dados (normalmente /var/lib/mysql), bind_address 127.0.0.1 — conexões só a partir deste servidor, log_error — arquivo de log de erros.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "datadir",
      "bind-address",
      "onde fica o log"
    ]
  },
  {
    "id": "my-charset",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Codificação do servidor e da conexão",
    "comando": "SHOW VARIABLES LIKE 'character_set%';",
    "descricao": "Tudo deve estar em utf8mb4. latin1 no servidor ou no cliente é a causa dos «caracteres estranhos» no lugar do texto acentuado.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "codificação",
      "acentos quebrados",
      "caracteres estranhos",
      "charset",
      "utf8mb4"
    ]
  },
  {
    "id": "my-set-global",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Altera um parâmetro na hora",
    "comando": "SET GLOBAL max_connections = 300;",
    "descricao": "Vale na hora, mas só até o servidor reiniciar. Para manter — coloque no arquivo de configuração.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Valores de memória errados podem derrubar o servidor."
      ],
      "diferencas": "MySQL 8: SET PERSIST max_connections = 300; mantém mesmo depois de reiniciar. O MariaDB não tem SET PERSIST — só o arquivo de configuração."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "set global",
      "alterar configuração"
    ]
  },
  {
    "id": "my-config-files",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Arquivos de configuração do MySQL / MariaDB",
    "comando": "sudo nano /etc/mysql/mariadb.conf.d/50-server.cnf",
    "descricao": "Debian/Ubuntu, MariaDB: /etc/mysql/mariadb.conf.d/50-server.cnf. MySQL: /etc/mysql/mysql.conf.d/mysqld.cnf. Os parâmetros ficam na seção [mysqld]. Depois de editar — reinicie o serviço.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "Quais arquivos são lidos e em que ordem: mysqld --help --verbose | grep -A1 \"Default options\"."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "my.cnf",
      "configuração do mysql",
      "50-server.cnf"
    ]
  },
  {
    "id": "my-slowlog-on",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Liga o log de consultas lentas",
    "comando": "SET GLOBAL slow_query_log = 'ON';\nSET GLOBAL long_query_time = 2;\nSHOW VARIABLES LIKE 'slow_query_log_file';",
    "descricao": "Consultas com mais de 2 segundos serão gravadas no arquivo (o caminho está em slow_query_log_file). Para acompanhar: sudo tail -f caminho_do_arquivo. Vale até reiniciar; para ficar permanente — no arquivo de configuração.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "consultas lentas",
      "slow log",
      "lentidão"
    ]
  },
  {
    "id": "my-buffer-size",
    "plataforma": "mysql",
    "categoria": "sql-config",
    "titulo": "Tamanho do buffer do InnoDB",
    "comando": "SELECT @@innodb_buffer_pool_size / 1024 / 1024 AS mb;",
    "descricao": "A principal configuração de memória do InnoDB. Num servidor dedicado ao banco, normalmente 50–70 % da RAM. O padrão é só 128 MB.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "innodb_buffer_pool_size",
      "memória",
      "ram"
    ]
  },
  {
    "id": "pg-show",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Valor de um parâmetro do servidor",
    "comando": "SHOW max_connections;",
    "descricao": "Valor atual. Todos os parâmetros, com origem e unidades: SELECT name, setting, unit, source FROM pg_settings;",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "diferencas": "MySQL: SHOW VARIABLES LIKE 'max_connections';"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "parâmetros",
      "configuração",
      "básico"
    ]
  },
  {
    "id": "pg-files",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Onde ficam a configuração, os dados e o log",
    "comando": "SHOW config_file;\nSHOW hba_file;\nSHOW data_directory;",
    "descricao": "Caminhos do postgresql.conf, do pg_hba.conf e do diretório de dados. No Debian/Ubuntu normalmente /etc/postgresql/<versão>/main/ e /var/lib/postgresql/<versão>/main.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "postgresql.conf",
      "pg_hba.conf",
      "onde fica a configuração",
      "básico"
    ]
  },
  {
    "id": "pg-listen",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Em quais endereços o servidor escuta",
    "comando": "SHOW listen_addresses;",
    "descricao": "localhost — só a partir deste servidor. Para aceitar conexões pela rede, no postgresql.conf: listen_addresses = '*' (ou um endereço específico) + uma linha no pg_hba.conf + reiniciar.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "listen_addresses",
      "acesso pela rede",
      "acesso remoto"
    ]
  },
  {
    "id": "pg-alter-system",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Altera um parâmetro (ALTER SYSTEM)",
    "comando": "ALTER SYSTEM SET work_mem = '32MB';\nSELECT pg_reload_conf();",
    "descricao": "Grava o parâmetro no postgresql.auto.conf. Parte dos parâmetros vale depois do pg_reload_conf(); outra parte (max_connections, shared_buffers) só depois de reiniciar.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Um valor errado pode impedir o servidor de iniciar."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "alter system",
      "alterar configuração"
    ]
  },
  {
    "id": "pg-pending-restart",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Quais alterações aguardam reinício",
    "comando": "SELECT name, setting FROM pg_settings WHERE pending_restart;",
    "descricao": "Parâmetros alterados no arquivo que só passam a valer depois de systemctl restart postgresql.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "pending_restart",
      "precisa reiniciar"
    ]
  },
  {
    "id": "pg-reload",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Relê a configuração sem reiniciar",
    "comando": "SELECT pg_reload_conf();",
    "descricao": "Depois de editar o pg_hba.conf e a maioria dos parâmetros do postgresql.conf. Pelo terminal: sudo systemctl reload postgresql.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "reload",
      "reler configuração",
      "recarregar"
    ]
  },
  {
    "id": "pg-conf-edit",
    "plataforma": "postgresql",
    "categoria": "sql-config",
    "titulo": "Arquivo postgresql.conf",
    "comando": "sudo nano /etc/postgresql/16/main/postgresql.conf",
    "descricao": "Parâmetros principais: listen_addresses, max_connections, shared_buffers (normalmente 25 % da RAM), work_mem, log_min_duration_statement (log de consultas lentas). O número da versão no caminho é o da sua instalação (pg_lsclusters).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "postgresql.conf",
      "configuração do postgres"
    ]
  },
  {
    "id": "my-replica-status",
    "plataforma": "mysql",
    "categoria": "sql-replication",
    "titulo": "Estado da réplica",
    "comando": "SHOW REPLICA STATUS\\G",
    "descricao": "No servidor réplica: Replica_IO_Running e Replica_SQL_Running devem estar em Yes, Seconds_Behind_Source — atraso em segundos, Last_Error — motivo da parada.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MariaDB e MySQL antes do 8.0.22: SHOW SLAVE STATUS\\G (campos Slave_IO_Running, Seconds_Behind_Master). O MariaDB 10.5+ também entende SHOW REPLICA STATUS."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "replicação",
      "slave status",
      "atraso da réplica"
    ]
  },
  {
    "id": "my-master-status",
    "plataforma": "mysql",
    "categoria": "sql-replication",
    "titulo": "Posição atual do log binário (origem)",
    "comando": "SHOW MASTER STATUS;",
    "descricao": "No servidor principal: arquivo e posição do binlog — é dali que a réplica continua a leitura.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MySQL 8.4+: SHOW BINARY LOG STATUS; (a forma antiga foi removida). MariaDB 10.5.2+: também SHOW BINLOG STATUS."
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "master status",
      "binlog",
      "replicação"
    ]
  },
  {
    "id": "my-binlogs",
    "plataforma": "mysql",
    "categoria": "sql-replication",
    "titulo": "Logs binários e o tamanho deles",
    "comando": "SHOW BINARY LOGS;",
    "descricao": "Se os binlogs ocupam muito espaço — confira o prazo de retenção (binlog_expire_logs_seconds no MySQL 8, expire_logs_days / binlog_expire_logs_seconds no MariaDB). Não apague os arquivos à mão.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "binlog",
      "espaço em disco",
      "disco cheio"
    ]
  },
  {
    "id": "my-replica-restart",
    "plataforma": "mysql",
    "categoria": "sql-replication",
    "titulo": "Reinicia a replicação",
    "comando": "STOP REPLICA;\nSTART REPLICA;\nSHOW REPLICA STATUS\\G",
    "descricao": "Ajuda depois de uma queda temporária da conexão. Se o Last_SQL_Error fala de uma linha específica — reiniciar não resolve, é preciso analisar o erro.",
    "detalhes": {
      "onde": "Dentro do cliente mysql / mariadb (prompt mysql> ou MariaDB [(none)]>). O comando termina com ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "diferencas": "MariaDB e MySQL antigos: STOP SLAVE; START SLAVE;"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "reiniciar replicação",
      "replicação"
    ]
  },
  {
    "id": "pg-repl-primary",
    "plataforma": "postgresql",
    "categoria": "sql-replication",
    "titulo": "Réplicas e o atraso delas (no principal)",
    "comando": "SELECT client_addr, state, sync_state, write_lag, replay_lag FROM pg_stat_replication;",
    "descricao": "Cada réplica conectada: state = streaming — tudo funcionando; replay_lag — quanto ela está atrasada. Vazio — nenhuma réplica conectada.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "replicação",
      "atraso da réplica"
    ]
  },
  {
    "id": "pg-is-replica",
    "plataforma": "postgresql",
    "categoria": "sql-replication",
    "titulo": "É réplica ou servidor principal?",
    "comando": "SELECT pg_is_in_recovery();",
    "descricao": "t — réplica (só leitura), f — servidor principal.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "réplica ou principal",
      "réplica ou master"
    ]
  },
  {
    "id": "pg-repl-lag",
    "plataforma": "postgresql",
    "categoria": "sql-replication",
    "titulo": "Atraso (na réplica)",
    "comando": "SELECT now() - pg_last_xact_replay_timestamp() AS lag;",
    "descricao": "Tempo desde a última transação aplicada. Também cresce quando o servidor principal está parado (sem alterações, não há o que aplicar).",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "atraso da réplica",
      "replicação"
    ]
  },
  {
    "id": "pg-slots",
    "plataforma": "postgresql",
    "categoria": "sql-replication",
    "titulo": "Slots de replicação (podem encher o disco)",
    "comando": "SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained\nFROM pg_replication_slots;",
    "descricao": "Um slot inativo (active = f) obriga o servidor a guardar os arquivos de WAL até a réplica voltar — o diretório pg_wal cresce até encher o disco.",
    "detalhes": {
      "onde": "Dentro do cliente psql (prompt nome_do_banco=# ou =>). O comando SQL termina com ponto e vírgula; os comandos do próprio psql começam com \\ e não levam ponto e vírgula.",
      "privilegios": "usuário do banco com permissão sobre o objeto",
      "compatibilidade": "PostgreSQL 12+",
      "avisos": [
        "Remover o slot (pg_drop_replication_slot) quebra a réplica que o usa."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "replication slot",
      "pg_wal crescendo",
      "disco cheio"
    ]
  },
  {
    "id": "my-svc-status",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "O servidor MySQL / MariaDB está rodando?",
    "comando": "sudo systemctl status mariadb",
    "descricao": "active (running) — funcionando. failed — caiu (o motivo está no log logo abaixo). Nome do serviço: mariadb no MariaDB (mysql é um apelido), mysql no MySQL.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "serviço mysql",
      "está rodando",
      "systemctl",
      "básico"
    ]
  },
  {
    "id": "my-svc-restart",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "Reinicia o servidor MySQL / MariaDB",
    "comando": "sudo systemctl restart mariadb",
    "descricao": "Todas as conexões serão derrubadas e as transações inacabadas, desfeitas. No MySQL: sudo systemctl restart mysql.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x",
      "avisos": [
        "Em servidor de produção — só em horário combinado."
      ]
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "reiniciar mysql",
      "reiniciar mariadb"
    ]
  },
  {
    "id": "my-journal",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "Por que não inicia: log do serviço",
    "comando": "sudo journalctl -u mariadb -n 100 --no-pager",
    "descricao": "As últimas 100 linhas do log do serviço. Causas comuns: porta 3306 ocupada, disco sem espaço, parâmetro errado na configuração, arquivos do InnoDB corrompidos.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "mysql não inicia",
      "log",
      "erro ao iniciar",
      "journalctl",
      "básico"
    ]
  },
  {
    "id": "my-error-log",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "Log de erros do MySQL / MariaDB",
    "comando": "sudo tail -n 100 /var/log/mysql/error.log",
    "descricao": "O caminho está no parâmetro log_error. No MariaDB do Debian o log costuma ir para o systemd (journalctl -u mariadb), e o arquivo pode nem existir.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "error.log",
      "log de erros"
    ]
  },
  {
    "id": "my-port",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "O servidor está escutando na porta 3306?",
    "comando": "sudo ss -tlnp | grep -E ':3306|mysqld|mariadbd'",
    "descricao": "127.0.0.1:3306 — acessível só a partir deste servidor; 0.0.0.0:3306 ou *:3306 — a partir de qualquer endereço (confira o firewall!).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "porta 3306",
      "escutando",
      "acesso remoto"
    ]
  },
  {
    "id": "my-datadir-size",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "Quanto espaço os bancos ocupam no disco",
    "comando": "sudo du -sh /var/lib/mysql/*",
    "descricao": "Tamanho do diretório de cada banco e dos arquivos internos (ibdata1, ib_logfile*, binlog).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "espaço em disco",
      "tamanho do banco",
      "disco cheio"
    ]
  },
  {
    "id": "my-install",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "Instala o MariaDB (Debian/Ubuntu)",
    "comando": "sudo apt install mariadb-server",
    "descricao": "No Debian o MariaDB é o servidor padrão (o mysql-server instala o MariaDB). O MySQL da Oracle — pacote mysql-server no Ubuntu ou o repositório dev.mysql.com. Depois de instalar — sudo mysql_secure_installation.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "instalar mysql",
      "instalar mariadb"
    ]
  },
  {
    "id": "my-client-version",
    "plataforma": "mysql",
    "categoria": "sql-service",
    "titulo": "Versão do cliente e do servidor",
    "comando": "mysql --version",
    "descricao": "Versão do cliente instalado. A versão do servidor — SELECT VERSION(); dentro do cliente.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "MySQL 5.7/8.x, MariaDB 10.x/11.x"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "mysql",
      "mariadb",
      "versão do mysql",
      "versão do mariadb",
      "básico"
    ]
  },
  {
    "id": "pg-svc-status",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "O servidor PostgreSQL está rodando?",
    "comando": "sudo systemctl status postgresql@16-main",
    "descricao": "Serviço de um cluster específico: postgresql@VERSÃO-main (lista — pg_lsclusters). O serviço geral postgresql é um «guarda-chuva» e sempre mostra active (exited).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "serviço postgres",
      "está rodando",
      "systemctl",
      "básico"
    ]
  },
  {
    "id": "pg-svc-restart",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "Reinicia ou relê o PostgreSQL",
    "comando": "sudo systemctl reload postgresql",
    "descricao": "reload — relê a configuração sem derrubar as conexões (basta para o pg_hba.conf). restart — reinício completo (necessário para shared_buffers, max_connections, listen_addresses).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "reiniciar postgres",
      "reload",
      "recarregar"
    ]
  },
  {
    "id": "pg-log",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "Log do PostgreSQL",
    "comando": "sudo tail -n 100 /var/log/postgresql/postgresql-16-main.log",
    "descricao": "Erros de inicialização, logins que falharam («password authentication failed», «no pg_hba.conf entry»), falta de espaço. O número da versão no nome é o da sua instalação.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "basico": true,
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "log do postgres",
      "erro ao iniciar",
      "login falhou",
      "básico"
    ]
  },
  {
    "id": "pg-port",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "O servidor está escutando na porta 5432?",
    "comando": "sudo ss -tlnp | grep ':5432'",
    "descricao": "127.0.0.1:5432 — só conexões locais (listen_addresses = localhost).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "porta 5432",
      "escutando",
      "acesso remoto"
    ]
  },
  {
    "id": "pg-datadir-size",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "Espaço em disco: dados e logs de WAL",
    "comando": "sudo du -sh /var/lib/postgresql/*/main /var/lib/postgresql/*/main/pg_wal",
    "descricao": "Se o pg_wal está grande — confira os slots de replicação inativos e o arquivamento do WAL.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "espaço em disco",
      "pg_wal",
      "disco cheio"
    ]
  },
  {
    "id": "pg-install",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "Instala o PostgreSQL (Debian/Ubuntu)",
    "comando": "sudo apt install postgresql",
    "descricao": "Instala a versão do repositório da distribuição e cria o cluster main. Versões mais novas — pelo repositório apt.postgresql.org.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "instalar postgres",
      "instalar postgresql"
    ]
  },
  {
    "id": "pg-ctlcluster",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "Controle do cluster (pg_ctlcluster)",
    "comando": "sudo pg_ctlcluster 16 main restart",
    "descricao": "Debian/Ubuntu: inicia, para e reinicia um cluster específico (versão + nome, do pg_lsclusters).",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "pg_ctlcluster",
      "reiniciar postgres"
    ]
  },
  {
    "id": "pg-client-version",
    "plataforma": "postgresql",
    "categoria": "sql-service",
    "titulo": "Versão do cliente psql",
    "comando": "psql --version",
    "descricao": "A versão do cliente pode ser diferente da do servidor (SELECT version();). O pg_dump não pode ser mais antigo que o servidor.",
    "detalhes": {
      "onde": "No terminal Linux (bash), no servidor do banco.",
      "privilegios": "em geral root (sudo) ou o usuário de sistema do banco",
      "compatibilidade": "PostgreSQL 12+"
    },
    "tags": [
      "sql",
      "banco de dados",
      "bd",
      "postgresql",
      "postgres",
      "psql",
      "versão do postgres",
      "versão do psql"
    ]
  }
];
