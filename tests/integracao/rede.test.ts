import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, netProfiles, roleScopes } from "@/db/schema";
import { escopoDe, adicionarRecorte, ESCOPO_TOTAL, type Escopo } from "@/modules/escopo";
import {
  salvarPerfil, removerPerfil, previaDaImportacao, importarPerfis, listarPerfis, perfilDoBem,
} from "@/modules/rede";
import { lerArquivoDeRede } from "@/lib/rede/importar";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Perfil de rede (FR-02): a área é a do bem, o endereço não se repete, o
 * intermediário não fecha ciclo, e a importação não grava nem revela o que é
 * de outra área.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("perfil de rede dos bens (FR-02)", () => {
  let c: Cenario;
  const bem: Record<string, number> = {};
  /** Vê a organização toda, altera só a Filial A. */
  let veTudoAlteraA: Escopo;
  /** Vê e altera só a Filial A. */
  let soA: Escopo;

  beforeAll(async () => {
    c = await criarCenario("Prefeitura da Rede");
    const criar = async (chave: string, nome: string, locationId: number) => {
      const [a] = await db.insert(assets).values({
        organizationId: c.org.id, assetTag: chave, name: nome, locationId, statusId: c.status.disponivel.id,
      }).returning({ id: assets.id });
      bem[chave] = a.id;
    };
    await criar("R-A1", "Switch A1", c.locais.filialA.id);
    await criar("R-A2", "Switch A2", c.locais.filialA.id);
    await criar("R-A3", "Switch A3", c.locais.filialA.id);
    await criar("R-A4", "Roteador A4", c.locais.filialA.id);
    await criar("R-G1", "Gêmeo", c.locais.filialA.id);
    await criar("R-G2", "Gêmeo", c.locais.filialA.id);
    await criar("R-B1", "Switch B1", c.locais.filialB.id);

    const u1 = await criarUsuarioComPapel(c.org.id, "TI setorial A");
    await adicionarRecorte({ ...c.ctx }, u1.papel.id, { somenteLeitura: true });
    await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: u1.papel.id, locationId: c.locais.filialA.id });
    veTudoAlteraA = await escopoDe(u1.sessao);

    const u2 = await criarUsuarioComPapel(c.org.id, "Só a filial A");
    await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: u2.papel.id, locationId: c.locais.filialA.id });
    soA = await escopoDe(u2.sessao);
  });

  it("cria o perfil e recusa o mesmo endereço em outro bem; serial pode repetir", async () => {
    await salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-A1"], { platform: "huawei-vrp", host: "10.1.0.1", credentialRef: "switches-sede" });
    const p = await perfilDoBem(c.org.id, bem["R-A1"]);
    expect(p).toMatchObject({ host: "10.1.0.1", port: 22, protocol: "ssh", credentialRef: "switches-sede" });

    await expect(salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-A2"], { host: "10.1.0.1" }))
      .rejects.toThrow(/já é do bem "Switch A1" \(R-A1\)/);

    await salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-G1"], { host: "COM3", protocol: "serial" });
    await salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-G2"], { host: "com3", protocol: "serial", serialBaud: 115200 });
    expect((await perfilDoBem(c.org.id, bem["R-G2"]))?.serialBaud).toBe(115200);
  });

  it("o endereço de um bem fora da vista não é revelado", async () => {
    await salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-B1"], { host: "10.2.0.1" });
    await expect(salvarPerfil(c.ctx, soA, bem["R-A3"], { host: "10.2.0.1" }))
      .rejects.toThrow(/outro bem, fora da sua área/);
  });

  it("intermediário: SSH, sem ciclo, nunca na serial", async () => {
    const a1 = (await perfilDoBem(c.org.id, bem["R-A1"]))!.id;
    await salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-A2"], { host: "10.1.0.2", jumpProfileId: a1 });
    const a2 = (await perfilDoBem(c.org.id, bem["R-A2"]))!.id;
    await expect(salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-A1"], { host: "10.1.0.1", jumpProfileId: a2 }))
      .rejects.toThrow(/ciclo/);
    await expect(salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-A1"], { host: "10.1.0.1", jumpProfileId: a1 }))
      .rejects.toThrow(/ciclo/);
    const serial = (await perfilDoBem(c.org.id, bem["R-G1"]))!.id;
    await expect(salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-A3"], { host: "10.1.0.3", jumpProfileId: serial }))
      .rejects.toThrow(/precisa ser acessado por SSH/);
    await expect(salvarPerfil(c.ctx, ESCOPO_TOTAL, bem["R-G1"], { host: "COM3", protocol: "serial", jumpProfileId: a1 }))
      .rejects.toThrow(/serial não usa/);
  });

  it("não retira o perfil de quem serve de intermediário; retirar é soft delete", async () => {
    await expect(removerPerfil(c.ctx, bem["R-A1"])).rejects.toThrow(/passam por este/);
    expect(await removerPerfil(c.ctx, bem["R-G2"])).toBe(true);
    const [p] = await db.select({ deletedAt: netProfiles.deletedAt }).from(netProfiles)
      .where(eq(netProfiles.assetId, bem["R-G2"]));
    expect(p.deletedAt).not.toBeNull();
    expect(await perfilDoBem(c.org.id, bem["R-G2"])).toBeNull();
  });

  it("a lista respeita a área de quem vê", async () => {
    const todos = (await listarPerfis(c.org.id, ESCOPO_TOTAL)).linhas.map((l) => l.tombamento);
    expect(todos).toContain("R-B1");
    const deA = (await listarPerfis(c.org.id, soA)).linhas.map((l) => l.tombamento);
    expect(deA).not.toContain("R-B1");
    expect(deA).toContain("R-A1");
  });

  it("prévia: o que acontece com cada linha, para quem vê tudo e altera a Filial A", async () => {
    const csv = [
      "tombamento;nome;ip",
      "R-A1;;10.1.0.1",      // já tem perfil
      "R-B1;;10.2.0.9",      // outra área
      ";Gêmeo;10.1.0.50",    // dois bens com esse nome
      "R-ZZ;;10.1.0.60",     // não existe
      "R-A3;;10.1.0.2",      // endereço do Switch A2
      "R-A4;;10.1.0.4",      // entra
      "R-A4;;10.1.0.5",      // repetido
      "R-A3;;10.1.0.999",    // inválido
    ].join("\n");
    const p = await previaDaImportacao(c.org.id, veTudoAlteraA, lerArquivoDeRede("x.csv", csv), { atualizar: false });
    expect(p.linhas.map((l) => l.situacao)).toEqual([
      "ja-tem-perfil", "so-consulta", "ambiguo", "sem-bem", "endereco-de-outro-bem", "novo", "repetido-no-arquivo", "invalido",
    ]);
    expect(p.linhas[4].mensagem).toMatch(/Switch A2/);
    expect(p.aplicar.map((a) => a.linha.bem?.id)).toEqual([bem["R-A4"]]);

    const comAtualizar = await previaDaImportacao(c.org.id, veTudoAlteraA, lerArquivoDeRede("x.csv", csv), { atualizar: true });
    expect(comAtualizar.linhas[0].situacao).toBe("atualizar");
  });

  it("prévia não revela bem de outra área para quem não o enxerga", async () => {
    const p = await previaDaImportacao(c.org.id, soA, lerArquivoDeRede("x.csv", "tombamento;ip\nR-B1;10.9.9.9\nR-A3;10.2.0.1\n"), { atualizar: false });
    expect(p.linhas[0]).toMatchObject({ situacao: "sem-bem", bem: null });
    expect(p.linhas[1].situacao).toBe("endereco-de-outro-bem");
    expect(p.linhas[1].mensagem).not.toMatch(/B1/);
  });

  it("importa, liga o intermediário do próprio arquivo e não apaga o que o arquivo não traz", async () => {
    const csv = "tombamento;nome;ip;intermediario;usuario\nR-A4;roteador;10.1.0.4;;\nR-A3;sw3;10.1.0.3;roteador;adm\nR-A1;;10.1.0.1;;novo-adm\n";
    const consultados: number[] = [];
    const r = await importarPerfis(c.ctx, ESCOPO_TOTAL, lerArquivoDeRede("x.csv", csv), { atualizar: true },
      async (id) => { consultados.push(id); return null; });
    expect(r).toMatchObject({ criados: 2, atualizados: 1, intermediarios: 1 });
    // cada bem passou pelo guarda antes de gravar
    expect(consultados.sort()).toEqual([bem["R-A1"], bem["R-A3"], bem["R-A4"]].sort());

    const a3 = await perfilDoBem(c.org.id, bem["R-A3"]);
    const a4 = await perfilDoBem(c.org.id, bem["R-A4"]);
    expect(a3).toMatchObject({ username: "adm", jumpProfileId: a4!.id, intermediario: "10.1.0.4" });
    // atualizou o usuário e manteve a credencial, que o arquivo não trazia
    expect(await perfilDoBem(c.org.id, bem["R-A1"])).toMatchObject({ username: "novo-adm", credentialRef: "switches-sede" });
  });

  it("o guarda da ação tem a última palavra sobre cada bem", async () => {
    const r = await importarPerfis(c.ctx, ESCOPO_TOTAL, lerArquivoDeRede("x.txt", "10.1.0.77 R-G2\n"), { atualizar: false },
      async () => "fora da sua área");
    expect(r).toMatchObject({ criados: 0, pulados: 1 });
    expect(r.avisos[0]).toMatch(/fora da sua área/);
    const vivos = await db.select({ id: netProfiles.id }).from(netProfiles)
      .where(and(eq(netProfiles.assetId, bem["R-G2"]), isNull(netProfiles.deletedAt)));
    expect(vivos).toEqual([]);
  });
});
