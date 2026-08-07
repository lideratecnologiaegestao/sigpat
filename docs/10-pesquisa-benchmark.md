# 10 — Pesquisa & Benchmark

Pesquisa realizada em 2026-08 para enriquecer o SIGPAT. Concentra o que os concorrentes fazem bem, o que falta, e as decisões técnicas resultantes.

## 1. Concorrentes analisados

| Produto | Stack | Pontos fortes | Lacunas que o SIGPAT cobre |
|---------|-------|---------------|----------------------------|
| **Snipe-IT** | PHP/Laravel, Bootstrap 3 | Simples, maduro, ótimo p/ TI, releases semanais | Só ativos de TI; sem RFID nativo, sem veículos/imóveis/almoxarifado por quantidade; UI datada; sem inventário em tempo real |
| **GLPI 11** | PHP | ITAM + service desk, inventário dinâmico nativo | Complexo, curva de aprendizado; foco em TI/helpdesk |
| **Ralph 3** | Python/Django | DCIM + CMDB, bom p/ data center | Nichado em data center; UX técnica |
| **AssetTiger** | SaaS cloud | Free até 250 ativos, fácil | Fechado, cloud-only, sem self-host, customização limitada |
| **EZOffice / RedBeam** | SaaS | Versões para igreja/escola, RFID | Pago, fechado, sem controle do dado |
| **FMX** | SaaS | Facilities + frota + escola | Pago, foco em manutenção/facilities |

**Conclusão:** existe espaço para um produto **open-source, self-hostável, multi-vertical, com auditoria forte e RFID/tempo real nativos** — que é o SIGPAT.

## 2. Modelo de dados do Snipe-IT (aprendido das migrations)

O Snipe-IT foi dissecado (todas as ~460 migrations lidas). Entidades centrais reaproveitáveis conceitualmente:

- `assets` (ativo físico) com `status_labels`, `models`, `categories`, `manufacturers`, `suppliers`, `locations`, `companies`, `depreciations`.
- `licenses` + `license_seats` (softwares), `accessories`, `consumables`, `components` (peças).
- `custom_fields` + `custom_fieldsets` (campos dinâmicos por modelo).
- `action_logs` (histórico de check-in/out, auditoria), `checkout_acceptances` (aceite/EULA/assinatura).
- `kits` (conjuntos de itens), `maintenances`, `requests` (solicitações), `imports`.
- Polimorfismo em `assigned_to` (ativo pode ser atribuído a usuário, local ou outro ativo).

**O que o SIGPAT melhora sobre esse modelo:**
- Adiciona `vehicles` (frota), `real_estate` (imóveis), almoxarifado por quantidade com `stock_movements`.
- Auditoria deixa de ser só `action_logs` de aplicação e passa a ter **journal imutável no banco via trigger** (captura qualquer alteração, mesmo fora do app).
- `organization_id` em tudo (multi-org).
- Identificação física de primeira classe: `asset_tags` com QR/barcode/RFID e histórico de etiquetas.

## 3. Padrões técnicos adotados (das fontes)

### Auditoria & soft-delete (PostgreSQL)
- **Journal append-only em JSONB**: trigger `AFTER INSERT/UPDATE/DELETE` grava snapshot `old`/`new` numa tabela `audit_log` — captura toda mudança independente do caminho da aplicação.
- **Soft-delete universal**: coluna `deleted_at` + `deleted_by`; nada é removido fisicamente. Views "ativas" filtram `deleted_at IS NULL`.
- **Triggers `BEFORE DELETE`** convertem `DELETE` acidental em soft-delete quando aplicável; purga real só por job administrativo com retenção configurável.
- Combinação **soft-delete (estado atual enxuto) + journal (histórico completo)** é a recomendação das fontes.

### Multi-tenancy / multi-org
- `organization_id` indexado em **toda** tabela org-scoped; índices compostos `(organization_id, created_at)`.
- **Row-Level Security (RLS)** do PostgreSQL disponível como camada extra de defesa (opcional para o modelo "mesma instância, admin central" escolhido), garantindo que nem SQL cru vaze dados entre orgs.
- Middleware do Next.js faz proteção coarse-grained de rotas na edge; Server Actions validam permissão fina.

