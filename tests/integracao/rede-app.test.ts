import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { db } from "@/db";
import {
  assets, auditOutbox, netCommands, netConfigBackups, netInstallations, netProfiles, organizations, permissions,
  rolePermissions, roleScopes, users,
} from "@/db/schema";
import { autenticarDispositivo, criarDispositivo } from "@/modules/devices";
import { codigoAgora } from "@/lib/totp";
import { ERRO_DE_ENTRADA } from "@/modules/entrada";
import { iniciarCadastro, confirmarCadastro, desativar } from "@/modules/two-factor";
import { criarPedido, redefinir } from "@/modules/password-reset";
import {
  autenticarInstalacao, confirmarCodigoNoApp, entrarNoApp, equipamentosDoApp, listarInstalacoes,
  registrarBackup, registrarComandos, registrarDiagnostico, revogarInstalacao, contextoDa,
  type Instalacao,
} from "@/modules/rede-app";
import { ComandoSchema } from "@/lib/rede/api-app";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * API do app SIGPAT Rede (FR-07): o login pede o 2º fator e cria um token por
 * computador; a lista respeita a área; o app devolve comandos, cópias de
 * configuração e diagnósticos; token revogado ou de outra organização é recusado.
 */

const SENHA = "senha-do-tecnico-123";
let ipSeq = 0;
/** Um endereço por chamada: o limite por IP é em memória e compartilhado entre testes. */
const ip = () => `10.77.0.${++ipSeq}`;
const agora = () => new Date().toISOString();

async function conceder(roleId: number, chaves: string[]) {
  for (const chave of chaves) {
    const [resource, action] = chave.split(":");
    let [p] = await db.select({ id: permissions.id }).from(permissions)
      .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
    if (!p) [p] = await db.insert(permissions).values({ resource, action, label: chave }).returning({ id: permissions.id });
    await db.insert(rolePermissions).values({ roleId, permissionId: p.id });
  }
}

/** Técnico com senha, autenticador ligado e o papel dado. */
async function tecnico(c: Cenario, nome: string, chaves: string[], local?: number) {
  const u = await criarUsuarioComPapel(c.org.id, nome);
  await db.update(users).set({ passwordHash: await hash(SENHA) }).where(eq(users.id, u.usuario.id));
  const { segredo } = await iniciarCadastro({ ...c.ctx, userId: u.usuario.id }, u.usuario.id, u.usuario.email);
  await confirmarCadastro({ ...c.ctx, userId: u.usuario.id }, u.usuario.id, codigoAgora(segredo));
  await conceder(u.papel.id, chaves);
  if (local) await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: u.papel.id, locationId: local });
  return { ...u, segredo };
}

/**
 * Código do autenticador ainda NÃO usado: o mesmo código vale uma vez só
 * (RFC 6238, 5.2). Anda pelos passos aceitos (−1, 0, +1) e, esgotados, espera
 * o próximo — como faria a pessoa diante do celular.
 */
// O passo usado fica marcado POR CONTA (não por segredo): recadastrar o
// autenticador não libera de novo o passo que a conta acabou de usar.
const ultimoPasso = new Map<string, number>();
async function codigoInedito(conta: string, segredo: string): Promise<string> {
  for (;;) {
    const atual = Math.floor(Date.now() / 30_000);
    const passo = Math.max(atual - 1, (ultimoPasso.get(conta) ?? -Infinity) + 1);
    if (passo <= atual + 1) {
      ultimoPasso.set(conta, passo);
      return codigoAgora(segredo, passo * 30_000);
    }
    await new Promise((r) => setTimeout(r, 1_000));
  }
}

/** Faz as duas etapas e devolve o token. */
async function conectar(email: string, segredo: string, maquina = "NOTE-TI") {
  const e = await entrarNoApp({ email, senha: SENHA }, ip(), "teste");
  if (e.tipo !== "codigo") throw new Error(`entrada: ${JSON.stringify(e)}`);
  const r = await confirmarCodigoNoApp({ desafio: e.desafio, codigo: await codigoInedito(email, segredo), maquina, sistema: "windows", versao: "0.1.0" }, ip(), "teste");
  if (r.tipo !== "ok") throw new Error(`código: ${JSON.stringify(r)}`);
  return r;
}

