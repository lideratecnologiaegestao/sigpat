# SIGPAT — Dependências e supply chain (Hardening 2.0)

Este documento faz parte da etapa [SECURITY_HARDENING_V2.md](SECURITY_HARDENING_V2.md), §13 da
missão.

## 1. O que já existia

- Todas as actions do GitHub fixadas por SHA (PR #40).
- `npm audit --omit=dev --audit-level=critical` bloqueia o PR quando há falha crítica numa
  dependência de produção.
- Relatórios semanais e por PR: npm audit completo, OSV-Scanner, SBOM CycloneDX (só produção),
  Semgrep, Trivy (código e imagem) e Gitleaks. Eles ficam nos artefatos da CI, sem bloquear.
- `package-lock.json` com `integrity` em toda entrada. O SheetJS vem do CDN oficial
  (`xlsx-0.20.3.tgz`) com hash `sha512` no lock.
- A imagem final roda `npm prune --omit=dev`: nenhuma ferramenta de desenvolvimento vai para
  produção.

## 2. O que mudou nesta etapa

| ID | Achado | Correção |
|---|---|---|
| V2-SUP-01 | Vitest 3.2.7 afetado por **GHSA-82fw-gwwq-j7x9** (média): leitura de arquivo arbitrário via redirecionamento de mock do `@vitest/mocker`. Corrigido a partir de 4.1.11 | Vitest **4.1.12** (e `@vitest/mocker` 4.1.12, `vite` 8.4.4). Suíte inteira verde na versão nova |
| V2-SUP-02 | As imagens das ferramentas da CI rodavam como `:latest`/`:stable`: gitleaks, osv-scanner, semgrep, trivy, zaproxy. A do Postgres de teste rodava por etiqueta. O Trivy de imagem recebe o `docker.sock` | Todas fixadas por **digest** (`etiqueta@sha256:…`), com o procedimento de atualização no próprio workflow |
| V2-SUP-03 | `npm audit` completo: 15 alertas (1 crítico, 2 altos, 12 médios), todos em ferramentas de desenvolvimento | `npm audit fix` **sem** `--force`: restam 5, sem correção compatível (seção 3) |

Medição de 17/12/2026: `npm audit --omit=dev` = **0** alertas em produção, antes e depois.

### SheetJS

A missão registra que **CVE-2023-30533 e CVE-2024-22363 não afetam o SheetJS 0.20.3**. As duas
foram corrigidas antes dessa versão. O pacote **não foi trocado nem rebaixado**, e continua em
`0.20.3`, do CDN oficial, com `integrity` no lock.

## 3. Alertas restantes (aceitos)

| Pacote | Severidade | Origem | Por que fica |
|---|---|---|---|
| `esbuild` ≤ 0.24.2 (e `@esbuild-kit/*`) | Média | `drizzle-kit` (gera migrações) | O problema é o servidor de desenvolvimento do esbuild aceitar requisições de qualquer site. O `drizzle-kit` não sobe esse servidor. A única "correção" do npm é rebaixar o `drizzle-kit` para 0.18.1, que quebraria a geração de migrações |
| `drizzle-kit` | Média | o próprio | Mesma cadeia acima |
| `brace-expansion` ≤ 1.1.20 | Alta (negação de serviço por CPU) | `minimatch` 3 do `@eslint/eslintrc` | Só o lint usa, sobre o código do próprio repositório. Não há versão 1.x corrigida |

Nenhum deles entra na imagem de produção, por causa do `npm prune --omit=dev`. Reavaliar quando
o `drizzle-kit` e o `@eslint/eslintrc` publicarem versões novas.

## 4. Imagens de produção

As imagens base continuam por **etiqueta**, por decisão:

- `node:24-trixie-slim`, com `apt-get upgrade` no build;
- `nginx:1.27-alpine`;
- `cloudflare/cloudflared:2026.10.3`.

Fixar por digest congelaria as correções de segurança do sistema operacional até alguém
atualizar o digest. O Trivy de imagem, semanal, acusa o que ficar para trás. A contrapartida
está em [CONTAINER_HARDENING.md](CONTAINER_HARDENING.md): capacidades e limites de cada
contêiner.

## 5. Recomendações (não aplicadas)

- **Dependabot ou Renovate** para as actions, as imagens fixadas e o npm. Não foi ligado porque
  abre PRs por conta própria, e isso é decisão do responsável pelo repositório.
- Transformar o Trivy de imagem em bloqueio para CRÍTICA com correção publicada, quando o ruído
  do Debian sem correção baixar.
