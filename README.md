# SIGPAT — Sistema Integrado de Gestão de Patrimônio

> Gestão de patrimônio, inventário e controle de uso para **igrejas, escolas, empresas, institutos e associações**.
> Next.js 15 + PostgreSQL 18 + Drizzle, com auditoria imutável, soft-delete universal e multi-organização na mesma instância.

**Código do projeto:** `LD-SIG-PAT` · **Desenvolvido por** Lidera Tecnologia e Gestão

---

## O que o sistema faz

| Área | Módulos |
|------|---------|
| **Patrimônio** | Bens móveis, frota de veículos, bens imóveis, licenças de software, kits |
| **Estoque** | Almoxarifado por quantidade, acessórios, componentes |
| **Operação** | Empréstimos com termo de responsabilidade, agenda de reservas com fila, movimentações, manutenção preventiva e corretiva, solicitações, terminal de balcão, leitura por QR/código de barras, sessões de inventário |
| **Pessoas** | Cadastro com tipos definidos pela própria entidade, habilitação de condutores |
| **Contabilidade** *(opcional)* | Plano de contas por natureza jurídica, índices econômicos, depreciação linear, fechamento de competência, prestação de contas |
| **Painel** | Cartões montados conforme o acesso de cada um, personalizáveis: incluir, remover, reordenar e criar atalhos |
| **Relatórios** | Catálogo pronto + construtor, exportação CSV/XLSX/PDF, central de alertas |
| **Administração** | Usuários, grupos com abrangência por filial/departamento/categoria, listas cadastráveis, **nomes de menu no vocabulário da entidade**, identidade visual, backups, rotinas, importação de planilhas |

### Implantação de um acervo grande — a passada única

Inventariar milhares de bens quebra não pela quantidade, mas pelo número de vezes que alguém
precisa voltar à mesma sala. O caminho é entrar uma vez: **imprimir uma folha A4 com um bloco de
etiquetas em branco** (números ainda livres, dezenas por folha) e **cadastrar em campo pelo
celular** — a tela diz qual etiqueta colar, você descreve, fotografa e segue para o próximo, sem
sair da tela e sem digitar tombo nenhum. Filial, departamento e faixa escolhem-se **uma vez** e
valem para a sessão inteira. Para acervo já etiquetado, o mesmo cadastro em campo tem o modo de
**ler o QR** da plaqueta. Os cadastros feitos sem sinal ficam guardados no aparelho até dar para enviar.

### Numeração de patrimônio de uma rede

O prefixo é opcional — muita entidade tomba só com número, e a plaqueta diz `000123` e ponto.
Nesse caso a sequência é **uma só** para a entidade inteira e é o próprio número que identifica a
unidade: cada filial recebe um **bloco reservado** (`1–9.999`, `10.000–19.999`…), configurado em
*Configurações › Numeração dos bens*. O bloco de uma filial vale para as salas abaixo dela, as
faixas não podem se cruzar, quem não tem bloco continua a sequência **pulando** os reservados, e
bloco esgotado interrompe o cadastro nomeando a unidade a ampliar em vez de invadir a vizinha.

### Frota — controle completo de uso

Saída e retorno em um só registro (hodômetro antes e depois, origem, destino, motivo, passageiros, nível do tanque, avarias), **avaliação do condutor** a cada viagem, abastecimentos com consumo real em km/l, pneus por posição, seguro, peças e óleo com próxima troca por data ou quilometragem, multas com indicação de condutor, documentos e **custo total por quilômetro rodado**. O veículo é um bem patrimonial: tem etiqueta, entra na conta contábil, deprecia e é corrigido pela FIPE.

### Contabilidade — legal e gerencial separadas

O fechamento apura dois valores para o mesmo bem: o **valor contábil** (custo menos depreciação acumulada, para o balanço) e o **valor atualizado** (corrigido pelos índices, para a gestão). A Lei 11.638/07 proíbe reavaliação espontânea na escrituração — por isso a correção é gerencial e fica em campo próprio. Planos de contas distintos para empresa e para entidade sem fins lucrativos, aplicados conforme a natureza jurídica da organização.

### Segurança

Sessão própria em JWT com Argon2id, **verificação em duas etapas por aplicativo autenticador**
(TOTP, com dez códigos de recuperação), bloqueio por tentativas em conta e em endereço, e
webhooks que **não alcançam a rede interna** — conferidos no cadastro e de novo no disparo,
sem seguir redirecionamento. E-mail único **por organização**: quem serve na igreja e na escola
da mesma instalação tem conta nas duas.

### Trilha de auditoria com cuidado de dado pessoal

A trilha guarda o retrato de cada linha antes e depois de cada alteração — inclusive documento,
contato e hash de senha. Por isso ela fica em tela própria com permissão própria, o que é sigiloso
nunca aparece, o que é pessoal aparece mascarado, e **a consulta e a exportação são registradas**:
quem olha também fica olhado.

### Controle de acesso em três camadas

1. **Permissões** — o que o grupo pode fazer (recurso × ação).
2. **Abrangência** — sobre o que pode fazer: recortes de filial, departamento, empresa e categoria, com opção de somente leitura. Dentro de um recorte as dimensões se somam; entre recortes vale a união. Filiais têm profundidade livre (Matriz › Filial A › Filial AA) e o recorte desce a árvore inteira.
3. **Contexto de trabalho** — a filial e o departamento ativos no cabeçalho, que preenchem os cadastros sozinhos. Conveniência, não restrição.

