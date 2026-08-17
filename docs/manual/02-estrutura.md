# 2. Estrutura da organização

> Filiais em níveis, departamentos, locais, categorias e o catálogo padrão.

- [A organização](#organizacao)
- [Filiais em vários níveis](#filiais)
- [Departamentos](#departamentos)
- [Categorias, modelos, fabricantes e fornecedores](#categorias)
- [Catálogo padrão](#catalogo)

---

<a id="organizacao"></a>

## A organização

Toda informação do SIGPAT pertence a uma organização. No cadastro dela vão o nome, o CNPJ, o tipo (igreja, escola, empresa, instituto, associação) e a **natureza jurídica**, que define qual plano de contas será instalado se a contabilidade for usada.

Em **Configurações › Organizações** o super-administrador cria e edita organizações. Uma instalação pode atender várias — os dados nunca se cruzam.

<a id="filiais"></a>

## Filiais em vários níveis

As unidades ficam em **Configurações › Locais**, e formam uma árvore de profundidade livre. A Matriz tem filiais; uma filial pode ter as suas próprias:

```
Matriz
├── Filial A
│   ├── Filial AA
│   └── Filial AB
└── Filial B
```

O campo **Tipo** de cada local diz o que ele é. Locais do tipo *filial* (e a raiz da árvore) são unidades de trabalho e aparecem no seletor do cabeçalho. Os demais — prédio, andar, sala, prateleira — descrevem onde o bem está fisicamente e não viram opção de trabalho.

> **Nota —** Quem responde por uma filial responde automaticamente pelas filiais abaixo dela. Dar acesso à Filial A alcança a AA e a AB sem precisar cadastrar cada uma.

<a id="departamentos"></a>

## Departamentos

Departamentos são as áreas internas — Louvor, Mídia, Secretaria, TI, Manutenção, Ensino. Também aceitam hierarquia (um departamento pai). Ficam em **Configurações › Departamentos**.

Filial e departamento são coisas diferentes e se cruzam: o Ministério de Louvor da Filial B é a filial *Filial B* mais o departamento *Louvor*. É esse cruzamento que a abrangência dos grupos usa.

<a id="categorias"></a>

## Categorias, modelos, fabricantes e fornecedores

| Cadastro | Para que serve |
|---|---|
| Categorias | Agrupam os itens (Informática, Instrumentos, Mobiliário). Definem se a entrega exige termo de responsabilidade e ligam o item à conta contábil e ao índice de correção. |
| Modelos | O modelo de fábrica (Notebook Dell 3420). Diz se o item exige número de série e já traz categoria e fabricante. |
| Fabricantes | Marca, site, telefone de suporte e página de garantia. |
| Fornecedores | De quem se comprou: contato, CNPJ, telefone, endereço. |
| Status | As situações que um bem pode ter (Disponível, Em uso, Manutenção, Baixado), com cor e comportamento. |
| Depreciações | Tabelas de vida útil aplicadas aos modelos. |
| Campos personalizados | Campos extras seus, específicos da entidade. |

<a id="catalogo"></a>

## Catálogo padrão

Em **Configurações › Catálogo padrão** o sistema instala de uma vez um conjunto pronto de categorias, status, fabricantes e modelos coerente com o tipo da sua entidade. É o caminho mais rápido para sair do zero.

> **Nota —** A instalação é idempotente: rodar de novo não duplica nada, apenas completa o que faltava.

---

← [Primeiros passos](01-primeiros-passos.md) · [Índice](README.md) · [Bens móveis](03-bens-moveis.md) →

*Capítulo 2 de 14 — Manual do SIGPAT*
