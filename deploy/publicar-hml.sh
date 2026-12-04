#!/usr/bin/env bash
# Publica um commit do SIGPAT na HOMOLOGAÇÃO (https://sigpat-hml.lidera.app.br).
#
# Uso, no Git Bash desta máquina:
#   bash deploy/publicar-hml.sh                    # o commit atual (HEAD)
#   bash deploy/publicar-hml.sh origin/feature/x   # qualquer branch, etiqueta ou commit
#
# Diferente do publicar.sh da produção, este envia o COMMIT (git archive), não a
# pasta: arquivo não commitado não vai para a homologação. Assim o que se testa
# é exatamente o que está no PR.
#
# Nunca toca na produção: imagem `sigpat:hml`, pasta /opt/lidera/sigpat-hml,
# banco `sigpat_hml`.
set -euo pipefail

HOST=lidera@192.168.130.4
DESTINO=/opt/lidera/sigpat-hml
FONTE=/opt/lidera/build/SIGPAT-hml
URL=https://sigpat-hml.lidera.app.br
REF=${1:-HEAD}
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
cd "$RAIZ"

COMMIT=$(git rev-parse --short "$REF^{commit}")
echo "→ publicando $REF ($COMMIT) na homologação"
git diff --quiet HEAD -- || [ "$REF" != "HEAD" ] \
  || echo "  aviso: há alterações não commitadas — elas NÃO vão (só o commit $COMMIT)."

ssh "$HOST" "test -f $DESTINO/env/sigpat.env" \
  || { echo "ERRO: falta $DESTINO/env/sigpat.env no servidor (ver deploy/LEIA-ME.md, seção Homologação)."; exit 1; }

echo "→ enviando o código"
git archive --format=tar.gz "$COMMIT" \
  | ssh "$HOST" "rm -rf $FONTE.novo && mkdir -p $FONTE.novo && tar -xzf - -C $FONTE.novo && rm -rf $FONTE && mv $FONTE.novo $FONTE"

echo "→ compose e nginx"
ssh "$HOST" "mkdir -p $DESTINO/nginx"
tr -d '\r' < deploy/hml/docker-compose.yml   | ssh "$HOST" "cat > $DESTINO/docker-compose.yml"
tr -d '\r' < deploy/hml/nginx/sigpat.conf    | ssh "$HOST" "cat > $DESTINO/nginx/sigpat.conf"

echo "→ gerando a imagem"
ssh "$HOST" "cd $FONTE && docker build -q -t sigpat:hml -t sigpat:hml-$COMMIT ."

echo "→ banco: migrações, gatilhos e permissões"
ssh "$HOST" "cd $DESTINO \
  && docker compose run --rm -T app npm run -s db:migrate \
  && docker compose run --rm -T app npm run -s db:triggers > /dev/null \
  && docker compose run --rm -T app npm run -s db:permissoes"

echo "→ subindo"
ssh "$HOST" "cd $DESTINO && docker compose up -d && docker compose ps --format 'table {{.Name}}\t{{.Status}}'"

echo "→ conferindo pela internet"
for i in $(seq 1 20); do
  CODIGO=$(curl -s -o /dev/null -w '%{http_code}' -m 10 "$URL/login" || true)
  [ "$CODIGO" = "200" ] && { echo "✔ $URL/login → 200 (sigpat:hml-$COMMIT)"; exit 0; }
  sleep 3
done
echo "✖ $URL/login respondeu $CODIGO — ver: ssh $HOST 'docker logs --tail 50 sigpat-hml-app'"
exit 1
