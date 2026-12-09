# Documentação do SIGPAT

## Para quem usa o sistema

**[Manual do SIGPAT](manual/README.md)** — 13 capítulos, do primeiro acesso à prestação de contas.
Está também dentro do sistema, em **Ajuda › Manual do sistema**. As duas versões saem da mesma
fonte (`src/conteudo/manual/`), regenerada por `npm run docs:manual`.

## Para quem instala

- [COMO-RODAR.md](../COMO-RODAR.md) — instalação, scripts, checklist de produção.
- [.env.example](../.env.example) — variáveis comentadas.

## Para quem desenvolve

| # | Documento | Assunto |
|---|-----------|---------|
| [00](00-visao-produto.md) | Visão do produto | Objetivo, personas, princípios |
| [01](01-arquitetura.md) | Arquitetura & Stack | O que se usa, o que se descartou do plano e por quê |
| [02](02-modelo-dados.md) | Modelo de dados | Entidades, triggers, soft-delete, tabelas novas |
| [03](03-modulos-e-telas.md) | Módulos & telas | Inventário das rotas em operação |
| [04](04-seguranca-auditoria.md) | Segurança & auditoria | O que está implementado e o que falta |
| [05](05-identificacao.md) | QR / código de barras / RFID | Etiquetas e leitura |
| [06](06-inventario-relatorios.md) | Inventário & relatórios | Contagem e exportações |
| [07](07-roadmap-fases.md) | Roadmap e situação | Entregue, fora do plano e lacunas conhecidas |
| [08](08-api-contratos.md) | API & contratos | Rotas existentes e contrato-alvo |
| [09](09-ux-acessibilidade.md) | UX & acessibilidade | WCAG 2.2 AA, design system |
| [10](10-pesquisa-benchmark.md) | Pesquisa & benchmark | Concorrentes e decisões |
| [11](11-controle-de-acesso.md) | Controle de acesso | Permissões, abrangência e contexto |
| [12](12-contabilidade.md) | Contabilidade | Plano de contas, índices, depreciação |
| [13](13-frota.md) | Frota | Viagens, custos e manutenção veicular |
| [14](14-listas-cadastraveis.md) | Listas cadastráveis | Por que não há lista fixa no código |
| [15](15-testes.md) | Testes | O que é coberto e como o banco de teste funciona |
| [16](16-plano-rfid-ti-frota.md) | Plano RFID, ativos de TI e frota | Catálogo, mercado, RFID, roteiro e as frentes paralelas |
| [19](19-campo-embarcacoes-fiscalizacao.md) | Campo: embarcações e fiscalização | Estudo da F7: normas da Marinha, auto de infração, posição, satélite, mapa e modelo com PostGIS |
| [20](20-auditoria-banco-separado.md) | Auditoria em banco separado | Fila local + envio ao `sigpat_auditoria`; o que muda nas leituras; tarefas AUD |

## Diagramas

[Arquitetura](diagramas/arquitetura.md) · [ER](diagramas/er-diagram.md) ·
[Check-out / check-in](diagramas/fluxo-checkout.md) · [Auditoria](diagramas/fluxo-auditoria.md) ·
[Inventário](diagramas/fluxo-inventario.md) · [Estados do ativo](diagramas/estados-ativo.md)

## Regra desta pasta

Documento que contradiz o código está errado — o código é a fonte da verdade. Quando a
implementação divergir do plano, **registre a divergência**, não a esconda. E não edite
`manual/` à mão: é gerado.
