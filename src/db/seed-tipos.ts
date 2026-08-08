/**
 * Semeadura das listas de classificação.
 *
 * Vive em src/db (e não em src/modules) sem `server-only`, para servir tanto ao
 * app quanto ao script de linha de comando. A transação vem por parâmetro.
 */
import { eq, and } from "drizzle-orm";
import type { db } from "./index";
import { tipos } from "./schema";
import { DOMINIOS } from "./tipos-padrao";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Instala os tipos que faltam. Idempotente: o que já existe é preservado,
 * inclusive rótulos reescritos pela entidade — só o código identifica a linha.
 *
 * `orgType` decide quais sugestões entram: pastor e diácono numa igreja,
 * professor e coordenador numa escola.
 */
export async function semearTipos(
  tx: Tx, org: number, userId: number | null, orgType: "church" | "school" | "company" = "company",
) {
  const trilha = { createdBy: userId, updatedBy: userId };

  const existentes = await tx.select({ dominio: tipos.dominio, codigo: tipos.codigo })
    .from(tipos).where(eq(tipos.organizationId, org));
  const jaTem = new Set(existentes.map((t) => `${t.dominio}:${t.codigo}`));

  const novos: (typeof tipos.$inferInsert)[] = [];
  let sugeridos = 0;

  for (const d of DOMINIOS) {
    // os valores base primeiro, depois as sugestões do tipo de organização
    const lista = [
      ...d.valores.map((v) => ({ ...v, sugestao: false })),
      ...(d.sugestoes?.[orgType] ?? []).map((v) => ({ ...v, sugestao: true })),
    ];
    let ordem = 0;
    for (const v of lista) {
      ordem += 10;
      if (jaTem.has(`${d.dominio}:${v.codigo}`)) continue;
      if (v.sugestao) sugeridos++;
      novos.push({
        organizationId: org,
        dominio: d.dominio,
        codigo: v.codigo,
        rotulo: v.rotulo,
        cor: v.cor ?? null,
        ordem,
        ativo: true,
        padrao: v.padrao ?? false,
        // o que o programa consulta para decidir não pode ter o código trocado
        sistema: !d.editavel,
        ...trilha,
      });
    }
  }

  if (novos.length) {
    const BLOCO = 200;
    for (let i = 0; i < novos.length; i += BLOCO) {
      await tx.insert(tipos).values(novos.slice(i, i + BLOCO));
    }
  }

  return { criados: novos.length, sugeridos, dominios: DOMINIOS.length };
}

/** Rótulos de um domínio, prontos para montar uma lista de seleção. */
export async function tiposDoDominio(tx: Tx, org: number, dominio: string) {
  return tx.select().from(tipos)
    .where(and(eq(tipos.organizationId, org), eq(tipos.dominio, dominio)))
    .orderBy(tipos.ordem, tipos.rotulo);
}
