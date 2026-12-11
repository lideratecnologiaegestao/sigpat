/**
 * Rótulos da importação de rede (FR-02), para a tela de cliente.
 *
 * Ficam aqui, e não em `importar.ts`, para que o código adaptado do
 * NetAdminDesk não seja enviado ao navegador (o teste
 * `tests/rede-calculadora.test.ts` confere).
 */

export type FormatoDeArquivo = "csv" | "txt" | "json" | "ssh-config" | "nadevices";

export const ROTULO_DO_FORMATO: Record<FormatoDeArquivo, string> = {
  csv: "Planilha CSV", txt: "Lista em texto", json: "JSON",
  "ssh-config": "Configuração do SSH (~/.ssh/config)", nadevices: "NetAdminDesk (.nadevices)",
};

/** O que a importação faz com cada linha. */
export type Situacao =
  | "novo" | "atualizar" | "ja-tem-perfil" | "invalido" | "sem-bem" | "ambiguo"
  | "so-consulta" | "endereco-de-outro-bem" | "repetido-no-arquivo";

export const ROTULO_DA_SITUACAO: Record<Situacao, string> = {
  novo: "Entra", atualizar: "Atualiza", "ja-tem-perfil": "Já tem perfil",
  invalido: "Com erro", "sem-bem": "Bem não achado", ambiguo: "Mais de um bem",
  "so-consulta": "Bem de outra área", "endereco-de-outro-bem": "Endereço de outro bem",
  "repetido-no-arquivo": "Repetido no arquivo",
};
