# Integridade no PostgreSQL entre organizações

Este documento é o grupo V2-INTEGRIDADE do [SECURITY_HARDENING_V2.md](SECURITY_HARDENING_V2.md).

## 1. Medição antes da mudança (somente leitura)

A medição foi feita em 17/12/2026, no HML e na produção, com a sessão em
`default_transaction_read_only = on`. Os scripts estão em §6. Nenhum registro foi alterado.

**FKs de coluna única entre duas tabelas com `organization_id`.** São 93, lidas do próprio
catálogo (`pg_constraint`), não de uma lista à mão. Para cada uma foram contadas as referências
**cruzadas** (o registro apontado é de outra organização) e as **órfãs** (o registro apontado não
existe).

| Ambiente | FKs conferidas | Cruzadas | Órfãs |
|---|---|---|---|
| HML | 93 | 0 | 0 |
| Produção | 93 | 0 | 0 |

**Referências polimórficas** (`item_type` + `item_id`, `assigned_to_type` + `assigned_to_id`,
`condutor_tipo` + `condutor_id` etc.). Elas não têm FK. São 19 pares em 17 tabelas, e cada
(tipo, id) foi conferido contra a tabela do tipo, na mesma organização. No HML não há linhas. Na
produção, as 4 linhas existentes apontam para registros da própria organização. Nenhum tipo fora
do vocabulário apareceu.

**Conclusão.** Não há inconsistência histórica a tratar. Nada precisou ser corrigido, e nenhum
dado foi atribuído a outra organização.

## 2. Mudança: FKs compostas (migração `0043_fks_compostas_da_organizacao`)

Para cada FK abaixo, entra uma irmã composta:

```sql
ALTER TABLE filha ADD CONSTRAINT filha_coluna_org_fk
  FOREIGN KEY (organization_id, coluna) REFERENCES mae (organization_id, id) NOT VALID;
ALTER TABLE filha VALIDATE CONSTRAINT filha_coluna_org_fk;
```

A tabela-mãe ganha `UNIQUE (organization_id, id)` (24 tabelas). A FK simples continua. Com
`MATCH SIMPLE`, uma coluna nula não é conferida, igual à FK simples. Todas as 93 FKs atuais são
`ON DELETE NO ACTION`, e as compostas seguem a mesma regra.

O efeito: uma referência a registro de outra organização passa a ser recusada **pelo banco**,
mesmo que um defeito no app ou um script grave direto. O teste
`tests/integracao/integridade-fks.test.ts` comprova isso e exige a composta em toda FK nova.

**80 FKs compostas:**

| Coluna | Referencia |
|---|---|
| `accessories.category_id` | `categories` |
| `accessories.location_id` | `locations` |
| `accessories.manufacturer_id` | `manufacturers` |
| `accessories.supplier_id` | `suppliers` |
| `accessory_checkouts.accessory_id` | `accessories` |
| `asset_models.category_id` | `categories` |
| `asset_models.manufacturer_id` | `manufacturers` |
| `assets.category_id` | `categories` |
| `assets.company_id` | `companies` |
| `assets.department_id` | `departments` |
| `assets.location_id` | `locations` |
| `assets.manufacturer_id` | `manufacturers` |
| `assets.model_id` | `asset_models` |
| `assets.rtd_location_id` | `locations` |
| `assets.status_id` | `status_labels` |
| `assets.subcategory_id` | `categories` |
| `assets.supplier_id` | `suppliers` |
| `categories.parent_id` | `categories` |
| `checkout_acceptances.movement_id` | `movements` |
| `companies.parent_id` | `companies` |
| `component_assets.asset_id` | `assets` |
| `component_assets.component_id` | `components` |
| `components.category_id` | `categories` |
| `components.location_id` | `locations` |
| `components.supplier_id` | `suppliers` |
| `consumables.category_id` | `categories` |
| `consumables.location_id` | `locations` |
| `consumables.manufacturer_id` | `manufacturers` |
| `consumables.supplier_id` | `suppliers` |
| `contas_contabeis.parent_id` | `contas_contabeis` |
| `departments.parent_id` | `departments` |
| `indice_valores.indice_id` | `indices_economicos` |
| `inventory_counts.session_id` | `inventory_sessions` |
| `inventory_sessions.scope_location_id` | `locations` |
| `kit_items.kit_id` | `kits` |
| `kit_loan_photos.kit_loan_id` | `kit_loans` |
| `kit_loans.kit_id` | `kits` |
| `kits.category_id` | `categories` |
| `kits.location_id` | `locations` |
| `license_seats.license_id` | `licenses` |
| `licenses.category_id` | `categories` |
| `licenses.manufacturer_id` | `manufacturers` |
| `licenses.supplier_id` | `suppliers` |
| `locations.parent_id` | `locations` |
| `maintenances.supplier_id` | `suppliers` |
| `net_commands.asset_id` | `assets` |
| `net_commands.installation_id` | `net_installations` |
| `net_commands.profile_id` | `net_profiles` |
| `net_config_backups.asset_id` | `assets` |
| `net_config_backups.installation_id` | `net_installations` |
| `net_config_backups.profile_id` | `net_profiles` |
| `net_diagnostics.asset_id` | `assets` |
| `net_diagnostics.installation_id` | `net_installations` |
| `net_diagnostics.profile_id` | `net_profiles` |
| `net_profiles.asset_id` | `assets` |
| `net_profiles.jump_profile_id` | `net_profiles` |
| `people.department_id` | `departments` |
| `real_estate.category_id` | `categories` |
| `real_estate.location_id` | `locations` |
| `real_estate.subcategory_id` | `categories` |
| `role_scopes.category_id` | `categories` |
| `role_scopes.company_id` | `companies` |
| `role_scopes.department_id` | `departments` |
| `role_scopes.location_id` | `locations` |
| `role_scopes.role_id` | `roles` |
| `stock_movements.consumable_id` | `consumables` |
| `vehicle_docs.vehicle_id` | `vehicles` |
| `vehicle_fines.vehicle_id` | `vehicles` |
| `vehicle_fuelings.vehicle_id` | `vehicles` |
| `vehicle_insurances.supplier_id` | `suppliers` |
| `vehicle_insurances.vehicle_id` | `vehicles` |
| `vehicle_parts.supplier_id` | `suppliers` |
| `vehicle_parts.vehicle_id` | `vehicles` |
| `vehicle_tires.vehicle_id` | `vehicles` |
| `vehicle_trips.location_id` | `locations` |
| `vehicle_trips.vehicle_id` | `vehicles` |
| `vehicles.category_id` | `categories` |
| `vehicles.location_id` | `locations` |
| `vehicles.subcategory_id` | `categories` |
| `webhook_deliveries.webhook_id` | `webhooks` |

