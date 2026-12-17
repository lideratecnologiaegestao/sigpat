#!/usr/bin/env bash
# Publica o SIGPAT no 192.168.130.4 (https://sigpat.lidera.app.br).
#
# Uso, no Git Bash desta máquina:   bash deploy/publicar.sh
#
# O que faz: envia o código, gera a imagem `sigpat:local` (e uma etiqueta com a
# data, para voltar atrás), aplica migrações + gatilhos + catálogo de
# permissões, as migrações do banco de auditoria, recria os contêineres (com o
# envio da auditoria) e, na primeira vez, copia a trilha antiga para o banco de
# auditoria. NÃO toca nos arquivos de ambiente (/opt/lidera/sigpat/env), que
# guardam os segredos e são criados uma vez só.
#
# Voltar para a versão anterior:
#   ssh lidera@192.168.130.4 'docker images sigpat'          # escolha a etiqueta
#   ssh lidera@192.168.130.4 'docker tag sigpat:<etiqueta> sigpat:local && cd /opt/lidera/sigpat && docker compose up -d app'
# (migração já aplicada não volta sozinha — ver deploy/LEIA-ME.md)
set -euo pipefail

HOST=lidera@192.168.130.4
DESTINO=/opt/lidera/sigpat
FONTE=/opt/lidera/build/SIGPAT
ENVIO=sigpat-auditoria-envio
VERSAO=$(date +%Y%m%d-%H%M%S)
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
cd "$RAIZ"

ssh "$HOST" "test -f $DESTINO/env/sigpat.env && test -f $DESTINO/env/cloudflared.env && test -f $DESTINO/env/auditoria.env && test -f $DESTINO/env/auditoria-migracao.env" \
  || { echo "ERRO: falta $DESTINO/env/{sigpat,cloudflared,auditoria,auditoria-migracao}.env no servidor (ver deploy/LEIA-ME.md)."; exit 1; }

# Segredos obrigatórios com 32+ caracteres (conferido só o tamanho; nada é
# exibido). Sem o SEGREDO_2FA_CHAVE a app não cifra nem abre a semente do 2FA
# (SEC-40) e a publicação pararia no meio, depois das migrações.
for VAR in AUTH_SECRET SEGREDO_2FA_CHAVE; do
  ssh "$HOST" "grep -Eq '^$VAR=.{32,}' $DESTINO/env/sigpat.env" \
    || { echo "ERRO: $VAR ausente ou com menos de 32 caracteres em $DESTINO/env/sigpat.env (ver deploy/LEIA-ME.md)."; exit 1; }
done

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

echo "→ cópia do banco principal antes das migrações"
# pg_dump da mesma versão do servidor (a imagem do PostgreSQL único do .4),
# com a URL do próprio env: nenhuma senha passa por aqui. Fica em
# $DESTINO/copias, só para o dono. Sem cópia boa, não publica.
ssh "$HOST" "set -e; cd $DESTINO; umask 077; mkdir -p copias; \
  IMG=\$(docker inspect --format '{{.Config.Image}}' postgres); \
  docker run --rm --network lidera --env-file env/sigpat.env --entrypoint sh \$IMG \
    -c 'pg_dump --format=custom \"\$DATABASE_URL\"' > copias/sigpat-antes-$VERSAO.dump </dev/null; \
  docker run --rm -i --entrypoint pg_restore \$IMG --list < copias/sigpat-antes-$VERSAO.dump > /dev/null; \
  echo \"  ✔ copias/sigpat-antes-$VERSAO.dump (\$(du -h copias/sigpat-antes-$VERSAO.dump | cut -f1))\""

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

echo "→ vigia da fila da auditoria (a cada 5 min)"
# Instalado depois da aplicação nova no ar: antes, a rota do vigia não existe.
# Repetir é inofensivo (copia o script e reativa o timer).
ssh "$HOST" "mkdir -p $DESTINO/rotinas && cat > $DESTINO/rotinas/sigpat-auditoria-vigia.sh" < <(tr -d '\r' < deploy/rotinas/sigpat-auditoria-vigia.sh)
for u in 'sigpat-auditoria-vigia@.service' 'sigpat-auditoria-vigia@.timer'; do
  tr -d '\r' < "deploy/rotinas/$u" | ssh "$HOST" "sudo -n tee '/etc/systemd/system/$u' > /dev/null"
done
ssh "$HOST" "sudo -n systemctl daemon-reload && sudo -n systemctl enable --now sigpat-auditoria-vigia@sigpat.timer > /dev/null 2>&1 \
  && sudo -n systemctl start sigpat-auditoria-vigia@sigpat.service \
  && echo '  ✔ vigia @sigpat ativo e com uma rodada boa'" \
  || { echo "✖ vigia da auditoria — ver: ssh $HOST 'journalctl -u sigpat-auditoria-vigia@sigpat -n 20 --no-pager'"; exit 1; }

echo "→ conferindo pela internet"
for i in $(seq 1 20); do
  CODIGO=$(curl -s -o /dev/null -w '%{http_code}' -m 10 https://sigpat.lidera.app.br/login || true)
  [ "$CODIGO" = "200" ] && { echo "✔ https://sigpat.lidera.app.br/login → 200 (sigpat:$VERSAO)"; exit 0; }
  sleep 3
done
echo "✖ https://sigpat.lidera.app.br/login respondeu $CODIGO — ver: ssh $HOST 'docker logs --tail 50 sigpat-app'"
exit 1