const cmd = (bem: number, comando: string, extra: Record<string, unknown> = {}) =>
  ComandoSchema.parse({ bem, comando, executadoEm: agora(), ...extra });

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("API do app SIGPAT Rede (FR-07)", () => {
  let c: Cenario;
  let outra: Cenario;
  const bem: Record<string, number> = {};
  let ti: Awaited<ReturnType<typeof tecnico>>;
  let inst: Instalacao;
  let tokenTi: string;

  beforeAll(async () => {
    c = await criarCenario("Prefeitura do App");
    outra = await criarCenario("Câmara do App");

    const criar = async (cen: Cenario, chave: string, local: number, host: string, platform = "cisco-ios") => {
      const [a] = await db.insert(assets).values({
        organizationId: cen.org.id, assetTag: chave, name: `Switch ${chave}`, locationId: local, statusId: cen.status.disponivel.id,
      }).returning({ id: assets.id });
      await db.insert(netProfiles).values({ organizationId: cen.org.id, assetId: a.id, platform, host, port: 22, credentialRef: "switches" });
      bem[chave] = a.id;
    };
    await criar(c, "APP-A1", c.locais.filialA.id, "10.9.1.1");
    await criar(c, "APP-AA", c.locais.filialAA.id, "10.9.1.2", "linux");
    await criar(c, "APP-B1", c.locais.filialB.id, "10.9.2.1");
    await criar(outra, "APP-X1", outra.locais.filialA.id, "10.9.3.1");

    ti = await tecnico(c, "TI da Filial A", ["network:view", "network:execute"], c.locais.filialA.id);
    const r = await conectar(ti.usuario.email, ti.segredo);
    tokenTi = r.token;
    inst = (await autenticarInstalacao(r.token, "10.77.9.9"))!;
  });

  it("senha errada é recusada e conta para o bloqueio", async () => {
    const r = await entrarNoApp({ email: ti.usuario.email, senha: "errada" }, ip(), null);
    expect(r).toMatchObject({ tipo: "erro", status: 401, codigo: "credenciais" });
    // a mesma frase de um e-mail que não existe: a resposta não revela a conta
    if (r.tipo === "erro") expect(r.mensagem).toBe(ERRO_DE_ENTRADA);
  });

  it("sem aplicativo autenticador, o app não entra", async () => {
    const u = await criarUsuarioComPapel(c.org.id, "Sem autenticador");
    await db.update(users).set({ passwordHash: await hash(SENHA) }).where(eq(users.id, u.usuario.id));
    await conceder(u.papel.id, ["network:view"]);
    const r = await entrarNoApp({ email: u.usuario.email, senha: SENHA }, ip(), null);
    expect(r).toMatchObject({ tipo: "erro", status: 403, codigo: "sem-autenticador" });
  });

  it("sem acesso à Rede, o app não entra", async () => {
    const t = await tecnico(c, "Almoxarifado", ["asset:view"]);
    const r = await entrarNoApp({ email: t.usuario.email, senha: SENHA }, ip(), null);
    expect(r).toMatchObject({ tipo: "erro", status: 403, codigo: "sem-permissao" });
  });

  it("o código errado não cria token; o desafio adulterado também não", async () => {
    const e = await entrarNoApp({ email: ti.usuario.email, senha: SENHA }, ip(), null);
    expect(e.tipo).toBe("codigo");
    if (e.tipo !== "codigo") return;
    const antes = (await listarInstalacoes(c.org.id, { userId: ti.usuario.id })).length;
    const errado = await confirmarCodigoNoApp({ desafio: e.desafio, codigo: "000000", maquina: "X" }, ip(), null);
    expect(errado).toMatchObject({ tipo: "erro", codigo: "codigo-incorreto" });
    const adulterado = await confirmarCodigoNoApp({ desafio: `${e.desafio}x`, codigo: codigoAgora(ti.segredo), maquina: "X" }, ip(), null);
    expect(adulterado).toMatchObject({ tipo: "erro", codigo: "desafio-expirado" });
    expect((await listarInstalacoes(c.org.id, { userId: ti.usuario.id })).length).toBe(antes);
  });

  it("com senha e código, nasce uma instalação; o banco guarda só o hash", async () => {
    const r = await conectar(ti.usuario.email, ti.segredo, "NOTE-SALA-204");
    expect(r.token).toMatch(/^sigpat_rede_/);
    expect(r.organizacao.id).toBe(c.org.id);
    const [linha] = await db.select().from(netInstallations).where(eq(netInstallations.id, r.instalacao.id));
    expect(linha.tokenHash).not.toBe(r.token);
    expect(linha.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(linha).toMatchObject({ machineName: "NOTE-SALA-204", system: "windows", appVersion: "0.1.0", userId: ti.usuario.id });
    expect(await autenticarInstalacao(r.token, null)).toMatchObject({ id: r.instalacao.id, orgId: c.org.id });
  });

  it("a lista de equipamentos é a da área da pessoa, sem senha", async () => {
    const { itens } = await equipamentosDoApp(inst);
    const ids = itens.map((i) => i.bem).sort();
    expect(ids).toEqual([bem["APP-A1"], bem["APP-AA"]].sort()); // a Filial A e a AA, abaixo dela
    expect(itens[0]).toHaveProperty("credencial", "switches");
    expect(JSON.stringify(itens)).not.toMatch(/password|senha/i);
    expect(itens.every((i) => i.podeAlterar && !i.somenteLeitura)).toBe(true);
  });

  it("recorte só de leitura: o equipamento vem, mas como somente leitura", async () => {
    const t = await tecnico(c, "Consulta geral", ["network:view"]);
    await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: t.papel.id, somenteLeitura: true });
    const r = await conectar(t.usuario.email, t.segredo);
    const i = (await autenticarInstalacao(r.token, null))!;
    const { itens } = await equipamentosDoApp(i);
    expect(itens.length).toBe(3);
    expect(itens.every((x) => !x.podeAlterar && x.somenteLeitura)).toBe(true);
  });

  it("registra comandos: o servidor recalcula o risco e mascara a senha", async () => {
    const ctx = contextoDa(inst, "10.77.9.9", "teste");
    const r = await registrarComandos(inst, [
      cmd(bem["APP-A1"], "reload", { risco: "info", origem: "digitado", codigoDeSaida: 0 }),
      cmd(bem["APP-A1"], "username admin secret 0 Segredo#2026", { origem: "guia", chave: "switch:cisco-ios:usuario" }),
      cmd(bem["APP-AA"], "df -h", { origem: "roteiro", chave: "roteiro:linux:disco" }),
    ], ctx);
    expect(r.tipo).toBe("ok");
    if (r.tipo !== "ok") return;
    const linhas = await db.select().from(netCommands).where(eq(netCommands.installationId, inst.id));
    const por = Object.fromEntries(linhas.map((l) => [l.command.split(" ")[0], l]));
    expect(por.reload.risk).toBe("danger"); // o app disse "info"; vale o maior
    expect(por.reload.exitCode).toBe(0);
    expect(por.username.command).not.toContain("Segredo#2026");
    expect(por.username.command).toContain("********");
    expect(por.df).toMatchObject({ risk: "info", origin: "roteiro", originKey: "roteiro:linux:disco" });
    expect(por.df.profileId).not.toBeNull();

    // cada comando entra na trilha, com quem e de onde — e já mascarado
    const trilha = await db.select().from(auditOutbox)
      .where(and(eq(auditOutbox.tableName, "net_commands"), eq(auditOutbox.recordId, por.username.id)));
    expect(trilha).toHaveLength(1);
    expect(trilha[0]).toMatchObject({ actorId: ti.usuario.id, actorIp: "10.77.9.9" });
    expect(JSON.stringify(trilha[0].newData)).not.toContain("Segredo#2026");
  });

  it("bem sem perfil de rede não recebe registro", async () => {
    const [semPerfil] = await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "APP-SEM", name: "Impressora", locationId: c.locais.filialA.id, statusId: c.status.disponivel.id,
    }).returning({ id: assets.id });
    expect(await registrarComandos(inst, [cmd(semPerfil.id, "show vlan")], contextoDa(inst, null, null)))
      .toMatchObject({ status: 404 });
  });

  it("bem de fora da área ou de outra organização: nada do lote é gravado", async () => {
    const ctx = contextoDa(inst, null, null);
    const antes = (await db.select().from(netCommands).where(eq(netCommands.installationId, inst.id))).length;
    for (const fora of [bem["APP-B1"], bem["APP-X1"], 999_999_999]) {
      const r = await registrarComandos(inst, [cmd(bem["APP-A1"], "show vlan"), cmd(fora, "show vlan")], ctx);
      expect(r).toMatchObject({ tipo: "erro", status: 404, codigo: "bem-nao-encontrado" });
    }
    expect((await db.select().from(netCommands).where(eq(netCommands.installationId, inst.id))).length).toBe(antes);
  });

  it("token de outra organização não alcança os bens desta", async () => {
    const t = await tecnico(outra, "TI da Câmara", ["network:view", "network:execute"]);
    const r = await conectar(t.usuario.email, t.segredo);
    const i = (await autenticarInstalacao(r.token, null))!;
    expect(i.orgId).toBe(outra.org.id);
    const { itens } = await equipamentosDoApp(i);
    expect(itens.map((x) => x.bem)).toEqual([bem["APP-X1"]]);
    const ctx = contextoDa(i, null, null);
    expect(await registrarComandos(i, [cmd(bem["APP-A1"], "show vlan")], ctx)).toMatchObject({ status: 404 });
    expect(await registrarBackup(i, { bem: bem["APP-A1"], conteudo: "hostname X", capturadoEm: agora() }, ctx)).toMatchObject({ status: 404 });
    // e quem gere a rede lá não revoga o computador daqui
    await expect(revogarInstalacao({ ...ctx, orgId: outra.org.id }, inst.id, { userId: t.usuario.id, gestor: true }))
      .rejects.toThrow(/não encontrada/);
    expect(await autenticarInstalacao(tokenTi, null)).not.toBeNull();
  });

  it("sem network:execute, nada é registrado", async () => {
    const t = await tecnico(c, "Só vê", ["network:view"], c.locais.filialA.id);
    const r = await conectar(t.usuario.email, t.segredo);
    const i = (await autenticarInstalacao(r.token, null))!;
    const ctx = contextoDa(i, null, null);
    expect(await registrarComandos(i, [cmd(bem["APP-A1"], "show vlan")], ctx)).toMatchObject({ status: 403 });
    expect(await registrarDiagnostico(i, {
      bem: bem["APP-A1"], tipo: "switch-saude", executadoEm: agora(), achados: [{ item: "CPU", situacao: "ok" }],
    }, ctx)).toMatchObject({ status: 403 });
  });

  it("cópia de configuração: mascara o que escapou e não repete a cópia igual", async () => {
    const ctx = contextoDa(inst, null, null);
    const conf = "hostname SW-A1\nsnmp-server community Publica#99 RO\nenable secret 5 $1$abc$xyz\ninterface Gi0/1\n";
    const r1 = await registrarBackup(inst, { bem: bem["APP-A1"], conteudo: conf, capturadoEm: agora() }, ctx);
    expect(r1).toMatchObject({ tipo: "ok", igualAnterior: false, linhasMascaradas: 2 });
    const [l] = await db.select().from(netConfigBackups).where(eq(netConfigBackups.assetId, bem["APP-A1"]));
    expect(l.content).not.toContain("Publica#99");
    expect(l.content).not.toContain("$1$abc$xyz");
    expect(l.content).toContain("hostname SW-A1");
    expect(l.contentHash).toMatch(/^[0-9a-f]{64}$/);

    const r2 = await registrarBackup(inst, { bem: bem["APP-A1"], conteudo: conf, capturadoEm: agora() }, ctx);
    expect(r2).toMatchObject({ tipo: "ok", igualAnterior: true });
    if (r1.tipo === "ok" && r2.tipo === "ok") expect(r2.id).toBe(r1.id);
  });

  it("diagnóstico: guarda os achados e a pior situação", async () => {
    const r = await registrarDiagnostico(inst, {
      bem: bem["APP-AA"], tipo: "linux-disco", executadoEm: agora(),
      achados: [{ item: "/", valor: "71%", situacao: "ok" }, { item: "/var", valor: "93%", situacao: "atencao" }],
    }, contextoDa(inst, null, null));
    expect(r).toMatchObject({ tipo: "ok", situacao: "atencao" });
  });

  it("as tabelas do app são só de acréscimo", async () => {
    const [l] = await db.select({ id: netCommands.id }).from(netCommands).limit(1);
    await expect(db.execute(sql`delete from net_commands where id = ${l.id}`)).rejects.toThrow();
    const [b] = await db.select({ id: netConfigBackups.id }).from(netConfigBackups).limit(1);
    await expect(db.execute(sql`delete from net_config_backups where id = ${b.id}`)).rejects.toThrow();
    await expect(db.execute(sql`delete from net_installations where id = ${inst.id}`)).rejects.toThrow();
  });

  it("token revogado é recusado; a pessoa só revoga os seus", async () => {
    const r = await conectar(ti.usuario.email, ti.segredo, "NOTE-PERDIDO");
    const outroTecnico = await tecnico(c, "Colega", ["network:view"]);
    const ctx = { ...c.ctx, userId: outroTecnico.usuario.id };
    await expect(revogarInstalacao(ctx, r.instalacao.id, { userId: outroTecnico.usuario.id, gestor: false }))
      .rejects.toThrow(/não encontrada/);
    expect(await autenticarInstalacao(r.token, null)).not.toBeNull();

    await revogarInstalacao({ ...c.ctx, userId: ti.usuario.id }, r.instalacao.id, { userId: ti.usuario.id, gestor: false });
    expect(await autenticarInstalacao(r.token, null)).toBeNull();
    const [linha] = await db.select().from(netInstallations).where(eq(netInstallations.id, r.instalacao.id));
    expect(linha.revokedBy).toBe(ti.usuario.id);
    expect(linha.revokedAt).not.toBeNull();
  });

  it("autenticador recadastrado ou desligado e senha redefinida derrubam os tokens", async () => {
    const t = await tecnico(c, "Troca de credencial", ["network:view"]);
    const ctx = { ...c.ctx, userId: t.usuario.id };

    const r1 = await conectar(t.usuario.email, t.segredo, "NOTE-1");
    // recadastrar com a verificação LIGADA a desligaria sem senha: é recusado
    await expect(iniciarCadastro(ctx, t.usuario.id, t.usuario.email)).rejects.toThrow(/já está ativa/);
    await desativar(ctx, t.usuario.id, SENHA);
    expect(await autenticarInstalacao(r1.token, null)).toBeNull();
    const novo = await iniciarCadastro(ctx, t.usuario.id, t.usuario.email);
    await confirmarCadastro(ctx, t.usuario.id, codigoAgora(novo.segredo));

    const r2 = await conectar(t.usuario.email, novo.segredo, "NOTE-2");
    // o mesmo e-mail pode existir em outra organização de outro teste: pega o pedido desta conta
    const pedido = (await criarPedido(t.usuario.email, "10.77.8.1")).find((p) => p.user.id === t.usuario.id)!;
    expect(await redefinir(pedido.token, "senha-nova-456", "10.77.8.1")).toBe(true);
    expect(await autenticarInstalacao(r2.token, null)).toBeNull();
    const [linha] = await db.select().from(netInstallations).where(eq(netInstallations.id, r2.instalacao.id));
    expect(linha.revokedBy).toBe(t.usuario.id);

    await db.update(users).set({ passwordHash: await hash(SENHA) }).where(eq(users.id, t.usuario.id));
    const r3 = await conectar(t.usuario.email, novo.segredo, "NOTE-3");
    await desativar(ctx, t.usuario.id, SENHA);
    expect(await autenticarInstalacao(r3.token, null)).toBeNull();
  });

  it("conta desativada derruba os tokens dela; token inventado não passa", async () => {
    const t = await tecnico(c, "Vai sair", ["network:view"]);
    const r = await conectar(t.usuario.email, t.segredo);
    expect(await autenticarInstalacao(r.token, null)).not.toBeNull();
    await db.update(users).set({ activated: false }).where(eq(users.id, t.usuario.id));
    expect(await autenticarInstalacao(r.token, null)).toBeNull();
    expect(await autenticarInstalacao("sigpat_rede_inventado", null)).toBeNull();
    expect(await autenticarInstalacao("qualquer-coisa", null)).toBeNull();
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("organização desativada sai do app e dos leitores (V2-RBAC-05)", () => {
  it("o token do app e o do leitor param de valer quando a organização é desativada", async () => {
    const d = await criarCenario("Rede Desativada");
    const t = await tecnico(d, "TI que vai sair", ["network:view"]);
    const r = await conectar(t.usuario.email, t.segredo, "NOTE-DESATIVADA");
    const leitor = { token: await criarDispositivo(d.ctx, { nome: "Portal da entrada" }) };
    expect(await autenticarInstalacao(r.token, null)).not.toBeNull();
    expect(await autenticarDispositivo(leitor.token)).not.toBeNull();

    await db.update(organizations).set({ deletedAt: new Date(), isActive: false }).where(eq(organizations.id, d.org.id));
    expect(await autenticarInstalacao(r.token, null)).toBeNull();
    expect(await autenticarDispositivo(leitor.token)).toBeNull();
    // e não entra de novo: a senha certa não acha mais a conta
    const e = await entrarNoApp({ email: t.usuario.email, senha: SENHA }, ip(), "teste");
    expect(e.tipo).toBe("erro");
  });
});
