# 14 — Listas cadastráveis

> Nenhuma classificação do SIGPAT é fixa no código. Todas se cadastram em
> **Configurações › Listas do sistema**.

## Por quê

A igreja precisa de pastor, diácono, presbítero, líder de célula, líder de louvor e líder de
mídia. A escola precisa de professor, coordenador, aluno e responsável. A empresa precisa de
colaborador, terceirizado e estagiário. Nenhuma lista fixa atende os três, e pedir alteração de
código para cadastrar "líder de mídia" é inaceitável.

## Modelo

Tabela `tipos` (`src/db/schema/tipos.ts`):

| Coluna | Papel |
|--------|-------|
| `dominio` | A que lista o item pertence (`person_type`, `location_type`, …) |
| `codigo` | Chave **estável** — é o que os registros guardam |
| `rotulo` | O que aparece na tela — livre para mudar a qualquer momento |
| `cor`, `ordem` | Apresentação |
| `ativo` | Item fora de uso é desativado, nunca removido |
| `padrao` | Pré-selecionado nos formulários |
| `sistema` | Item de que alguma regra depende: aceita renomear, não aceita remover |

A separação `codigo` × `rotulo` é o ponto central: renomear *Colaborador* para *Membro* não toca
em um único registro histórico.

`src/db/tipos-padrao.ts` define os 18 domínios, cada um com `editavel` e sugestões por tipo de
entidade — é o que o `npm run db:tipos` instala.

## API

`src/modules/tipos.ts`:

| Função | Uso |
|--------|-----|
| `opcoesDe(orgId, dominio)` / `opcoesDeVarios` | Popular selects |
| `rotulosDe` / `rotulosDeVarios` | Traduzir código → rótulo na exibição |
| `codigoDe(rotulo)` | Gerar o código a partir do rótulo digitado |
| `criarTipo`, `renomearTipo`, `moverTipo`, `alternarTipo`, `definirPadrao` | Manutenção |
| `usoDoDominio` | Quantos registros usam cada item — antes de desativar |

### Geração do código

```ts
export function codigoDe(rotulo: string) {
  return rotulo
    .normalize("NFD").replace(/\p{M}/gu, "")   // tira os acentos
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64) || "tipo";
}
```

> Use `\p{M}` com a flag `u`. A versão com o intervalo literal de marcas combinantes escrito à mão
> é frágil: os caracteres são invisíveis no editor e sobrevivem mal a cópia entre ferramentas —
> "Líder de célula" virava `l_der_de_c_lula`.

## Na tela

`TipoSelect` (`src/components/tipo-select.tsx`) resolve o caso do **código órfão**: quando um
registro antigo aponta para um item desativado, o item continua aparecendo naquele select — do
contrário o formulário mudaria silenciosamente o valor ao ser salvo.

## Ao criar um domínio novo

1. Declarar em `src/db/tipos-padrao.ts` com `editavel` e as sugestões por tipo de entidade.
2. Rodar `npm run db:tipos`.
3. Usar `TipoSelect` no formulário e `rotulosDe` na exibição.
4. Guardar o **código** na coluna, nunca o rótulo.

## O menu segue o mesmo princípio

Os nomes dos itens e das seções do menu também são da entidade, não do sistema:
**Configurações › Nomes dos menus** (`/config/menu`).

A diferença de implementação é que eles não moram em `tipos`, e sim em
`organizations.settings.menuRotulos` — são no máximo duas dezenas de pares
`chave → nome`, sem ordem, sem cor, sem ativação, e uma tabela para isso seria
mais estrutura do que o problema pede.

- As chaves são o `href` do item e a `chave` do grupo (`NavGroup.chave`), ambos
  estáveis. O título nunca é chave: renomear "Patrimônio" desfaria a
  personalização na leitura seguinte.
- `gruposVisiveis(flags, rotulos)` aplica os nomes na leitura e **não altera**
  `NAV_GROUPS` — a definição original continua sendo a referência da tela de
  personalização e do nome padrão.
- Nome em branco cai no padrão. É o que permite desfazer uma troca sem lembrar o
  texto original.
- O estado aberto/fechado do acordeão do menu passou a ser guardado pela `chave`
  pelo mesmo motivo: antes era pelo título, e renomear perderia a preferência.
