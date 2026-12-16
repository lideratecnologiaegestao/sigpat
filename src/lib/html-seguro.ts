/**
 * Escapa texto para dentro de HTML (corpo e atributo entre aspas). Os e-mails
 * montam HTML com nome de pessoa, de bem, de organização — dado digitado por
 * usuário. Sem escape, um nome `<a href=…>Clique</a>` virava link no e-mail
 * que sai com a marca do sistema (SEC-28, CWE-79/CWE-80).
 */
export function h(valor: unknown): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
