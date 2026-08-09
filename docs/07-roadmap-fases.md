# 07 — Roadmap e situação

> O plano original previa quatro fases. As três primeiras estão entregues, com desvios
> registrados abaixo. Esta página é o retrato do que existe — não do que se pretendia.

## Fase 1 — Núcleo · **entregue**

Sessão própria em JWT (`jose`) com Argon2id, RBAC por papéis e permissões, multi-organização,
**auditoria por gatilho** e **soft-delete universal** desde o primeiro dia, lixeira lógica,
cadastros base, bens móveis com ficha e ciclo completo, movimentações, termos de
responsabilidade, etiquetas QR e código de barras, dashboard e trilha de auditoria.

*Desvio:* o plano previa Auth.js com 2FA e Redis. A sessão foi implementada sob medida (cookie
`sigpat_session` assinado) e não há Redis — o volume não justifica o componente a mais.
**2FA não foi implementado.**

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

## Lacunas conhecidas

Registradas aqui porque negá-las custa mais caro do que admiti-las.

| Lacuna | Efeito |
|--------|--------|
| **Sem testes automatizados** | Toda verificação é manual. É a maior dívida do projeto. |
| Fila de reservas avança sem avisar | Quem estava esperando não é notificado da promoção |
| Acessórios de kit não baixam estoque | O empréstimo do kit não desconta os acessórios |
| E-mail único global | A mesma pessoa não pode ter conta em duas organizações |
| Webhooks sem proteção contra SSRF | Endereço de destino não é validado |
| 2FA não implementado | Previsto na Fase 1, não entregue |
| Acessibilidade sem auditoria automática | O design segue WCAG 2.2 AA; não há verificação por ferramenta |

## Próximos passos sugeridos

1. Testes automatizados dos fluxos críticos: empréstimo, viagem, fechamento contábil e abrangência.
2. Notificação na promoção da fila de reservas.
3. Validação de destino nos webhooks.
4. 2FA para os perfis administrativos.
5. Auditoria de acessibilidade com ferramenta.
