# 08 — API & Contratos

> **O que existe hoje.** A superfície pública implementada é menor do que o desenho abaixo:
>
> | Rota | Faz |
> |------|-----|
> | `GET /api/v1/assets` | Lista de bens com filtros |
> | `GET /api/v1/summary` | Resumo do patrimônio |
> | `GET /api/v1/reports/[key]` | Execução de relatório do catálogo |
> | `GET /api/v1/tags/[code]/resolve` | Resolve etiqueta → registro |
> | `POST /api/v1/scan/batch` | Lote de leituras (portais, coletores) |
> | `/api/v1/rede/*` | API do app SIGPAT Rede (FR-07) — ver a seção abaixo |
>
> Rotas internas: `/api/scan`, `/api/inventario/count`, `/api/relatorios/[key]`,
> `/api/termos/[id]/pdf`, `/api/branding/[tipo]`, `/api/media/[...path]`,
> `/api/backups/[nome]`, `/api/captura`, `/api/captura/[token]`, `/api/cron/run`.
>
> As mutações do próprio app são **Server Actions**, não REST. O que segue é o contrato-alvo
> para quando a API pública for ampliada.

## API do app SIGPAT Rede — `/api/v1/rede/*` (FR-07)

O app de desktop do técnico (docs/16 §17.3) **sai** para o SIGPAT por HTTPS; o SIGPAT nunca entra
na rede do cliente. Respostas `{ data }` / `{ error: { code, message } }`, sempre `Cache-Control: no-store`.

**Entrar (duas etapas).** O 2º fator do app é o **aplicativo autenticador** (TOTP ou código de
recuperação), sem exceção: a conta de cabeça da tela de acesso não serve, porque o token vale por
muito tempo. A senha passa pela mesma conferência da tela de acesso (`src/modules/entrada.ts`):
bloqueio por conta, tempo igual para e-mail inexistente e o mesmo balde de tentativas por IP.

| Rota | Corpo | Resposta |
|------|-------|----------|
| `POST /api/v1/rede/entrar` | `{ email, senha, organizacao? }` | `{ etapa: "codigo", desafio, validadeMin }` ou `{ etapa: "organizacao", organizacoes }` (reenvie com `organizacao`) |
| `POST /api/v1/rede/entrar/codigo` | `{ desafio, codigo, maquina, sistema?, versao? }` | `201 { token, instalacao, usuario, organizacao }` — o token aparece só aqui |

**Com o token** (`Authorization: Bearer sigpat_rede_…`). Cada computador é uma linha de
`net_installations` (só o hash do token). A cada chamada valem a conta (ativa, da mesma organização),
as permissões e a área **do momento**. Limite: 300 chamadas por minuto por instalação.

| Rota | Permissão | Faz |
|------|-----------|-----|
| `GET /api/v1/rede/sessao` | — | Quem é, a organização e `permissoes: { ver, executar, gerir }` |
| `GET /api/v1/rede/equipamentos` | `network:view` | Perfis de rede da área: endereço, protocolo, intermediário, impressão digital, nome da entrada no cofre; `podeAlterar` e `somenteLeitura` |
| `POST /api/v1/rede/comandos` | `network:execute` | Lote (até 200) de `{ bem, comando, risco?, origem, chave?, codigoDeSaida?, executadoEm }`; tudo ou nada |
| `POST /api/v1/rede/backups` | `network:execute` | `{ bem, conteudo, capturadoEm }` (até 3 MB); cópia igual à última não vira linha nova |
| `POST /api/v1/rede/diagnosticos` | `network:execute` | `{ bem, tipo, achados: [{ item, valor?, situacao }], executadoEm }` |
| `POST /api/v1/rede/sair` | — | Revoga o próprio token |

- **Bem fora da área ou de outra organização** → `404 bem-nao-encontrado`, sem dizer qual dos dois.
- **Risco:** o servidor reclassifica o comando (`src/lib/rede/risco.ts`) e grava o **maior** entre o
  dele e o do app. Senhas no texto do comando, na configuração e nos achados são mascaradas de
  novo no servidor; a saída do comando não sobe.
- **Token cai sozinho** quando a credencial muda: senha redefinida, autenticador recadastrado ou
  desligado (`src/modules/rede-revogacao.ts`). Conta desativada também derruba.
- **Máscara ao guardar** (`src/lib/rede/mascarar.ts`): formatos de cada plataforma (Cisco `7`/`key`,
  Huawei `cipher`, Aruba CX `plaintext`, FortiGate `ENC` e `set name` da comunidade, MikroTik
  `chave=valor`, pfSense XML, chave privada PEM, `mysql -p`, `curl -u`…), testados em
  `tests/rede-mascarar.test.ts`.
