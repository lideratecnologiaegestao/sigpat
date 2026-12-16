/**
 * Célula de CSV. Texto que começa com `=`, `+`, `-`, `@`, tab ou CR é fórmula
 * para o Excel e o LibreOffice: um nome de bem `=HYPERLINK(...)` virava link
 * ou comando ao abrir o arquivo (SEC-21). Esse texto recebe um apóstrofo na
 * frente, que a planilha mostra como texto. Número de verdade não é tocado.
 */
export function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
