# Testes de segurança

## 1. Como rodar

```bash
npm run lint
npm run typecheck
npm test                    # unitários; as integrações pulam sem banco
SIGPAT_TESTE_BANCO=1 npm test   # com PostgreSQL de teste (o CI faz isto em todo PR)
```

O CI (`.github/workflows/ci.yml`) sobe um PostgreSQL descartável e roda **tudo**: unitários e
integrações. Os testes criam organizações fictícias; nenhum usa dado real.

## 2. Testes automatizados por achado

| Achado | Arquivo › caso |
|---|---|
| SEC-01 sessão revogável | `tests/integracao/sessao.test.ts` › "SEC-01 …" (nascer, sair, superadmin do banco, desativar, redefinir senha, formato antigo, sid inventado) |
| SEC-02 limitador | `sessao.test.ts` › "SEC-02 …" (limite, simultâneos, janela, uso único concorrente) |
| SEC-03 `AUTH_SECRET` | `tests/seguranca-autenticacao.test.ts` › "SEC-03 …" |
| SEC-04 enumeração | `sessao.test.ts` › "SEC-04 …" |
| SEC-05 redirecionamento | `seguranca-autenticacao.test.ts` › "SEC-05 …" |
| SEC-06 revogação em mudança crítica | `sessao.test.ts`; `rede-app.test.ts` › "autenticador recadastrado ou desligado…" |
| SEC-07 privilégio do banco | `sessao.test.ts` › "superadministração vem da conta…" |
| SEC-08 desafio | `seguranca-autenticacao.test.ts` › "SEC-08 …" |
| SEC-09 TOTP e recuperação | `tests/integracao/acesso.test.ts` (uso único, simultâneos, recadastro, senha) |
| SEC-10, 12, 13, 14, 17 isolamento | `tests/integracao/isolamento.test.ts` |
| SEC-11, 15, 16, 19, 20 | `tests/seguranca-arquivos-e-rotas.test.ts` |
| SEC-13 chaves do bem | `tests/integracao/concorrencia-e-chaves.test.ts` |
| SEC-18, 22, 24, 26, 37 rotas | `tests/integracao/rotas-api.test.ts` |
| SEC-21, 24, 25, 27, 28, 36, 37 | `tests/seguranca-entradas-e-saidas.test.ts` |
| SEC-29 máscara | `tests/auditoria.test.ts` |
| SEC-30, 31 corridas e teto | `concorrencia-e-chaves.test.ts` |
| SEC-33, 34, 35 escalada | `tests/integracao/escalada.test.ts` |
| Guarda em toda action | `tests/guarda-das-acoes.test.ts` (estático) |
| SEC-40 semente cifrada e trilha sem credencial | `tests/cifra-segredo.test.ts`; `tests/integracao/sigilo-na-trilha.test.ts` |
| SEC-41, 42, 43 destino e peças do kit | `tests/seguranca-destino.test.ts` (estático, ação por ação); `tests/integracao/destino-e-kit.test.ts` |
| SEC-44 dependências | `tests/dependencias.test.ts`; `seguranca-arquivos-e-rotas.test.ts` › "falha embrulhada pelo Drizzle"; testes com `tests/erro-do-banco.ts` |
| SEC-45 imagem enxuta | publicação no HML (comandos de banco e saúde do contêiner na imagem sem dependências de desenvolvimento) |
| SEC-46, 47 teto do painel e webhook | `tests/seguranca-conexoes.test.ts` |
| SEC-48 tokens da API v1 | `tests/integracao/api-tokens.test.ts` |

**Resultado no PR #37 e no PR #38:** lint, tipos e todos os testes verdes no CI. Os números de cada execução
ficam no job `verificar`.

## 3. Varredura contínua (`.github/workflows/seguranca.yml`)

| Job | Ferramenta | Quando | Bloqueia? |
|---|---|---|---|
| Segredos | Gitleaks | PR (commits novos); semanal (histórico) | **Sim** no PR |
| Dependências | `npm audit --omit=dev --audit-level=critical` | PR e semanal | **Sim** |
| Dependências | OSV-Scanner, `npm audit` completo, SBOM CycloneDX | PR e semanal | Não (artefato) |
| SAST | Semgrep (`p/typescript`, `p/react`, `p/nextjs`, `p/secrets`, `p/owasp-top-ten`) | PR e semanal | Não (artefato) |
| Contêiner | Trivy (repositório; imagem no semanal) | PR e semanal | Não (artefato) |
| DAST | OWASP ZAP baseline (**passivo**) | à mão, só contra o HML (`vars.HML_URL`) | Não |

Ferramentas avaliadas: Semgrep, Gitleaks, Trivy, OSV-Scanner, ZAP e `npm audit` foram adotados.
Os que só informam passam a bloquear depois da primeira triagem dos relatórios
(SECURITY_CHECKLIST.md).

### 3.1 Primeira triagem (16/12/2026)

A triagem usou o workflow `Segurança` rodado à mão na main `c30a6b5`, com a varredura da
imagem. O teste `tests/seguranca-triagem-varreduras.test.ts` impede que as correções voltem.

**Semgrep: 20 achados**

