#!/bin/sh
# Dispara as rotinas periódicas do SIGPAT (alertas, notificações, webhooks e o
# resumo por e-mail) chamando POST /api/cron/run DE DENTRO do contêiner.
#
# Por que de dentro: o app não publica porta no .4 e o CRON_SECRET já está no
# ambiente do contêiner — assim o segredo não sai dele nem aparece em arquivo,
# linha de comando ou log do host.
#
# Instalado em /opt/lidera/sigpat/rotinas/ e chamado pelo sigpat-rotinas.timer.
set -eu

docker exec sigpat-app node -e '
fetch("http://127.0.0.1:3000/api/cron/run", {
  method: "POST",
  headers: { "x-cron-secret": process.env.CRON_SECRET || "" },
})
  .then(async (r) => { console.log(r.status, await r.text()); process.exit(r.ok ? 0 : 1); })
  .catch((e) => { console.error("falha ao chamar a rotina:", e.message); process.exit(1); });
'
