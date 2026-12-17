/**
 * V2-10 (17/12/2026): o recorte do grupo (até onde os membros enxergam)
 * aceitava local, departamento, empresa e categoria de OUTRA organização, e a
 * tela do grupo fazia o `join` só pelo id e exibia o nome do registro alheio.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { db } from "@/db";
import { companies, roleScopes } from "@/db/schema";
import { adicionarRecorte, recortesDoGrupo } from "@/modules/escopo";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("recorte do grupo: dimensões da própria organização", () => {
  let a: Cenario;
  let b: Cenario;
  let papelA: number;
  let empresaB: number;

  beforeAll(async () => {
    a = await criarCenario("Recorte A");
    b = await criarCenario("Recorte B");
    papelA = (await criarUsuarioComPapel(a.org.id, "Setorial")).papel.id;
    [{ id: empresaB }] = await db.insert(companies).values({ organizationId: b.org.id, name: "Empresa B" })
      .returning({ id: companies.id });
  });

  it("recusa local, departamento, empresa e categoria de outra organização", async () => {
    await expect(adicionarRecorte(a.ctx, papelA, { locationId: b.locais.filialA.id })).rejects.toThrow(/Local/);
    await expect(adicionarRecorte(a.ctx, papelA, { departmentId: b.deptos.louvor.id })).rejects.toThrow(/Departamento/);
    await expect(adicionarRecorte(a.ctx, papelA, { companyId: empresaB })).rejects.toThrow(/Empresa/);
    await expect(adicionarRecorte(a.ctx, papelA, { categoryId: b.categorias.informatica.id })).rejects.toThrow(/Categoria/);
    expect(await recortesDoGrupo(a.org.id, papelA)).toHaveLength(0);
  });

  it("aceita as dimensões da própria organização", async () => {
    await adicionarRecorte(a.ctx, papelA, { locationId: a.locais.filialA.id, categoryId: a.categorias.informatica.id });
    const r = await recortesDoGrupo(a.org.id, papelA);
    expect(r).toHaveLength(1);
    expect(r[0].local).toBe("Filial A");
  });

  it("dado legado cruzado não expõe o nome do registro alheio na tela", async () => {
    // simula uma linha gravada antes da correção, direto no banco
    await db.insert(roleScopes).values({
      organizationId: a.org.id, roleId: papelA, locationId: b.locais.filialB.id,
    });
    const r = await recortesDoGrupo(a.org.id, papelA);
    const cruzado = r.find((x) => x.locationId === b.locais.filialB.id);
    expect(cruzado).toBeTruthy();
    expect(cruzado!.local).toBeNull();
  });
});
