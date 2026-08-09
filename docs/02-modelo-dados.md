# 02 — Modelo de Dados (PostgreSQL)

> **Fonte da verdade é `src/db/schema/`** — 67 tabelas, migrações versionadas em
> `src/db/migrations/`. Este documento descreve o desenho e as decisões; ao divergir do código,
> o código está certo. As tabelas acrescentadas depois do desenho inicial estão na
> [seção 12](#12-tabelas-acrescentadas-depois-do-desenho-inicial).

> Convenções: toda tabela org-scoped tem `organization_id`. **Todas** as tabelas de domínio têm colunas de trilha: `created_at`, `updated_at`, `created_by`, `updated_by`, `deleted_at`, `deleted_by` (soft-delete universal). IDs são `bigint identity` (ou `uuid` onde exposto publicamente, ex.: tags).

## 1. Núcleo / Organização & Acesso

### `organizations`
Organização (igreja/escola/empresa). `id, name, slug, type (church|school|company), document (CNPJ), address, logo_url, timezone, locale, settings jsonb, is_active`.

### `users`
`id, organization_id, name, email (uniq), username, password_hash, avatar_url, phone, employee_id, is_super_admin, activated, two_factor_secret, two_factor_enabled, last_login_at, locale, notes`.

### `roles`
Papel dentro de uma org. `id, organization_id, name, slug, description, is_system`.

### `permissions`
Catálogo de permissões (recurso + ação). `id, resource (asset|license|...), action (view|create|update|delete|checkout|checkin|audit|export), label`.

### `role_permissions`
Pivot `role_id × permission_id` (+ `effect allow|deny`).

### `user_roles`
Pivot `user_id × role_id` (+ escopo opcional por `location_id`).

### `departments` / `setores`
Unidade organizacional (Ministério/Turma/Centro de custo). `id, organization_id, name, parent_id (hierárquico), manager_id, location_id (opcional: setor vinculado a uma filial/local)`.

### `locations`
Local físico hierárquico — modela **empresa → filial → prédio/andar → sala → prateleira**.
`id, organization_id, name, parent_id, type (branch|building|floor|room|shelf|warehouse|vehicle|external), code, address, geo (lat/lng), manager_id, notes`.
- `type=branch` representa uma **filial**; salas são `type=room` filhas (diretas ou via prédio/andar).
- A materialização do caminho (ex.: `Filial A / Prédio 2 / Sala 101`) facilita relatórios por qualquer nível.

### `companies`
Pessoa jurídica / entidade proprietária. Use para: bens de terceiros, ou quando a **empresa/filial precisa de CNPJ próprio** (nota fiscal, patrimônio contábil por filial).
`id, organization_id, name, parent_id (matriz→filial), document (CNPJ), address, is_branch`.

> **Empresa com filiais — dois jeitos, combináveis:**
> 1. **Só localização** (mais simples): Empresa = `organization`; Filial = `location type=branch`; Sala = `location type=room`. Bem alocado por `location_id`.
> 2. **Com CNPJ por filial**: some a isso `companies` (matriz + filiais via `parent_id`), e ligue `location.company_id`/`asset.company_id` à filial dona. Necessário quando cada filial tem escrituração/patrimônio separado.

### Alocação de um bem (resumo)
Todo ativo referencia: `location_id` (**onde está** — a sala/filial), `department_id` (**setor responsável**), `rtd_location_id` (local padrão de retorno) e, opcionalmente, `company_id` (filial dona com CNPJ). Check-out também pode ter como destino um **local** ou **departamento**, não só um usuário.

## 2. Catálogos de Ativos

### `categories`
`id, organization_id, name, kind (asset|license|accessory|consumable|component|vehicle|real_estate), icon, require_acceptance (bool), eula_text, checkin_email (bool)`.

### `manufacturers`
`id, organization_id, name, url, support_phone, warranty_url`.

### `suppliers`
Fornecedores. `id, organization_id, name, contact, phone, email, address, cnpj`.

### `asset_models`
Modelo/produto. `id, organization_id, category_id, manufacturer_id, name, model_number, depreciation_id, eol_months, min_qty, fieldset_id, image_url, requires_serial`.

### `depreciations`
Regra de depreciação. `id, organization_id, name, months, method (straight|declining), residual_percent`.

### `status_labels`
Rótulos de estado. `id, organization_id, name, type (deployable|pending|archived|undeployable), color, show_in_nav, default_label`.

### `custom_fields` / `custom_fieldsets` / `custom_fieldset_fields`
Campos dinâmicos por fieldset, ligados a `asset_models`. Tipos: text, number, date, list, checkbox, encrypted. `display_in_list, display_in_email, required, regex, encrypted`.

## 3. Itens do Patrimônio

### `assets` (ativo físico unitário)
```
id, organization_id, asset_tag (uniq por org), name, serial, model_id,
status_id, location_id, rtd_location_id (local padrão), department_id, supplier_id,
company_id, purchase_date, purchase_cost, order_number, warranty_months,
eol_explicit_date, notes, image_url, byod (bool),
-- estado de atribuição (polimórfico):
assigned_to_type (user|location|asset|null), assigned_to_id, last_checkout, last_checkin,
expected_checkin, next_audit_date, last_audit_date,
requestable (bool), archived (bool),
custom (jsonb)  -- valores dos campos personalizados
```

### `licenses` (software)
`id, organization_id, name, product_key (encrypted), seats, category_id, manufacturer_id, supplier_id, purchase_date, purchase_cost, expiration_date, maintained, reassignable, min_qty, notes`.

### `license_seats`
Assento de licença. `id, license_id, assigned_to_type/id, asset_id, notes, unavailable`.

### `accessories` (acessórios — por quantidade, atribuíveis)
`id, organization_id, name, category_id, manufacturer_id, supplier_id, location_id, qty, min_qty, purchase_date, purchase_cost, image_url`.

### `accessory_checkouts`
`id, accessory_id, assigned_to_type/id, qty, note, checkout_at`.

### `consumables` (almoxarifado — puramente por quantidade)
`id, organization_id, name, category_id, manufacturer_id, supplier_id, location_id, qty, min_qty, unit (un|cx|kg|L), purchase_cost, item_no`.

### `components` (peças que compõem ativos)
`id, organization_id, name, category_id, serial, qty, min_qty, location_id, purchase_cost, supplier_id`.

### `component_assets`
Vínculo componente ↔ ativo (`component_id, asset_id, qty, note`).

### `vehicles` (frota) — **novo vs Snipe-IT**
```
id, organization_id, asset_id (opcional: veículo também é um asset),
plate (uniq), renavam, chassi, brand, model, year_manufacture, year_model, color,
fuel (gasoline|ethanol|diesel|flex|electric), odometer, category (car|van|bus|truck|motorcycle),
crlv_expiry, insurance_policy, insurance_expiry, driver_id (user),
tank_capacity, notes, image_url
```

### `vehicle_fuelings` (abastecimentos)
`id, vehicle_id, date, odometer, liters, price_per_liter, total, station, driver_id`.

### `real_estate` (bens imóveis) — **novo vs Snipe-IT**
```
id, organization_id, name, kind (land|building|room|other),
registration_number (matrícula), address, geo, area_total, area_built,
acquisition_date, acquisition_value, venal_value, depreciation_id,
iptu_registration, occupancy (own|rented|lent), responsible_id, notes, image_url
```

### `kits` / `kit_items`
Conjuntos pré-montados de itens para entrega em bloco.

## 4. Identificação Física (QR / Barcode / RFID) — **destaque**

### `asset_tags`
Uma etiqueta/identificador ligado a um item de qualquer tipo (polimórfico).
```
id (uuid), organization_id, taggable_type (asset|consumable|vehicle|real_estate|...),
taggable_id, tag_type (qr|barcode|rfid_uhf|rfid_hf|nfc), code (uniq), symbology (code128|ean13|...),
is_primary, printed_at, active
```

### `tag_scans` (histórico de leituras)
`id, tag_id, scanned_at, scanned_by, source (mobile|portal|handheld|api), location_id, geo, purpose (lookup|checkout|checkin|inventory|movement)`.

## 5. Movimentação & Entrada/Saída

### `movements` (entrada/saída genérica) — trilha de operação
```
id, organization_id, movement_type (checkout|checkin|transfer|entry|exit|adjust|dispose),
item_type, item_id, from_type/from_id, to_type/to_id (user|location|department|external),
qty, note, expected_return, actual_return, acceptance_id, performed_by, performed_at,
source (web|mobile|portal|api|import)
```

### `checkout_acceptances` (termo de responsabilidade / aceite)
`id, movement_id, item_type/id, assigned_to_id, accepted_at, declined_at, signature_url, eula_snapshot, pdf_url, note`.

### `stock_movements` (kardex do almoxarifado)
`id, organization_id, consumable_id, type (in|out|adjust), qty, balance_after, unit_cost, reason, reference, performed_by, performed_at`.

### `requests` (solicitações de itens)
`id, organization_id, requester_id, item_type/id, qty, reason, status (pending|approved|denied|fulfilled|canceled), decided_by, decided_at, fulfilled_movement_id`.

## 6. Manutenção

### `maintenances`
```
id, organization_id, item_type (asset|vehicle), item_id, maintenance_type (repair|preventive|inspection|calibration|upgrade),
title, supplier_id, cost, start_date, completion_date, expected_completion_date,
is_warranty, status (scheduled|in_progress|done|canceled), odometer, notes, url
```

### `maintenance_schedules` (preventiva recorrente) — **novo**
`id, item_type/id, interval_type (days|km|hours), interval_value, next_due_at/next_due_km, last_done_at, active`.

## 7. Depreciação / Financeiro

### `asset_valuations` (histórico de valor/depreciação)
`id, item_type/id, date, book_value, method, notes`. Gerado por job periódico.

## 8. Auditoria & Segurança

### `audit_log` — **journal imutável (append-only)**
Preenchido por **trigger de banco** em toda tabela de domínio.
```
id (bigint), organization_id, table_name, record_id, action (INSERT|UPDATE|DELETE|SOFT_DELETE|RESTORE),
old_data jsonb, new_data jsonb, changed_fields text[],
actor_id, actor_ip, actor_user_agent, request_id, occurred_at (default now())
```
- Sem `UPDATE`/`DELETE` permitidos (revogado por GRANT + trigger que bloqueia).
- Particionada por mês em `occurred_at` para performance/retenção.

### `action_logs` (log de aplicação — legível ao usuário)
Visão "amigável" de eventos (check-out/in, edição), para exibir na ficha do item. Deriva do `audit_log` mas com texto pronto e ícones.

### `sessions`, `api_tokens`, `login_attempts`, `password_resets`
Auth e antifraude. `api_tokens` com escopo, expiração, hash.

### `notifications`
`id, organization_id, user_id, type, title, body, data jsonb, read_at, channel (inapp|email|webhook)`.

### `webhooks` / `webhook_deliveries`
Integrações de saída (Teams/Slack/custom) com assinatura e retries.

### `settings`
Configurações por organização (jsonb versionado) + globais.

### `imports`
Registro de importações CSV (arquivo, mapeamento, resultado, erros).

---

## Estratégia de Auditoria + Soft-delete (o coração do "nada é apagado")

### Regras
1. **Soft-delete universal:** `DELETE` da aplicação nunca remove fisicamente. Services fazem `UPDATE ... SET deleted_at = now(), deleted_by = :user`.
2. **Rede de segurança no banco:** trigger `BEFORE DELETE` nas tabelas de domínio **converte** um DELETE em soft-delete (ou bloqueia), evitando remoção acidental por SQL cru.
3. **Journal imutável:** trigger `AFTER INSERT/UPDATE/DELETE` grava snapshot em `audit_log`. Captura **qualquer** alteração, mesmo fora do app.
4. **Restauração:** desativar = `deleted_at IS NOT NULL`; restaurar = voltar a `NULL` (registra `RESTORE` no journal).
5. **Purga real:** só via comando administrativo com permissão especial e retenção (ex.: > 5 anos), sempre logada.
6. **Contexto do ator:** o app injeta `SET LOCAL app.current_user_id / app.request_id / app.client_ip` por transação; a trigger lê via `current_setting()`.

### Trigger de auditoria (esboço)
```sql
CREATE OR REPLACE FUNCTION audit.log_change() RETURNS trigger AS $$
DECLARE
  v_actor  bigint := nullif(current_setting('app.current_user_id', true), '')::bigint;
  v_ip     text   := current_setting('app.client_ip', true);
  v_req    text   := current_setting('app.request_id', true);
  v_action text;
  v_changed text[];
BEGIN
  IF (TG_OP = 'INSERT') THEN v_action := 'INSERT';
  ELSIF (TG_OP = 'DELETE') THEN v_action := 'DELETE';
  ELSIF (NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL) THEN v_action := 'SOFT_DELETE';
  ELSIF (NEW.deleted_at IS NULL AND OLD.deleted_at IS NOT NULL) THEN v_action := 'RESTORE';
  ELSE v_action := 'UPDATE';
  END IF;

  IF (TG_OP = 'UPDATE') THEN
    SELECT array_agg(key) INTO v_changed
    FROM jsonb_each(to_jsonb(NEW)) n
    JOIN jsonb_each(to_jsonb(OLD)) o USING (key)
    WHERE n.value IS DISTINCT FROM o.value;
  END IF;

  INSERT INTO audit.audit_log(organization_id, table_name, record_id, action,
     old_data, new_data, changed_fields, actor_id, actor_ip, request_id)
  VALUES (
     COALESCE( (CASE WHEN TG_OP='DELETE' THEN OLD.organization_id ELSE NEW.organization_id END), NULL),
     TG_TABLE_NAME,
     (CASE WHEN TG_OP='DELETE' THEN OLD.id ELSE NEW.id END),
     v_action,
     CASE WHEN TG_OP='INSERT' THEN NULL ELSE to_jsonb(OLD) END,
     CASE WHEN TG_OP='DELETE' THEN NULL ELSE to_jsonb(NEW) END,
     v_changed, v_actor, v_ip, v_req);

  RETURN COALESCE(NEW, OLD);
END; $$ LANGUAGE plpgsql;
```
> Aplicada a cada tabela de domínio por um helper que percorre o schema (event trigger opcional para novas tabelas). `audit_log` recebe `REVOKE UPDATE, DELETE` e uma regra que impede alteração.

### Trigger "bloqueia hard-delete" (rede de segurança)
```sql
CREATE OR REPLACE FUNCTION guard.no_hard_delete() RETURNS trigger AS $$
BEGIN
  -- converte DELETE em soft-delete
  IF current_setting('app.allow_purge', true) IS DISTINCT FROM 'on' THEN
     UPDATE ... -- ou RAISE EXCEPTION 'Hard delete bloqueado: use soft-delete';
     RAISE EXCEPTION 'DELETE físico bloqueado para %; use desativação.', TG_TABLE_NAME;
  END IF;
  RETURN OLD;
END; $$ LANGUAGE plpgsql;
```

## Triggers de negócio (além da auditoria)
Implementados como **eventos de domínio → BullMQ** (não em PL/pgSQL, para lógica rica), disparados por mudanças:
| Gatilho | Ação |
|--------|------|
| Estoque ≤ mínimo (`consumables.qty`, `stock_movements`) | Notifica gestor + e-mail/webhook |
| Garantia vence em X dias | Alerta na dashboard + e-mail |
| Manutenção preventiva devida (data/km) | Cria tarefa + notifica |
| Devolução atrasada (`expected_checkin < now`) | Notifica responsável e colaborador |
| CRLV/seguro de veículo vencendo | Alerta |
| Auditoria de ativo vencida (`next_audit_date`) | Lembrete |
| Nova solicitação (`requests`) | Notifica aprovador |

> Um pequeno conjunto de triggers PL/pgSQL cuida de invariantes duras (saldo de estoque nunca negativo, recalcular `balance_after`, impedir código de etiqueta duplicado ativo).

## Índices essenciais
- `(organization_id, deleted_at)` em todas as tabelas de domínio.
- `assets (organization_id, asset_tag)` uniq; `assets (assigned_to_type, assigned_to_id)`; `assets (status_id)`; `assets (next_audit_date)`.
- `asset_tags (code)` uniq parcial `WHERE active`; `tag_scans (tag_id, scanned_at)`.
- `audit_log (table_name, record_id, occurred_at)`; particionado por `occurred_at`.
- `stock_movements (consumable_id, performed_at)`.

Veja o [Diagrama ER](diagramas/er-diagram.md).

---

<a id="12-tabelas-acrescentadas-depois-do-desenho-inicial"></a>

## 12. Tabelas acrescentadas depois do desenho inicial

Vieram de necessidades que o desenho original não previa. Todas seguem as mesmas convenções:
`organization_id`, colunas de trilha, soft-delete e auditoria por gatilho.

### Abrangência de grupos — `src/db/schema/escopo.ts`

| Tabela | Guarda |
|--------|--------|
| `role_scopes` | Recorte de um grupo: `role_id`, `location_id`, `department_id`, `company_id`, `category_id`, `somente_leitura`, `descricao` |

Índice único com `coalesce(coluna, -1)` nas quatro dimensões. O `coalesce` é indispensável: sem
ele o PostgreSQL trata cada nulo como distinto e o mesmo recorte "filial B, sem departamento"
poderia ser cadastrado quantas vezes quisessem — e dimensões em branco são justamente as mais
comuns. `nullsNotDistinct` não estava disponível na versão do Drizzle em uso.

Detalhe do modelo em [11 — Controle de acesso](11-controle-de-acesso.md).

### Listas cadastráveis — `src/db/schema/tipos.ts`

| Tabela | Guarda |
|--------|--------|
| `tipos` | `dominio`, `codigo` (estável), `rotulo` (editável), `cor`, `ordem`, `ativo`, `padrao`, `sistema` |

18 domínios. Os registros guardam o **código**, nunca o rótulo — renomear na tela não toca em
dado histórico. Ver [14 — Listas cadastráveis](14-listas-cadastraveis.md).

### Contabilidade — `src/db/schema/contabil.ts`

| Tabela | Guarda |
|--------|--------|
| `contas_contabeis` | Plano de contas: código, nome, grupo, natureza, analítica, taxa anual, se deprecia, `indice_id` |
| `indices_economicos` | IPCA, IGP-M, INCC, INPC, FIPE |
| `indice_valores` | Percentual de cada índice por competência |
| `bem_competencias` | Apuração por bem e mês: `bem_tipo` + `asset_id`, depreciação, `valor_contabil`, `valor_atualizado` — único em `(bem_tipo, asset_id, competencia)` |
| `fechamentos` | Competências fechadas |

`bem_competencias` é polimórfica porque bem móvel, veículo e imóvel depreciam pela mesma regra.
Ver [12 — Contabilidade](12-contabilidade.md).

### Frota — `src/db/schema/frota.ts`

| Tabela | Guarda |
|--------|--------|
| `vehicle_trips` | Saída **e** retorno na mesma linha, mais a avaliação do condutor |
| `vehicle_tires` | Pneu por posição, com sulco, custo e vida útil em km |
| `vehicle_insurances` | Seguradora, apólice, vigência, prêmio, franquia, coberturas |
| `vehicle_parts` | Peça ou óleo, com fornecedor, garantia e próxima troca por data ou km |
| `vehicle_fines` | Multa, pontos, vencimento, pagamento, indicação de condutor |
| `vehicle_docs` | CRLV, licenciamento e laudos, com validade e arquivo |

Índice único **parcial** garante uma viagem aberta por veículo:

```sql
create unique index vehicle_trips_uma_aberta_uq on vehicle_trips (vehicle_id)
 where retorno_em is null and deleted_at is null and status = 'em_andamento';
```

Ver [13 — Frota](13-frota.md).

### Reservas — `src/db/schema/reservas.ts`

| Tabela | Guarda |
|--------|--------|
| `reservas` | Período reservado de bem, kit, acessório ou local, com fila quando há colisão |

Situações: solicitada, fila, confirmada, em uso, concluída, cancelada, recusada. Só algumas
ocupam de fato o período — as demais não colidem.

### Nota sobre ciclos de importação

`enums.ts` existe como módulo-folha justamente para quebrar ciclos: `org.ts` ↔ `contabil.ts` e
`phase3.ts` ↔ `frota.ts` precisavam dos mesmos enums. Enum compartilhado vai para `enums.ts`.
