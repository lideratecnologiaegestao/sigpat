/**
 * Política de senha única (V2-AUTH-01, 17/12/2026).
 *
 * Até aqui cada porta tinha a sua: 6 caracteres para criar usuário e o
 * administrador de uma organização nova, 8 para redefinir pelo link, sem
 * teto na criação e sem barrar senha comum.
 *
 * A regra segue o NIST SP 800-63B: comprimento mínimo, teto generoso, lista de
 * senhas comuns e nada de exigir maiúscula/número/símbolo (que só produz
 * `Senha@123`). Vale para senha NOVA — criar conta, administrador inicial e
 * redefinir —, não para quem já tem a sua: a pessoa entra normalmente e a
 * regra pega na próxima troca.
 *
 * Sem `server-only`: a tela mostra a mesma mensagem que o servidor aplica.
 */
export const SENHA_MINIMO = 12;
export const SENHA_MAXIMO = 256;

/**
 * As mais usadas em vazamentos públicos e as óbvias para um sistema de
 * patrimônio. Comparação sem maiúsculas e sem espaços nas pontas.
 */
const COMUNS = new Set([
  "123456789012", "1234567890123", "12345678901234", "123456123456", "111111111111", "000000000000",
  "123123123123", "qwertyuiop12", "qwertyuiopas", "qwerty123456", "1q2w3e4r5t6y", "1qaz2wsx3edc",
  "password1234", "password12345", "passwordpassword", "senha1234567", "senhasenha12", "senha12345678", // gitleaks:allow (lista de senhas FRACAS que o sistema recusa, não é segredo)
  "mudar1234567", "mudarasenha1", "trocarasenha", "admin1234567", "administrador", "administrator",
  "iloveyou1234", "abc123456789", "abcdefghijkl", "aaaaaaaaaaaa", "welcome12345", "bemvindo1234",
  "patrimonio123", "patrimonio2026", "patrimonio2025", "sigpat123456", "sigpatsigpat", "brasil123456",
]);

/** Motivo de recusa da senha nova, ou `null` quando ela serve. */
export function problemaDaSenha(senha: string, contexto: { email?: string | null } = {}): string | null {
  if (senha.length < SENHA_MINIMO) return `A senha precisa ter ao menos ${SENHA_MINIMO} caracteres.`;
  if (senha.length > SENHA_MAXIMO) return `A senha pode ter no máximo ${SENHA_MAXIMO} caracteres.`;
  const normal = senha.trim().toLowerCase();
  if (COMUNS.has(normal)) return "Esta senha está entre as mais usadas e é a primeira que um invasor tenta. Escolha outra.";
  if (/^(.)\1+$/.test(normal)) return "A senha não pode ser um único caractere repetido.";
  const email = contexto.email?.trim().toLowerCase() ?? "";
  const usuario = email.split("@")[0] ?? "";
  if (email && (normal.includes(email) || (usuario.length >= 4 && normal.includes(usuario)))) {
    return "A senha não pode conter o seu e-mail.";
  }
  return null;
}

/** Como `problemaDaSenha`, mas lança — para as funções de domínio. */
export function exigirSenhaValida(senha: string, contexto: { email?: string | null } = {}): void {
  const p = problemaDaSenha(senha, contexto);
  if (p) throw new Error(p);
}
