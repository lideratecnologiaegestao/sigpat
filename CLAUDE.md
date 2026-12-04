# CLAUDE.md

As regras do projeto valem para todas as IAs e moram em um só lugar:

@AGENTS.md

## Específico do Claude Code

- **Subagentes do projeto** (`.claude/agents/`): `arquiteto-sigpat`, `dba-postgres`,
  `frontend-shadcn`, `qa-playwright`, `seguranca-auditoria`. Use o de segurança para revisar
  qualquer mudança em permissão, abrangência, auditoria ou rota de API.
- **Skills** (`.claude/skills/`): `nova-entidade`, `nova-tela`, `auditoria-check`,
  `migrar-snipeit`. Rode `auditoria-check` antes de abrir PR com tabela nova.
- **MCP** (`mcp/`): `sigpat-dev` gera entidade/migração/tela no padrão; `sigpat-dominio` opera o
  patrimônio respeitando o RBAC. Configuração em `mcp/README.md`. Nunca aponte o MCP de domínio
  para o banco de produção.
- Configurações pessoais ficam em `.claude/settings.local.json`, que não vai para o git.
- Ao terminar uma tarefa: rode `npm run lint`, `npm run typecheck` e `npm test`, mostre o
  resultado, e abra o PR (não faça merge).
