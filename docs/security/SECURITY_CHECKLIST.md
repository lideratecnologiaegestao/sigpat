# Lista de verificação de segurança

## A. Antes de publicar

- [ ] `AUTH_SECRET` com 32+ caracteres no HML e na produção (conferir só o comprimento)
- [ ] `SEGREDO_2FA_CHAVE` com 32+ caracteres no HML e na produção, **diferente** em cada um, com
      cópia no cofre (PR #38, SEC-40). Os `publicar*.sh` recusam sem ela.
- [ ] Integrações da API v1: token emitido em Configurações › Tokens da API (o `MCP_API_TOKEN`
      não vale mais, SEC-48)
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
- [ ] Revisar contas super-admin e os tokens em Configurações › Tokens da API (quem usa, se ainda precisa; revogar o que sobrou)
- [ ] Teste de restauração de backup (o backup só serve se volta)

## D. Próximos passos recomendados

SEC-40 a SEC-48 foram fechados no PR #38 (SECURITY_AUDIT.md §3, "Fechados no PR #38").

| Prioridade | Item | Ref. |
|---|---|---|
| 1 | Decidir se quem ativou o 2FA antes do PR #38 recadastra o autenticador: a semente antiga segue legível na trilha já gravada, que é imutável | SEC-40, "Decisão" |
| 2 | Triagem feita em 16/12 (SECURITY_TESTS.md §3.1). Falta: Semgrep e Trivy passarem a **bloquear** em severidade alta | SECURITY_TESTS.md §3.1 |
| 3 | RLS como segunda barreira e chaves estrangeiras compostas `(organization_id, id)` | MULTI_TENANT_SECURITY.md §3 |
| 4 | Exigir 2FA (não só oferecer) para papéis administrativos | THREAT_MODEL.md §6 |
| 5 | Configurações da Cloudflare | CLOUDFLARE_HARDENING.md |
| 6 | Avisos em dependências de desenvolvimento (vitest, eslint, drizzle-kit): atualizar com a suíte verde; não vão para a imagem | SEC-44 |
