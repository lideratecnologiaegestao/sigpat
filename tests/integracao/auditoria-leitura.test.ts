import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { assets, auditOutbox, loginFailures, roleScopes } from "@/db/schema";
import { withAudit } from "@/db/context";
import { dbAuditoria, fecharAuditoria } from "@/db/auditoria";
import { auditLog as trilha } from "@/db/auditoria/schema";
import { esvaziarFila } from "@/db/auditoria/envio";
import { escopoDe, condicaoAuditoria, abrangenciaDaTrilha } from "@/modules/escopo";
import { condicoesDaConsulta, aCaminho, historicoDoRegistro } from "@/modules/auditoria";
import { falhasRecentes, registrarFalha, JANELA_CONTA_MIN } from "@/modules/bloqueio-de-login";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";
import { falhaDoBanco } from "../erro-do-banco";

/**
 * Leitura da trilha pelo banco de auditoria separado (AUD-04, `docs/20`).
 *
 * O Postgres não junta tabelas de bancos diferentes, então o recorte por área
 * passou a ser feito em dois passos. O teste principal compara os dois passos
 * com a consulta de uma vez só, que ainda funciona sobre a fila (no banco
 * principal): para cada perfil de abrangência, os mesmos registros.
 */
const comAuditoria = !!process.env.SIGPAT_TESTE_BANCO && !!process.env.SIGPAT_TESTE_AUDITORIA;

describe.skipIf(!comAuditoria)("leitura pelo banco de auditoria", () => {
  let c: Cenario;
  const bens: Record<string, number> = {};
  type Sessao = Awaited<ReturnType<typeof criarUsuarioComPapel>>["sessao"];
  const perfis: Record<string, Sessao> = {};

  const renomear = (bem: string, nome: string, userId: number | null = null) =>
    withAudit({ ...c.ctx, userId }, (tx) => tx.update(assets).set({ name: nome }).where(eq(assets.id, bens[bem])));

  beforeAll(async () => {
    await esvaziarFila(); // o que os outros arquivos deixaram na fila
    c = await criarCenario("Entidade da Leitura");

    const criar = async (nome: string, locationId: number, departmentId: number) => {
      const [a] = await withAudit(c.ctx, (tx) => tx.insert(assets).values({
        organizationId: c.org.id, assetTag: `L-${nome}`, name: nome,
        locationId, departmentId, statusId: c.status.disponivel.id,
      }).returning({ id: assets.id }));
      bens[nome] = a.id;
    };
    await criar("A-louvor", c.locais.filialA.id, c.deptos.louvor.id);
    await criar("AA-midia", c.locais.filialAA.id, c.deptos.midia.id);
    await criar("B-louvor", c.locais.filialB.id, c.deptos.louvor.id);
    await criar("B-midia", c.locais.filialB.id, c.deptos.midia.id);

    // Perfis de abrangência, todos criados antes das alterações medidas.
    perfis.tudo = (await criarUsuarioComPapel(c.org.id, "Sem recorte")).sessao;

    const filialA = await criarUsuarioComPapel(c.org.id, "Só Filial A");
    await db.insert(roleScopes).values({ organizationId: c.org.id, roleId: filialA.papel.id, locationId: c.locais.filialA.id });
    perfis.filialA = filialA.sessao;

    const louvorB = await criarUsuarioComPapel(c.org.id, "Louvor da B");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: louvorB.papel.id, locationId: c.locais.filialB.id, departmentId: c.deptos.louvor.id,
    });
    perfis.louvorB = louvorB.sessao;

    const nada = await criarUsuarioComPapel(c.org.id, "Sala sem bens");
    await db.insert(roleScopes).values({
      organizationId: c.org.id, roleId: nada.papel.id, locationId: c.locais.salaA.id, departmentId: c.deptos.midia.id,
    });
    perfis.nada = nada.sessao;

    for (const bem of Object.keys(bens)) await renomear(bem, `${bem} (revisado)`);
  });

  afterAll(async () => {
    await fecharAuditoria();
  });

  it("a abrangência em dois passos devolve o mesmo que a consulta de uma vez só", async () => {
    // Antes do envio: a consulta de uma vez só, sobre a fila.
    const daOrg = (await db.select({ id: auditOutbox.id }).from(auditOutbox)
      .where(eq(auditOutbox.organizationId, c.org.id))).map((l) => l.id);
    expect(daOrg.length).toBeGreaterThan(0);

    const escopos = Object.fromEntries(await Promise.all(
      Object.entries(perfis).map(async ([nome, sessao]) => [nome, await escopoDe(sessao)] as const),
    ));
    const umaVez: Record<string, number[]> = {};
    for (const [nome, escopo] of Object.entries(escopos)) {
      umaVez[nome] = (await db.select({ id: auditOutbox.id }).from(auditOutbox)
        .where(and(eq(auditOutbox.organizationId, c.org.id), condicaoAuditoria(escopo, auditOutbox))))
        .map((l) => l.id).sort((a, b) => a - b);
    }

    // Depois do envio: os dois passos, no banco de auditoria.
    await esvaziarFila();
    for (const [nome, escopo] of Object.entries(escopos)) {
      const ids = await abrangenciaDaTrilha(c.org.id, escopo);
      const doisPassos = (await dbAuditoria().select({ id: trilha.id }).from(trilha)
        .where(and(condicoesDaConsulta(c.org.id, ids, {}), inArray(trilha.id, daOrg))))
        .map((l) => l.id).sort((a, b) => a - b);
      expect(doisPassos, `perfil ${nome}`).toEqual(umaVez[nome]);
    }

    // E o recorte não é vazio por acidente: cada perfil vê o que deve.
    expect(umaVez.tudo).toEqual([...daOrg].sort((a, b) => a - b));
    expect(umaVez.nada).toEqual([]);
    const registrosDe = async (nome: string) => {
      const ids = await abrangenciaDaTrilha(c.org.id, escopos[nome]);
      const linhas = await dbAuditoria().select({ tabela: trilha.tableName, registro: trilha.recordId }).from(trilha)
        .where(condicoesDaConsulta(c.org.id, ids, {}));
      return new Set(linhas.map((l) => `${l.tabela}#${l.registro}`));
    };
    const daFilialA = await registrosDe("filialA");
    expect(daFilialA.has(`assets#${bens["A-louvor"]}`)).toBe(true);
    expect(daFilialA.has(`assets#${bens["AA-midia"]}`)).toBe(true);
    expect(daFilialA.has(`assets#${bens["B-louvor"]}`)).toBe(false);
    const doLouvorB = await registrosDe("louvorB");
    expect([...doLouvorB]).toEqual([`assets#${bens["B-louvor"]}`]);
  });

  it("o aviso conta o que está a caminho, só da área de quem olha, e zera depois do envio", async () => {
    await esvaziarFila();
    const filialA = await escopoDe(perfis.filialA);
    const louvorB = await escopoDe(perfis.louvorB);

    await renomear("A-louvor", "A-louvor (de novo)");
    expect(await aCaminho(c.org.id, filialA)).toBe(1);
    expect(await aCaminho(c.org.id, louvorB)).toBe(0);

    await esvaziarFila();
    expect(await aCaminho(c.org.id, filialA)).toBe(0);
  });

  it("o histórico do bem vem do banco de auditoria, com o nome de quem fez", async () => {
    const quem = perfis.tudo;
    await renomear("B-midia", "B-midia (conferido)", quem.userId);
    await esvaziarFila();

    const [ultimo] = await historicoDoRegistro("assets", bens["B-midia"]);
    expect(ultimo.action).toBe("UPDATE");
    expect(ultimo.changed).toContain("name");
    expect(ultimo.ator).toBe(quem.name);
  });
});

