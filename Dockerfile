# SIGPAT — imagem de produção.
#
# Leva só as dependências de PRODUÇÃO (SEC-45, 16/12/2026). O build precisa das
# de desenvolvimento (TypeScript, Tailwind, PostCSS); depois dele, `npm prune
# --omit=dev` tira o compilador, o linter, o executor de testes e o drizzle-kit
# da imagem que vai rodar — menos código de terceiros no contêiner exposto, e
# os avisos de segurança dessas ferramentas deixam de valer para a produção.
# Os comandos de banco (`npm run db:migrate`, `db:triggers`, `db:seed`...)
# continuam na mesma imagem: rodam com `tsx`, que por isso é dependência de
# produção no package.json.
#
# Debian 13 (trixie) porque traz o cliente do PostgreSQL 17 no repositório
# oficial — o mesmo major do servidor do 192.168.130.4. Um pg_dump mais velho
# que o servidor recusa o backup ("server version mismatch").
#
# Node 24: o mesmo major da máquina de desenvolvimento.

FROM node:24-trixie-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# `src/db/index.ts` exige DATABASE_URL já na importação, e o build importa as
# rotas para coletar dados de página. A conexão é preguiçosa: este endereço
# nunca é discado — só existe para o import não lançar.
RUN DATABASE_URL=postgres://build:build@127.0.0.1:1/build npm run build \
 && npm prune --omit=dev --no-audit --no-fund

FROM base AS runtime
# `upgrade`: a imagem oficial do Node demora a receber as correções de
# segurança do Debian (glibc, zstd, shadow...). Sem ele a imagem sai com pacote
# vulnerável que já tem versão corrigida no repositório.
RUN apt-get update \
 && apt-get upgrade -y --no-install-recommends \
 && apt-get install -y --no-install-recommends postgresql-client-17 tini \
 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    PG_BIN_DIR=/usr/lib/postgresql/17/bin
COPY --from=build --chown=node:node /app ./
# A pasta precisa nascer na imagem com dono `node`: o volume nomeado copia
# conteúdo e permissões da imagem na primeira montagem. Sem isto ele nasce de
# root e o primeiro upload falha com EACCES.
#
# O .env VAZIO é de propósito: os scripts de banco chamam
# process.loadEnvFile(".env"), que LANÇA se o arquivo não existir. Os valores
# de verdade chegam como variáveis de ambiente (env_file do compose). Assim o
# segredo não precisa ser montado como arquivo dentro do contêiner.
RUN mkdir -p storage/uploads storage/backups storage/exportacoes \
 && chown -R node:node storage \
 && touch .env
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/login').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["tini", "--"]
CMD ["node_modules/.bin/next", "start", "-p", "3000"]
