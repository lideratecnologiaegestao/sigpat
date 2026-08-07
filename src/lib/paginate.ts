/** Tamanho padrão de página das listagens. */
export const PAGE_SIZE = 50;

/** Lê o número da página vindo da URL (1 quando ausente ou inválido). */
export function pageFrom(v?: string | string[]): number {
  const raw = Array.isArray(v) ? v[0] : v;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

/** Converte página → deslocamento, já limitado ao total quando ele é conhecido. */
export function offsetFor(page: number, pageSize = PAGE_SIZE): number {
  return (page - 1) * pageSize;
}

/** Quantidade de páginas para um total de linhas. */
export function pageCount(total: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
