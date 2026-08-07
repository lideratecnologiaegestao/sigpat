---
name: migrar-snipeit
description: Importa dados de uma instância Snipe-IT (export CSV/JSON ou banco MySQL) para o modelo do SIGPAT, mapeando entidades e preservando histórico. Use ao migrar um cliente que já usa Snipe-IT.
---

# Skill: Migração do Snipe-IT → SIGPAT

## Mapeamento de entidades
| Snipe-IT | SIGPAT |
|----------|--------|
| `assets` | `assets` (+ `asset_tags` para asset_tag) |
| `models`, `categories`, `manufacturers`, `suppliers` | idem |
| `status_labels` | `status_labels` |
| `locations`, `companies`, `departments` | idem (org = 1 por instância importada) |
| `users` | `users` (gerar convite/senha; nunca migrar hash incompatível) |
| `licenses` + `license_seats` | idem |
| `accessories`, `consumables`, `components` | idem |
| `custom_fields` + `custom_fieldsets` | `custom_fields` + `custom_fieldsets` |
| `action_logs` | `audit_log` (histórico) + `movements` |
| `checkout_acceptances` | `checkout_acceptances` |
| `maintenances` | `maintenances` |

## Passos
1. Ler export (CSV do Snipe-IT ou SELECT do MySQL — a base já pode ser lida em modo leitura).
2. Criar/selecionar a `organization` destino.
3. Importar catálogos (categorias, fabricantes, modelos, status, locais) antes dos ativos.
4. Importar ativos → gerar `asset_tags` a partir de `asset_tag`.
5. Importar atribuições atuais como estado + `movements` histórico.
6. Rodar `auditoria-check`.
7. Relatório de importação (linhas OK/erro) em `imports`.

## Cuidados
- Idempotência: reimportar não duplica (chave natural: asset_tag/serial).
- Datas/moeda no locale correto.
- Não migrar senhas; enviar convites.
