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

// ------------------------------------------------------------ FR-06

/** Guia de aprendizado: texto na marcação simples (ver src/lib/rede/marcacao.ts). */
export interface GuiaDeAprendizado {
  /** Chave estável: "net-vlan" vira "guia:net-vlan". */
  id: string;
  /** inicio | redes | switch | monitoramento | linux | banco | problemas | glossario */
  secao: string;
  /** iniciante | basico | experiente */
  nivel: string;
  titulo: string;
  resumo: string;
  tags: string[];
  corpo: string;
}

/** Passo de um roteiro de rede: o tópico do núcleo, resolvido na entrada de cada plataforma. */
export interface PassoDeReceita {
  nucleo: string;
  titulo: string;
  nota?: string;
  esperaSegundos?: number;
}

/** Tarefa de rede, montada em cada plataforma que tem todos os passos. */
export interface ReceitaDeRede {
  id: string;
  titulo: string;
  descricao: string;
  passos: PassoDeReceita[];
}

export interface PassoDeRoteiroLinux {
  titulo: string;
  comando: string;
  nota?: string;
  esperaSegundos?: number;
}

export interface RoteiroLinux {
  id: string;
  titulo: string;
  descricao: string;
  passos: PassoDeRoteiroLinux[];
}
