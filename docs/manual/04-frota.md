# 4. Frota

> Veículos, saída e retorno, avaliação do condutor, abastecimento, pneus, seguro, peças e multas.

- [Cadastrar o veículo](#cadastro)
- [Saída do veículo](#saida)
- [Retorno e avaliação do condutor](#retorno)
- [Abastecimentos e consumo](#abastecimento)
- [Manutenção, peças, pneus, seguro, multas e documentos](#manutencao-veiculo)
- [Custo total do veículo](#custos)

---

<a id="cadastro"></a>

## Cadastrar o veículo

Em **Patrimônio › Frota › Novo**. O veículo é um bem patrimonial como qualquer outro: tem **número de patrimônio**, entra na conta contábil, deprecia e é corrigido pelos índices — a tabela FIPE, quando escolhida.

| Grupo | Campos |
|---|---|
| Identificação | Placa, etiqueta de patrimônio, Renavam, chassi, marca, modelo, ano de fabricação e do modelo, cor |
| Operação | Combustível, categoria, hodômetro atual, situação, se pode ser emprestado, categoria de CNH exigida |
| Consumo | Capacidade do tanque e consumo de referência (km/l) — base para comparar o consumo real |
| Documentos | Vencimento do CRLV e do seguro |
| Unidade | A filial dona do veículo — é o que permite dar a um grupo o controle da frota de uma filial só |
| Contábeis | Conta, data e valor de compra, valor justo, vida útil, valor residual |

<a id="saida"></a>

## Saída do veículo

**Operação › Saída de veículo** registra a retirada. O sistema copia a CNH do condutor no momento da saída, para que o registro continue verdadeiro mesmo que a habilitação mude depois.

1. Escolha o veículo e o condutor.
2. Informe o **hodômetro de saída** — o sistema não aceita valor menor que o último conhecido.
3. Preencha origem, destino e o motivo da viagem.
4. Se quiser, registre nível do tanque, número de passageiros, previsão de retorno, observações e foto do veículo.

> **Atenção —** Um veículo só pode ter **uma viagem aberta por vez**. Enquanto não houver retorno, ele não sai de novo — a regra é garantida pelo próprio banco, não só pela tela.

<a id="retorno"></a>

## Retorno e avaliação do condutor

**Operação › Retorno de veículo** fecha a viagem. Informe o hodômetro de retorno, o destino realmente cumprido, o nível do tanque, avarias notadas e observações. A quilometragem rodada sai da diferença entre os dois hodômetros e o hodômetro do veículo é atualizado.

No mesmo momento entra a **avaliação do condutor**: uma nota e um comentário sobre a condução, a devolução e o estado em que o veículo voltou. Em **Frota › Condutores** as notas viram um quadro de desempenho por pessoa — média, número de viagens, quilometragem rodada e ocorrências.

<a id="abastecimento"></a>

## Abastecimentos e consumo

Cada abastecimento registra hodômetro, litros, preço por litro e posto; o total é calculado. Com dois abastecimentos o sistema já calcula o **consumo real em km/l** e compara com o consumo de referência do veículo.

> **Nota —** Consumo muito abaixo do esperado costuma indicar problema mecânico, pneu murcho ou abastecimento não lançado. Vale investigar.

<a id="manutencao-veiculo"></a>

## Manutenção, peças, pneus, seguro, multas e documentos

A ficha do veículo se divide em abas, cada uma com o seu histórico completo:

| Aba | O que se registra |
|---|---|
| Viagens | Todas as saídas e retornos, com quilometragem, motivo e avaliação |
| Abastecimentos | Litros, preço, posto e consumo apurado |
| Manutenção | Ordens preventivas e corretivas, oficina, custo e situação |
| Peças e óleo | Descrição, código, marca, quantidade, custo, fornecedor, garantia e **a próxima troca** (por data ou por quilometragem) |
| Pneus | Posição no veículo, marca, medida, série, sulco, custo, instalação e remoção, vida útil em km |
| Seguro | Seguradora, apólice, corretor, vigência, prêmio, franquia, coberturas e telefone da assistência |
| Multas | Auto de infração, data, local, valor, pontos, vencimento, pagamento e indicação do condutor |
| Documentos | CRLV, licenciamento, laudos — número, validade, valor e arquivo |

Peças e pneus com próxima troca marcada aparecem como **trocas pendentes** no painel da frota assim que a data chega ou a quilometragem se aproxima.

<a id="custos"></a>

## Custo total do veículo

O painel de cada veículo soma tudo o que ele consumiu — combustível, manutenção, peças, pneus, seguro e multas — e mostra o custo por quilômetro rodado. É o número que responde se vale a pena manter o veículo na frota.

---

← [Bens móveis](03-bens-moveis.md) · [Índice](README.md) · [Imóveis, licenças, rede e kits](05-imoveis-licencas-kits.md) →

*Capítulo 4 de 14 — Manual do SIGPAT*
