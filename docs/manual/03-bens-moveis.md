# 3. Bens móveis

> Cadastro, etiquetas, folha de etiquetas, cadastro em campo, lote, importação e a ficha do bem.

- [Cadastrar um bem](#cadastrar)
- [Cadastro em lote e importação](#lote)
- [Etiquetas, QR e código de barras](#etiquetas)
- [Folha de etiquetas para inventariar o acervo](#folha-etiquetas)
- [Cadastro em campo, pelo celular](#campo)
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

No lote, o **local** e o **departamento** escolhidos valem para todas as unidades criadas — não é preciso ajustar uma a uma depois.

Quem já imprimiu as etiquetas pensa em **faixa**, não em quantidade. Marcando **Usar um prefixo próprio**, preencha *Começar em* e *Terminar em*: a quantidade se ajusta sozinha e uma prévia mostra exatamente que números vão sair — por exemplo, `CAD-0001` até `CAD-0100`, 100 unidades — antes de gravar.

> **Atenção —** Se a faixa pedida invadir uma série já usada, o cadastro é recusado dizendo quantos números estão ocupados e qual é o primeiro deles. Tombo nunca é reaproveitado, nem de bem desativado.

> **Atenção —** Antes de importar em massa, importe cinco linhas e confira o resultado. Corrigir a planilha é muito mais barato do que corrigir mil registros.

<a id="etiquetas"></a>

## Etiquetas, QR e código de barras

A ficha de cada bem tem **Etiqueta**: uma folha pronta para impressão com QR Code e código de barras. Lida pelo celular em **Operação › Escanear**, ela abre a ficha do bem na hora.

O uso do leitor de câmera exige que o sistema esteja publicado em HTTPS — os navegadores só liberam a câmera em conexão segura.

<a id="folha-etiquetas"></a>

## Folha de etiquetas para inventariar o acervo

A etiqueta individual serve para repor uma que descolou. Para numerar um acervo inteiro ela é inviável — três mil bens seriam três mil impressões. Em **Bens móveis › Etiquetas** saem dezenas por folha A4, na ordem do tombo, prontas para destacar e colar numa passada só.

- Escolha a **faixa de tombo** (do... até...), o **local**, a **categoria** e o **formato da folha**, e clique em **Montar folha**.
- Formatos disponíveis: 24, 33 e 40 por folha (etiquetas adesivas comuns) e 10 por folha para bens grandes.
- Cada etiqueta traz o nome da entidade, o número de tombamento e o nome do bem, com o QR apontando para a consulta pública da ficha.

> **Atenção —** Imprima em blocos de algumas centenas. Acima de 500 etiquetas o navegador engasga e a folha sai torta — o sistema avisa quando o filtro passa disso.

> **Nota —** Papel comum descola em área úmida. Para cozinha, banheiro e área externa, use etiqueta de vinil.

<a id="campo"></a>

## Cadastro em campo, pelo celular

**Bens móveis › Cadastro em campo** é a tela de quem está de pé, no meio do salão, com o celular numa mão. Ela existe para a passada única: a etiqueta já está colada, e agora se descreve o que está na frente.

- **Ler** abre a câmera e lê o QR da etiqueta já colada — ou digite o número, se preferir.
- **O que é** sugere os nomes que a entidade já usa, para o mesmo bem não entrar com cinco grafias diferentes.
- **Tirar foto** usa a câmera do aparelho; a imagem entra junto com o cadastro.
- Série, valor e observações ficam em **Mais detalhes** — em campo quase nunca são preenchidos.
- **Salvar e ir para o próximo** grava e devolve o foco para a leitura, sem sair da tela. Categoria e modelo continuam escolhidos: numa sala inteira de cadeiras, repetir a escolha a cada item seria trabalho inventado.

Duas escolhas se fazem **uma vez** e valem para a sessão inteira — sem elas, cada item exigiria repetir a mesma informação, que é o jeito mais garantido de errar depois do quinquagésimo bem:

| Escolha | O que faz |
|---|---|
| Onde os bens entram | Filial e departamento. Tudo o que for cadastrado na sessão entra ali. Em branco, cai na unidade do cabeçalho. |
| Faixa de tombamento | O bloco de etiquetas já impresso — prefixo, de, até. O número seguinte entra sozinho a cada bem, e você não digita tombo nenhum. |

> **Nota —** A faixa pula os números já usados e avisa quantos ainda restam no bloco. Quando acaba, diz para imprimir a próxima faixa em vez de repetir um tombo. Bem desativado continua ocupando o número dele.

> **Nota —** A filial, o departamento e a faixa ficam guardados no aparelho: fechando e voltando, o trabalho continua na mesma sala e no mesmo bloco. Você só escolhe outra filial se quiser mudar — nunca é possível cadastrar para fora da sua área de atuação.

> **Atenção —** Depósito e salão costumam não ter sinal. Sem rede, os cadastros ficam guardados no próprio aparelho e um aviso mostra quantos esperam envio — ao voltar a conexão, clique em **Enviar agora**. Não feche o navegador antes disso.

> **Nota —** Etiqueta repetida é recusada dizendo **qual** bem já usa aquele número — é o erro mais provável quando duas pessoas cadastram na mesma sala.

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
