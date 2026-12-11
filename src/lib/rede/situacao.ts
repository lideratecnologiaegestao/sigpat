/** O que a importação faz com cada linha (FR-02). Fica fora do módulo para a tela de cliente usar. */
export type Situacao =
  | "novo" | "atualizar" | "ja-tem-perfil" | "invalido" | "sem-bem" | "ambiguo"
  | "so-consulta" | "endereco-de-outro-bem" | "repetido-no-arquivo";

export const ROTULO_DA_SITUACAO: Record<Situacao, string> = {
  novo: "Entra", atualizar: "Atualiza", "ja-tem-perfil": "Já tem perfil",
  invalido: "Com erro", "sem-bem": "Bem não achado", ambiguo: "Mais de um bem",
  "so-consulta": "Bem de outra área", "endereco-de-outro-bem": "Endereço de outro bem",
  "repetido-no-arquivo": "Repetido no arquivo",
};
