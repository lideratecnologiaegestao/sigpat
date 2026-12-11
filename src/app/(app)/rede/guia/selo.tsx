import { Badge } from "@/components/ui";

/** Selo do risco de um comando do guia (FR-04). Só rótulos: seguro no navegador. */

export const COR_DO_RISCO: Record<string, string> = {
  info: "#64748b", change: "#2563eb", danger: "#d97706", critical: "#dc2626",
};

const ROTULO: Record<string, string> = {
  info: "Consulta", change: "Alteração", danger: "Perigoso", critical: "Crítico",
};

export function SeloDoRisco({ risco }: { risco: string }) {
  return <Badge color={COR_DO_RISCO[risco]}>{ROTULO[risco] ?? risco}</Badge>;
}