### Identificação física (QR/barcode/RFID)
- Leitura por **celular (PWA)** usando câmera para QR/barcode; leitores RFID/UHF e portais fixos publicam via API.
- Cada etiqueta liga item ↔ local ↔ lote a um registro em tempo real; ao ler, a transação de inventário/movimentação é logada no ato.

### Acessibilidade (WCAG 2.2 AA)
- Tabelas semânticas (`<table>`, `<th scope>`), `aria-sort`, `aria-live` para anunciar ordenação/filtros.
- Navegação por teclado completa (setas, Home/End, Tab, Enter/Espaço); foco visível com contraste ≥ 3:1 via `:focus-visible`.
- Tudo operável sem mouse; leitores de tela suportados.

### Frota / manutenção (igreja/escola)
- Relação **pai/filho** entre ativos (ex.: equipamento montado em veículo, cada um com histórico próprio).
- Manutenção preventiva agendada, histórico de serviços, garantias, inspeções, depreciação, conformidade.

## 4. Ideias extras incorporadas ao SIGPAT

- **Termo de responsabilidade digital** com assinatura ao retirar item (herda o `checkout_acceptances` do Snipe-IT, com PDF/EULA).
- **Solicitações (requests)** e aprovação para retirada de itens.
- **Kits** (conjuntos) para entregar vários itens de uma vez.
- **Depreciação** contábil e valor residual para bens/imóveis.
- **QR público de consulta** (somente leitura) para conferência rápida de um bem.
- **Modo offline** no app de inventário (fila local, sincroniza depois).
- **Notificações** por e-mail, e webhooks/Teams/Slack para eventos.

## Fontes

- [Top 8 Open Source IT Asset Management Software for 2026 — NocoBase](https://www.nocobase.com/en/blog/it-asset-management-software)
- [Open Source Asset Inventory: 10 Solutions 2026 — CloudQuery](https://www.cloudquery.io/learning-center/open-source-asset-inventory)
- [Open-Source IT Asset Tracking — Cycloid](https://www.cycloid.io/blog/open-source-it-asset-tracking/)
- [PostgreSQL Audit Logging with Triggers 2026 — Viprasol](https://viprasol.com/blog/postgres-triggers-audit/)
- [How to Implement Soft Deletes in PostgreSQL — OneUptime](https://oneuptime.com/blog/post/2026-01-21-postgresql-soft-deletes/view)
- [Soft deletes vs. Journal tables in PostgreSQL — Level Up Coding](https://levelup.gitconnected.com/soft-deletes-vs-journal-tables-in-postgresql-why-i-chose-journaling-and-how-i-automated-it-74fb3c9857d7)
- [Drizzle ORM + Postgres RLS for Multi-Tenancy 2026 — ECOSIRE](https://ecosire.com/blog/drizzle-orm-postgres-rls-multitenancy)
- [Modern Full Stack Architecture Using Next.js 15+ — SoftwareMill](https://softwaremill.com/modern-full-stack-application-architecture-using-next-js-15/)
- [Full Stack Authentication in 2026: Next.js, Better Auth, Drizzle — Dev|Journal](https://earezki.com/ai-news/2026-05-08-full-stack-authentication-in-2026-with-better-auth-drizzle-neon-shadcn-ui-and-nextjs/)
- [RBAC in Next.js App Router — AverageDevs](https://www.averagedevs.com/blog/rbac-zero-trust-architecture-nextjs)
- [WCAG 2.2 Data Tables: Sorting, Filtering, Keyboard Navigation — BotMonster](https://botmonster.com/web-dev/accessible-data-table-sorting-filtering-keyboard-navigation/)
- [RFID, Barcode & QR Code Systems — Aeologic](https://www.aeologic.com/rfid-barcode-qrcode/)
- [Fixed Asset Management For Public Schools — Divot](https://divotassets.com/guide-to-fixed-asset-management-for-public-schools/)
- [Church Asset Management — RedBeam](https://redbeam.com/industries/church-asset-management)
- [Fleet Maintenance Guide — FMX](https://www.gofmx.com/fleet-maintenance/)
