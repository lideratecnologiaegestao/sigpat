# 11. Usuários, grupos e acesso

> Quem entra, o que pode fazer e até onde enxerga — permissões, abrangência e contexto.

- [As três perguntas do controle de acesso](#tres-camadas)
- [Usuários](#usuarios)
- [Verificação em duas etapas](#duas-etapas)
- [Grupos e permissões](#grupos)
- [Abrangência: até onde o grupo enxerga](#abrangencia)
- [Um grupo para uma rede inteira](#rede)
- [Exemplos práticos](#exemplos)
- [Contexto de trabalho](#contexto)
- [Quando alguém não vê o que deveria](#diagnostico)

---

<a id="tres-camadas"></a>

## As três perguntas do controle de acesso

O acesso no SIGPAT responde a três perguntas independentes. Confundi-las é a causa mais comum de "não estou vendo o que deveria":

| Pergunta | Quem responde | Onde se configura |
|---|---|---|
| O que a pessoa pode fazer? | As **permissões** do grupo | Configurações › Papéis e permissões |
| Sobre o que ela pode fazer isso? | A **abrangência** do grupo | Na tela do grupo, aba de áreas |
| Onde ela está trabalhando agora? | O **contexto** | Seletor no cabeçalho |

> **Atenção —** Permissão sem abrangência não serve de nada, e abrangência sem permissão também não. As duas precisam concordar. O contexto é só conveniência — ele preenche formulários, não restringe nada.

<a id="usuarios"></a>

## Usuários

Em **Configurações › Usuários** cadastram-se quem entra no sistema: nome, e-mail, usuário, senha e os grupos a que pertence. Um usuário pode estar em mais de um grupo — nesse caso ele soma as permissões e soma as áreas de todos eles.

Usuário que sai da entidade é **desativado**, nunca apagado: o histórico do que ele fez precisa continuar apontando para alguém.

<a id="duas-etapas"></a>

## Verificação em duas etapas

Em **Configurações › Segurança da conta** cada pessoa liga a verificação em duas etapas da sua própria conta. Ligada, a entrada passa a pedir um código de seis dígitos gerado no celular, além da senha.

1. Clique em **Ativar verificação**.
2. Leia o QR Code no aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy, 1Password e similares). Se a câmera não ajudar, digite a chave mostrada ao lado.
3. Digite o código que apareceu no aplicativo para confirmar.
4. **Guarde os dez códigos de recuperação** que aparecem em seguida, fora do celular. Eles não são mostrados outra vez.

Perdeu o celular? Entre com um dos códigos de recuperação no lugar do código de seis dígitos. Cada código vale **uma única vez**; quando estiverem acabando, gere um lote novo na mesma tela.

Para desligar, informe a senha atual — sem isso, quem sentasse na sua máquina com a sessão aberta desligaria a proteção.

> **Atenção —** Se o código for recusado repetidamente, confira a **hora do celular**: o código muda a cada 30 segundos e depende do relógio estar certo.

<a id="grupos"></a>

## Grupos e permissões

Grupo (ou papel) é um conjunto de permissões. O sistema já vem com seis: **Super-Admin**, **Administrador**, **Gestor de Patrimônio**, **Operador**, **Colaborador** e **Auditor**. Você pode criar quantos quiser — Frota da Sede, Louvor Filial B, Secretaria Escolar.

Cada permissão é um par **recurso : ação**. Os recursos vão de bens, veículos, imóveis, kits, licenças e pessoas até usuários, papéis, auditoria e contabilidade. As ações são ver, criar, alterar, desativar, restaurar, entregar, receber, exportar, conferir e administrar.

Na tela do grupo, a matriz de permissões cruza recursos e ações; marque o que aquele grupo pode fazer.

<a id="abrangencia"></a>

## Abrangência: até onde o grupo enxerga

Na mesma tela do grupo você cadastra as **áreas de atuação**. Cada área é um recorte com até quatro dimensões, todas opcionais:

- **Filial** — a unidade e tudo o que estiver abaixo dela na árvore.
- **Departamento** — o setor e os seus subordinados.
- **Empresa** — a pessoa jurídica proprietária, quando a entidade separa por CNPJ.
- **Categoria** — o tipo de bem (instrumentos, informática, veículos).
- **Somente leitura** — o grupo acompanha aquela área, mas não altera nada nela.

Dentro de um recorte as dimensões **se somam**: filial B + departamento Louvor + categoria Instrumentos significa "os instrumentos do louvor na filial B". Entre recortes vale a **união**: acrescentar um segundo recorte amplia o alcance do grupo.

> **Nota —** Grupo **sem nenhuma área cadastrada enxerga a organização inteira**. É o comportamento de acesso geral — e é o padrão de quem nunca mexeu nessa tela.

<a id="rede"></a>

## Um grupo para uma rede inteira

Uma rede com dezenas de congregações não precisa de um grupo *Louvor* para cada uma. Crie **um** grupo por função — Ministério de Louvor, Mídia, Almoxarifado — e, ao cadastrar o usuário, informe a **unidade** dele.

O grupo diz o **assunto** (o louvor responde pelos instrumentos do departamento de louvor); o vínculo do usuário diz a **igreja**. O líder de louvor de Manaus e o de Recife usam o mesmo grupo e não enxergam nada um do outro.

> **Nota —** A unidade do vínculo **estreita**, nunca alarga: se o grupo já é limitado a uma filial, apontar o usuário para outra não lhe dá acesso a ela — nesse caso ele não enxerga nada, que é a saída segura de um cadastro torto.

<a id="exemplos"></a>

## Exemplos práticos

| Precisa de | Permissões | Áreas |
|---|---|---|
| Grupo que só cuida dos veículos da Sede | veículo: ver, criar, alterar, saída, retorno | Uma área: filial **Sede** |
| Ministério de Louvor da Filial B, responsável pelos instrumentos, cabos e microfones | bem: ver, criar, alterar; empréstimo: entregar e receber | Uma área: filial **Filial B** + departamento **Louvor** + categoria **Instrumentos** |
| Coordenador que opera a Filial A e acompanha a Filial B | as permissões de operação | Duas áreas: **Filial A**; e **Filial B** marcada como somente leitura |
| Responsável pela Filial A e por tudo abaixo dela (AA e AB) | as permissões da função | Uma área: filial **Filial A** — as filhas entram sozinhas |
| Auditor da entidade inteira | ver, exportar, conferir | Nenhuma área (acesso geral) |
| Rede com 90 congregações, um grupo de louvor para todas | bem: ver, criar, alterar; empréstimo | Uma área no grupo: departamento **Louvor** + categoria **Instrumentos**; a igreja vem do **vínculo de cada usuário** |

<a id="contexto"></a>

## Contexto de trabalho

O seletor do cabeçalho diz **onde a pessoa está trabalhando agora**. Ele só oferece filiais e departamentos dentro da abrangência do grupo — e o sistema confere isso de novo a cada gravação, então não adianta forçar.

Quem tem uma única filial e um único departamento não vê seletor nenhum: o contexto é o que ele tem, e pronto.

Serve para preencher: o bem cadastrado herda a filial e o departamento ativos. Não serve para esconder: as listas continuam mostrando tudo o que a abrangência alcança.

<a id="diagnostico"></a>

## Quando alguém não vê o que deveria

1. Confira o **grupo** da pessoa em Configurações › Usuários.
2. Na tela do grupo, veja se a **permissão** daquele recurso e daquela ação está marcada.
3. Veja as **áreas** do grupo: a filial, o departamento ou a categoria do registro está dentro de alguma delas?
4. Se a área existe mas nada pode ser alterado, confira se ela não está marcada como **somente leitura**.
5. Se tudo parece certo e ainda assim falta acesso, verifique se o registro tem filial e departamento preenchidos — registro sem área não é alcançado por recorte nenhum.

---

← [Relatórios e auditoria](10-relatorios.md) · [Índice](README.md) · [Administração](12-administracao.md) →

*Capítulo 11 de 13 — Manual do SIGPAT*
