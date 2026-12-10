#!/bin/sh
# Vigia da fila da auditoria (docs/20, seção 4.4): chama POST /api/cron/auditoria
# DE DENTRO do contêiner, como o sigpat-rotinas.sh, para o CRON_SECRET não sair
# dele.
#
# A rota responde 503 quando o item mais antigo da fila passa de 5 min: o
# serviço termina com erro e fica registrado no journal do servidor. Ela mesma
# avisa no sino das organizações afetadas (e por e-mail, se houver SMTP e
# AUDIT_ALARM_EMAIL).
#
# Uso: sigpat-auditoria-vigia.sh <contêiner>   (sigpat-app ou sigpat-hml-app)
# Instalado em /opt/lidera/<ambiente>/rotinas/ (ver sigpat-auditoria-vigia@.service).
set -eu

CONTAINER=${1:?informe o contêiner do app}

docker exec "$CONTAINER" node -e '
fetch("http://127.0.0.1:3000/api/cron/auditoria", {
  method: "POST",
  headers: { "x-cron-secret": process.env.CRON_SECRET || "" },
})
  .then(async (r) => { console.log(r.status, await r.text()); process.exit(r.ok ? 0 : 1); })
  .catch((e) => { console.error("falha ao chamar o vigia da auditoria:", e.message); process.exit(1); });
'