| Regra | Qtd. | Onde | Decisão |
|---|---|---|---|
| `github-actions-mutable-action-tag` | 12 | `ci.yml`, `seguranca.yml` | **Corrigido.** As actions agora estão fixadas pelo commit, com a versão em comentário. Quem mudasse a etiqueta `v4` no repositório da action não muda mais o que roda aqui. |
| `run-shell-injection` | 1 | `seguranca.yml`, Gitleaks no PR | **Corrigido.** O `github.base_ref` vai por variável de ambiente, não interpolado no script. O risco era baixo: só quem tem escrita no repositório cria o ramo de destino. |
| `possible-nginx-h2c-smuggling` | 2 | `deploy/nginx`, `deploy/hml/nginx` | **Corrigido.** O nginx não repassa mais `Upgrade` nem `Connection`. O SIGPAT não usa WebSocket: o painel ao vivo é SSE. A conferência foi feita com contêineres temporários: `Upgrade: h2c` não chega ao app, e o SSE e as páginas seguem normais. |
| `gcm-no-tag-length` | 1 | `src/lib/cifra-segredo.ts` | **Corrigido.** O `authTagLength: 16` fica explícito na cifra e na decifra. Antes a etiqueta já saía sempre com 16 bytes pelo próprio formato. |
| `request-host-used` | 4 | `deploy/nginx`, `deploy/hml/nginx` (`Host` e `X-Forwarded-Host` com `$host`) | **Aceito (falso positivo nesta topologia).** O nginx só é alcançado pelo túnel, que já escolhe a rota pelo nome do host. O `X-Forwarded-Host` do cliente é sobrescrito. O app precisa do host real para a conferência de origem (SEC-24) e para o endereço do QR da captura, que só a própria pessoa autenticada vê. |

**Trivy: repositório sem achados; imagem com 82 linhas HIGH**

| Grupo | Linhas | Decisão |
|---|---|---|
| Debian com correção publicada: `libc6`/`libc-bin` (glibc), `libzstd1`, `passwd`/`login.defs` (shadow) | 5 | **Corrigido.** O estágio final do `Dockerfile` roda `apt-get upgrade`, porque a imagem oficial do Node demora a receber essas correções. |
| Debian **sem** correção publicada: util-linux (`mount`, `nsenter`), dpkg, acl, krb5, sqlite, systemd, ncurses, perl | 55 | **Aceito e acompanhado.** São escaladas locais ou ferramentas que o app não executa. O contêiner roda como `node`, sem shell exposto. A correção entra sozinha na próxima montagem depois de publicada, por causa do `apt-get upgrade`. |
| `tar` 7.5.22 dentro do **npm** da imagem base (`/usr/local/lib/node_modules/npm`) | 22 | **Aceito.** Não é dependência do SIGPAT: `npm audit --omit=dev` dá zero. O npm mais novo (12.2.3) ainda depende de `tar ^7.5.22`, então não há versão para aplicar. No contêiner, o npm só roda `npm run db:*` e não extrai pacote nenhum. Para eliminar o achado, os comandos de banco teriam de chamar o `tsx` direto e o npm sair da imagem (muda `deploy/*.sh`). |

**Gitleaks (histórico): 6 achados, todos falsos positivos.** São credenciais de exemplo nos testes de
`src/lib/rede/mascarar.ts`, a função que mascara senhas em configurações de rede, e no próprio
padrão de busca dela.

**Próximo passo:** Semgrep e Trivy podem passar a **bloquear** em severidade alta. No Trivy, use
`--ignore-unfixed` para não travar o PR por pacote sem correção publicada. No Semgrep, os 4
`request-host-used` aceitos precisam de exceção registrada (`.semgrepignore` ou `nosemgrep` com o
motivo).

## 4. Roteiro controlado no HML (manual, depois da publicação aprovada)

Use contas de teste do HML. **Nunca** em produção, **nunca** com dado real.

1. **Sessão:** entrar, copiar o cookie, sair; colar o cookie de volta → volta ao login.
2. **Revogação:** entrar em dois navegadores, trocar a senha num deles → o outro cai.
3. **Limite:** errar a senha 5 vezes → bloqueio de 15 min, com a mesma mensagem do erro comum.
4. **Enumeração:** e-mail inexistente e senha errada → mesma mensagem e tempo parecido.
5. **TOTP:** usar o mesmo código duas vezes seguidas → a segunda é recusada.
6. **Tela sem permissão:** com perfil "Colaborador", abrir `/config/usuarios` e `/config/usuarios/1.0`
   → "sem permissão".
7. **Exportação:** com o Agente setorial, abrir um relatório → sem botões CSV/XLSX; chamar
   `/api/relatorios/inventario-geral?format=csv` → 403.
8. **Plataforma:** com Administrador de cliente, abrir `/config/backups` → recusado.
9. **Mídia:** pedir `/api/media/loans%2F1%2Fx.jpg` → 404.
10. **Origem:** `curl -X POST /api/scan` com cookie válido e `Origin: https://exemplo.invalid` → 403.
11. **Cabeçalhos:** `curl -I` numa rota de API autenticada → `Cache-Control: no-store, private`.
12. **ZAP baseline:** rodar o job `dast` (workflow_dispatch) e triar o relatório.

Registre o resultado de cada passo (data, conta de teste, resultado) no PR antes de pedir a
publicação em produção.
