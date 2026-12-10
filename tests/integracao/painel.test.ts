import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets, permissions, rolePermissions, roleScopes } from "@/db/schema";
import { dbAuditoria, fecharAuditoria } from "@/db/auditoria";
import { auditLog } from "@/db/auditoria/schema";
import { esvaziarFila } from "@/db/auditoria/envio";
import {
  painelDe, cartoesPermitidos, carregarCartao, salvarPainel, restaurarPainel, CARTOES,
} from "@/modules/painel";
import { registrarConsulta, consultasRecentes } from "@/modules/auditoria";
import { escopoDe } from "@/modules/escopo";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/** Concede permissões ao papel — o catálogo global já foi semeado pelas migrações? Não: criamos o que falta. */
async function conceder(roleId: number, chaves: string[]) {
  for (const chave of chaves) {
    const [resource, action] = chave.split(":");
    let [p] = await db.select({ id: permissions.id }).from(permissions)
      .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
    if (!p) {
      [p] = await db.insert(permissions).values({ resource, action, label: chave }).returning({ id: permissions.id });
    }
    await db.insert(rolePermissions).values({ roleId, permissionId: p.id });
  }
}

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("painel por grupo de usuário", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Igreja do Painel");
    await db.insert(assets).values([
      { organizationId: c.org.id, assetTag: "P-1", name: "Mesa de som", locationId: c.locais.filialA.id,
        departmentId: c.deptos.louvor.id, statusId: c.status.disponivel.id },
      { organizationId: c.org.id, assetTag: "P-2", name: "Câmera", locationId: c.locais.filialB.id,
        departmentId: c.deptos.midia.id, statusId: c.status.disponivel.id },
    ]);
  });

  it("quem só enxerga bens recebe os cartões de bens, e não os de frota", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só bens");
    await conceder(papel.id, ["asset:view"]);

    const chaves = (await cartoesPermitidos(sessao)).map((x) => x.chave);
    expect(chaves).toContain("resumo");
    expect(chaves).toContain("por-categoria");
    expect(chaves).not.toContain("frota");
    expect(chaves).not.toContain("movimentacoes");
  });

  it("cartões sem permissão exigida valem para qualquer pessoa logada", async () => {
    const { sessao } = await criarUsuarioComPapel(c.org.id, "Sem nada");
    const chaves = (await cartoesPermitidos(sessao)).map((x) => x.chave);
    expect(chaves).toEqual(expect.arrayContaining(["pendencias", "meus-emprestimos", "agenda", "atalhos"]));
    expect(chaves).not.toContain("resumo");
  });

  it("o painel padrão é o que a pessoa pode ver, sem configurar nada", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Padrão");
    await conceder(papel.id, ["asset:view", "vehicle:view"]);

    const painel = await painelDe(sessao);
    expect(painel.padrao).toBe(true);
    expect(painel.cartoes).toContain("frota");
  });

  it("a escolha da pessoa é respeitada e sobrevive à releitura", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Escolheu");
    await conceder(papel.id, ["asset:view"]);
    const ctx = { ...c.ctx, userId: sessao.userId };

    await salvarPainel(ctx, sessao.userId, { cartoes: ["atalhos", "resumo"] });
    const painel = await painelDe(sessao);
    expect(painel.padrao).toBe(false);
    expect(painel.cartoes).toEqual(["atalhos", "resumo"]);
  });

  it("cartão que a pessoa perdeu o direito de ver some do painel salvo", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Perdeu acesso");
    await conceder(papel.id, ["asset:view"]);
    const ctx = { ...c.ctx, userId: sessao.userId };

    await salvarPainel(ctx, sessao.userId, { cartoes: ["resumo", "frota"] });
    // nunca teve vehicle:view — o cartão salvo não vira porta dos fundos
    expect((await painelDe(sessao)).cartoes).toEqual(["resumo"]);
  });

  it("restaurar apaga a escolha e preserva os atalhos", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Restaurar");
    await conceder(papel.id, ["asset:view"]);
    const ctx = { ...c.ctx, userId: sessao.userId };

    await salvarPainel(ctx, sessao.userId, {
      cartoes: ["atalhos"], atalhos: [{ rotulo: "Instrumentos", href: "/ativos" }],
    });
    await restaurarPainel(ctx, sessao.userId);

    const painel = await painelDe(sessao);
    expect(painel.padrao).toBe(true);
    expect(painel.atalhos).toEqual([{ rotulo: "Instrumentos", href: "/ativos" }]);
  });

  it("os números do cartão respeitam a abrangência do grupo", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Só Filial A");
    await conceder(papel.id, ["asset:view"]);
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: papel.id, locationId: c.locais.filialA.id,
    });

    const escopo = await escopoDe(sessao);
    const dados = await carregarCartao("resumo", sessao, escopo, []);
    expect(dados.tipo).toBe("resumo");
    // enxerga a mesa de som da Filial A, não a câmera da Filial B
    if (dados.tipo === "resumo") expect(dados.total).toBe(1);
  });

  it("todo cartão do catálogo carrega sem quebrar", async () => {
    const { papel, sessao } = await criarUsuarioComPapel(c.org.id, "Tudo");
    await conceder(papel.id, ["asset:view", "vehicle:view", "movement:view", "asset:audit"]);
    const escopo = await escopoDe(sessao);

    for (const def of CARTOES) {
      const dados = await carregarCartao(def.chave, sessao, escopo, []);
      expect(dados.tipo, def.chave).not.toBe(undefined);
    }
  });

  it("o painel não expõe a trilha de auditoria", () => {
    expect(CARTOES.map((c2) => c2.chave)).not.toContain("auditoria");
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO || !process.env.SIGPAT_TESTE_AUDITORIA)("registro de acesso à trilha", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Entidade da Trilha");
  });

  afterAll(async () => {
    await fecharAuditoria();
  });

  /** A trilha mora no banco de auditoria e chega pela fila: o envio roda antes de ler. */
  const trilha = async () => {
    await esvaziarFila();
    return dbAuditoria();
  };

  it("a primeira consulta é registrada com quem, quando e de onde", async () => {
    const { sessao } = await criarUsuarioComPapel(c.org.id, "Auditor");
    const gravou = await registrarConsulta(sessao, {
      ip: "203.0.113.9", agente: "teste", filtro: { acao: "UPDATE" },
    });
    expect(gravou).toBe(true);

    const [ultimo] = await (await trilha()).select().from(auditLog).where(and(
      eq(auditLog.organizationId, c.org.id),
      eq(auditLog.action, "AUDIT_VIEW"),
      eq(auditLog.actorId, sessao.userId),
    ));
    expect(ultimo.actorIp).toBe("203.0.113.9");
    expect((ultimo.newData as { filtro: { acao: string } }).filtro.acao).toBe("UPDATE");
  });

  it("consulta seguida não vira ruído — uma por janela", async () => {
    const { sessao } = await criarUsuarioComPapel(c.org.id, "Insistente");
    expect(await registrarConsulta(sessao, { ip: null, agente: null, filtro: {} })).toBe(true);
    expect(await registrarConsulta(sessao, { ip: null, agente: null, filtro: {} })).toBe(false);
    // A anterior já saiu da fila e está no banco de auditoria: a janela continua valendo.
    await esvaziarFila();
    expect(await registrarConsulta(sessao, { ip: null, agente: null, filtro: {} })).toBe(false);
  });

  it("exportação é sempre registrada, sem janela de silêncio", async () => {
    const { sessao } = await criarUsuarioComPapel(c.org.id, "Exportador");
    expect(await registrarConsulta(sessao, { ip: null, agente: null, filtro: {}, acao: "EXPORT" })).toBe(true);
    expect(await registrarConsulta(sessao, { ip: null, agente: null, filtro: {}, acao: "EXPORT" })).toBe(true);

    const linhas = await (await trilha()).select({ id: auditLog.id }).from(auditLog).where(and(
      eq(auditLog.organizationId, c.org.id),
      eq(auditLog.action, "EXPORT"),
      eq(auditLog.actorId, sessao.userId),
    ));
    expect(linhas.length).toBe(2);
  });

  it("a auditoria da auditoria lista as consultas e exportações, com o nome de quem fez", async () => {
    await esvaziarFila();
    const linhas = await consultasRecentes(c.org.id, 20);
    expect(linhas.length).toBeGreaterThan(0);
    expect(linhas.every((l) => ["AUDIT_VIEW", "EXPORT"].includes(l.acao))).toBe(true);
    // O nome vem do banco principal, por segunda consulta.
    expect(linhas.every((l) => typeof l.ator === "string" && l.ator.length > 0)).toBe(true);
  });

  it("o registro da consulta é imutável como o resto da trilha", async () => {
    const aud = await trilha();
    const [linha] = await aud.select({ id: auditLog.id }).from(auditLog)
      .where(and(eq(auditLog.organizationId, c.org.id), inArray(auditLog.action, ["AUDIT_VIEW"])));
    await expect(
      aud.update(auditLog).set({ actorIp: "0.0.0.0" }).where(eq(auditLog.id, linha.id)),
    ).rejects.toThrow();
  });

  it("organização vizinha não enxerga as consultas desta", async () => {
    const outra = await criarCenario("Vizinha");
    const linhas = await consultasRecentes(outra.org.id, 20);
    expect(linhas).toHaveLength(0);
    expect(isNull).toBeTruthy();
  });
});
