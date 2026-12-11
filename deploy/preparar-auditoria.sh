#!/usr/bin/env bash
# Prepara o banco de auditoria de um ambiente do SIGPAT no 192.168.130.4
# (AUD-05, docs/20). Roda UMA vez por ambiente, NO SERVIDOR, antes da primeira
# publicação com a AUD-05:
#
#   scp deploy/preparar-auditoria.sh lidera@192.168.130.4:/tmp/
#   ssh lidera@192.168.130.4 'bash /tmp/preparar-auditoria.sh sigpat; rm -f /tmp/preparar-auditoria.sh'
#
# O que faz, igual ao que o HML recebeu em 09/12/2026:
#   - cria o papel DONO (só migrações) e o papel da APLICAÇÃO (só INSERT e SELECT);
#   - cria o banco com o dono, tira o acesso de PUBLIC e dá CONNECT à aplicação;
#   - privilégios padrão: toda tabela que o dono criar já nasce com SELECT e
#     INSERT para a aplicação (nunca UPDATE nem DELETE);
#   - grava env/auditoria.env (AUDIT_DATABASE_URL, papel da aplicação) e
#     env/auditoria-migracao.env (AUDIT_MIGRATION_URL, papel dono), modo 600.
#
# As senhas são geradas aqui e só vão para esses dois arquivos: nada é
# impresso. Usa o superusuário do PostgreSQL único do .4 (contêiner `postgres`),
# pelo soquete local de dentro do contêiner.
#
# ⚠️ Publique no MESMO dia: o backup global reprova banco vazio (< 2 KB), e o
# banco só ganha tabelas com as migrações do `publicar.sh`.
#
# Não refaz nada: se um dos arquivos, papéis ou o banco já existir, para sem
# mexer em coisa alguma.
set -euo pipefail

AMB=${1:?informe o ambiente: sigpat (produção) ou sigpat-hml}
case "$AMB" in
  sigpat)     BANCO=sigpat_auditoria ;;
  sigpat-hml) BANCO=sigpat_auditoria_hml ;;
  *) echo "ERRO: ambiente desconhecido: $AMB (use sigpat ou sigpat-hml)"; exit 1 ;;
esac
DONO=$BANCO
APP=${BANCO}_app
ENV=/opt/lidera/$AMB/env
PG=postgres

# psql como superusuário, dentro do contêiner do banco. Usuário e senha vêm
# do próprio contêiner (POSTGRES_USER, POSTGRES_PASSWORD) e não saem dele: o
# soquete local do .4 também pede senha.
super() { docker exec -i "$PG" sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" exec psql -X -q -v ON_ERROR_STOP=1 -U "${POSTGRES_USER:-postgres}" -d postgres "$@"' psql "$@"; }

test -d "$ENV" || { echo "ERRO: não achei $ENV"; exit 1; }
for f in auditoria.env auditoria-migracao.env; do
  if [ -e "$ENV/$f" ]; then echo "ERRO: $ENV/$f já existe — nada foi feito."; exit 1; fi
done

JA=$(super -At -c "select (select count(*) from pg_roles where rolname in ('$DONO','$APP')) + (select count(*) from pg_database where datname = '$BANCO')" </dev/null)
if [ "$JA" != "0" ]; then
  echo "ERRO: papel ou banco $BANCO já existe no PostgreSQL — nada foi feito."
  exit 1
fi

umask 077
SENHA_DONO=$(openssl rand -hex 32)
SENHA_APP=$(openssl rand -hex 32)

echo "→ criando os papéis $DONO e $APP e o banco $BANCO"
# As senhas vão pela entrada padrão, não pela linha de comando (não aparecem no ps).
super <<SQL
CREATE ROLE "$DONO" LOGIN PASSWORD '$SENHA_DONO';
CREATE ROLE "$APP" LOGIN PASSWORD '$SENHA_APP';
CREATE DATABASE "$BANCO" OWNER "$DONO";
REVOKE ALL ON DATABASE "$BANCO" FROM PUBLIC;
GRANT CONNECT ON DATABASE "$BANCO" TO "$APP";
\connect "$BANCO"
ALTER SCHEMA public OWNER TO "$DONO";
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO "$APP";
ALTER DEFAULT PRIVILEGES FOR ROLE "$DONO" IN SCHEMA public GRANT SELECT, INSERT ON TABLES TO "$APP";
ALTER DEFAULT PRIVILEGES FOR ROLE "$DONO" IN SCHEMA public GRANT USAGE ON SEQUENCES TO "$APP";
ALTER DEFAULT PRIVILEGES FOR ROLE "$DONO" IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO "$APP";
SQL

echo "→ gravando $ENV/auditoria.env e $ENV/auditoria-migracao.env (600)"
DATA=$(date +%d/%m/%Y)
cat > "$ENV/auditoria.env" <<EOF
# Banco de auditoria ($AMB), criado em $DATA pelo deploy/preparar-auditoria.sh.
# Aplicação e envio: só INSERT e SELECT.
AUDIT_DATABASE_URL=postgres://$APP:$SENHA_APP@$PG:5432/$BANCO
EOF
cat > "$ENV/auditoria-migracao.env" <<EOF
# Banco de auditoria ($AMB): papel DONO, só para as migrações (serviço auditoria-migracao).
AUDIT_MIGRATION_URL=postgres://$DONO:$SENHA_DONO@$PG:5432/$BANCO
AUDIT_APP_ROLE=$APP
EOF
chmod 600 "$ENV/auditoria.env" "$ENV/auditoria-migracao.env"

echo "→ conferindo os papéis (cada um com a própria senha)"
docker run --rm --network lidera --env-file "$ENV/auditoria.env" --entrypoint sh "$(docker inspect --format '{{.Config.Image}}' "$PG")" \
  -c 'psql -X -At "$AUDIT_DATABASE_URL" -c "select current_user"' </dev/null
docker run --rm --network lidera --env-file "$ENV/auditoria-migracao.env" --entrypoint sh "$(docker inspect --format '{{.Config.Image}}' "$PG")" \
  -c 'psql -X -At "$AUDIT_MIGRATION_URL" -c "select current_user"' </dev/null

echo "✔ banco de auditoria de $AMB pronto. Agora publique (bash deploy/publicar.sh) HOJE."
