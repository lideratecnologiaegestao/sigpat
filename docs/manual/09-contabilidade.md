# 9. Contabilidade do patrimônio

> Plano de contas, índices, depreciação, fechamento mensal e prestação de contas.

> **Nota —** Capítulo do módulo contábil, que é opcional. Se ele estiver desligado, estas telas não aparecem no menu.

- [Ligar o módulo](#ligar)
- [Plano de contas](#plano)
- [Ligar os bens às contas](#vinculo)
- [Índices econômicos](#indices)
- [Fechamento de competência](#fechamento)
- [Relatórios e prestação de contas](#relatorios-contabeis)

---

<a id="ligar"></a>

## Ligar o módulo

A contabilidade é **opcional**. Quem só quer saber onde estão as coisas não precisa dela. Para ligar, vá em **Configurações › Preferências** e marque o módulo contábil; a seção Contabilidade passa a aparecer no menu e os campos contábeis surgem nos cadastros de bens.

> **Nota —** Desligar o módulo depois não apaga nada: os lançamentos ficam guardados e voltam a aparecer quando o módulo for religado.

<a id="plano"></a>

## Plano de contas

O plano de contas é instalado conforme a **natureza jurídica** da organização, escolhida no cadastro da entidade. Há dois modelos prontos: um para **empresas** e outro para **entidades sem fins lucrativos** (igrejas, institutos, associações), que seguem convenções contábeis diferentes.

Cada conta traz código, nome, grupo, natureza, se é analítica, a taxa anual de depreciação, se deprecia e qual índice a corrige. Exemplo de contas do imobilizado: terrenos, edificações, móveis e utensílios, máquinas e equipamentos, equipamentos de informática, veículos, instrumentos musicais.

Em **Contabilidade › Plano de contas** você revisa e ajusta as contas. Mudar a natureza jurídica da entidade realinha os nomes padrão sem mexer no que você personalizou.

<a id="vinculo"></a>

## Ligar os bens às contas

Um bem chega à conta contábil por dois caminhos: pela **categoria** (todo instrumento musical vai para a conta de instrumentos) ou diretamente no cadastro do bem. A categoria é o caminho recomendado — configura-se uma vez e vale para todos.

O painel contábil lista as **pendências**: bens sem conta, sem valor de aquisição ou sem início de depreciação. É a lista de trabalho antes do primeiro fechamento.

<a id="indices"></a>

## Índices econômicos

Em **Contabilidade › Índices** ficam os índices usados para atualizar valores: IPCA, IGP-M, INCC, INPC e FIPE. Cada um recebe o percentual de cada mês (competência), lançado manualmente ou importado.

O índice aplicado a um bem vem da categoria; se ela não tiver índice, vem da conta contábil. Assim é possível corrigir veículo pela FIPE, imóvel pelo INCC e o restante pelo IPCA — cada tipo de bem pelo índice que faz sentido para ele.

<a id="fechamento"></a>

## Fechamento de competência

**Contabilidade › Fechamento** apura um mês. Para cada bem o sistema calcula a **depreciação linear** do período — a partir do valor de aquisição, da vida útil, do valor residual e da data de início — e a **correção pelo índice**, composta mês a mês.

O resultado guarda dois valores diferentes para o mesmo bem, e a distinção é importante:

| Valor | O que é | Onde usar |
|---|---|---|
| Valor contábil | Custo de aquisição menos a depreciação acumulada | Balanço, prestação de contas, obrigações legais |
| Valor atualizado | O mesmo valor corrigido pelos índices | Gestão, seguro, decisão de renovação, valor de reposição |

> **Importante —** A Lei 11.638/07 proíbe reavaliação espontânea de ativos na escrituração. Por isso a correção pelos índices é **gerencial** e fica separada: ela informa a gestão, não substitui o valor contábil nos livros.

Refazer o fechamento de um mês já apurado é permitido e recalcula os valores — útil quando um índice é publicado depois ou um bem entra com atraso.

<a id="relatorios-contabeis"></a>

## Relatórios e prestação de contas

**Contabilidade › Relatório de valores** apresenta a posição do imobilizado por conta, grupo, filial ou departamento, no período que você escolher: **mensal, bimestral, semestral ou anual**.

**Contabilidade › Prestação de contas** monta o documento para a assembleia, o conselho fiscal ou a diretoria: saldo inicial, aquisições, baixas, depreciação do período e saldo final, com o detalhamento por conta.

> **Nota —** Para entidades sem fins lucrativos, é esse relatório que acompanha a prestação de contas anual aos associados e aos órgãos que exigem comprovação do patrimônio.

---

← [Pessoas](08-pessoas.md) · [Índice](README.md) · [Relatórios e auditoria](10-relatorios.md) →

*Capítulo 9 de 14 — Manual do SIGPAT*
