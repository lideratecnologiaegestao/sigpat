import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, vehicles, kits, accessories, consumables, components, realEstate, people } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { escopoDe, alcanca, alcancaParaAlterar, type Escopo } from "@/modules/escopo";
import type { SessionPayload } from "@/lib/session";

/**
 * Porteiro das Server Actions.
 *
 * Reúne as três perguntas que toda alteração precisa responder antes de tocar
 * o banco: quem é, se tem a permissão, e se o registro está dentro da sua
 * área. A terceira é a que costuma faltar — a permissão diz que a pessoa pode
 * editar veículos, não que pode editar *aquele* veículo.
 */

type Tabela = "asset" | "vehicle" | "kit" | "accessory" | "consumable" | "component" | "real_estate" | "person";

/** Colunas de abrangência de cada cadastro. */
async function recorteDoRegistro(tipo: Tabela, id: number, orgId: number) {
  switch (tipo) {
    case "asset": {
      const [r] = await db.select({
        locationId: assets.locationId, departmentId: assets.departmentId,
        companyId: assets.companyId, categoryId: assets.categoryId,
      }).from(assets).where(and(eq(assets.id, id), eq(assets.organizationId, orgId)));
      return r ?? null;
    }
    case "vehicle": {
      const [r] = await db.select({ locationId: vehicles.locationId, categoryId: vehicles.categoryId })
        .from(vehicles).where(and(eq(vehicles.id, id), eq(vehicles.organizationId, orgId)));
      return r ?? null;
    }
    case "kit": {
      const [r] = await db.select({ locationId: kits.locationId, categoryId: kits.categoryId })
        .from(kits).where(and(eq(kits.id, id), eq(kits.organizationId, orgId)));
      return r ?? null;
    }
    case "accessory": {
      const [r] = await db.select({ locationId: accessories.locationId, categoryId: accessories.categoryId })
        .from(accessories).where(and(eq(accessories.id, id), eq(accessories.organizationId, orgId)));
      return r ?? null;
    }
    case "consumable": {
      const [r] = await db.select({ locationId: consumables.locationId, categoryId: consumables.categoryId })
        .from(consumables).where(and(eq(consumables.id, id), eq(consumables.organizationId, orgId)));
      return r ?? null;
    }
    case "component": {
      const [r] = await db.select({ locationId: components.locationId, categoryId: components.categoryId })
        .from(components).where(and(eq(components.id, id), eq(components.organizationId, orgId)));
      return r ?? null;
    }
    case "real_estate": {
      const [r] = await db.select({ locationId: realEstate.locationId, categoryId: realEstate.categoryId })
        .from(realEstate).where(and(eq(realEstate.id, id), eq(realEstate.organizationId, orgId)));
      return r ?? null;
    }
    case "person": {
      const [r] = await db.select({ departmentId: people.departmentId })
        .from(people).where(and(eq(people.id, id), eq(people.organizationId, orgId)));
      return r ?? null;
    }
  }
}

const NOME: Record<Tabela, string> = {
  asset: "Este bem", vehicle: "Este veículo", kit: "Este kit",
  accessory: "Este acessório", consumable: "Este item", component: "Este componente",
  real_estate: "Este imóvel", person: "Esta pessoa",
};

/**
 * Confere sessão, permissão e abrangência de um registro existente.
 * Use em toda ação que altera algo já cadastrado.
 */
export async function autorizar(
  permissao: string,
  alvo: { tipo: Tabela; id: number },
): Promise<{ s: SessionPayload; escopo: Escopo }> {
  const s = await requireUser();
  await assertCan(s, permissao);
  const escopo = await escopoDe(s);

  if (!escopo.irrestrito) {
    const recorte = await recorteDoRegistro(alvo.tipo, alvo.id, s.orgId);
    if (!recorte) throw new Error("Registro não encontrado.");
    // Cada recorte decide por si (docs/21, 4.1): enxergar não é poder alterar.
    if (!alcancaParaAlterar(escopo, recorte)) {
      throw new Error(alcanca(escopo, recorte)
        ? `Você pode consultar, mas não alterar: ${NOME[alvo.tipo].toLowerCase()} é de outra área. Quem altera é a área responsável por ele.`
        : `${NOME[alvo.tipo]} está fora da sua área de atuação. Fale com quem administra o sistema se precisar de acesso.`);
    }
  }
  return { s, escopo };
}

/**
 * Confere sessão, permissão e abrangência do DESTINO de um cadastro novo.
 *
 * Sem isto, quem responde pela filial A cadastraria um bem já apontando para a
 * filial B — entraria pela porta dos fundos no que não é seu.
 */
export async function autorizarCriacao(
  permissao: string,
  destino: { locationId?: number | null; departmentId?: number | null; companyId?: number | null; categoryId?: number | null },
): Promise<{ s: SessionPayload; escopo: Escopo }> {
  const s = await requireUser();
  await assertCan(s, permissao);
  const escopo = await escopoDe(s);

  if (!escopo.irrestrito && !alcancaParaAlterar(escopo, destino)) {
    throw new Error(alcanca(escopo, destino)
      ? "Você pode consultar essa área, mas não cadastrar nela: escolha um local ou departamento da sua área."
      : "O local, departamento ou categoria escolhido está fora da sua área de atuação.");
  }
  return { s, escopo };
}
