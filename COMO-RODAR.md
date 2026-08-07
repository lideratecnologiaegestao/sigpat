# SIGPAT — Como rodar (Fase 1)

Aplicação Next.js 15 + PostgreSQL 18 + Drizzle. Fundação da Fase 1 (MVP) com auditoria imutável e soft-delete.

## Pré-requisitos
- Node.js 20+ e PostgreSQL 18 rodando (serviço `postgresql-x64-18`).
- Banco `sigpat` e usuário `sigpat` já criados (ver `.env`).

## Primeira vez
```bash
npm install
npm run db:migrate     # cria as 19 tabelas
npm run db:triggers    # auditoria (journal imutável) + guard de soft-delete
npm run db:seed        # org, papéis, admin e dados de exemplo
```

O seed cria o administrador inicial e **imprime a senha uma única vez** ao final —
anote antes de fechar o terminal. Para escolher a senha em vez de recebê-la
gerada, defina as variáveis antes de rodar:

```bash
SEED_ADMIN_EMAIL=voce@suaentidade.org SEED_ADMIN_PASSWORD='sua-senha-forte' npm run db:seed
```

No PowerShell:
```powershell
$env:SEED_ADMIN_EMAIL="voce@suaentidade.org"; $env:SEED_ADMIN_PASSWORD="sua-senha-forte"; npm run db:seed
```

## Rodar
```bash
npm run dev            # http://localhost:3000
```
Entre com o usuário e a senha que o seed mostrou.

## Scripts
| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run build` / `npm start` | Build e execução de produção |
| `npm run typecheck` | Checagem de tipos (tsc) |
| `npm run db:generate` | Gera migration a partir do schema Drizzle |
| `npm run db:migrate` | Aplica migrations |
| `npm run db:triggers` | (Re)aplica triggers de auditoria/soft-delete |
| `npm run db:seed` | Popula dados iniciais (idempotente) |

## O que já funciona
- **Login** com sessão JWT (Argon2id) e proteção de rotas por middleware.
- **Dashboard** com KPIs e atividade recente (trilha de auditoria).
- **Ativos**: listagem + desativar (soft-delete).
- **Desativados** (lixeira lógica): restaurar.
- **Auditoria**: trilha imutável (quem/o quê/quando/de onde).
- **RBAC** (papéis × permissões) + multi-organização (`organization_id`).
- Garantias no banco: **hard-delete bloqueado por trigger**; **audit_log append-only**.

## Estrutura
- `src/db/schema` — tabelas Drizzle · `src/db/triggers` — SQL das triggers
- `src/modules` — regra de negócio (services) · `src/lib` — auth, rbac, sessão
- `src/app/(auth)` — login · `src/app/(app)` — área logada
- `docs/` — documentação completa do produto · `mcp/` — servidores MCP (Fase 4)

## Próximos passos (Fase 1, restante)
Check-out/check-in de ativos, novo/editar ativo com campos por modelo, etiquetas QR/barcode, e CRUDs de configuração (usuários, papéis, locais, categorias…).