**Ficam de fora (13), de propósito:**

- **Referências a `users` (10):** `api_tokens.revogado_por`, `kb_reviews.reviewed_by`,
  `login_failures.user_id`, `net_commands.user_id`, `net_config_backups.user_id`,
  `net_diagnostics.user_id`, `net_installations.revoked_by`, `net_installations.user_id`,
  `net_profiles.credential_owner_id`, `sessions.user_id`. A maioria é coluna de autor, e o
  superadmin trabalha dentro de outras organizações: a organização da linha pode ser,
  legitimamente, diferente da organização da conta. O app confere essas colunas
  (`exigirDaOrganizacao(users, ...)` onde o usuário precisa ser da organização).
- **`kb_reviews` → `kb_*` (3):** catálogo global do manual de TI.

## 3. Impacto e tempo

- O banco de produção tem menos de 1 MB (a cópia antes da publicação de 17/12 tinha 784 KB). Criar
  24 índices únicos e validar 80 FKs leva segundos.
- O migrador do Drizzle aplica as migrações numa transação só: se qualquer comando falhar, nada fica
  pela metade.
- Índices: as 24 tabelas-mãe ganham o índice de `UNIQUE (organization_id, id)`. As filhas não
  ganham índice novo. O "nada é apagado" (soft delete) evita o custo de checagem em `DELETE` na mãe.
- O efeito visível no app é nenhum: o app já não gravava referência cruzada (§1 e
  [TENANT_ISOLATION_V2.md](TENANT_ISOLATION_V2.md)).

## 4. Ordem de aplicação

1. Testes de integração (banco descartável): toda a suíte passa com a 0043.
2. **HML:** a publicação aplica a migração. Depois, rodar de novo o relatório de §1 e o teste de catálogo.
3. **Produção:** só com aprovação. A publicação faz a cópia do banco antes das migrações
   (`copias/sigpat-antes-<data>.dump`).

## 5. Desfazer

`deploy/rollback/0043_fks_compostas_da_organizacao.down.sql` tira as 80 FKs compostas e os 24
`UNIQUE` (`DROP CONSTRAINT IF EXISTS`). Rode à mão, numa transação, com a imagem anterior já no ar.

A linha da migração em `drizzle.__drizzle_migrations` fica. Se a 0043 for reaplicada depois,
apague essa linha antes, como descreve o deploy/LEIA-ME.md para migração revertida. Como as FKs não
mudam dado, desfazer não perde nada.

## 6. Como repetir a medição

Os scripts ficam fora do repositório, porque rodam contra o banco do ambiente:

- **Gerador** (lê `pg_constraint` e monta uma consulta por FK): seleciona as FKs de coluna única
  entre tabelas com `organization_id` e conta `p.organization_id <> c.organization_id` e
  `p.id is null`.
- **Polimórficas:** para cada par `*_type`/`*_id` e cada tipo do vocabulário (`asset`, `license`,
  `accessory`, `consumable`, `component`, `vehicle`, `real_estate`, `kit`, `location`, `person`,
  `user`, `department`), faz um `left join` com a tabela do tipo **na mesma organização** e conta
  o que não casa.
- Sempre com `PGOPTIONS='-c default_transaction_read_only=on'`.

O teste `tests/integracao/integridade-fks.test.ts` repete a parte estrutural a cada execução da CI.
