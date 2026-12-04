#!/usr/bin/env bash
# Publica o SIGPAT no 192.168.130.4 (https://sigpat.lidera.app.br).
#
# Uso, no Git Bash desta máquina:   bash deploy/publicar.sh
#
# O que faz: envia o código, gera a imagem `sigpat:local` (e uma etiqueta com a
# data, para voltar atrás), aplica migrações + gatilhos + catálogo de
# permissões e recria os contêineres. NÃO toca no arquivo de ambiente
# (/opt/lidera/sigpat/env), que guarda os segredos e é criado uma vez só.
#
# Voltar para a versão anterior:
#   ssh lidera@192.168.130.4 'docker images sigpat'          # escolha a etiqueta
#   ssh lidera@192.168.130.4 'docker tag sigpat:<etiqueta> sigpat:local && cd /opt/lidera/sigpat && docker compose up -d app'
# (migração já aplicada não volta sozinha — ver deploy/LEIA-ME.md)
set -euo pipefail

HOST=lidera@192.168.130.4
DESTINO=/opt/lidera/sigpat
FONTE=/opt/lidera/build/SIGPAT
VERSAO=$(date +%Y%m%d-%H%M%S)
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
cd "$RAIZ"

ssh "$HOST" "test -f $DESTINO/env/sigpat.env && test -f $DESTINO/env/cloudflared.env" \
  || { echo "ERRO: falta $DESTINO/env/{sigpat,cloudflared}.env no servidor (ver deploy/LEIA-ME.md)."; exit 1; }

echo "→ enviando o código ($VERSAO)"
# storage/ fica de fora: tem dumps e planilhas de acesso de demonstração.
tar --exclude=./node_modules --exclude=./.next --exclude=./storage --exclude=./.env \
    --exclude=./.claude --exclude=Thumbs.db -czf - . \
  | ssh "$HOST" "rm -rf $FONTE.novo && mkdir -p $FONTE.novo && tar -xzf - -C $FONTE.novo && rm -rf $FONTE && mv $FONTE.novo $FONTE"

echo "→ compose e nginx"
# tr -d '\r': arquivo salvo no Windows chega em CRLF e o \r gruda nos valores.
ssh "$HOST" "mkdir -p $DESTINO/nginx"
tr -d '\r' < deploy/docker-compose.yml  | ssh "$HOST" "cat > $DESTINO/docker-compose.yml"
tr -d '\r' < deploy/nginx/sigpat.conf   | ssh "$HOST" "cat > $DESTINO/nginx/sigpat.conf"

echo "→ gerando a imagem"
ssh "$HOST" "cd $FONTE && docker build -q -t sigpat:local -t sigpat:$VERSAO ."

echo "→ banco: migrações, gatilhos e permissões"
ssh "$HOST" "cd $DESTINO \
  && docker compose run --rm -T app npm run -s db:migrate \
  && docker compose run --rm -T app npm run -s db:triggers > /dev/null \
  && docker compose run --rm -T app npm run -s db:permissoes"

echo "→ subindo"
ssh "$HOST" "cd $DESTINO && docker compose up -d && docker compose ps --format 'table {{.Name}}\t{{.Status}}'"

echo "→ conferindo pela internet"
for i in $(seq 1 20); do
  CODIGO=$(curl -s -o /dev/null -w '%{http_code}' -m 10 https://sigpat.lidera.app.br/login || true)
  [ "$CODIGO" = "200" ] && { echo "✔ https://sigpat.lidera.app.br/login → 200 (sigpat:$VERSAO)"; exit 0; }
  sleep 3
done
echo "✖ https://sigpat.lidera.app.br/login respondeu $CODIGO — ver: ssh $HOST 'docker logs --tail 50 sigpat-app'"
exit 1
