# 13 — Frota

> A versão para quem opera está no [manual](manual/04-frota.md).

## O veículo é um bem patrimonial

`vehicles` tem `assetTag` (número de patrimônio), conta contábil, valor de aquisição, vida útil e
valor residual — e entra no fechamento contábil como qualquer outro bem, tipicamente corrigido
pela FIPE. Tem também `locationId`, que é o que permite dar a um grupo a frota de **uma** filial.

> `locationId` existia na tabela e a condição de escopo já o usava, mas o formulário não o
> oferecia — na prática a frota não era recortável. O campo foi acrescentado ao tipo, ao
> formulário e à ação.

## Viagem: saída e retorno na mesma linha

`vehicleTrips` guarda a viagem inteira em um registro só. Não são duas tabelas nem dois eventos:
é o mesmo objeto, preenchido em dois momentos.

| Momento | Campos |
|---------|--------|
| Saída | `saidaEm`, `odometroSaida`, `origem`, `destino`, `motivo`, `passageiros`, `nivelTanqueSaida`, `previsaoRetorno`, `observacaoSaida`, `fotoSaidaUrl` |
| Retorno | `retornoEm`, `odometroRetorno`, `destinoReal`, `nivelTanqueRetorno`, `avarias`, `observacaoRetorno`, `fotoRetornoUrl` |
| Avaliação | `avaliacaoNota`, `avaliacaoObservacao` |

### Uma viagem aberta por veículo

Garantido por índice único **parcial**:

```sql
create unique index vehicle_trips_uma_aberta_uq on vehicle_trips (vehicle_id)
 where retorno_em is null and deleted_at is null and status = 'em_andamento';
```

A regra fica no banco de propósito: duas telas abertas ao mesmo tempo não conseguem burlá-la.

### CNH copiada no ato

`condutorNome`, `condutorCnh` e `condutorCnhCategoria` são **copiados** da pessoa no momento da
saída. Se a habilitação mudar ou vencer depois, o registro continua dizendo a verdade sobre
aquele dia. A categoria exigida pelo veículo (`cnhCategoriaExigida`) é conferida na saída.

### Hodômetro

O valor de saída não pode ser menor que o último conhecido; o de retorno não pode ser menor que o
de saída. No retorno, `vehicles.odometer` é atualizado. Abastecimento com hodômetro maior também
atualiza.

## Tabelas do módulo

| Tabela | Guarda |
|--------|--------|
| `vehicleTrips` | Viagens completas, com avaliação do condutor |
| `vehicleFuelings` | Hodômetro, litros, preço, total, posto |
| `vehicleTires` | Posição, marca, medida, série, sulco, custo, instalação/remoção, vida útil em km |
| `vehicleInsurances` | Seguradora, apólice, corretor, vigência, prêmio, franquia, coberturas |
| `vehicleParts` | Peça ou óleo: código, quantidade, custo, fornecedor, garantia e **próxima troca** |
| `vehicleFines` | Auto de infração, valor, pontos, vencimento, pagamento, indicação de condutor |
| `vehicleDocs` | CRLV, licenciamento, laudos — número, validade, valor, arquivo |

## Funções

| Função | Faz |
|--------|-----|
| `registrarSaida` / `registrarRetorno` / `cancelarViagem` | Ciclo da viagem |
| `consumoDoVeiculo` | km/l real entre abastecimentos, comparado ao `consumoReferencia` |
| `custoTotalDoVeiculo` | Combustível + manutenção + peças + pneus + seguro + multas, e o custo por km |
| `desempenhoCondutores` | Média das avaliações, viagens, km rodados e ocorrências por pessoa |
| `trocasPendentes` | Peças e pneus vencidos por data ou por quilometragem |
| `resumoFrota` | Painel: veículos, viagens abertas, pendências, vencimentos |

`POSICOES_PNEU` descreve as posições possíveis conforme a configuração do veículo.

## Notas de implementação

- O enum `veiculoSituacaoEnum` mora em `src/db/schema/enums.ts` para não criar ciclo entre
  `phase3.ts` e `frota.ts`.
- A ficha do veículo (`/frota/[id]`) usa `?aba=` para as oito abas — estado na URL, não em
  componente cliente, para que o link possa ser compartilhado.
