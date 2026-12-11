/**
 * Tipos do conteúdo do guia de consulta (FR-04). O conteúdo em si mora em
 * `linux.ts` e `sql.ts` desta pasta e vai para o banco pelo `npm run db:guia`.
 */
import type { DetalhesDoGuia } from "@/db/schema/guia";

export type TipoDoGuia = "linux" | "sql" | "switch";
export type NivelDoGuia = "info" | "change" | "danger" | "critical";

export interface EntradaDoGuia {
  /** Chave estável, única no tipo: "b-help" vira "linux:b-help". */
  id: string;
  plataforma: string;
  categoria: string;
  titulo: string;
  comando: string;
  modelo?: string;
  descricao: string;
  detalhes: DetalhesDoGuia;
  tags: string[];
  /** Risco fixado à mão no conteúdo; sem ele, vale o calculado (src/lib/rede/risco.ts). */
  risco?: NivelDoGuia;
  basico?: boolean;
  /** Tópico do núcleo de redes que a entrada cobre (FR-05), ver nucleo.ts. */
  nucleo?: string;
}
