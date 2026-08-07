# 07 — Roadmap Faseado

Estimativas em semanas de desenvolvimento (1 dev sênior full-stack; paralelizável). Cada fase entrega software utilizável.

## 🟢 Fase 1 — MVP (núcleo) — ~6–8 semanas
**Objetivo:** substituir o essencial do Snipe-IT, já com auditoria e soft-delete.
- Infra: repo, Docker (app+postgres+redis), CI, Drizzle + migrations, seed.
- Auth.js + 2FA, RBAC (papéis/permissões), multi-org, RLS opcional.
- **Auditoria por trigger** + **soft-delete universal** + lixeira lógica (desde o dia 1).
- Cadastros base: organizações, usuários, papéis, locais, departamentos, categorias, fabricantes, fornecedores, modelos, status.
- **Ativos**: lista, ficha, novo/editar, check-out/in, baixa, campos por modelo.
- **Movimentações**: painel + nova + termos de responsabilidade.
- **Etiquetas** QR+barcode (geração/impressão) e busca por código.
- **Dashboard** básico; **Trilha de auditoria** (L1); relatório de auditoria (K3).
- Telas: ~28 (grupo 🟢).

## 🟡 Fase 2 — Operação completa — ~6–8 semanas
**Objetivo:** almoxarifado, licenças, manutenção, inventário e mobilidade.
- **Almoxarifado/Consumíveis** com kardex e alerta de mínimo; **acessórios**.
- **Licenças** de software (assentos, vencimento, conformidade).
- **Inventário em tempo real** (sessões, contagem multiusuário, conciliação).
- **Manutenção** (ordens, custos, garantia).
- **PWA mobile**: scanner universal, captura de foto/assinatura.
- **Campos personalizados** (fieldsets), **depreciações**.
- **Relatórios** (catálogo + exportações CSV/XLSX/PDF), **importação CSV** (inclui migração do Snipe-IT).
- **Solicitações** (requests) e aprovação; **terminal de entrada/saída** (quiosque).
- **Notificações** in-app + e-mail; central de alertas.
- Telas: ~26 (grupo 🟡).

## 🔵 Fase 3 — Patrimônio ampliado — ~6–8 semanas
**Objetivo:** frota, imóveis, preventiva, relatórios avançados, RFID.
- **Frota/Veículos** (documentos, abastecimento, manutenção, condução).
- **Bens imóveis** (matrícula, área, valor, depreciação, mapa).
- **Manutenção preventiva** (recorrência por dias/km/horas) + agenda.
- **Construtor de relatórios** + agendamento de envio.
- **Kits**; **inventário offline** (PWA); **RFID/portais** fixos.
- **Webhooks & integrações** (Teams/Slack/custom); consulta pública por QR.
- Telas: ~18 (grupo 🔵).

## 🟣 Fase 4 — Inteligência & escala — contínuo
**Objetivo:** IA em produção, BI, integrações profundas.
- **MCP de domínio** em produção (consultas em linguagem natural, relatórios sob demanda).
- BI/analytics avançado; previsões (estoque, manutenção).
- Integrações: contabilidade/ERP, SSO corporativo (SAML), diretórios (LDAP/Azure AD).
- App portais RFID em larga escala; multi-idioma completo.

---

## Dependências entre fases
```
Fase 1 (núcleo + auditoria) ──▶ Fase 2 (operação + mobile)
                                   │
                                   ├─▶ Fase 3 (frota/imóveis/RFID)
                                   └─▶ Fase 4 (IA/BI/integrações)
```

## Riscos & mitigação
| Risco | Mitigação |
|-------|-----------|
| Escopo grande | Faseamento estrito; MVP entrega valor sozinho |
| RFID (hardware) | Abstrair via `/api/scan`; começar por QR/barcode |
| Migração do Snipe-IT | Importador CSV + mapeamento na Fase 2 |
| Performance de auditoria | Particionamento + índices + append-only |
| Acessibilidade | Radix/shadcn + testes axe desde a Fase 1 |

## Definição de pronto (cada fase)
- Testes (unit + e2e Playwright dos fluxos-chave) verdes.
- Auditoria e soft-delete cobrindo todas as entidades novas.
- Auditoria de acessibilidade (axe) sem violações críticas.
- Documentação e seed atualizados.
