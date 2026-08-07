# MCP sigpat-dominio

Expõe o patrimônio do SIGPAT como **ferramentas de IA**. Consome a API v1 do SIGPAT com um token de escopo (respeita RBAC e auditoria).

## Ferramentas (tools)

| Tool | Descrição | Entrada |
|------|-----------|---------|
| `buscar_item` | Localiza um item por nome/tag/serial/código | `{ query, tipo? }` |
| `onde_esta` | Retorna local e responsável atual de um item | `{ code | itemId }` |
| `listar_ativos` | Lista com filtros (status/local/categoria/pessoa) | `{ filtros, page? }` |
| `historico_item` | Trilha de auditoria/movimentações de um item | `{ itemId, tipo }` |
| `checkout_item` | Entrega item a usuário/local (com termo se exigido) | `{ itemId, destino, termo? }` |
| `checkin_item` | Devolve item | `{ itemId, localRetorno, nota? }` |
| `estoque_baixo` | Consumíveis abaixo do mínimo | `{ organizationId? }` |
| `garantias_vencendo` | Itens com garantia a vencer em N dias | `{ dias }` |
| `manutencoes_devidas` | Preventivas/documentos vencendo | `{ dias }` |
| `gerar_inventario` | Lista esperada de um local/categoria | `{ escopo }` |
| `relatorio` | Executa um relatório do catálogo | `{ chave, filtros, formato }` |
| `resumo_organizacao` | KPIs de uma organização | `{ organizationId }` |

## Recursos (resources)
- `sigpat://schema` — dicionário de dados (entidades e campos).
- `sigpat://relatorios` — catálogo de relatórios disponíveis.

## Regras
- **Somente escrita via endpoints oficiais** (auditado, RBAC). Sem SQL direto de escrita.
- Leitura pode usar `DATABASE_URL` (read-only) para performance; escrita usa `SIGPAT_API_URL` + token.
- Nunca expõe campos sensíveis (chaves de licença, dados pessoais) sem permissão.

Ver [ARQUITETURA.md](ARQUITETURA.md) para o esqueleto de implementação.
