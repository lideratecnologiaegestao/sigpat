import "server-only";
import { and, eq, isNull, isNotNull, lt, lte, sql, inArray } from "drizzle-orm";
import { db } from "@/db";
import { assets, consumables, licenses, maintenances, realEstate } from "@/db/schema";
import { escopoDe_, condicaoManutencao, type Escopo } from "./escopo";

export type Alert = { id: number; title: string; detail: string; href: string };
export type AlertGroups = {
  overdueCheckins: Alert[];
  lowStock: Alert[];
  expiringLicenses: Alert[];
  overdueMaintenance: Alert[];
  /** Contratos de locação a vencer ou já vencidos. */
  contratosDeAluguel: Alert[];
  total: number;
};

/**
 * Pendências da organização.
 *
 * `escopo` é opcional porque há dois usos legítimos e diferentes: o resumo por
 * e-mail e a API falam pela organização inteira; a tela fala com uma pessoa, e
 * mostrar a ela a pendência de uma filial que ela não administra é ruído — além
 * de contar o que existe do outro lado.
 */
export async function computeAlerts(org: number, escopo?: Escopo): Promise<AlertGroups> {
  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 24 * 3600 * 1000);
  const recorte = {
    bens: escopo ? escopoDe_.assets(escopo) : undefined,
    consumiveis: escopo ? escopoDe_.consumables(escopo) : undefined,
    manutencao: escopo ? condicaoManutencao(escopo) : undefined,
    imoveis: escopo ? escopoDe_.realEstate(escopo) : undefined,
  };

  const in60 = new Date(now.getTime() + 60 * 24 * 3600 * 1000);

  const [overdue, low, lic, maint, alugueis] = await Promise.all([
    db.select({ id: assets.id, name: assets.name, tag: assets.assetTag, due: assets.expectedCheckin })
      .from(assets)
      .where(and(eq(assets.organizationId, org), isNull(assets.deletedAt), isNotNull(assets.assignedToId), lt(assets.expectedCheckin, now), recorte.bens)),
    db.select({ id: consumables.id, name: consumables.name, qty: consumables.qty, min: consumables.minQty })
      .from(consumables)
      .where(and(eq(consumables.organizationId, org), isNull(consumables.deletedAt), sql`${consumables.qty} <= ${consumables.minQty}`, recorte.consumiveis)),
    // Licença não tem filial nem departamento: é da organização inteira, e por
    // isso não recebe recorte.
    db.select({ id: licenses.id, name: licenses.name, exp: licenses.expirationDate })
      .from(licenses)
      .where(and(eq(licenses.organizationId, org), isNull(licenses.deletedAt), isNotNull(licenses.expirationDate), lte(licenses.expirationDate, in30))),
    db.select({ id: maintenances.id, title: maintenances.title, due: maintenances.expectedCompletionDate })
      .from(maintenances)
      .where(and(eq(maintenances.organizationId, org), isNull(maintenances.deletedAt), inArray(maintenances.status, ["scheduled", "in_progress"]), isNotNull(maintenances.expectedCompletionDate), lt(maintenances.expectedCompletionDate, now), recorte.manutencao)),
    // Sessenta dias é o prazo com que se renegocia um aluguel sem pressa; menos
    // que isso já é correria, e é para evitar a correria que o alerta existe.
    db.select({
      id: realEstate.id, name: realEstate.name, fim: realEstate.contratoFim,
      valor: realEstate.aluguelValor, locador: realEstate.locador,
    })
      .from(realEstate)
      .where(and(
        eq(realEstate.organizationId, org), isNull(realEstate.deletedAt),
        eq(realEstate.occupancy, "rented"),
        isNotNull(realEstate.contratoFim), lte(realEstate.contratoFim, in60),
        recorte.imoveis,
      )),
  ]);

  const fmt = (d: unknown) => (d ? new Date(d as string).toLocaleDateString("pt-BR") : "");

  const overdueCheckins: Alert[] = overdue.map((a) => ({ id: a.id, title: `${a.name} (${a.tag})`, detail: `Devolução prevista ${fmt(a.due)}`, href: `/ativos/${a.id}` }));
  const lowStock: Alert[] = low.map((c) => ({ id: c.id, title: c.name, detail: `Saldo ${c.qty} ≤ mínimo ${c.min}`, href: `/almoxarifado/${c.id}` }));
  const expiringLicenses: Alert[] = lic.map((l) => ({ id: l.id, title: l.name, detail: `Vence ${fmt(l.exp)}`, href: `/licencas/${l.id}` }));
  const overdueMaintenance: Alert[] = maint.map((m) => ({ id: m.id, title: m.title, detail: `Prevista ${fmt(m.due)}`, href: `/manutencao/${m.id}` }));

  const dinheiro = (v: unknown) =>
    v == null ? "" : ` — ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(v))}/mês`;
  const contratosDeAluguel: Alert[] = alugueis.map((i) => {
    const vencido = i.fim ? new Date(i.fim) < now : false;
    return {
      id: i.id,
      title: i.name,
      detail: `${vencido ? "Contrato vencido em" : "Contrato vence em"} ${fmt(i.fim)}`
        + `${i.locador ? ` · ${i.locador}` : ""}${dinheiro(i.valor)}`,
      href: `/imoveis/${i.id}`,
    };
  });

  const total = overdueCheckins.length + lowStock.length + expiringLicenses.length
    + overdueMaintenance.length + contratosDeAluguel.length;
  return { overdueCheckins, lowStock, expiringLicenses, overdueMaintenance, contratosDeAluguel, total };
}
