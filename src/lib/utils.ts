import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function formatDateTime(d: Date | string | null | undefined) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
}

/** Só a data — para prazos e agendas, onde a hora é ruído. */
export function formatDate(d: Date | string | null | undefined) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(date);
}

/*
 * Números no padrão brasileiro: ponto separa o milhar, vírgula separa o
 * decimal. Vale para toda tela, relatório e planilha — número financeiro no
 * formato errado não é detalhe estético: "1.234" lido como mil e duzentos ou
 * como um vírgula dois é a diferença entre conferir e errar a conferência.
 *
 * Os valores chegam do banco como string (`numeric` do PostgreSQL não vira
 * `number` sem perda), então as funções aceitam os dois.
 */

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency", currency: "BRL",
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

/** "R$ 1.234,56". Nulo vira travessão — coluna de valor não fica em branco. */
export function formatBRL(v: string | number | null | undefined, vazio = "—"): string {
  if (v == null || v === "") return vazio;
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n) ? moeda.format(n) : vazio;
}

/** Só o número, sem o símbolo: "1.234,56". Para planilha e coluna estreita. */
export function formatValor(v: string | number | null | undefined, casas = 2, vazio = "—"): string {
  if (v == null || v === "") return vazio;
  const n = typeof v === "string" ? Number(v) : v;
  if (!Number.isFinite(n)) return vazio;
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: casas, maximumFractionDigits: casas,
  }).format(n);
}

/** Inteiro com separador de milhar: "3.813". Para contagens e quilometragem. */
export function formatInteiro(v: string | number | null | undefined, vazio = "—"): string {
  if (v == null || v === "") return vazio;
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n) ? new Intl.NumberFormat("pt-BR").format(Math.round(n)) : vazio;
}
