# 10. Relatórios e auditoria

> Catálogo de relatórios, construtor, analytics, trilha de auditoria e alertas.

- [Catálogo de relatórios](#catalogo)
- [Indicadores no painel](#painel-indicadores)
- [Trilha de auditoria](#auditoria)
- [Alertas e notificações](#alertas)

---

<a id="catalogo"></a>

## Catálogo de relatórios

**Relatórios** traz relatórios prontos, todos exportáveis em **CSV**, **XLSX** e **PDF** (impressão):

| Relatório | Responde |
|---|---|
| Inventário geral | Todos os bens com status e localização |
| Ativos por pessoa | O que cada pessoa tem sob guarda |
| Empréstimos por pessoa | O que está emprestado, desde quando e até quando |
| Almoxarifado — estoque baixo | O que está no mínimo ou abaixo dele |
| Licenças — conformidade | Assentos usados contra comprados e vencimentos |
| Manutenções | Ordens, situação e custos |
| Auditoria | Os últimos eventos da trilha |

Precisa de um recorte que não está na lista? **Relatórios › Construtor** monta o seu: escolha as colunas, os filtros e a ordenação, e exporte.

<a id="painel-indicadores"></a>

## Indicadores no painel

Os gráficos deixaram de ter tela própria: viraram **cartões do painel**, onde cada pessoa escolhe se quer vê-los. Bens por categoria, bens por situação, movimentações por mês e valores estão em **Painel › Personalizar**.

<a id="auditoria"></a>

## Trilha de auditoria

Toda criação, alteração e desativação é registrada por gatilhos no banco de dados — não pelo programa. O registro guarda a tabela, o registro afetado, a ação, o autor, a data, o IP e os valores **antes e depois**.

A trilha fica em **Administração › Auditoria**, e exige permissão própria — enxergar um bem não dá direito de ver quem mexeu nele, de qual endereço e a que horas. Ela respeita a sua área de atuação: você vê os eventos dos registros que alcança, e não os das outras filiais.

A tela filtra por ação, assunto, pessoa e período, e cada evento tem um **detalhe** que mostra o valor antes e depois de cada campo alterado.

> **Importante —** A trilha guarda **dados pessoais**. Documento, RG, e-mail, telefone e habilitação aparecem mascarados; senhas, segredos de duas etapas e assinaturas nunca são exibidos. E **a sua consulta é registrada**, com data, hora e endereço de origem — quem olha também fica olhado. É o que a LGPD pede de quem guarda dado de terceiro.

> **Importante —** A trilha é somente-inclusão: não existe tela, permissão ou comando que altere ou apague um evento já gravado.

<a id="alertas"></a>

## Alertas e notificações

A **central de alertas** reúne o que precisa de atenção: garantia vencendo, empréstimo atrasado, estoque no mínimo, manutenção preventiva na data, CRLV e seguro vencendo, CNH vencida, trocas de peça e pneu pendentes.

Com o envio de e-mail configurado, a rotina diária manda esses avisos para os responsáveis. Ver **Configurações › Rotinas & Integrações**.

---

← [Contabilidade do patrimônio](09-contabilidade.md) · [Índice](README.md) · [Usuários, grupos e acesso](11-acessos.md) →

*Capítulo 10 de 14 — Manual do SIGPAT*
