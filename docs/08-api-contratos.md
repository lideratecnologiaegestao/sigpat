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
>
> Rotas internas: `/api/scan`, `/api/inventario/count`, `/api/relatorios/[key]`,
> `/api/termos/[id]/pdf`, `/api/branding/[tipo]`, `/api/media/[...path]`,
> `/api/backups/[nome]`, `/api/captura`, `/api/captura/[token]`, `/api/cron/run`.
>
> As mutações do próprio app são **Server Actions**, não REST. O que segue é o contrato-alvo
> para quando a API pública for ampliada.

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
