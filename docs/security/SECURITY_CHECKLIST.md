# Lista de verificação de segurança

## A. Antes de publicar esta branch

- [ ] `AUTH_SECRET` com 32+ caracteres no HML e na produção (conferir só o comprimento)
- [ ] `MCP_ORG_ID` definido e `MCP_API_TOKEN` com 32+ caracteres (se a API v1 for usada)
- [ ] Usuários avisados de que todos sairão uma vez
- [ ] Perfis conferidos: `report:export` para quem baixa relatório; escopo irrestrito para quem gere usuários e papéis
- [ ] Publicado no HML e roteiro de SECURITY_TESTS.md §4 executado e registrado no PR
- [ ] Consulta de downloads de backup por não super-admin feita e registrada (INCIDENT_RESPONSE.md §5)
- [ ] Aprovação para a produção

## B. Em todo PR

- [ ] Nenhum `organizationId` vindo do cliente
- [ ] Action que altera registro passa por `autorizar` / `autorizarCriacao` / `autorizarGeral`
- [ ] Ids de apoio por `exigirDaOrganizacao`; destinatário por `exigirDestinatario`
- [ ] `join` por id com organização (e tipo, se polimórfico)
- [ ] Rota de API: sessão → `can` → recorte → `semCache`; `origemConfere` em POST com cookie; `mensagemSegura` no `catch`
- [ ] Entrada com limite de tamanho; objeto literal consultado com `Object.hasOwn`
- [ ] Arquivo enviado por `saveUpload` (nunca montar caminho com texto do usuário)
- [ ] HTML de e-mail com `h()`; CSV com `csvCell`
- [ ] Segredo comparado com `segredoConfere`
- [ ] Operação "conferir e depois gravar" com `FOR UPDATE` ou atualização condicional
- [ ] Teste com duas organizações para todo código que lê ou grava por id
- [ ] CI verde: `verificar` e `Segurança` (segredos e dependências bloqueiam)

## C. Operação contínua

- [ ] Semanal: relatórios do workflow `Segurança` (Semgrep, OSV, Trivy, histórico do Gitleaks)
- [ ] Semanal: *Security Events* da Cloudflare
- [ ] Mensal: `npm audit` e avisos do Next.js; atualizar dentro da linha (15.5.x) sem demora
- [ ] Super-admins e administradores de cliente com **2FA ligado**
- [ ] Revisar contas super-admin e tokens de integração (quem tem, se ainda precisa)
- [ ] Teste de restauração de backup (o backup só serve se volta)

## D. Próximos passos recomendados (pendências da auditoria)

| Prioridade | Item | Ref. |
|---|---|---|
| 1 | Cifrar `two_factor_secret` em repouso e omitir colunas sigilosas no gatilho da trilha | SEC-40 |
| 2 | Conferir a área do destino ao alterar ou devolver acessório, imóvel, pessoa e kit | SEC-41 |
| 3 | Kit: autorizar cada item no empréstimo e na devolução | SEC-42 |
| 4 | Pontos isolados de escopo (campo, veículo, preventiva, foto do inventário) | SEC-43 |
| 5 | Depois da triagem: Semgrep e Trivy passam a **bloquear** em severidade alta | SECURITY_TESTS.md §3 |
| 6 | Atualizar `drizzle-orm` (versão maior) com teste de regressão | SEC-44 |
| 7 | Imagem de execução sem dependências de desenvolvimento | SEC-45 |
| 8 | Tokens de API por organização, com escopo e revogação | SEC-48 |
| 9 | RLS como segunda barreira e chaves estrangeiras compostas `(organization_id, id)` | MULTI_TENANT_SECURITY.md §3 |
| 10 | Teto de conexões SSE; conexão de webhook no IP já conferido | SEC-46, SEC-47 |
| 11 | Exigir 2FA (não só oferecer) para papéis administrativos | THREAT_MODEL.md §6 |
| 12 | Configurações da Cloudflare | CLOUDFLARE_HARDENING.md |
