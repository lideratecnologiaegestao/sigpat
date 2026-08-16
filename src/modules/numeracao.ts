import "server-only";
import { and, asc, eq, isNull, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { assets, locations } from "@/db/schema";
import { withAudit, type AuditContext } from "@/db/context";
import { formatarTag } from "@/lib/tombo";

/**
 * Faixas de tombamento por filial.
 *
 * Numa rede sem prefixo a numeração é **uma só** para a entidade inteira, e é
 * o próprio número que diz de quem é o bem: a Filial A tomba de 1 a 9.999, a
 * Filial B de 10.000 a 19.999, e assim por diante. Sem isso, duas unidades
 * numerando ao mesmo tempo brigariam pelo mesmo número — e tombo repetido é o
 * defeito que nenhum inventário perdoa.
 *
 * As faixas ficam na própria unidade (`locations.tombamento_de/_ate`) porque é
 * lá que a pergunta é feita: "em que bloco este bem entra?" se responde olhando
 * onde ele está.
 */

export type FaixaDoLocal = {
  id: number;
  nome: string;
  parentId: number | null;
  tipo: string;
  de: number | null;
  ate: number | null;
};

export type UsoDaFaixa = FaixaDoLocal & {
  /** Quantos números do bloco já foram gastos. */
  usados: number;
  total: number | null;
  proximo: number | null;
};

/**
 * O sufixo numérico da etiqueta, como número — nulo quando não há sufixo.
 *
 * `substring(… from …)` já devolve nulo sem casamento. Comparar o resultado de
 * um `regexp_replace` com a etiqueta inteira, como se fazia antes, anulava
 * justamente as etiquetas só de dígitos: em `000123` o número extraído é igual
 * à etiqueta.
 */
export const numeroDaTag = sql<number>`substring(${assets.assetTag} from '[0-9]+$')::bigint`;

/**
 * Condição que isola as etiquetas de uma série.
 *
 * Com prefixo, é o `PRE-%`. Sem prefixo, a série são as etiquetas **só de
 * dígitos** — senão `000123` e `CAD-000123` cairiam no mesmo balaio, e um
 * bloco reservado passaria a contar como gasto um número que pertence a outra
 * série.
 */
export const daSerie = (prefixo: string) =>
  prefixo
    ? sql`${assets.assetTag} like ${`${prefixo}-%`}`
    : sql`${assets.assetTag} ~ '^[0-9]+$'`;

/** As unidades da organização, com o bloco de cada uma. */
export async function faixasDaOrganizacao(orgId: number): Promise<FaixaDoLocal[]> {
  return db.select({
    id: locations.id, nome: locations.name, parentId: locations.parentId,
    tipo: locations.type, de: locations.tombamentoDe, ate: locations.tombamentoAte,
  })
    .from(locations)
    .where(and(eq(locations.organizationId, orgId), isNull(locations.deletedAt)))
    .orderBy(asc(locations.name));
}

/**
 * As faixas com quanto de cada uma já foi gasto.
 *
 * A contagem olha o número da etiqueta, não o local do bem: um bem transferido
 * de filial continua com o tombo que recebeu, e é esse tombo que consome o
 * bloco. Contar por local diria que o bloco esvaziou quando ninguém devolveu
 * número nenhum.
 */
export async function usoDasFaixas(orgId: number, prefixo = ""): Promise<UsoDaFaixa[]> {
  const [faixas, numeros] = await Promise.all([
    faixasDaOrganizacao(orgId),
    db.select({ n: numeroDaTag }).from(assets).where(and(
      eq(assets.organizationId, orgId),
      isNotNull(assets.assetTag),
      // o bloco é da série da entidade: etiqueta de outra série não gasta número dele
      daSerie(prefixo),
    )),
  ]);

  // bem desativado continua ocupando o número dele
  const usados = numeros.map((r) => Number(r.n)).filter((n) => Number.isFinite(n));

  return faixas.map((f) => {
    if (f.de == null || f.ate == null) return { ...f, usados: 0, total: null, proximo: null };
    const dentro = new Set(usados.filter((n) => n >= f.de! && n <= f.ate!));
    let proximo: number | null = null;
    for (let n = f.de; n <= f.ate; n++) if (!dentro.has(n)) { proximo = n; break; }
    return { ...f, usados: dentro.size, total: f.ate - f.de + 1, proximo };
  });
}

/**
 * Confere um conjunto de faixas antes de gravar.
 *
 * Faixas que se cruzam derrubam a promessa da sequência única — duas unidades
 * chegariam ao mesmo número. Por isso a recusa nomeia as duas unidades: quem
 * está montando a grade precisa saber com quem bateu, não só que bateu.
 */
export function conferirFaixas(
  faixas: { id: number; nome: string; de: number | null; ate: number | null }[],
): string | null {
  const definidas = faixas.filter((f) => f.de != null || f.ate != null);

  for (const f of definidas) {
    if (f.de == null || f.ate == null) return `${f.nome}: informe o início e o fim da faixa.`;
    if (f.de < 1) return `${f.nome}: o início da faixa precisa ser maior que zero.`;
    if (f.ate < f.de) return `${f.nome}: o fim da faixa não pode ser menor que o início.`;
  }

  const ordenadas = [...definidas].sort((a, b) => a.de! - b.de!);
  for (let i = 1; i < ordenadas.length; i++) {
    const anterior = ordenadas[i - 1];
    const atual = ordenadas[i];
    if (atual.de! <= anterior.ate!) {
      return `As faixas de ${anterior.nome} (${anterior.de}–${anterior.ate}) e `
        + `${atual.nome} (${atual.de}–${atual.ate}) se cruzam. `
        + `Numa sequência única cada número é de uma unidade só.`;
    }
  }
  return null;
}

/** Grava as faixas, tudo ou nada — grade meio aplicada é pior que nenhuma. */
export async function salvarFaixas(
  ctx: AuditContext,
  faixas: { id: number; de: number | null; ate: number | null }[],
) {
  return withAudit(ctx, async (tx) => {
    for (const f of faixas) {
      await tx.update(locations)
        .set({
          tombamentoDe: f.de, tombamentoAte: f.ate,
          updatedAt: new Date(), updatedBy: ctx.userId ?? null,
        })
        .where(and(eq(locations.id, f.id), eq(locations.organizationId, ctx.orgId!)));
    }
    return faixas.length;
  });
}

/**
 * O primeiro número a partir de `inicio` onde cabem `qtd` números **fora** de
 * qualquer bloco reservado.
 *
 * Existe porque bloco reservado é reservado: a unidade que não tem bloco não
 * pode continuar a sequência por cima da faixa de quem tem. Sem isto, a matriz
 * cadastrando um bem pegaria o número seguinte ao último usado — que cai
 * justamente dentro do bloco de uma filial — e o roubo só apareceria quando a
 * filial esbarrasse num tombo que ela nunca emitiu.
 */
export function primeiroForaDosBlocos(
  inicio: number,
  qtd: number,
  blocos: { de: number; ate: number }[],
): number {
  let n = inicio;
  for (const b of [...blocos].sort((x, y) => x.de - y.de)) {
    // intervalos [n, n+qtd-1] e [b.de, b.ate] se cruzam?
    if (n <= b.ate && b.de <= n + qtd - 1) n = b.ate + 1;
  }
  return n;
}

/** Os blocos reservados da organização, para a sequência geral desviar deles. */
export async function blocosReservados(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
): Promise<{ de: number; ate: number }[]> {
  const linhas = await tx.select({ de: locations.tombamentoDe, ate: locations.tombamentoAte })
    .from(locations)
    .where(and(
      eq(locations.organizationId, orgId), isNull(locations.deletedAt),
      isNotNull(locations.tombamentoDe), isNotNull(locations.tombamentoAte),
    ));
  return linhas.map((l) => ({ de: Number(l.de), ate: Number(l.ate) }));
}

/**
 * A faixa que vale para um local — a dele ou a da unidade acima.
 *
 * O bem fica numa sala, mas quem tem bloco é a filial. Subir a árvore é o que
 * permite configurar a numeração uma vez por unidade em vez de sala a sala.
 */
export async function faixaDoLocal(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
  locationId: number | null,
): Promise<{ id: number; nome: string; de: number; ate: number } | null> {
  if (!locationId) return null;

  const [r] = await tx.execute(sql`
    with recursive acima as (
      select id, name, parent_id, tombamento_de, tombamento_ate, 0 as nivel
        from locations
       where id = ${locationId} and organization_id = ${orgId} and deleted_at is null
      union all
      select p.id, p.name, p.parent_id, p.tombamento_de, p.tombamento_ate, a.nivel + 1
        from locations p join acima a on p.id = a.parent_id
       where p.organization_id = ${orgId} and p.deleted_at is null
    )
    select id, name, tombamento_de, tombamento_ate from acima
     where tombamento_de is not null and tombamento_ate is not null
     order by nivel asc limit 1
  `) as unknown as { id: number; name: string; tombamento_de: string; tombamento_ate: string }[];

  if (!r) return null;
  return { id: Number(r.id), nome: r.name, de: Number(r.tombamento_de), ate: Number(r.tombamento_ate) };
}

/**
 * O próximo tombo livre do bloco de um local.
 *
 * Devolve `null` quando o local não tem bloco — aí quem chama segue a sequência
 * geral. Quando o bloco existe mas acabou, **estoura**: seguir numerando fora
 * dele invadiria silenciosamente a faixa da unidade vizinha, que é justamente
 * o que a grade existe para impedir.
 */
export async function proximoDoBloco(
  tx: Parameters<Parameters<typeof withAudit>[1]>[0],
  orgId: number,
  locationId: number | null,
  prefixo: string,
  digitos: number,
): Promise<string | null> {
  const faixa = await faixaDoLocal(tx, orgId, locationId);
  if (!faixa) return null;

  const [r] = await tx.select({ max: sql<number>`coalesce(max(${numeroDaTag}), 0)` })
    .from(assets)
    .where(and(
      eq(assets.organizationId, orgId),
      daSerie(prefixo),
      sql`${numeroDaTag} between ${faixa.de} and ${faixa.ate}`,
    ));

  const maior = Number(r?.max ?? 0);
  const proximo = maior >= faixa.de ? maior + 1 : faixa.de;
  if (proximo > faixa.ate) {
    throw new Error(
      `A faixa de tombamento de ${faixa.nome} (${faixa.de} a ${faixa.ate}) acabou. `
      + `Amplie o bloco em Configurações › Numeração dos bens antes de cadastrar mais.`,
    );
  }
  return formatarTag(prefixo, proximo, digitos);
}
