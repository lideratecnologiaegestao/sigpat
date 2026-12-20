/**
 * Semeadura do plano de contas.
 *
 * Vive fora de `modules/contabil.ts` de propósito: aquele módulo é marcado
 * `server-only`, o que impede o tsx de carregá-lo pela linha de comando.
 * Aqui não há `server-only` nem importação do `db` — a transação vem por
 * parâmetro, então serve tanto ao app quanto aos scripts.
 */
import { eq, and, isNull } from "drizzle-orm";
import type { db } from "./index";
import { contasContabeis, indicesEconomicos } from "./schema";
import { PLANOS, INDICES_PADRAO } from "./planos-de-contas";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Instala o plano de contas e os índices dentro de uma transação já aberta.
 * Idempotente: contas existentes com o mesmo código são preservadas, então
 * reinstalar depois de trocar a natureza jurídica só acrescenta o que falta.
 */
/**
 * Nomes que o próprio sistema já usou para cada código, somando todos os
 * modelos. Serve para distinguir uma conta gerada do jeito padrão de uma que
 * a entidade renomeou à mão — só a primeira pode ser realinhada.
 */
const NOMES_PADRAO = (() => {
  const m = new Map<string, Set<string>>();
  for (const p of Object.values(PLANOS)) {
    for (const c of p.contas) {
      if (!m.has(c.codigo)) m.set(c.codigo, new Set());
      m.get(c.codigo)!.add(c.nome);
    }
  }
  return m;
})();

export async function semearPlanoDeContas(tx: Tx, org: number, userId: number | null, natureza: string) {
  const plano = PLANOS[natureza] ?? PLANOS.outra;
  const trilha = { createdBy: userId, updatedBy: userId };

  // Índices primeiro: as contas nascem já apontando para o seu.
  const idxExistentes = await tx.select({ id: indicesEconomicos.id, codigo: indicesEconomicos.codigo })
    .from(indicesEconomicos).where(eq(indicesEconomicos.organizationId, org));
  const indicePorCodigo = new Map(idxExistentes.map((i) => [i.codigo, i.id]));
  const novosIndices = INDICES_PADRAO.filter((i) => !indicePorCodigo.has(i.codigo));
  if (novosIndices.length) {
    const criados = await tx.insert(indicesEconomicos).values(novosIndices.map((i) => ({
      organizationId: org, codigo: i.codigo, nome: i.nome, descricao: i.descricao, ...trilha,
    }))).returning({ id: indicesEconomicos.id, codigo: indicesEconomicos.codigo });
    for (const c of criados) indicePorCodigo.set(c.codigo, c.id);
  }

  const existentes = await tx.select({
    id: contasContabeis.id, codigo: contasContabeis.codigo, nome: contasContabeis.nome,
  }).from(contasContabeis).where(eq(contasContabeis.organizationId, org));
  const porCodigo = new Map(existentes.map((c) => [c.codigo, c.id]));
  const nomeAtual = new Map(existentes.map((c) => [c.codigo, c.nome]));

  let criadas = 0;
  // ordena por profundidade: o pai precisa existir antes do filho
  const ordenadas = [...plano.contas].sort((a, b) => a.codigo.split(".").length - b.codigo.split(".").length);

  for (const c of ordenadas) {
    if (porCodigo.has(c.codigo)) continue;
    const paiCodigo = c.codigo.includes(".") ? c.codigo.slice(0, c.codigo.lastIndexOf(".")) : null;
    const [nova] = await tx.insert(contasContabeis).values({
      organizationId: org,
      parentId: paiCodigo ? porCodigo.get(paiCodigo) ?? null : null,
      codigo: c.codigo, nome: c.nome, grupo: c.grupo, natureza: c.natureza,
      permiteLancamento: c.analitica,
      taxaDepreciacaoAnual: c.taxa != null ? String(c.taxa) : null,
      indiceId: c.indice ? indicePorCodigo.get(c.indice) ?? null : null,
      ...trilha,
    }).returning({ id: contasContabeis.id });
    porCodigo.set(c.codigo, nova.id);
    criadas++;
  }

  // segunda passada: liga cada conta do imobilizado à sua depreciação acumulada
  for (const c of plano.contas) {
    if (!c.depreciacao) continue;
    const id = porCodigo.get(c.codigo);
    const dep = porCodigo.get(c.depreciacao);
    if (id && dep) {
      await tx.update(contasContabeis).set({ contaDepreciacaoId: dep }).where(and(eq(contasContabeis.organizationId, org), eq(contasContabeis.id, id)));
    }
  }

  // Contas que já existiam sem índice recebem o sugerido do modelo — é o que
  // faz a reavaliação passar a funcionar em bases criadas antes desta versão.
  let vinculadas = 0;
  for (const c of plano.contas) {
    if (!c.indice) continue;
    const id = porCodigo.get(c.codigo);
    const idx = indicePorCodigo.get(c.indice);
    if (!id || !idx) continue;
    const r = await tx.update(contasContabeis)
      .set({ indiceId: idx })
      .where(and(eq(contasContabeis.organizationId, org), eq(contasContabeis.id, id), isNull(contasContabeis.indiceId)))
      .returning({ id: contasContabeis.id });
    vinculadas += r.length;
  }

  /*
   * Trocar a natureza jurídica troca o significado de cada código: 1.2.3.04 é
   * "Máquinas e Equipamentos" na empresa e "Equipamentos de Som e Imagem" na
   * igreja. Como a criação é idempotente por código, sem este passo a conta
   * ficaria com o nome do plano antigo para sempre.
   * Só realinha o que o próprio sistema nomeou — nome editado à mão fica.
   */
  let renomeadas = 0;
  for (const c of plano.contas) {
    const id = porCodigo.get(c.codigo);
    const atual = nomeAtual.get(c.codigo);
    if (!id || atual == null || atual === c.nome) continue;
    if (!NOMES_PADRAO.get(c.codigo)?.has(atual)) continue; // renomeada pela entidade
    await tx.update(contasContabeis)
      .set({
        nome: c.nome, grupo: c.grupo, natureza: c.natureza,
        taxaDepreciacaoAnual: c.taxa != null ? String(c.taxa) : null,
        updatedAt: new Date(), updatedBy: userId,
      })
      .where(and(eq(contasContabeis.organizationId, org), eq(contasContabeis.id, id)));
    renomeadas++;
  }

  return {
    criadas, jaExistiam: plano.contas.length - criadas,
    indices: novosIndices.length, indicesVinculados: vinculadas,
    renomeadas, plano: plano.rotulo,
  };
}
