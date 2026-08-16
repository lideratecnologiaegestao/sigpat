# 03 — Módulos & Telas

> Inventário das telas em operação. Cada linha é uma rota real em `src/app/`.
> O passo a passo de uso está no [manual](manual/README.md).

O menu é montado por `NAV_GROUPS` em `src/components/nav-items.tsx`; `gruposVisiveis(flags)`
esconde as seções de módulos desligados.

## Autenticação

| Rota | Tela |
|------|------|
| `/login` | Entrada com e-mail ou usuário |
| `/esqueci` · `/redefinir` | Recuperação de senha por e-mail, com token de validade curta |
| `/termos/[id]` | Aceite público do termo de responsabilidade |
| `/captura/[token]` | Captura de foto pelo celular, aberta por QR |

## Início

| Rota | Tela |
|------|------|
| `/dashboard` | **Painel** montado por cartões, com o padrão derivado das permissões de quem entra |
| `/dashboard/personalizar` | Incluir, remover, reordenar cartões e criar atalhos — preferência de cada usuário |
| `/analytics` | Redirecionamento para `/dashboard`; os gráficos viraram cartões |

## Patrimônio

| Rota | Tela |
|------|------|
| `/ativos` | Lista com busca, filtros e paginação |
| `/ativos/novo` · `/ativos/[id]/editar` | Cadastro e edição — herdam filial e departamento do contexto |
| `/ativos/[id]` | Ficha: dados, guarda atual, histórico, manutenção, componentes, anexos, auditoria |
| `/ativos/[id]/etiqueta` | Folha de impressão com QR Code e código de barras |
| `/ativos/etiquetas` | Folha A4 com dezenas de etiquetas por vez: de bens cadastrados, ou **bloco em branco** com números ainda livres para numerar em campo |
| `/ativos/campo` | Cadastro pelo celular, de pé: filial, departamento e faixa de tombamento escolhidos uma vez; lê a etiqueta colada, fotografa e segue; fila offline no aparelho |
| `GET /api/tombos/faixa` | Próximo número livre de um bloco de tombamento (`prefixo`, `de`, `ate`, `digitos`) |
| `/config/numeracao` | Grade de faixas de tombamento por unidade — a sequência única de uma rede, fatiada por filial |
| `/ativos/lote` | Cadastro de vários itens iguais, com etiquetas em sequência |
| `/ativos/importar` | Importação dedicada de bens |
| `/frota` · `/frota/novo` · `/frota/[id]/editar` | Veículos |
| `/frota/[id]` | Ficha em 8 abas (`?aba=`): viagens, abastecimentos, manutenção, peças, pneus, seguro, multas, documentos |
| `/frota/condutores` | Desempenho por condutor a partir das avaliações |
| `/imoveis` · `/imoveis/novo` · `/imoveis/[id]` · `/imoveis/[id]/editar` | Bens imóveis |
| `/licencas` · `/licencas/novo` · `/licencas/[id]` · `/licencas/[id]/editar` | Licenças e assentos |
| `/kits` · `/kits/[id]` | Conjuntos que saem juntos |

## Estoque

| Rota | Tela |
|------|------|
| `/almoxarifado` · `/almoxarifado/novo` · `/almoxarifado/[id]` | Consumíveis por quantidade, com estoque mínimo |
| `/acessorios` · `/acessorios/[id]` | Itens entregues sem etiqueta individual |
| `/componentes` · `/componentes/[id]` | Peças instaladas dentro de bens |

## Operação

| Rota | Tela |
|------|------|
| `/agenda` · `/agenda/nova` · `/agenda/[id]` | Reservas de bem, kit, acessório ou sala, com fila |
| `/emprestimos` · `/emprestimos/novo` · `/emprestimos/devolucao` | Entrega e devolução, com termo quando a categoria exige |
| `/frota/saida` · `/frota/retorno` | Saída e retorno de veículo, com avaliação do condutor |
| `/inventario` · `/inventario/[id]` · `/inventario/[id]/campo` | Sessões de contagem; a tela de campo é para o celular |
| `/movimentacoes` | Entradas, saídas, transferências e baixas |
| `/manutencao` · `/manutencao/nova` · `/manutencao/[id]` | Ordens corretivas e preventivas; o bem é escolhido por código ou pelo modal de busca |
| `/manutencao/preventiva` | Planos periódicos de todos os bens numa lista só |
| `/solicitacoes` | Pedidos de itens com aprovação |
| `/terminal` | Balcão: etiqueta digitada ou lida, entrega em sequência |
| `/scan` | Leitura por câmera (exige HTTPS) |

