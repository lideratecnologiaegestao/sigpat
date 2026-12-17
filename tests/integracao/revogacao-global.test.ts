/**
 * V2-CRED-03 (17/12/2026): revogação em massa para resposta a incidente —
 * por organização, por pessoa ou de todas. Nada é apagado.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { withAudit } from "@/db/context";
import { sessions } from "@/db/schema";
import { alcanceDosArgumentos, encerrarSessoes } from "@/db/revogacao-global";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

let seq = 0;
async function abrirSessao(userId: number, orgId: number) {
  const id = `${Date.now()}${++seq}`.slice(-15);
  await db.insert(sessions).values({ id, userId, organizationId: orgId, expiresAt: Date.now() + 3_600_000 });
  return id;
}
const viva = async (id: string) =>
  (await db.select({ id: sessions.id }).from(sessions).where(and(eq(sessions.id, id), isNull(sessions.deletedAt)))).length === 1;

describe("alcance do comando (sem banco)", () => {
  it("exige exatamente um alcance e id numérico", () => {
    expect(alcanceDosArgumentos(["--org=3"])).toEqual({ tipo: "organizacao", orgId: 3 });
    expect(alcanceDosArgumentos(["--usuario=9"])).toEqual({ tipo: "usuario", userId: 9 });
    expect(alcanceDosArgumentos(["--todas"])).toEqual({ tipo: "todas" });
    expect(() => alcanceDosArgumentos([])).toThrow(/exatamente um/);
    expect(() => alcanceDosArgumentos(["--todas", "--org=3"])).toThrow(/exatamente um/);
    expect(() => alcanceDosArgumentos(["--org=abc"])).toThrow(/numérico/);
    expect(() => alcanceDosArgumentos(["--org=0"])).toThrow(/numérico/);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("revogação em massa (V2-CRED-03)", () => {
  let a: Cenario;
  let b: Cenario;
  let ua: number;
  let ub: number;

  beforeAll(async () => {
    a = await criarCenario("Revoga A");
    b = await criarCenario("Revoga B");
    ua = (await criarUsuarioComPapel(a.org.id, "A")).usuario.id;
    ub = (await criarUsuarioComPapel(b.org.id, "B")).usuario.id;
  });

  it("por organização: derruba só a organização pedida, e registra quem e quando", async () => {
    const sa = await abrirSessao(ua, a.org.id);
    const sb = await abrirSessao(ub, b.org.id);
    const r = await withAudit({ ...a.ctx, requestId: "incidente:teste" }, (tx) =>
      encerrarSessoes(tx, { tipo: "organizacao", orgId: a.org.id }, null));
    expect(r.sessoes).toBeGreaterThanOrEqual(1);
    expect(await viva(sa)).toBe(false);
    expect(await viva(sb)).toBe(true);
    const [linha] = await db.select().from(sessions).where(eq(sessions.id, sa));
    expect(linha.deletedAt).not.toBeNull(); // a linha fica
  });

  it("por pessoa: derruba só a pessoa pedida", async () => {
    const outra = (await criarUsuarioComPapel(a.org.id, "A2")).usuario.id;
    const s1 = await abrirSessao(ua, a.org.id);
    const s2 = await abrirSessao(outra, a.org.id);
    await withAudit(a.ctx, (tx) => encerrarSessoes(tx, { tipo: "usuario", userId: ua }, null));
    expect(await viva(s1)).toBe(false);
    expect(await viva(s2)).toBe(true);
  });

  it("todas: ninguém fica dentro", async () => {
    const sa = await abrirSessao(ua, a.org.id);
    const sb = await abrirSessao(ub, b.org.id);
    await withAudit({ userId: null, orgId: null, requestId: "incidente:teste-todas", ip: "127.0.0.1" }, (tx) =>
      encerrarSessoes(tx, { tipo: "todas" }, null));
    expect(await viva(sa)).toBe(false);
    expect(await viva(sb)).toBe(false);
  });
});
