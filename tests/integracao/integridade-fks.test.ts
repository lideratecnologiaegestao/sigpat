/**
 * V2-INTEGRIDADE (17/12/2026): toda FK entre duas tabelas da organização tem
 * a irmã composta `(organization_id, coluna) -> (organization_id, id)`.
 *
 * A migração 0043 criou 80. Uma tabela nova com FK para outra tabela da
 * organização, sem a composta, quebra este teste. Ficam de fora, de
 * propósito:
 * - referências a `users`: colunas de autor (revogado_por, sessions.user_id),
 *   porque o superadmin age dentro de outras organizações;
 * - `kb_*`: catálogo global do manual de TI.
 */
import { describe, it, expect } from "vitest";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { vehicleInsurances, vehicles, suppliers, assets } from "@/db/schema";
import { criarCenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("integridade: FKs compostas da organização", () => {
  it("toda FK entre tabelas da organização tem a composta", async () => {
    const r = await db.execute<{ tabela: string; coluna: string; referencia: string }>(sql`
      with simples as (
        select k.conrelid, k.confrelid, a.attnum, cl.relname as tabela, a.attname as coluna, pl.relname as referencia
          from pg_constraint k
          join pg_class cl on cl.oid = k.conrelid
          join pg_class pl on pl.oid = k.confrelid
          join pg_attribute a on a.attrelid = k.conrelid and a.attnum = k.conkey[1]
         where k.contype = 'f' and array_length(k.conkey, 1) = 1
           and cl.relnamespace = current_schema()::regnamespace
           and a.attname <> 'organization_id'
           and exists (select 1 from pg_attribute x where x.attrelid = k.conrelid and x.attname = 'organization_id' and not x.attisdropped)
           and exists (select 1 from pg_attribute x where x.attrelid = k.confrelid and x.attname = 'organization_id' and not x.attisdropped)
      )
      select s.tabela, s.coluna, s.referencia from simples s
       where s.referencia <> 'users' and s.tabela !~ '^kb_' and s.referencia !~ '^kb_'
         and not exists (
           select 1 from pg_constraint c
            where c.contype = 'f' and c.conrelid = s.conrelid and c.confrelid = s.confrelid
              and array_length(c.conkey, 1) = 2
              and s.attnum = any(c.conkey)
              and (select attnum from pg_attribute where attrelid = s.conrelid and attname = 'organization_id') = any(c.conkey)
              and c.convalidated
         )
       order by 1, 2`);
    expect(r.map((x) => `${x.tabela}.${x.coluna} -> ${x.referencia}`)).toEqual([]);
  });

  it("o banco recusa referência cruzada gravada direto, sem passar pelo app", async () => {
    const a = await criarCenario("FK A");
    const b = await criarCenario("FK B");
    const [vA] = await db.insert(vehicles).values({ organizationId: a.org.id, plate: "FKA1A11" }).returning({ id: vehicles.id });
    const [fB] = await db.insert(suppliers).values({ organizationId: b.org.id, name: "Fornecedor B" }).returning({ id: suppliers.id });
    await expect(db.insert(vehicleInsurances).values({
      organizationId: a.org.id, vehicleId: vA.id, seguradora: "X", supplierId: fB.id,
    })).rejects.toThrow();
    await expect(db.insert(assets).values({
      organizationId: a.org.id, name: "Bem com local alheio", locationId: b.locais.matriz.id,
    })).rejects.toThrow();
    // a mesma gravação com o local da própria organização passa
    const [ok] = await db.insert(assets).values({
      organizationId: a.org.id, name: "Bem com local próprio", locationId: a.locais.matriz.id,
    }).returning({ id: assets.id });
    expect(ok.id).toBeGreaterThan(0);
  });
});
