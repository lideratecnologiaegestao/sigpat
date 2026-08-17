# 12. Administração

> Preferências, identidade visual, listas do sistema, termos, backups, rotinas e lixeira.

- [Preferências](#preferencias)
- [Faixa de tombamento por unidade](#numeracao-por-unidade)
- [Identidade visual](#identidade)
- [Segurança da conta](#seguranca)
- [Nomes dos menus](#nomes-menus)
- [Listas do sistema](#listas)
- [Termos de responsabilidade](#termos)
- [Backups](#backups)
- [Rotinas e integrações](#rotinas)
- [Desativados (lixeira)](#lixeira)
- [RFID e SSO](#rfid-sso)

---

<a id="preferencias"></a>

## Preferências

**Configurações › Preferências** define o comportamento geral: exibir ou esconder valores nas listas, confirmação em duas etapas, resumo de pendências por e-mail, módulo contábil e a **numeração dos bens**.

Em **Numeração dos bens** ficam três escolhas, que valem sempre que o sistema gera um tombo sozinho — no cadastro, no lote e na folha de etiquetas:

| Escolha | O que muda |
|---|---|
| Usar prefixo antes do número | Marcado, a etiqueta sai `SIGPAT-0001`. **Desmarcado, sai só o número: `0001`** — é como muita entidade tomba, e nada obriga a usar sigla. |
| Prefixo | A sigla da casa. Fica guardada mesmo com a opção desligada, para quem religar não precisar lembrar qual era. |
| Dígitos do número | Quantas casas, com zeros à esquerda. Quatro dígitos vão até 9999; acervo maior pede seis. |

> **Atenção —** Mudar a numeração vale para os **próximos** números. As etiquetas já emitidas continuam como estão — tombo não se reescreve, é ele que liga a plaqueta na parede ao registro no sistema.

> **Nota —** As duas séries convivem sem se misturar: `0001` e `CAD-0001` são bens diferentes, e cada faixa só enxerga a sua. Uma entidade que trocou de padrão no meio do caminho não perde a numeração antiga.

<a id="numeracao-por-unidade"></a>

## Faixa de tombamento por unidade

Numa rede, a numeração é **uma só** para a entidade inteira e é o próprio número que diz de quem é o bem: a primeira filial tomba de 1 a 9.999, a segunda de 10.000 a 19.999, e assim por diante. Sem os blocos, duas unidades numerando ao mesmo tempo brigariam pelo mesmo número — e tombo repetido é o defeito que nenhum inventário perdoa.

A grade fica em **Configurações › Numeração dos bens**: uma linha por unidade, com **De** e **Até**. Cada linha mostra quantos números do bloco já foram gastos e qual é o próximo.

- Unidade **sem faixa** segue a sequência geral da entidade — e essa sequência **pula os blocos reservados**, para nunca entrar no número de quem tem bloco.
- O bloco de uma filial vale também para as **salas abaixo dela**: não é preciso configurar sala a sala.
- As faixas **não podem se cruzar**. Ao salvar, o sistema recusa nomeando as duas unidades que bateram.
- Quando o bloco de uma unidade acaba, o cadastro **para** e diz qual unidade ampliar — seguir numerando invadiria em silêncio a faixa da vizinha.
- No cadastro em lote, se não couberem todas as unidades no que resta do bloco, o sistema avisa quantos números ainda cabem antes de gravar.

> **Nota —** O gasto do bloco é contado pelo **número da etiqueta**, não pelo local de hoje: bem transferido de filial mantém o tombo de origem, e o número não volta para ninguém. O tombo conta de onde o bem entrou, não onde ele está.

> **Atenção —** Mudar a grade vale para os **próximos** números. Os bens já tombados ficam com o número que receberam.

<a id="identidade"></a>

## Identidade visual

**Configurações › Identidade visual** aceita o logotipo da entidade e a cor principal, aplicados nas telas, nos relatórios em PDF e nos termos de responsabilidade.

<a id="seguranca"></a>

## Segurança da conta

**Configurações › Segurança da conta** é da sua própria conta, não das dos outros: é onde se liga a verificação em duas etapas e se geram os códigos de recuperação. O passo a passo está no capítulo de acessos.

<a id="nomes-menus"></a>

## Nomes dos menus

Em **Configurações › Nomes dos menus** você troca o nome de qualquer item ou seção do menu lateral pelo vocabulário da sua entidade. A igreja chama de *Ministérios* o que a escola chama de *Departamentos*; *Bens móveis* pode virar *Acervo*, *Frota* pode virar *Veículos da Casa*.

1. Abra **Configurações › Nomes dos menus**.
2. Cada linha mostra o nome de fábrica à esquerda e um campo à direita. Escreva o nome que a sua entidade usa.
3. Clique em **Salvar nomes**. O menu muda na hora, para todos os usuários da organização.

- Campo em branco volta ao nome padrão — é como se desfaz uma troca sem precisar lembrar o texto original.
- **Restaurar todos os nomes padrão** desfaz tudo de uma vez.
- O limite é de 32 caracteres: o nome precisa caber na barra lateral e no menu do celular.

> **Nota —** Renomear muda **só o que aparece no menu**. Os endereços das telas continuam os mesmos, então links salvos nos favoritos seguem funcionando, e o manual continua se referindo aos nomes de fábrica.

<a id="listas"></a>

## Listas do sistema

**Configurações › Listas do sistema** é onde toda classificação do SIGPAT é cadastrada. Não existe lista fixa no código: tipo de pessoa, tipo de local, tipo de movimentação, tipo de manutenção, combustível, categoria de veículo, situação do veículo, tipo de documento, posição de pneu e outras — todas se editam aqui.

- Cada item tem **rótulo** (o que aparece na tela, livre para mudar) e **código** (a chave interna, estável).
- Renomear é seguro: os registros antigos continuam ligados pelo código.
- Itens fora de uso são **desativados**, não apagados — os registros históricos continuam mostrando o nome certo.
- O sistema sugere listas iniciais conforme o tipo da entidade: a igreja recebe pastor, diácono e líder de célula; a escola recebe professor e aluno.

> **Atenção —** Algumas listas têm itens de sistema, que não podem ser removidos porque uma regra depende deles. Eles aparecem marcados e só aceitam mudança de rótulo.

<a id="termos"></a>

## Termos de responsabilidade

**Configurações › Termos de responsabilidade** guarda os modelos de termo. Cada categoria pode exigir termo na entrega e ter texto próprio. O termo é gerado em PDF, enviado para aceite e arquivado com data, hora e IP do aceite.

<a id="backups"></a>

## Backups

**Configurações › Backups** gera e lista as cópias do banco de dados. O arquivo fica na pasta de armazenamento do servidor.

> **Importante —** Backup guardado no mesmo servidor não protege contra perda do servidor. Leve as cópias para outro lugar — nuvem, disco externo, outra máquina.

<a id="rotinas"></a>

## Rotinas e integrações

**Configurações › Rotinas & Integrações** dispara e acompanha as tarefas automáticas: envio de alertas por e-mail, backup programado e chamadas de webhook para outros sistemas.

<a id="lixeira"></a>

## Desativados (lixeira)

**Administração › Desativados** reúne tudo o que saiu de circulação, de qualquer módulo. Dali se restaura o que foi desativado por engano. O registro nunca deixa o banco.

<a id="rfid-sso"></a>

## RFID e SSO

- **RFID e portais** — cadastro dos leitores fixos e das antenas, para leitura em massa na entrada e na saída.
- **SSO e diretórios** — integração com login corporativo, para quem já tem um diretório de usuários.

---

← [Usuários, grupos e acesso](11-acessos.md) · [Índice](README.md) · [Dados pessoais e LGPD](13-dados-pessoais.md) →

*Capítulo 12 de 14 — Manual do SIGPAT*
