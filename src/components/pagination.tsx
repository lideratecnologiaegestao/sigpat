import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE, pageCount } from "@/lib/paginate";
import { cn } from "@/lib/utils";

/**
 * Navegação entre páginas de uma listagem. Renderiza nada quando tudo cabe
 * numa página só, para não poluir telas pequenas.
 */
export function Paginacao({
  base, page, total, pageSize = PAGE_SIZE, extra,
}: {
  base: string;
  page: number;
  total: number;
  pageSize?: number;
  /** Outros parâmetros da URL que devem ser preservados (ex.: filtros). */
  extra?: Record<string, string | undefined>;
}) {
  const pages = pageCount(total, pageSize);
  if (pages <= 1) return null;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(extra ?? {})) if (v) qs.set(k, v);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `${base}?${s}` : base;
  };

  const primeiro = (page - 1) * pageSize + 1;
  const ultimo = Math.min(page * pageSize, total);
  const btn = "inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm transition-colors";

  return (
    <nav className="flex flex-wrap items-center gap-3 px-1" aria-label="Paginação">
      <span className="text-xs text-muted-foreground tabular-nums">
        {primeiro}–{ultimo} de {total}
      </span>
      <div className="ml-auto flex items-center gap-2">
        {page > 1
          ? <Link href={href(page - 1)} className={cn(btn, "hover:bg-muted")} rel="prev"><ChevronLeft size={15} aria-hidden /> Anterior</Link>
          : <span className={cn(btn, "opacity-40")} aria-disabled="true"><ChevronLeft size={15} aria-hidden /> Anterior</span>}
        <span className="text-xs text-muted-foreground tabular-nums">página {page} de {pages}</span>
        {page < pages
          ? <Link href={href(page + 1)} className={cn(btn, "hover:bg-muted")} rel="next">Próxima <ChevronRight size={15} aria-hidden /></Link>
          : <span className={cn(btn, "opacity-40")} aria-disabled="true">Próxima <ChevronRight size={15} aria-hidden /></span>}
      </div>
    </nav>
  );
}