## Pessoas

| Rota | Tela |
|------|------|
| `/pessoas` · `/pessoas/novo` · `/pessoas/[id]` · `/pessoas/[id]/editar` | Cadastro com tipo cadastrável e dados de habilitação |

## Contabilidade *(só com o módulo ligado)*

| Rota | Tela |
|------|------|
| `/contabil` | Painel: posição do imobilizado e pendências |
| `/contabil/plano` | Plano de contas da natureza jurídica da entidade |
| `/contabil/indices` | IPCA, IGP-M, INCC, INPC, FIPE e os percentuais por competência |
| `/contabil/fechamento` | Apuração do mês: depreciação e correção |
| `/contabil/relatorio` | Posição por conta, grupo, filial ou departamento — mensal a anual |
| `/contabil/prestacao` | Prestação de contas do período |

## Relatórios

| Rota | Tela |
|------|------|
| `/relatorios` | Catálogo: inventário geral, ativos por pessoa, empréstimos, estoque baixo, licenças, manutenções, auditoria |
| `/relatorios/[key]` | Execução com filtros e exportação CSV/XLSX/PDF |
| `/relatorios/construtor` | Relatório montado pelo usuário |
| `/notificacoes` · `/alertas` | Avisos e central de pendências |

## Administração

| Rota | Tela |
|------|------|
| `/config` | Índice das configurações |
| `/config/[resource]` (+ `/novo`, `/[id]/editar`) | Cadastros genéricos: locais, departamentos, categorias, fabricantes, fornecedores, status, modelos, depreciações, campos personalizados, webhooks |
| `/config/organizacoes` · `/novo` | Entidades da instalação |
| `/config/usuarios` · `/novo` | Quem entra no sistema |
| `/config/papeis` · `/config/papeis/[id]` | Grupos: matriz de permissões **e** áreas de atuação |
| `/config/seguranca` | Da própria conta: verificação em duas etapas e códigos de recuperação |
| `/config/tipos` | Listas cadastráveis (18 domínios) |
| `/config/menu` | Nomes dos itens e seções do menu, no vocabulário da entidade |
| `/config/catalogo` | Instalação do catálogo padrão |
| `/config/preferencias` | Módulos opcionais e comportamento geral |
| `/config/identidade` | Logotipo e cor da entidade |
| `/config/termos` · `/config/termos/[key]` · `/config/termo` | Modelos de termo de responsabilidade |
| `/config/backups` | Geração e listagem de cópias |
| `/config/rotinas` | Rotinas automáticas e integrações |
| `/config/sso` | Login corporativo e diretórios |
| `/rfid` · `/rfid/dispositivos` | Leitores fixos e portais |
| `/importar` | Importação de planilha com mapeamento e prévia |
| `/auditoria` | Trilha com filtros; exige `audit:view` e registra a própria consulta |
| `/auditoria/[id]` | Evento em detalhe: campo a campo, antes e depois, com dado pessoal mascarado |
| `/lixeira` | Desativados, com restauração |

## Ajuda

| Rota | Tela |
|------|------|
| `/manual` | Índice do manual do usuário |
| `/manual/[slug]` | Capítulo, com índice lateral e navegação entre capítulos |

Conteúdo em `src/conteudo/manual/` — a mesma fonte que gera `docs/manual/*.md`.

## Rotas HTTP

`/api/scan`, `/api/inventario/count`, `/api/relatorios/[key]`, `/api/termos/[id]/pdf`,
`/api/branding/[tipo]`, `/api/media/[...path]`, `/api/backups/[nome]`, `/api/captura`,
`/api/buscar/bens` (alimenta o modal "Buscar", sempre dentro da abrangência),
`/api/cron/run` e a API pública `v1`: `/api/v1/assets`, `/api/v1/summary`,
`/api/v1/reports/[key]`, `/api/v1/scan/batch`, `/api/v1/tags/[code]/resolve`.