describe.skipIf(!comAuditoria)("bloqueio de login por conta", () => {
  let c: Cenario;

  beforeAll(async () => {
    c = await criarCenario("Entidade do Bloqueio");
  });

  afterAll(async () => {
    await fecharAuditoria();
  });

  it("conta as falhas na hora, sem esperar a fila nem o banco de auditoria", async () => {
    const { usuario } = await criarUsuarioComPapel(c.org.id, "Esquecido");
    for (let i = 0; i < 3; i++) await registrarFalha(usuario, "198.51.100.7", "teste");

    // Nada foi enviado ainda, e a contagem já está certa.
    expect(await falhasRecentes(usuario.id)).toBe(3);
    const naFila = await db.select({ id: auditOutbox.id }).from(auditOutbox).where(and(
      eq(auditOutbox.action, "LOGIN_FAIL"), eq(auditOutbox.recordId, usuario.id),
    ));
    expect(naFila).toHaveLength(3);

    // O envio leva os eventos à trilha e não mexe na contagem.
    await esvaziarFila();
    expect(await falhasRecentes(usuario.id)).toBe(3);
    const [{ n }] = await dbAuditoria().select({ n: sql<number>`count(*)::int` }).from(trilha).where(and(
      eq(trilha.action, "LOGIN_FAIL"), eq(trilha.recordId, usuario.id),
    ));
    expect(n).toBe(3);
  });

  it("falha fora da janela não conta", async () => {
    const { usuario } = await criarUsuarioComPapel(c.org.id, "Antigo");
    await db.insert(loginFailures).values({
      organizationId: c.org.id, userId: usuario.id,
      occurredAt: new Date(Date.now() - (JANELA_CONTA_MIN + 1) * 60_000),
    });
    await registrarFalha(usuario, null, null);
    expect(await falhasRecentes(usuario.id)).toBe(1);
  });

  it("as falhas registradas não se apagam", async () => {
    const { usuario } = await criarUsuarioComPapel(c.org.id, "Persistente");
    await registrarFalha(usuario, null, null);
    expect(await falhaDoBanco(db.delete(loginFailures).where(eq(loginFailures.userId, usuario.id)))).toMatch(/bloqueado/i);
    expect(await falhasRecentes(usuario.id)).toBe(1);
  });
});
