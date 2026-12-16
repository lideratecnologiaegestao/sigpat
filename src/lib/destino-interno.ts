/**
 * Caminho de volta vindo do formulário, aceito só se for DESTE sistema.
 *
 * `startsWith("/")` não basta: `//site.com` e `/\site.com` também começam com
 * barra, e o navegador os lê como endereço de OUTRO site (redirecionamento
 * aberto — CWE-601). Aceita só caminho absoluto simples, sem esquema, sem
 * barra dupla ou invertida e sem caractere de controle.
 */
export function caminhoInterno(valor: unknown, padrao = "/dashboard"): string {
  if (typeof valor !== "string") return padrao;
  const v = valor.trim();
  if (v.length > 2048) return padrao;
  if (!v.startsWith("/") || v.startsWith("//") || v.includes("\\")) return padrao;
  if (/[\u0000-\u001f\u007f]/.test(v)) return padrao;
  try {
    // resolvido contra uma origem fictícia, tem de continuar nela
    const u = new URL(v, "http://sigpat.interno");
    if (u.origin !== "http://sigpat.interno") return padrao;
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return padrao;
  }
}
