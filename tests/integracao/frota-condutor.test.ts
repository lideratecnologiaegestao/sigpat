import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { vehicles, people, permissions, rolePermissions } from "@/db/schema";
import { withAudit } from "@/db/context";
import {
  registrarSaida, viagensAbertas, historicoViagens, condutorDoUsuario, ehCondutorDaViagem,
} from "@/modules/frota";
import { espelharRecursosNovos } from "@/db/permissoes-espelho";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * O Condutor (`trip:own`, PERF-04) vê e registra só as viagens em que dirige —
 * como usuário do sistema ou como a pessoa do cadastro ligada à conta dele.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("viagens do próprio condutor", () => {
  let c: Cenario;
  let motorista: { id: number };       // usuário com pessoa ligada (tem CNH no cadastro)
  let semCadastro: { id: number };     // usuário sem pessoa ligada
  let outro: { id: number };           // pessoa sem conta
  const viagem: Record<string, number> = {};
  const veiculo: Record<string, number> = {};

  beforeAll(async () => {
    c = await criarCenario("Entidade do Condutor");
    motorista = (await criarUsuarioComPapel(c.org.id, "Condutor")).usuario;
    semCadastro = (await criarUsuarioComPapel(c.org.id, "Condutor sem cadastro")).usuario;

    const [pessoaDoMotorista] = await db.insert(people).values({
      organizationId: c.org.id, name: "Motorista com login", type: "colaborador",
      cnh: "11111111111", cnhCategoria: "D", userId: motorista.id,
    }).returning({ id: people.id });
    const [p2] = await db.insert(people).values({
      organizationId: c.org.id, name: "Outro motorista", type: "colaborador", cnh: "22222222222", cnhCategoria: "B",
    }).returning({ id: people.id });
    outro = p2;

    for (const placa of ["CDA1A11", "CDB1B11", "CDC1C11"]) {
      const [v] = await db.insert(vehicles).values({
        organizationId: c.org.id, plate: placa, brand: "VW", model: "Gol",
        odometer: 500, loanable: true, situacao: "disponivel", locationId: c.locais.filialA.id,
      }).returning({ id: vehicles.id });
      veiculo[placa] = v.id;
    }
    const sair = (vehicleId: number, condutorTipo: "person" | "user", condutorId: number) => registrarSaida(c.ctx, {
      vehicleId, condutorTipo, condutorId, odometroSaida: 500, origem: "Pátio", destino: "Centro", motivo: "Teste",
    });
    viagem.comoPessoa = await sair(veiculo.CDA1A11, "person", pessoaDoMotorista.id);
    viagem.comoUsuario = await sair(veiculo.CDB1B11, "user", semCadastro.id);
    viagem.deOutro = await sair(veiculo.CDC1C11, "person", outro.id);
  });

  it("ao volante, o usuário é a pessoa ligada à conta — com a CNH dela", async () => {
    expect(await condutorDoUsuario(c.org.id, motorista.id)).toMatchObject({ tipo: "person" });
    expect(await condutorDoUsuario(c.org.id, semCadastro.id)).toEqual({ tipo: "user", id: semCadastro.id });
  });

  it("reconhece o condutor pela pessoa ligada e pela própria conta", async () => {
    expect(await ehCondutorDaViagem(c.org.id, viagem.comoPessoa, motorista.id)).toBe(true);
    expect(await ehCondutorDaViagem(c.org.id, viagem.comoUsuario, semCadastro.id)).toBe(true);
    expect(await ehCondutorDaViagem(c.org.id, viagem.deOutro, motorista.id)).toBe(false);
    expect(await ehCondutorDaViagem(c.org.id, viagem.comoUsuario, motorista.id)).toBe(false);
  });

  it("as listas do condutor trazem só as viagens dele", async () => {
    const minhas = await viagensAbertas(c.org.id, motorista.id);
    expect(minhas.map((t) => t.id)).toEqual([viagem.comoPessoa]);
    expect((await viagensAbertas(c.org.id)).length).toBeGreaterThanOrEqual(3);

    expect(await historicoViagens(c.org.id, veiculo.CDC1C11, 50, motorista.id)).toEqual([]);
    expect((await historicoViagens(c.org.id, veiculo.CDC1C11, 50)).length).toBe(1);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("espelho único de recurso novo", () => {
  it("copia as concessões do recurso de origem, com o mesmo efeito, só para recurso novo", async () => {
    const c = await criarCenario("Entidade do Espelho");
    const { papel } = await criarUsuarioComPapel(c.org.id, "Usa a origem");
    const sufixo = Date.now();
    const origem = `xorig${sufixo}`, novo = `xnovo${sufixo}`;

    const perms = await db.insert(permissions).values(
      [origem, novo].flatMap((r) => ["view", "update", "delete"].map((a) => ({ resource: r, action: a, label: `${r}:${a}` }))),
    ).returning();
    const id = (r: string, a: string) => perms.find((p) => p.resource === r && p.action === a)!.id;
    await db.insert(rolePermissions).values([
      { roleId: papel.id, permissionId: id(origem, "view"), effect: "allow" },
      { roleId: papel.id, permissionId: id(origem, "delete"), effect: "deny" },
    ]);

    // recurso que não é novo: nada acontece
    const nada = await withAudit(c.ctx, (tx) => espelharRecursosNovos(tx, { [novo]: origem }, new Set()));
    expect(nada).toBe(0);

    const n = await withAudit(c.ctx, (tx) => espelharRecursosNovos(tx, { [novo]: origem }, new Set([novo])));
    expect(n).toBeGreaterThanOrEqual(2);

    const doNovo = await db.select({ permissionId: rolePermissions.permissionId, effect: rolePermissions.effect })
      .from(rolePermissions)
      .where(and(eq(rolePermissions.roleId, papel.id), isNull(rolePermissions.deletedAt)));
    const efeito = (a: string) => doNovo.find((x) => x.permissionId === id(novo, a))?.effect;
    expect(efeito("view")).toBe("allow");
    expect(efeito("delete")).toBe("deny");   // a recusa também é espelhada
    expect(efeito("update")).toBeUndefined(); // o que a origem não tinha, o novo não ganha
  });
});
