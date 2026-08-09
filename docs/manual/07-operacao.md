# 7. Operação do dia a dia

> Empréstimos, agenda, movimentações, manutenção, solicitações, terminal e inventário.

- [Empréstimos (entrega e devolução)](#emprestimos)
- [Agenda e reservas](#agenda)
- [Movimentações](#movimentacoes)
- [Manutenção](#manutencao)
- [Solicitações](#solicitacoes)
- [Terminal e escanear](#terminal-scan)
- [Inventário](#inventario)

---

<a id="emprestimos"></a>

## Empréstimos (entrega e devolução)

**Operação › Empréstimos** registra a entrega de um bem a uma pessoa e a devolução. Na entrega informa-se o responsável, a data prevista de devolução e observações; na devolução, o estado em que o bem voltou.

Se a categoria do bem exigir **termo de responsabilidade**, o sistema gera o termo em PDF e o envia para aceite. O termo aceito fica guardado com data, hora e IP de quem assinou.

Empréstimos vencidos aparecem na central de alertas e podem gerar aviso por e-mail, se a rotina de alertas estiver configurada.

<a id="agenda"></a>

## Agenda e reservas

**Operação › Agenda** reserva um bem, um kit, um acessório ou uma sala para um período. Serve ao caso clássico da igreja e da escola: o kit de som do culto de domingo, o projetor da aula de terça, o salão para o evento do mês.

| Situação | O que significa |
|---|---|
| Solicitada | Pedido feito, aguardando confirmação |
| Fila | O período já estava ocupado; a reserva espera a vaga |
| Confirmada | Aprovada — o período está garantido |
| Em uso | O item foi retirado |
| Concluída | Devolvido, período encerrado |
| Cancelada / Recusada | Não vai acontecer; o período volta a ficar livre |

Ao cancelar ou concluir uma reserva, a primeira da fila daquele item é promovida automaticamente para solicitada.

> **Nota —** Quem estava na fila **recebe um aviso** assim que a reserva é promovida — a notificação aparece no sino do topo, com o item e o horário.

<a id="movimentacoes"></a>

## Movimentações

**Operação › Movimentações** é o livro de entradas, saídas, transferências e baixas. Toda transferência entre locais ou departamentos passa por aqui e fica registrada com origem, destino, data e responsável.

<a id="manutencao"></a>

## Manutenção

Abra uma ordem em **Operação › Manutenção › Nova**: tipo (preventiva, corretiva, garantia), bem ou veículo, fornecedor/oficina, datas de início e conclusão, custo e descrição do serviço.

Em **Manutenção › Preventiva** ficam os planos recorrentes — a revisão dos 10.000 km, a limpeza semestral do ar-condicionado. O sistema avisa quando a data ou a quilometragem chega.

<a id="solicitacoes"></a>

## Solicitações

Em **Operação › Solicitações** qualquer pessoa pede um item, informando quantidade e motivo. Quem tem permissão aprova ou recusa, e o pedido aprovado vira entrega ou compra.

<a id="terminal-scan"></a>

## Terminal e escanear

- **Terminal** — tela de balcão: digita-se ou lê-se a etiqueta e a entrega/devolução é feita em sequência, sem sair da tela. Feito para o almoxarife atendendo fila.
- **Escanear** — usa a câmera do celular para ler QR Code ou código de barras e abrir a ficha do bem. Requer HTTPS.

<a id="inventario"></a>

## Inventário

O inventário é a conferência física do patrimônio. Em **Operação › Inventário** abre-se uma **sessão de contagem** delimitando o que será conferido (uma filial, um local, uma categoria).

1. Crie a sessão e defina o recorte a conferir.
2. Em campo, pelo celular, leia as etiquetas — cada leitura marca o bem como encontrado.
3. Acompanhe o andamento: encontrados, pendentes e itens achados fora do lugar.
4. Ao encerrar, o sistema apresenta as divergências para conciliação.

> **Nota —** Divergência não é erro de quem contou: é informação. O relatório final mostra o que não foi encontrado e o que apareceu em local diferente do cadastrado.

---

← [Estoque](06-estoque.md) · [Índice](README.md) · [Pessoas](08-pessoas.md) →

*Capítulo 7 de 13 — Manual do SIGPAT*