---

## Documentação

### Para quem usa o sistema

**[Manual do SIGPAT](docs/manual/README.md)** — 13 capítulos, do primeiro acesso à prestação de contas.
O mesmo manual está **dentro do sistema**, em **Ajuda › Manual do sistema**. Os dois saem da mesma fonte
(`src/conteudo/manual/`) e são regenerados com `npm run docs:manual` — não existe versão de papel desatualizada.

### Para quem instala e mantém

- **[COMO-RODAR.md](COMO-RODAR.md)** — instalação, scripts e operação.
- **[.env.example](.env.example)** — todas as variáveis, comentadas.

### Para quem desenvolve

| # | Documento | Assunto |
|---|-----------|---------|
| 01 | [Arquitetura & Stack](docs/01-arquitetura.md) | Camadas, tenancy, deploy |
| 02 | [Modelo de Dados](docs/02-modelo-dados.md) | Entidades, ERD, triggers, soft-delete |
| 03 | [Módulos & Telas](docs/03-modulos-e-telas.md) | Todas as telas em operação |
| 04 | [Segurança & Auditoria](docs/04-seguranca-auditoria.md) | RBAC, journal imutável, LGPD |
| 05 | [QR / Código de barras / RFID](docs/05-identificacao.md) | Etiquetas e leitura |
| 06 | [Inventário & Relatórios](docs/06-inventario-relatorios.md) | Contagem e exportações |
| 07 | [Roadmap](docs/07-roadmap-fases.md) | O que está pronto e o que falta |
| 08 | [API & Contratos](docs/08-api-contratos.md) | Endpoints e DTOs |
| 09 | [UX & Acessibilidade](docs/09-ux-acessibilidade.md) | WCAG 2.2 AA, design system |
| 10 | [Pesquisa & Benchmark](docs/10-pesquisa-benchmark.md) | Concorrentes e decisões |
| 11 | [Controle de acesso](docs/11-controle-de-acesso.md) | Permissões, abrangência e contexto |
| 12 | [Contabilidade do patrimônio](docs/12-contabilidade.md) | Plano de contas, depreciação, índices |
| 13 | [Frota](docs/13-frota.md) | Viagens, custos e manutenção veicular |
| 14 | [Listas cadastráveis](docs/14-listas-cadastraveis.md) | Como não existe lista fixa no código |
| 15 | [Testes](docs/15-testes.md) | O que é coberto e como o banco de teste funciona |
| 00 | [Visão do produto](docs/00-visao-produto.md) | Objetivo, personas, princípios |

Diagramas em Mermaid: [arquitetura](docs/diagramas/arquitetura.md) · [ER](docs/diagramas/er-diagram.md) · [check-out/check-in](docs/diagramas/fluxo-checkout.md) · [auditoria](docs/diagramas/fluxo-auditoria.md) · [inventário](docs/diagramas/fluxo-inventario.md) · [estados do ativo](docs/diagramas/estados-ativo.md)

---

## Começando

```bash
npm install
cp .env.example .env      # preencha DATABASE_URL e AUTH_SECRET
npm run db:migrate        # cria o esquema
npm run db:triggers       # auditoria imutável + guarda contra exclusão física
npm run db:seed           # organização, papéis e administrador inicial
npm run dev               # http://localhost:3000
```

Antes de mexer no código:

```bash
npm test        # 109 testes — unidade e integração
npm run lint
npm run typecheck
```

Detalhes, scripts de manutenção e checklist de produção em **[COMO-RODAR.md](COMO-RODAR.md)**.

---

## Como o sistema é construído

- **Next.js 15** (App Router, React Server Components, Server Actions) e **TypeScript** estrito.
- **PostgreSQL 18** com **Drizzle ORM**; migrações versionadas em `src/db/migrations/`.
- Sessão própria em JWT assinado (`jose`) e senhas em **Argon2id**.
- **Auditoria por gatilho PL/pgSQL**: toda alteração é gravada por `fn_audit_log_change()` num journal somente-inclusão, com valores antes e depois. Não é o programa que registra — é o banco.
- **Nada é apagado**: `fn_guard_no_hard_delete()` recusa `DELETE` nas tabelas de domínio. O que sai de uso é desativado e restaurável.
- **Multi-organização** por coluna, com toda consulta filtrada por `organizationId`.

### Princípios que não se negociam

1. Nenhum registro é excluído fisicamente.
2. Nenhuma alteração passa sem trilha de auditoria.
3. Nenhuma lista de classificação é fixa no código — todas se cadastram.
4. Nenhuma consulta escapa do filtro de organização e de abrangência.

Os quatro têm teste automatizado que os prova ([15](docs/15-testes.md)).

---

## Estrutura do repositório

```
src/
  app/(app)/       telas autenticadas
  app/api/         rotas HTTP (scan, relatórios, cron, mídia, API v1)
  components/      componentes de UI
  conteudo/manual/ fonte única do manual do usuário
  config/          registro dos cadastros genéricos de configuração
  db/              esquema, migrações, gatilhos e seeds
  lib/             sessão, RBAC, guardas, utilidades
  modules/         regras de negócio por assunto
  reports/         registro dos relatórios
docs/              documentação técnica + manual gerado
scripts/           utilitários (gerador do manual)
mcp/               servidores MCP para uso com IA
mobile/            aplicativo de campo
```

---

© Lidera Tecnologia e Gestão. Repositório privado.
