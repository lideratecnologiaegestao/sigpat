# 3. Bens móveis

> Cadastro, etiquetas, cadastro em lote, importação e a ficha do bem.

- [Cadastrar um bem](#cadastrar)
- [Cadastro em lote e importação](#lote)
- [Etiquetas, QR e código de barras](#etiquetas)
- [A ficha do bem](#ficha)
- [Escolher um bem nas telas de operação](#escolher-bem)
- [Desativar e restaurar](#desativar)

---

<a id="cadastrar"></a>

## Cadastrar um bem

Em **Patrimônio › Bens móveis**, clique em **Novo**. Só dois campos são obrigatórios: a **etiqueta** (o número de patrimônio, único na organização) e o **nome**.

| Campo | Para que serve |
|---|---|
| Etiqueta | Número de patrimônio. É por ele que o bem é procurado, escaneado e conferido. |
| Nome | Como as pessoas chamam o bem. |
| Modelo / Fabricante | Puxam categoria e dados de fábrica; o modelo pode exigir número de série. |
| Número de série | Identificador do fabricante. |
| Status | Disponível, Em uso, Manutenção, Baixado — conforme os status cadastrados. |
| Local | Onde o bem está fisicamente (sala, prateleira). |
| Departamento | A área responsável por ele. |
| Compra | Fornecedor, nota fiscal, data e valor de aquisição, fim da garantia. |
| Contábeis | Conta, vida útil, valor residual e início da depreciação — aparecem só com o módulo contábil ligado. |

> **Nota —** Deixando local e departamento em branco, o bem entra na filial e no departamento do cabeçalho. É o caso normal do dia a dia.

<a id="lote"></a>

## Cadastro em lote e importação

- **Bens móveis › Lote** — cadastra vários itens iguais de uma vez (dez cadeiras, vinte carteiras), gerando as etiquetas em sequência.
- **Administração › Importar** — sobe uma planilha (CSV ou XLSX), mostra a correspondência entre as colunas da planilha e os campos do sistema, exibe uma prévia e só grava depois da sua conferência.

> **Atenção —** Antes de importar em massa, importe cinco linhas e confira o resultado. Corrigir a planilha é muito mais barato do que corrigir mil registros.

<a id="etiquetas"></a>

## Etiquetas, QR e código de barras

A ficha de cada bem tem **Etiqueta**: uma folha pronta para impressão com QR Code e código de barras. Lida pelo celular em **Operação › Escanear**, ela abre a ficha do bem na hora.

O uso do leitor de câmera exige que o sistema esteja publicado em HTTPS — os navegadores só liberam a câmera em conexão segura.

<a id="ficha"></a>

## A ficha do bem

A ficha reúne, em um só lugar, tudo o que aconteceu com o bem: dados de cadastro, quem está com ele, histórico de empréstimos e devoluções, movimentações, ordens de manutenção, componentes instalados, acessórios entregues, arquivos anexados e a trilha de auditoria daquele registro.

Nela também ficam as ações: editar, entregar, receber de volta, mandar para manutenção, transferir de local e desativar.

<a id="escolher-bem"></a>

## Escolher um bem nas telas de operação

Onde é preciso apontar um bem — abrir manutenção, cadastrar um plano periódico, instalar um componente —, o campo funciona sempre do mesmo jeito:

- **Digite o número de patrimônio** e tecle Enter. É o caminho de quem está com o bem na mão.
- **Buscar** abre uma janela com busca por nome, número de série, categoria, local e situação.

> **Nota —** A busca começa pelos bens da **unidade que aparece no cabeçalho** — quem trabalha em uma filial procura o bem dela. Marque *procurar em toda a minha área* para ampliar.

<a id="desativar"></a>

## Desativar e restaurar

Bem quebrado, vendido ou doado não é apagado: é **desativado**. Ele sai das listas, continua em **Administração › Desativados** e pode ser restaurado a qualquer momento, com todo o histórico intacto.

> **Importante —** O banco de dados recusa exclusão física de registro. Nem o administrador consegue apagar o histórico — é assim de propósito.

---

← [Estrutura da organização](02-estrutura.md) · [Índice](README.md) · [Frota](04-frota.md) →

*Capítulo 3 de 13 — Manual do SIGPAT*
