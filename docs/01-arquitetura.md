# 01 — Arquitetura & Stack

## Visão em uma frase
Aplicação **full-stack Next.js 15 (App Router)** em TypeScript, com **PostgreSQL 18 + Drizzle ORM**, UI **shadcn/ui + Tailwind**, autenticação/RBAC, tempo real via **SSE/WebSocket**, filas/triggers de negócio com **BullMQ**, empacotada em **Docker**.

## Stack definitiva

| Camada | Tecnologia | Por quê |
|--------|-----------|---------|
| **Framework** | Next.js 15 (App Router, React Server Components, Server Actions) | Full-stack num só projeto, SSR rápido, streaming |
| **Linguagem** | TypeScript (strict) | Type-safety ponta a ponta |
| **Banco** | PostgreSQL 18 | Robusto, triggers, RLS, JSONB, particionamento |
| **ORM** | Drizzle ORM + drizzle-kit | Type-safe sem geração extra, SQL próximo, migrations versionadas |
| **UI** | shadcn/ui + Radix + TailwindCSS | Acessível (Radix = WCAG), customizável, sem lock-in |
| **Tabelas/Dados** | TanStack Table + TanStack Query | Grids performáticas, cache, paginação server-side |
| **Validação** | Zod (compartilhado client/server) | Um schema, valida nos dois lados |
| **Auth** | Auth.js (NextAuth v5) + RBAC próprio + TOTP 2FA | Sessões, OAuth, credenciais. *(Alt. avaliada: Better Auth — ver nota)* |
| **Tempo real** | SSE para push simples; WebSocket (ws) para inventário colaborativo | Inventário e movimentações ao vivo |
| **Filas/Jobs** | BullMQ + Redis | Triggers de negócio, notificações, geração de relatório/PDF |
| **Arquivos** | S3-compatível (MinIO local) ou disco | Fotos de ativos, anexos, PDFs de termo |
| **PDF/Etiquetas** | @react-pdf/renderer + bwip-js (barcode) + qrcode | Etiquetas QR/barcode, termos assinados |
| **E-mail** | Nodemailer + templates React Email | Alertas e notificações |
| **i18n** | next-intl (pt-BR padrão, en, es) | Multi-idioma |
| **Testes** | Vitest (unit), Playwright (e2e), Testing Library | Qualidade |
| **Qualidade** | ESLint, Prettier, TypeScript, Husky, Commitlint | Padrão de código |
| **Observabilidade** | Pino (logs), OpenTelemetry, Sentry | Monitoramento |
| **Deploy** | Docker Compose (app + postgres + redis + minio) | Self-host simples; escalável |
| **IA** | 2 servidores **MCP** (domínio + dev) | Operação e desenvolvimento assistidos |

> **Nota sobre Auth:** foi aprovado **Auth.js**. Em 2026, **Better Auth** integra nativamente com Drizzle e traz organizações, RBAC e 2FA prontos — fica registrado como alternativa de baixo atrito caso se queira trocar na Fase 1. A decisão não bloqueia nada: a camada de permissão do SIGPAT é própria (tabela `roles`/`permissions`).

## Estrutura de pastas (monorepo leve)

```
NEW/
├─ app/                      # Next.js App Router
│  ├─ (auth)/                # login, 2FA, recuperar senha
│  ├─ (app)/                 # área logada
│  │  ├─ dashboard/
│  │  ├─ ativos/             # assets
│  │  ├─ softwares/          # licenças
│  │  ├─ almoxarifado/       # consumíveis/estoque
│  │  ├─ frota/              # veículos
│  │  ├─ imoveis/            # bens imóveis
│  │  ├─ movimentacoes/      # entrada/saída, check-in/out
│  │  ├─ inventario/         # inventário em tempo real
│  │  ├─ manutencao/
│  │  ├─ relatorios/
│  │  ├─ solicitacoes/
│  │  ├─ auditoria/
│  │  └─ config/             # organizações, usuários, papéis, campos
│  ├─ p/[tag]/               # página pública de consulta via QR
│  └─ api/                   # route handlers (webhooks, scanners, SSE)
├─ src/
│  ├─ db/                    # Drizzle: schema, migrations, seed
│  │  ├─ schema/             # 1 arquivo por domínio
│  │  ├─ triggers/           # SQL de triggers (auditoria, soft-delete)
│  │  └─ migrations/
│  ├─ modules/               # regra de negócio por domínio (services)
│  ├─ lib/                   # auth, rbac, realtime, scanner, pdf, mail
│  ├─ components/            # UI compartilhada (shadcn + próprias)
│  └─ jobs/                  # workers BullMQ (triggers, alertas)
├─ mcp/                      # servidores MCP (domínio + dev)
├─ .claude/                  # skills + agents do projeto
├─ docs/                     # esta documentação
└─ docker-compose.yml
```

## Camadas (Clean-ish)

```
UI (RSC/Client) ─▶ Server Actions / Route Handlers ─▶ Services (modules/*)
                                                        │
                                        Drizzle (repos) ─▶ PostgreSQL
                                                        │
                              Triggers de banco ─▶ audit_log (imutável)
                                                        │
              Eventos de domínio ─▶ BullMQ ─▶ Workers (alertas, PDF, webhooks)
```

- **Server Actions** para mutações do próprio app (com validação Zod + checagem RBAC).
- **Route Handlers** (`/api/*`) para integrações externas: leitores RFID/portais, webhooks, SSE, scanners.
- **Services** concentram regra de negócio e emitem eventos de domínio.
- **Auditoria** é garantida no banco (não depende do app) via triggers.

## Multi-organização (tenancy escolhido)
- Modelo **"mesma instância, admin central"**: `organization_id` em toda tabela org-scoped.
- Escopo aplicado em 3 camadas: (1) middleware de rota, (2) service (filtro obrigatório por org do usuário), (3) **RLS opcional** no PostgreSQL como rede de segurança.
- Índices compostos `(organization_id, ...)` em todas as consultas quentes.

## Tempo real
- **SSE** (`/api/stream`): dashboard, contadores, notificações — barato e simples.
- **WebSocket**: sessão de inventário colaborativa (vários operadores contando a mesma sala veem uns aos outros).

## Segurança (resumo — detalhe em 04)
- Auth.js com credenciais + OAuth opcional; **2FA TOTP**; políticas de senha.
- RBAC próprio: `roles` × `permissions` (granular por recurso/ação) + escopo por org.
- Rate limiting, CSRF (Server Actions já protegidas), headers de segurança/CSP, sanitização de upload (SVG), assinatura de webhooks.

## Deploy
- `docker-compose.yml`: `app` (Next standalone) + `postgres` + `redis` + `minio` + `worker` (BullMQ).
- Migrations aplicadas no boot; healthchecks; backups agendados (pg_dump + storage).
- Roda no Windows Server atual (já tem PostgreSQL 18 e Node), ou em Linux/containers.

## Requisitos de ambiente
- Node.js 20+ (já há Node no servidor), PostgreSQL 18 (já instalado), Redis (via Docker), opcional MinIO.
