# MCPs do SIGPAT

Dois servidores **Model Context Protocol** (Node/TypeScript, transporte stdio), para operar e desenvolver o SIGPAT com IA.

| MCP | Pasta | Propósito |
|-----|-------|-----------|
| **sigpat-dominio** | [`sigpat-dominio/`](sigpat-dominio/) | Expõe o patrimônio como ferramentas de IA: consultar, localizar, movimentar, relatórios, alertas |
| **sigpat-dev** | [`sigpat-dev/`](sigpat-dev/) | Acelera o desenvolvimento: gerar entidade+migration+telas seguindo os padrões do plano |

## Como registrar no Claude Code (`.mcp.json` do projeto)
```json
{
  "mcpServers": {
    "sigpat-dominio": {
      "command": "node",
      "args": ["mcp/sigpat-dominio/dist/index.js"],
      "env": { "DATABASE_URL": "postgres://...", "SIGPAT_API_URL": "http://localhost:3000", "SIGPAT_API_TOKEN": "..." }
    },
    "sigpat-dev": {
      "command": "node",
      "args": ["mcp/sigpat-dev/dist/index.js"],
      "env": { "PROJECT_ROOT": "." }
    }
  }
}
```

## Segurança
- O MCP de domínio **respeita o RBAC**: usa um token de API com escopo; nunca burla permissões nem faz hard-delete.
- Toda ação de escrita passa pelos mesmos services/endpoints do app → **auditada**.
- O MCP de dev só escreve dentro de `PROJECT_ROOT` e nunca aplica migration em produção sem confirmação.
