import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { kbCommands, kbReviews } from "@/db/schema";
import { withAudit } from "@/db/context";
import { sincronizarGuia, entradasDoSistema, hashDoConteudo } from "@/db/guia-sistema";
import { buscarNoGuia, entradaDoGuia, registrarConferencia } from "@/modules/guia";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Guia de consulta (FR-04): as entradas do sistema chegam iguais para todas as
 * organizações; a conferência é de cada organização, guarda quem e quando, e
 * caduca quando o comando muda; o histórico não se apaga.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("guia de consulta (FR-04)", () => {
  let c: Cenario;
  let outra: Cenario;
  let tecnico: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let idDoSistema: number;

  beforeAll(async () => {
    c = await criarCenario("Prefeitura do Guia");
    outra = await criarCenario("Câmara do Guia");
    tecnico = await criarUsuarioComPapel(c.org.id, "Técnico de TI");
    await withAudit(c.ctx, (tx) => sincronizarGuia(tx));
  });

  it("a sincronização leva todas as entradas do sistema e é idempotente", async () => {
    const esperadas = entradasDoSistema();
    const total = esperadas.length;
    expect(total).toBeGreaterThan(616);
    const [n] = await db.select({ n: sql<number>`count(*)::int` }).from(kbCommands)
      .where(and(isNull(kbCommands.organizationId), isNull(kbCommands.deletedAt)));
    expect(n.n).toBe(total);

    const deNovo = await withAudit(c.ctx, (tx) => sincronizarGuia(tx));
    expect(deNovo).toMatchObject({ criadas: 0, alteradas: 0, retiradas: 0, iguais: total });
  });

  it("a busca entende radical, apelido e erro de digitação", async () => {
    const reiniciar = await buscarNoGuia(c.org.id, { q: "reiniciando o serviço", limite: 10 });
    expect(reiniciar.total).toBeGreaterThan(0);
    expect(reiniciar.linhas.some((l) => /restart|reinici/i.test(`${l.title} ${l.command}`))).toBe(true);

    const postgres = await buscarNoGuia(c.org.id, { q: "postgres backup", limite: 10 });
    expect(postgres.linhas.some((l) => l.platform === "postgresql")).toBe(true);

    const errado = await buscarNoGuia(c.org.id, { q: "jornalctl", limite: 10 });
    expect(errado.linhas.some((l) => l.command.includes("journalctl"))).toBe(true);

    idDoSistema = reiniciar.linhas[0].id;
  });

  it("a conferência é da organização e guarda quem e quando", async () => {
    let e = await entradaDoGuia(c.org.id, idDoSistema);
    expect(e?.conferencia.conferido).toBe(false);

    await registrarConferencia(c.ctx, c.org.id, tecnico.usuario.id, idDoSistema, { conferido: true, nota: "Debian 12" });
    e = await entradaDoGuia(c.org.id, idDoSistema);
    expect(e?.conferencia).toMatchObject({ conferido: true, por: tecnico.usuario.name, nota: "Debian 12" });

    // a outra organização vê a mesma entrada, sem a conferência desta
    const naOutra = await entradaDoGuia(outra.org.id, idDoSistema);
    expect(naOutra?.conferencia.conferido).toBe(false);
    expect(naOutra?.historico).toHaveLength(0);

    const filtradas = await buscarNoGuia(c.org.id, { situacao: "conferido" });
    expect(filtradas.linhas.map((l) => l.id)).toEqual([idDoSistema]);

    // desfazer é mais uma linha: o histórico inteiro fica
    await registrarConferencia(c.ctx, c.org.id, tecnico.usuario.id, idDoSistema, { conferido: false });
    e = await entradaDoGuia(c.org.id, idDoSistema);
    expect(e?.conferencia.conferido).toBe(false);
    expect(e?.historico.map((h) => h.status)).toEqual(["requer-conferencia", "conferido"]);
  });

  it("comando alterado volta a pedir conferência; entrada de outra organização não aparece", async () => {
    const [propria] = await db.insert(kbCommands).values({
      organizationId: c.org.id, key: "equipe:teste", kind: "linux", platform: "linux", category: "basics",
      title: "Comando da equipe", command: "uptime", description: "Teste.", risk: "info", source: "equipe",
      contentHash: hashDoConteudo("uptime"),
    }).returning({ id: kbCommands.id });
    await registrarConferencia(c.ctx, c.org.id, tecnico.usuario.id, propria.id, { conferido: true });
    expect((await entradaDoGuia(c.org.id, propria.id))?.conferencia.conferido).toBe(true);

    await db.update(kbCommands).set({ command: "uptime -p", contentHash: hashDoConteudo("uptime -p") })
      .where(eq(kbCommands.id, propria.id));
    const depois = await entradaDoGuia(c.org.id, propria.id);
    expect(depois?.conferencia).toMatchObject({ conferido: false, mudou: true });

    expect(await entradaDoGuia(outra.org.id, propria.id)).toBeNull();
    await expect(registrarConferencia(outra.ctx, outra.org.id, tecnico.usuario.id, propria.id, { conferido: true }))
      .rejects.toThrow(/não encontrada/);
  });

  it("o histórico de conferências não se apaga", async () => {
    const [r] = await db.select({ id: kbReviews.id }).from(kbReviews).where(eq(kbReviews.organizationId, c.org.id)).limit(1);
    await expect(db.execute(sql`delete from kb_reviews where id = ${r.id}`)).rejects.toThrow();
  });
});
