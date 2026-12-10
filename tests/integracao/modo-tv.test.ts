import { describe, it, expect, beforeAll } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { permissions, rolePermissions, roles, userRoles } from "@/db/schema";
import { carregarCartao, ehContaDeTv, painelDe, PAINEL_DO_PERFIL } from "@/modules/painel";
import { escopoDe } from "@/modules/escopo";
import { PERFIL_TV } from "@/lib/modo-tv";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * A conta da TV da portaria (PERF-09): quem tem o papel fica preso ao modo TV,
 * e o que a TV mostra são só contagens — nome, tombamento e valor não aparecem
 * para quem passa na frente da tela.
 */

async function conceder(roleId: number, chaves: string[]) {
  for (const chave of chaves) {
    const [resource, action] = chave.split(":");
    let [p] = await db.select({ id: permissions.id }).from(permissions)
      .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
    if (!p) [p] = await db.insert(permissions).values({ resource, action, label: chave }).returning({ id: permissions.id });
    await db.insert(rolePermissions).values({ roleId, permissionId: p.id });
  }
}

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("conta de TV", () => {
  let c: Cenario;
  let tv: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let pessoa: Awaited<ReturnType<typeof criarUsuarioComPapel>>;

  beforeAll(async () => {
    c = await criarCenario("Entidade da TV");
    tv = await criarUsuarioComPapel(c.org.id, "TV da portaria");
    await db.update(roles).set({ slug: PERFIL_TV }).where(eq(roles.id, tv.papel.id));
    // a entidade deu acesso a mais ao papel: nem assim a TV mostra lista de nomes
    await conceder(tv.papel.id, ["asset:view", "vehicle:view", "movement:view", "trip:view"]);
    pessoa = await criarUsuarioComPapel(c.org.id, "Gestor");
    await conceder(pessoa.papel.id, ["asset:view"]);
  });

  it("reconhece a conta da TV, e só ela", async () => {
    expect(await ehContaDeTv(tv.sessao)).toBe(true);
    expect(await ehContaDeTv(pessoa.sessao)).toBe(false);
    expect(await ehContaDeTv({ ...tv.sessao, isSuperAdmin: true })).toBe(false);
  });

  it("o painel pronto da TV é o do perfil, só com contagens", async () => {
    const painel = await painelDe(tv.sessao);
    expect(painel.padrao).toBe(true);
    expect(painel.perfis).toEqual([PERFIL_TV]);
    expect(painel.cartoes).toEqual(PAINEL_DO_PERFIL[PERFIL_TV]);
    // movement:view e trip:view abririam cartões com nomes; o conjunto da TV não os tem
    expect(painel.cartoes).not.toContain("movimentacoes-agora");
    expect(painel.cartoes).not.toContain("viagens-atrasadas");

    const escopo = await escopoDe(tv.sessao);
    for (const chave of painel.cartoes) {
      const dados = await carregarCartao(chave, tv.sessao, escopo, []);
      expect(["resumo", "barras", "frota"], chave).toContain(dados.tipo);
    }
  });

  it("vínculo revogado ou papel apagado soltam a conta", async () => {
    await db.update(userRoles).set({ deletedAt: new Date() }).where(eq(userRoles.userId, tv.usuario.id));
    expect(await ehContaDeTv(tv.sessao)).toBe(false);
    expect((await painelDe(tv.sessao)).perfis).toEqual([]);

    await db.update(userRoles).set({ deletedAt: null }).where(eq(userRoles.userId, tv.usuario.id));
    expect(await ehContaDeTv(tv.sessao)).toBe(true);
    await db.update(roles).set({ deletedAt: new Date() }).where(eq(roles.id, tv.papel.id));
    expect(await ehContaDeTv(tv.sessao)).toBe(false);
  });
});
