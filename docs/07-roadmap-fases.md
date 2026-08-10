# 07 — Roadmap e situação

> O plano original previa quatro fases. As três primeiras estão entregues, com desvios
> registrados abaixo. Esta página é o retrato do que existe — não do que se pretendia.

## Fase 1 — Núcleo · **entregue**

Sessão própria em JWT (`jose`) com Argon2id, RBAC por papéis e permissões, multi-organização,
**auditoria por gatilho** e **soft-delete universal** desde o primeiro dia, lixeira lógica,
cadastros base, bens móveis com ficha e ciclo completo, movimentações, termos de
responsabilidade, etiquetas QR e código de barras, dashboard e trilha de auditoria.

*Desvio:* o plano previa Auth.js e Redis. A sessão foi implementada sob medida (cookie
`sigpat_session` assinado) e não há Redis — o volume não justifica o componente a mais.
O **2FA** foi entregue depois, por TOTP próprio ([04](04-seguranca-auditoria.md)).

## Fase 2 — Operação · **entregue**

Almoxarifado com estoque mínimo, acessórios, componentes, licenças com assentos e conformidade,
sessões de inventário com tela de campo, manutenção corretiva e preventiva, campos
personalizados, depreciações, catálogo de relatórios com exportação CSV/XLSX/PDF, importação de
planilhas com mapeamento e prévia, solicitações com aprovação, terminal de balcão, leitura por
câmera, central de alertas e envio de e-mail.

## Fase 3 — Patrimônio ampliado · **entregue**

Bens imóveis, kits, construtor de relatórios, webhooks, cadastro de dispositivos RFID e portais,
e o módulo de frota — que cresceu bem além do previsto:

- viagem completa (hodômetro antes e depois, origem, destino, motivo, passageiros, tanque,
  avarias) com **uma viagem aberta por veículo** garantida por índice parcial;
- **avaliação do condutor** a cada retorno, com quadro de desempenho por pessoa;
- abastecimentos com consumo real em km/l;
- pneus por posição, seguro, peças e óleo com próxima troca, multas e documentos;
- custo total e custo por quilômetro rodado.

## Entregas fora do plano original

Vieram de necessidades reais, depois do desenho inicial:

| Entrega | Documento |
|---------|-----------|
| **Contabilidade do patrimônio** — plano de contas por natureza jurídica, índices, depreciação, fechamento, prestação de contas | [12](12-contabilidade.md) |
| **Abrangência de grupos** — recortes por filial, departamento, empresa e categoria, com filiais em profundidade livre | [11](11-controle-de-acesso.md) |
| **Contexto de trabalho** — filial e departamento ativos no cabeçalho, preenchendo os cadastros | [11](11-controle-de-acesso.md) |
| **Listas cadastráveis** — nenhuma classificação fixa no código | [14](14-listas-cadastraveis.md) |
| **Manual do usuário** — na tela e em Markdown, de fonte única | [manual](manual/README.md) |
| **Verificação em duas etapas (TOTP)** com códigos de recuperação | [04](04-seguranca-auditoria.md) |
| **Testes automatizados** — 109 casos, unidade e integração | [15](15-testes.md) |
| Agenda de reservas com fila | [03](03-modulos-e-telas.md) |
| Identidade visual por organização | [03](03-modulos-e-telas.md) |
| Backup e restauração pela interface | [COMO-RODAR](../COMO-RODAR.md) |

## Fase 4 — Inteligência e escala · **parcial**

| Item | Situação |
|------|----------|
| Servidores MCP | Existem em `mcp/`, para uso em desenvolvimento |
| API pública `v1` | Entregue: ativos, resumo, relatórios, resolução de etiqueta, lote de leitura |
| Analytics | Entregue no nível de gráficos; sem previsões |
| SSO corporativo (SAML/LDAP) | Tela de configuração existe; a integração **não** |
| Multi-idioma | Não iniciado — o sistema é em português |
| Portais RFID em escala | Cadastro pronto; operação com hardware não validada |

## Lacunas fechadas

Estavam registradas aqui como dívida e foram resolvidas:

| Lacuna | Como ficou |
|--------|------------|
| Sem testes automatizados | **109 testes**, unidade e integração, com banco isolado — [15](15-testes.md) |
| Fila de reservas avançava em silêncio | A promoção **notifica** quem estava esperando |
| Acessórios de kit não baixavam estoque | O kit consome consumível e entrega acessório; sem saldo, não sai — [manual](manual/06-estoque.md) |
| E-mail único global | Único **por organização**; a entrada pergunta em qual trabalhar |
| Webhooks sem proteção contra SSRF | Destino interno recusado no cadastro **e** no disparo, sem seguir redirecionamento |
| 2FA não implementado | TOTP por usuário, com dez códigos de recuperação |
| ESLint não configurado | `eslint.config.mjs` em *flat config*; `npm run lint` limpo |
| Relatórios sem conferência de permissão | Cada relatório declara a sua; o da trilha exige `audit:view` |
| Trilha de auditoria sem registro de acesso (LGPD) | Consulta e exportação são registradas, e o dado pessoal é mascarado |
| Um grupo por unidade era inevitável numa rede | `user_roles.location_id` passou a estreitar o alcance por usuário |
| Imóvel alugado sem contrato nem alerta | Locador, vigência, valor, dia do vencimento e índice de reajuste, com alerta 60 dias antes |
| Filtros vazavam nomes de fora da área | `assetFormOptions` recorta locais e departamentos pela abrangência |
| Lista ordenada não escala | Campo de bem por código + modal de busca avançada, começando pela unidade do cabeçalho |
| Plano preventivo sem tipo e só em dias | Tipo próprio e intervalo em meses, com vários planos por bem |

## Lacunas conhecidas

Registradas aqui porque negá-las custa mais caro do que admiti-las.

| Lacuna | Efeito |
|--------|--------|
| Sem teste de ponta a ponta | Telas e Server Actions continuam verificadas à mão |
| Acessibilidade sem auditoria automática | O design segue WCAG 2.2 AA; não há verificação por ferramenta |
| Headers de segurança (CSP, HSTS) | Não configurados |
| RLS no PostgreSQL | O isolamento entre organizações depende do filtro na aplicação |
| Anonimização LGPD | Não há rotina; a via coerente com a trilha imutável é anonimizar, não excluir |
| Rate limiting em memória | Numa implantação com várias instâncias, precisa de Redis |

## Próximos passos sugeridos

1. Teste de ponta a ponta (Playwright) dos fluxos de tela.
2. Headers de segurança e auditoria de acessibilidade por ferramenta.
3. RLS como rede de segurança do isolamento entre organizações.
4. Rotina de anonimização para pedidos de titular (LGPD).
