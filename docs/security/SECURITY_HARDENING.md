# Endurecimento aplicado (branch `security/hardening`)

O que mudou, em que commit, o que muda para quem usa e o que conferir antes de publicar.
Detalhe de cada achado: [SECURITY_AUDIT.md](SECURITY_AUDIT.md).

## 1. Commits

| Commit | Grupo | Achados |
|---|---|---|
| `f670e93` | Autenticação: sessão revogável, limite no banco, 2ª etapa de uso único | SEC-01 a SEC-09 |
| `fb48826` | Vazamentos entre organizações; guarda de tela no middleware | SEC-10 a SEC-20 |
| `4731bdb` | Exportação, rotas, captura, corridas, dependências | SEC-21 a SEC-32, SEC-36 a SEC-38 |
| `b044dca` | Escalada de privilégio pela configuração | SEC-33 a SEC-35 |
| `260c0a9` | Dependências: correções compatíveis (sharp, nanoid, semver, source-map-js) | SEC-32 |
| `175912c` | CI de segurança (`.github/workflows/seguranca.yml`) | — |
| `87b5e0c` | Testes das rotas de API e da máscara da trilha | SEC-18, 22, 24, 26, 29, 37 |

## 2. Peças novas reutilizáveis

| Arquivo | Para quê |
|---|---|
| `src/lib/rate-limit.ts` | `consumir`, `contagem`, `liberar`, `usarUmaVez`: limites e uso único no banco, atômicos |
| `src/db/schema/seguranca.ts` + migração `0041` | tabela técnica `auth_limites` (fora da trilha, de propósito) |
| `src/modules/sessoes.ts` | `revogarSessoesDaPessoa`, `revogarAcessosDaPessoa` |
| `src/lib/da-organizacao.ts` | `existeNaOrganizacao`, `exigirDaOrganizacao`, `exigirDestinatario` |
| `src/lib/resposta-api.ts` | `semCache`, `mensagemSegura`, `eErroInterno`, `origemConfere` |
| `src/lib/porteiro.ts` | decisão da tela no middleware |
| `src/lib/destino-interno.ts` | `caminhoInterno` (sem redirecionamento aberto) |
| `src/lib/segredo-confere.ts` | comparação de segredo em tempo constante |
| `src/lib/csv.ts` | célula de CSV sem fórmula |
| `src/lib/html-seguro.ts` | `h()`, escape para HTML de e-mail |
| `src/lib/rbac.ts` | `recusaDeAlvoMaisForte`, `recusaDePapelMaisForte`, `ehMembroDoPapel` |
| `src/lib/guarda.ts` | `exigirPlataforma` |

## 3. Mudanças de comportamento (incompatíveis, documentadas)

| Mudança | Quem sente | Motivo |
|---|---|---|
| Todos saem uma vez na publicação | todos os usuários | cookie antigo não tem sid (SEC-01) |
| A aplicação **não sobe** em produção com `AUTH_SECRET` ausente, conhecido ou com menos de 32 caracteres | operação | SEC-03 |
| Backup, organizações e identidade da tela de login: só super-admin | administradores de cliente | SEC-11 |
| Baixar CSV/XLSX exige `report:export` | perfis só com `report:view` (ex.: Agente setorial) | SEC-22 |
| Importar pessoas exige `person:create`; licenças, `license:create`; atualizar exige `:update` | quem importava só com `asset:create` | SEC-27 |
| Gerir usuários, papéis, recortes, faixas e a hierarquia de locais/setores exige escopo irrestrito | administradores com recorte | SEC-33 |
| Não se desativa, desliga nem troca o papel de conta mais forte; papel mais forte não é editado por quem tem menos | gestores com `user:update`/`role:update` | SEC-33 |
| Salvar permissões não remove recusas (`deny`) | quem edita papéis | SEC-34 |
| Ligar o 2FA com ele já ativo é recusado; desligar e renovar códigos pedem a senha | usuários com 2FA | SEC-09 |
| O mesmo código TOTP não entra duas vezes (espera-se o próximo, até 30 s) | usuários com 2FA | SEC-09 |
| `/api/buscar/bens` e `/api/scan` pedem `asset:view` | perfis sem ela (Colaborador, TV) | SEC-26 |
| `/api/v1/*` exige `MCP_ORG_ID` e token de 32+ caracteres; a trilha não sai pelo token | integração MCP | SEC-23 |
| Licença com mais de 10.000 assentos é recusada | — | SEC-31 |
| `/api/webhook-echo` responde 404 em produção e no HML | testes manuais de webhook | SEC-38 |
| Otimizador de imagem do Next desligado | nenhum (não era usado) | SEC-32 |

## 4. Antes de publicar (HML e depois produção)

1. **`AUTH_SECRET` com 32+ caracteres** no `env/sigpat.env` de cada ambiente. Confira só o
   **comprimento**, sem exibir o valor:
   `awk -F= '/^AUTH_SECRET=/{print length($2)}' env/sigpat.env`.
2. **API v1:** desde o PR #38 (SEC-48), só por token emitido em Configurações › Tokens da API
   (organização, escopo, validade, revogação). `MCP_API_TOKEN`/`MCP_ORG_ID` não valem mais.
   **`SEGREDO_2FA_CHAVE`** (SEC-40) com 32+ caracteres em cada ambiente, com cópia no cofre.
3. **Migração `0041`** (cria `auth_limites`): roda com as demais na publicação.
4. **Avisar os usuários** de que todos sairão uma vez.
5. **Conferir os perfis:** quem precisa baixar relatórios tem `report:export`; quem gere usuários
   e papéis tem escopo irrestrito.
6. Publicar no **HML** (`bash deploy/publicar-hml.sh`), rodar o roteiro de SECURITY_TESTS.md §4 e
   só então a produção, **com aprovação**.

## 5. Reversão

Cada grupo é um commit. A reversão é por `git revert` do commit do grupo, seguida de nova
publicação. A migração `0041` só **cria** uma tabela; reverter o código não exige desfazê-la.
