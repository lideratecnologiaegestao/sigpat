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
ENVIO=sigpat-hml-auditoria-envio
REF=${1:-HEAD}
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
cd "$RAIZ"

COMMIT=$(git rev-parse --short "$REF^{commit}")
echo "→ publicando $REF ($COMMIT) na homologação"
git diff --quiet HEAD -- || [ "$REF" != "HEAD" ] \
  || echo "  aviso: há alterações não commitadas — elas NÃO vão (só o commit $COMMIT)."

ssh "$HOST" "test -f $DESTINO/env/sigpat.env && test -f $DESTINO/env/auditoria.env && test -f $DESTINO/env/auditoria-migracao.env" \
  || { echo "ERRO: falta $DESTINO/env/{sigpat,auditoria,auditoria-migracao}.env no servidor (ver deploy/LEIA-ME.md, seção Homologação)."; exit 1; }

# Segredos obrigatórios com 32+ caracteres (conferido só o tamanho; nada é
# exibido). Sem o SEGREDO_2FA_CHAVE a app não cifra nem abre a semente do 2FA
# (SEC-40) e a publicação pararia no meio, depois das migrações.
for VAR in AUTH_SECRET SEGREDO_2FA_CHAVE; do
  ssh "$HOST" "grep -Eq '^$VAR=.{32,}' $DESTINO/env/sigpat.env" \
    || { echo "ERRO: $VAR ausente ou com menos de 32 caracteres em $DESTINO/env/sigpat.env (ver deploy/LEIA-ME.md)."; exit 1; }
done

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
  && docker compose run --rm -T app npm run -s db:permissoes \
  && docker compose run --rm -T app npm run -s db:guia \
  && docker compose run --rm -T app npm run -s db:cifrar-2fa"

echo "→ banco de auditoria: migrações (papel dono, só neste passo)"
ssh "$HOST" "cd $DESTINO && docker compose run --rm -T auditoria-migracao"

echo "→ subindo"
ssh "$HOST" "cd $DESTINO && docker compose up -d && docker compose ps --format 'table {{.Name}}\t{{.Status}}'"

# O `up -d` não recria o nginx quando só o arquivo de configuração mudou: sem
# o reload ele continuaria com a configuração antiga em memória. `nginx -t`
# antes, para uma configuração quebrada não derrubar o que está no ar.
echo "→ nginx: conferindo e recarregando a configuração"
ssh "$HOST" "cd $DESTINO && docker compose exec -T nginx nginx -t -q && docker compose exec -T nginx nginx -s reload"

# Uma vez só, na primeira publicação com a AUD-05; depois diz onde a trilha
# antiga ficou e não faz nada. Se a conferência falhar, a tabela antiga só não
# é renomeada: a trilha nova já corre pela fila.
echo "→ trilha antiga: cópia para o banco de auditoria e conferência"
ssh "$HOST" "cd $DESTINO && docker compose run --rm -T app npm run -s db:auditoria:copiar-antiga"

echo "→ envio da auditoria"
SAUDE=
for i in $(seq 1 24); do
  SAUDE=$(ssh "$HOST" "docker inspect --format '{{.State.Health.Status}}' $ENVIO" 2>/dev/null || true)
  [ "$SAUDE" = "healthy" ] && { echo "  ✔ $ENVIO saudável"; break; }
  sleep 5
done
[ "$SAUDE" = "healthy" ] || { echo "✖ $ENVIO está '$SAUDE' — ver: ssh $HOST 'docker logs --tail 50 $ENVIO'"; exit 1; }

# Desde 17/12/2026 o endereço público do HML fica atrás do Cloudflare Access
# (login Google). Um script não passa por ele, então a aplicação é conferida
# pela rede interna, direto no nginx do HML, e a borda só precisa provar que
# está pedindo o login do Access (302 para *.cloudflareaccess.com).
LAN_URL=${SIGPAT_HML_LAN:-http://192.168.130.4:3140}
echo "→ conferindo pela rede interna ($LAN_URL)"
for i in $(seq 1 20); do
  CODIGO=$(curl -s -o /dev/null -w '%{http_code}' -m 10 \
    -H "Host: ${URL#https://}" -H "X-Forwarded-Proto: https" "$LAN_URL/login" || true)
  if [ "$CODIGO" = "200" ]; then
    echo "✔ $LAN_URL/login → 200 (sigpat:hml-$COMMIT)"
    BORDA=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -m 10 "$URL/login" || true)
    case "$BORDA" in
      302\ https://*.cloudflareaccess.com/*) echo "✔ $URL/login → login do Cloudflare Access" ;;
      *) echo "⚠ $URL/login respondeu '$BORDA': a borda NÃO está pedindo o login do Access" ;;
    esac
    exit 0
  fi
  sleep 3
done
echo "✖ $LAN_URL/login respondeu $CODIGO — ver: ssh $HOST 'docker logs --tail 50 sigpat-hml-app'"
exit 1
