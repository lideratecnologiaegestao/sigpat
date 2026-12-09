# 01 — Arquitetura & Stack

> Retrato do que está construído. Onde a implementação divergiu do plano original, a divergência
> está registrada e justificada — não corrigida no papel.

## Visão em uma frase

Aplicação **full-stack Next.js 15 (App Router)** em TypeScript estrito, sobre **PostgreSQL 17/18 +
Drizzle ORM**, com UI em **Tailwind + Radix**, sessão e RBAC próprios, e **auditoria garantida por
gatilho no banco**.

## Stack em uso

| Camada | Tecnologia |
|--------|-----------|
| **Framework** | Next.js 15 — App Router, React Server Components, Server Actions |
| **Linguagem** | TypeScript estrito |
| **Banco** | PostgreSQL 17 ou 18 com a extensão **PostGIS 3.6** (mapas e posições da F7) |
| **ORM** | Drizzle ORM + drizzle-kit, migrações versionadas em `src/db/migrations/` |
| **Driver** | `postgres` (postgres.js) |
| **UI** | TailwindCSS + Radix Slot + `class-variance-authority` + `lucide-react` |
| **Sessão** | JWT HS256 assinado com `jose`, cookie `sigpat_session` |
| **Senhas** | Argon2id (`@node-rs/argon2`) |
| **Autorização** | RBAC próprio (`roles` × `permissions`) + abrangência (`role_scopes`) |
| **Validação** | Zod |
| **Etiquetas** | `qrcode` + `bwip-js` |
| **PDF** | `pdfkit` — termos de responsabilidade e relatórios |
| **Planilhas** | `xlsx` — importação e exportação |
| **E-mail** | Nodemailer |
| **Testes** | Vitest — unidade e integração com esquema de banco isolado ([15](15-testes.md)) |
| **Qualidade** | ESLint 9 em *flat config* (`eslint.config.mjs`) + `tsc --noEmit` |
| **IA** | Servidores **MCP** em `mcp/` |

### O que foi descartado do plano original

| Previsto | O que se fez | Por quê |
|----------|--------------|---------|
| Auth.js (NextAuth v5) | Sessão própria com `jose` | A camada de permissão do SIGPAT sempre foi própria; o Auth.js entraria só para emitir cookie. Menos dependência, menos superfície. |
| BullMQ + Redis | Rotinas por endpoint (`/api/cron/run`) disparadas por agendador externo | O volume não justifica um serviço a mais na instalação de uma entidade pequena. |
| MinIO / S3 | Disco local em `storage/`, servido por `/api/media/[...path]` | Idem — o self-host típico é um servidor só. |
| Docker Compose | Instalação direta (Node + PostgreSQL) | O ambiente de destino é um Windows Server com PostgreSQL já instalado. |
| TanStack Table/Query | Listagens em RSC com filtros na URL | Sem estado de cliente para sincronizar; o link filtrado é compartilhável. |
| SSE / WebSocket | Revalidação por Server Action | O inventário colaborativo em tempo real não foi exercido na prática. |
| RLS no PostgreSQL | Filtro obrigatório por `organizationId` no serviço | Continua desejável como rede de segurança; **não implementado**. |
| 2FA TOTP | Implementado sobre `node:crypto` | Trinta linhas de HMAC e base32; uma dependência a menos numa rotina de autenticação. |
| next-intl | Somente pt-BR | Multi-idioma não foi exercido. |
| Playwright (ponta a ponta) | Vitest para unidade e integração | O que faltava eram as invariantes de negócio, não o clique na tela. Ponta a ponta continua em aberto. |

## Estrutura de pastas

```
src/
├─ app/
│  ├─ (auth)/           login, recuperação de senha
│  ├─ (app)/            área logada — uma pasta por módulo
│  └─ api/              route handlers: scan, relatórios, mídia, cron, captura, v1
├─ components/          UI compartilhada
├─ config/              registro dos cadastros genéricos de configuração
├─ conteudo/manual/     fonte única do manual do usuário
├─ db/
│  ├─ schema/           um arquivo por domínio
│  ├─ triggers/         SQL de auditoria e da guarda de exclusão
│  ├─ migrations/       migrações versionadas
│  └─ *.ts              seeds e utilitários de CLI
├─ lib/                 sessão, RBAC, guardas de escopo, utilidades
├─ modules/             regra de negócio por assunto
└─ reports/             registro dos relatórios
docs/                   documentação técnica + manual gerado
scripts/                utilitários (gerador do manual)
mcp/                    servidores MCP
mobile/                 aplicativo de campo
```

## Camadas

```
UI (RSC / Client) ─▶ Server Actions / Route Handlers ─▶ Modules (regra de negócio)
                                                          │
                                          Drizzle (withAudit) ─▶ PostgreSQL
                                                          │
                                Gatilhos do banco ─▶ audit_log (somente-inclusão)
```

- **Server Actions** para as mutações do próprio app, com validação e checagem de permissão e
  abrangência antes de gravar.
- **Route Handlers** para o que vem de fora: leitores, integrações, exportações, rotinas.
- **Modules** concentram a regra de negócio; recebem um `AuditContext` e trabalham dentro de
  `withAudit(ctx, tx => …)`, que estabelece na transação quem está agindo.
- **Auditoria** é do banco, não do programa. Nenhum caminho de código a contorna.

### `server-only` e os scripts de CLI

Módulos com `import "server-only"` não carregam sob `tsx`. Quando uma regra precisa rodar tanto no
Next quanto num script (o plano de contas é o caso), a lógica em nível de transação fica em
`src/db/` **sem** `server-only`, e o módulo de `src/modules/` apenas a envolve.

## Multi-organização

`organizationId` em toda tabela de domínio, filtrado em **toda** consulta. Dentro da organização,
a abrangência dos grupos recorta por filial, departamento, empresa e categoria — ver
[11](11-controle-de-acesso.md). Índices compostos `(organization_id, …)` nas consultas quentes.

## Segurança

Resumo; o detalhe está em [04](04-seguranca-auditoria.md).

- Sessão em cookie `httpOnly`, `sameSite=lax`, `secure` em produção.
- Senhas em Argon2id; recuperação por token de validade curta.
- RBAC granular por `recurso:ação`, mais abrangência por área, mais guardas na gravação.
- Server Actions já trazem proteção contra CSRF.
- Uploads servidos por rota própria, nunca como estático arbitrário.

## Deploy

Instalação direta: Node.js 20+ e PostgreSQL 17 ou 18 com PostGIS 3.6. `npm run build && npm start`,
com as migrações e os gatilhos aplicados antes. **HTTPS é requisito de funcionalidade**, não só de segurança: sem
ele o navegador bloqueia câmera e NFC, e a leitura de etiquetas pelo celular deixa de funcionar.

Backup por `pg_dump` (`npm run db:backup`), com `PG_BIN_DIR` apontando para a pasta dos binários
quando eles não estiverem no PATH. Passo a passo em [COMO-RODAR](../COMO-RODAR.md).

**PostGIS.** O superusuário criou a extensão em HML (`sigpat_hml`) e em produção (`sigpat`) em
09/12/2026 (versão 3.6.4). O papel da aplicação usa os tipos e as funções, mas não cria extensões.
Dev e CI usam a imagem `postgis/postgis:17-3.6`. As migrações que dependem dela começam com
`CREATE EXTENSION IF NOT EXISTS postgis`, que não faz nada onde ela já existe. Como o `pg_dump`
leva a extensão, **restaurar um backup exige um servidor com PostGIS instalado**.
