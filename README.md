# SIGPAT — Sistema Integrado de Gestão de Patrimônio

> Plataforma moderna de gestão de patrimônio, inventário e controle de entrada/saída — inspirada no Snipe-IT, reescrita em **Next.js + PostgreSQL**, com melhorias de UX, acessibilidade, auditoria total e suporte a QR Code, código de barras e RFID.
>
> Adaptável a **igrejas, escolas e empresas** (multi-organização na mesma instância).

**Status:** 📐 Planejamento (nenhuma linha de aplicação escrita ainda — este diretório contém o plano completo)
**Código do projeto:** `LD-SIG-PAT`
**Data do plano:** 2026-08-04

---

## 🎯 O que este diretório contém

Este é o **pacote de planejamento**. Antes de escrever qualquer código, aqui está tudo desenhado: arquitetura, banco, telas, segurança, MCPs, skills e agents.

| # | Documento | Descrição |
|---|-----------|-----------|
| 00 | [Visão do Produto](docs/00-visao-produto.md) | Objetivo, personas, verticais (igreja/escola/empresa), princípios |
| 01 | [Arquitetura & Stack](docs/01-arquitetura.md) | Next.js 15, Drizzle, PostgreSQL, camadas, deploy |
| 02 | [Modelo de Dados](docs/02-modelo-dados.md) | Entidades, ERD, triggers, auditoria, soft-delete |
| 03 | [Módulos & Telas](docs/03-modulos-e-telas.md) | **Tela por tela**, todos os módulos |
| 04 | [Segurança & Auditoria](docs/04-seguranca-auditoria.md) | RBAC, RLS, triggers, "nada é apagado", LGPD |
| 05 | [QR / Código de Barras / RFID](docs/05-identificacao.md) | Etiquetas, leitura mobile, tempo real |
| 06 | [Inventário & Relatórios](docs/06-inventario-relatorios.md) | Inventário em tempo real, relatórios, exportações |
| 07 | [Roadmap Faseado](docs/07-roadmap-fases.md) | Fases de entrega, do MVP ao completo |
| 08 | [API & Contratos](docs/08-api-contratos.md) | Endpoints, DTOs, padrões REST |
| 09 | [UX & Acessibilidade](docs/09-ux-acessibilidade.md) | WCAG 2.2 AA, design system, i18n |
| 10 | [Pesquisa & Benchmark](docs/10-pesquisa-benchmark.md) | Concorrentes, decisões e fontes |

### Diagramas (Mermaid)
- [Arquitetura do sistema](docs/diagramas/arquitetura.md)
- [Diagrama ER (banco)](docs/diagramas/er-diagram.md)
- [Fluxo de check-out / check-in](docs/diagramas/fluxo-checkout.md)
- [Fluxo de auditoria & soft-delete](docs/diagramas/fluxo-auditoria.md)
- [Fluxo de inventário em tempo real](docs/diagramas/fluxo-inventario.md)
- [Máquina de estados do ativo](docs/diagramas/estados-ativo.md)

### Ferramentas de IA (Claude Code)
- [MCP de Domínio](mcp/sigpat-dominio/) — expõe o patrimônio como ferramentas de IA
- [MCP de Desenvolvimento](mcp/sigpat-dev/) — scaffolding de módulos/telas/migrations
- [Skills](.claude/skills/) — fluxos repetíveis (nova entidade, nova tela, auditoria)
- [Agents](.claude/agents/) — especialistas (arquiteto, DBA, frontend, QA, segurança)

### Planejamento visual
- [Inventário de telas](planejamento/telas.md) — lista mestre de todas as telas
- **Artefato visual interativo** — gerado ao final (link fornecido no chat)

---

## 🧭 Resumo executivo

**Problema:** o Snipe-IT é sólido para TI, mas é PHP/Laravel (mais lento no front, UI datada em AdminLTE/Bootstrap 3), focado em ativos de TI e sem bom suporte nativo a RFID, veículos, imóveis, almoxarifado por quantidade e inventário em tempo real.

**Solução:** SIGPAT reescreve a ideia em stack moderna, adiciona os módulos que faltam e trata **auditoria e rastreabilidade como requisito de primeira classe** (nada é apagado — tudo é desativado e versionado).

**Diferenciais frente ao Snipe-IT:**
1. Front reativo e rápido (React Server Components), UX repensada, **WCAG 2.2 AA**.
2. **Multi-organização** com perfis por vertical (igreja / escola / empresa).
3. Patrimônio além de TI: **veículos (frota), bens imóveis, almoxarifado por quantidade, softwares/licenças**.
4. **RFID + QR + código de barras** de fábrica, com leitura por celular (PWA) e portais fixos.
5. **Inventário em tempo real** (SSE/WebSocket) com contagem por sessão e conciliação.
6. **Auditoria imutável** via triggers no PostgreSQL (journal append-only em JSONB) + soft-delete universal.
7. **Triggers de negócio**: alertas de garantia, manutenção preventiva, estoque mínimo, devolução atrasada.
8. **IA integrada** via MCP: "onde está o notebook X?", "gere o inventário da sala 3", "quais itens vencem garantia este mês?".

---

## 🏗️ Como usar este plano

1. Leia [00-visao-produto](docs/00-visao-produto.md) e [01-arquitetura](docs/01-arquitetura.md).
2. Aprove/ajuste o [modelo de dados](docs/02-modelo-dados.md) e as [telas](docs/03-modulos-e-telas.md).
3. Ao dar o OK, a implementação começa pela **Fase 1 (MVP)** do [roadmap](docs/07-roadmap-fases.md).