- **Revogar:** a pessoa desconecta os seus computadores em *Configurações › Segurança da conta*; quem
  tem `network:manage` desconecta qualquer um da organização em *Rede › Computadores*.
- `net_commands`, `net_config_backups` e `net_diagnostics` são só de acréscimo (auditadas no INSERT);
  `net_installations` é tabela de domínio.

## Padrões gerais
- **Server Actions** (Next.js) para mutações internas do app: recebem input validado por **Zod**, checam RBAC (`assertCan`), executam service, revalidam cache.
- **Route Handlers** (`/api/v1/*`) para integrações externas (scanners, webhooks, tokens de API, SSE/WS).
- Respostas JSON: `{ data, meta }` em sucesso; `{ error: { code, message, details } }` em erro. HTTP status coerente.
- Autenticação externa: `Authorization: Bearer <api_token>` (escopos) ou token de dispositivo p/ scan.
- Paginação: `?page=&pageSize=&sort=&order=&q=&filter[...]`; resposta com `meta.total/page/pageSize`.
- Toda escrita injeta contexto de auditoria (`app.current_user_id`, `app.request_id`, `app.client_ip`).

## Endpoints REST (externos) — v1
```
# Ativos
GET    /api/v1/assets                 lista (filtros, paginação)
POST   /api/v1/assets                 cria
GET    /api/v1/assets/:id             detalhe
PATCH  /api/v1/assets/:id             atualiza
DELETE /api/v1/assets/:id             desativa (soft) — nunca hard
POST   /api/v1/assets/:id/checkout    entrega
POST   /api/v1/assets/:id/checkin     devolve
POST   /api/v1/assets/:id/restore     restaura (permissão)
GET    /api/v1/assets/:id/audit       trilha do item

# Itens por tipo (mesmo padrão): licenses, consumables, accessories,
# components, vehicles, real-estate, kits

# Movimentação / estoque
POST   /api/v1/movements              entrada/saída/transferência
GET    /api/v1/movements
POST   /api/v1/stock/:consumableId/in
POST   /api/v1/stock/:consumableId/out
POST   /api/v1/stock/:consumableId/adjust

# Identificação / scan
POST   /api/v1/scan                   leitura (mobile/portal/handheld)  {code, purpose, deviceId, geo}
GET    /api/v1/tags/:code/resolve     resolve código → item
POST   /api/v1/tags                   emite etiqueta
GET    /api/v1/labels/:id.pdf         PDF da etiqueta

# Inventário
POST   /api/v1/inventory/sessions
POST   /api/v1/inventory/sessions/:id/count   {code|itemId, locationId}
POST   /api/v1/inventory/sessions/:id/close
GET    /api/v1/inventory/sessions/:id/report.pdf

# Relatórios / export
GET    /api/v1/reports/:key           (?format=csv|xlsx|pdf)
POST   /api/v1/reports/schedule

# Auditoria
GET    /api/v1/audit                  (filtros: table, recordId, actor, período)

# Admin
CRUD   /api/v1/{organizations,users,roles,locations,departments,
               categories,manufacturers,suppliers,models,statuses,
               custom-fields,depreciations,webhooks,api-tokens}

# Tempo real
GET    /api/stream                    SSE (dashboard/notdicações)
WS     /api/ws/inventory/:sessionId   WebSocket (contagem ao vivo)

# Webhooks (saída) — assinados HMAC; eventos:
asset.checked_out, asset.checked_in, asset.disposed, stock.low,
warranty.expiring, maintenance.due, request.created, document.expiring
```

## Exemplo de DTO (Zod) — criar ativo
```ts
export const CreateAssetSchema = z.object({
  organizationId: z.number().int().positive(),
  name: z.string().min(1).max(255),
  assetTag: z.string().min(1).max(64).optional(), // gerado se ausente
  serial: z.string().max(255).optional(),
  modelId: z.number().int().positive(),
  statusId: z.number().int().positive(),
  locationId: z.number().int().positive().optional(),
  purchaseDate: z.coerce.date().optional(),
  purchaseCost: z.coerce.number().nonnegative().optional(),
  warrantyMonths: z.number().int().min(0).max(600).optional(),
  custom: z.record(z.string(), z.unknown()).optional(),
});
```

## Envelope de erro
```json
{ "error": { "code": "FORBIDDEN", "message": "Sem permissão asset:checkout", "details": null } }
```
Códigos: `VALIDATION`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL`.

## Versionamento & compat
- Prefixo `/api/v1`. Mudanças incompatíveis → `/api/v2`.
- Migração do Snipe-IT: importador aceita export CSV/JSON do Snipe-IT e mapeia para entidades SIGPAT.
