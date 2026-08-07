# 06 — Inventário em Tempo Real & Relatórios

## Parte 1 — Inventário em Tempo Real

### Conceito
Uma **sessão de inventário** (`inventory_sessions`) agrupa a contagem de um escopo (org, local(is), categoria). Vários operadores podem contar ao mesmo tempo, com o estado refletindo **ao vivo** (WebSocket).

### Modelo de dados (complemento ao 02)
- `inventory_sessions`: `id, organization_id, name, scope (jsonb: locais/categorias), status (open|counting|reconciling|closed), started_by, started_at, closed_at`.
- `inventory_counts`: `id, session_id, item_type, item_id, expected_location_id, found_location_id, status (found|missing|unexpected|moved), counted_by, counted_at, source`.
- `inventory_participants`: quem está na sessão.

### Fluxo
1. **Abrir sessão** (I1): define escopo → sistema calcula a lista esperada (`expected`).
2. **Contar** (I2, PWA): operadores escaneiam etiquetas; cada leitura marca item `found` (ou `unexpected` se fora do escopo, `moved` se em local diferente).
3. **Tempo real**: contadores "encontrados / faltando / inesperados" atualizam para todos via WebSocket; evita contar duas vezes.
4. **Conciliar** (I3): lista de divergências → ações (ajustar local, marcar perdido → baixa, mover).
5. **Fechar** (I4): gera relatório PDF assinável; tudo vai para `audit_log`.

### Offline (Fase 3)
- PWA guarda leituras numa fila local (IndexedDB) e sincroniza ao reconectar; conflitos resolvidos na conciliação.

### Tempo real (infra)
- `WebSocket` por sessão (sala = `session_id`); eventos: `item_counted`, `participant_joined`, `progress`.
- Fallback **SSE** para dashboards e contadores globais.

## Parte 2 — Relatórios

### Catálogo (tela K1)
| Relatório | Conteúdo |
|-----------|----------|
| **Inventário geral** | Todos os itens por local/categoria/status |
| **Ativos por pessoa** | O que cada colaborador tem sob guarda |
| **Ativos por local** | Distribuição física |
| **Depreciação** | Valor contábil atual, cronograma |
| **Garantias** | Vencendo / vencidas |
| **Atividade** | Check-outs/ins por período |
| **Manutenção** | Custos, preventivas, pendências |
| **Licenças** | Assentos, conformidade, vencimentos |
| **Almoxarifado** | Saldo, giro, abaixo do mínimo, kardex |
| **Frota** | Consumo, custos por veículo, documentos |
| **Auditoria** | Trilha por item/usuário/período (imutável) |
| **Baixas/Disposições** | O que saiu do patrimônio e por quê |

### Construtor de relatórios (K2, Fase 3)
- Selecionar entidade → campos → filtros → agrupamento → salvar template → **agendar envio** por e-mail (BullMQ).

### Exportações (K4)
- **CSV / XLSX / PDF**; PDF com marca/logo da org; agendáveis; assinatura opcional.

### Dashboards (B1–B3)
- KPIs em tempo real (SSE): total, em uso, disponíveis, manutenção, estoque baixo, garantias/documentos vencendo, atrasos de devolução.
- Gráficos por categoria/local/status/valor; atividade recente.

### Performance
- Consultas paginadas server-side; índices `(organization_id, ...)`; materialized views para KPIs pesados (refresh agendado); relatórios grandes gerados em worker e entregues por link.
