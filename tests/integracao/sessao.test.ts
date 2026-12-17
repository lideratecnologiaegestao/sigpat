import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { selar } from "@/lib/selo";
import { consumir, contagem, liberar, usarUmaVez } from "@/lib/rate-limit";
import { conferirSenha, ERRO_DE_ENTRADA } from "@/modules/entrada";
import { MAX_FALHAS_CONTA } from "@/modules/bloqueio-de-login";
import { setUserActivated } from "@/modules/users";
import { criarPedido, redefinir } from "@/modules/password-reset";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * Sessão revogável, limitador no banco e respostas que não revelam a conta
 * (docs/security/SECURITY_AUDIT.md: SEC-01, SEC-02, SEC-04, SEC-06, SEC-07).
 */

const pote = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (pote.has(n) ? { name: n, value: pote.get(n)! } : undefined),
    set: (n: string, v: string) => { pote.set(n, v); },
    delete: (n: string) => { pote.delete(n); },
  }),
  headers: async () => new Headers(),
}));

const { createSession, getSession, destroySession } = await import("@/lib/session");

const SENHA = "senha-de-teste-123";

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("SEC-01 — sessão revogável no servidor", () => {
  let c: Cenario;
  let u: Awaited<ReturnType<typeof criarUsuarioComPapel>>;

  beforeAll(async () => {
    c = await criarCenario("Entidade da Sessão");
    u = await criarUsuarioComPapel(c.org.id, "Sessão");
    await db.update(users).set({ passwordHash: await hash(SENHA) }).where(eq(users.id, u.usuario.id));
  });
  beforeEach(() => pote.clear());

  const entrar = () => createSession(u.sessao, { ip: "10.1.1.1", userAgent: "teste" });

  it("a sessão nasce com uma linha no banco e abre", async () => {
    await entrar();
    const s = await getSession();
    expect(s).toMatchObject({ userId: u.usuario.id, orgId: c.org.id, isSuperAdmin: false });
    const linhas = await db.select().from(sessions).where(eq(sessions.userId, u.usuario.id));
    expect(linhas.length).toBeGreaterThan(0);
  });

  it("sair encerra no servidor: o mesmo cookie, guardado antes, não abre mais", async () => {
    await entrar();
    const copiado = pote.get("sigpat_session")!;
    await destroySession();
    expect(pote.has("sigpat_session")).toBe(false);
    pote.set("sigpat_session", copiado);
    expect(await getSession()).toBeNull();
  });

  it("superadministração vem da conta, não do cookie", async () => {
    await entrar();
    // um cookie antigo dizendo "superadmin" não vale: o campo nem é lido do selo
    expect((await getSession())!.isSuperAdmin).toBe(false);
    // promovida sem autenticador: ainda não opera a plataforma (V2-MFA-01)
    await db.update(users).set({ isSuperAdmin: true }).where(eq(users.id, u.usuario.id));
    expect((await getSession())!).toMatchObject({ isSuperAdmin: false, superAdminSemMfa: true });
    await db.update(users).set({ twoFactorEnabled: true, twoFactorSecret: "JBSWY3DPEHPK3PXP" }).where(eq(users.id, u.usuario.id));
    expect((await getSession())!.isSuperAdmin).toBe(true);
    await db.update(users).set({ isSuperAdmin: false }).where(eq(users.id, u.usuario.id));
    expect((await getSession())!.isSuperAdmin).toBe(false);
    await db.update(users).set({ twoFactorEnabled: false, twoFactorSecret: null }).where(eq(users.id, u.usuario.id));
  });

  it("conta desativada perde a sessão — e reativar não a ressuscita", async () => {
    await entrar();
    await setUserActivated(c.ctx, u.usuario.id, false);
    expect(await getSession()).toBeNull();
    await setUserActivated(c.ctx, u.usuario.id, true);
    expect(await getSession()).toBeNull();
  });

  it("senha redefinida derruba as sessões abertas", async () => {
    await entrar();
    expect(await getSession()).not.toBeNull();
    const pedido = (await criarPedido(u.usuario.email, "10.1.1.2")).find((p) => p.user.id === u.usuario.id)!;
    expect(await redefinir(pedido.token, "senha-nova-789", "10.1.1.2")).toBe(true);
    expect(await getSession()).toBeNull();
    // o mesmo link não serve duas vezes
    expect(await redefinir(pedido.token, "outra-senha-000", "10.1.1.2")).toBe(false);
  });

  it("selo de sessão no formato antigo (sem sid) não abre", async () => {
    pote.set("sigpat_session", await selar({ ...u.sessao, isSuperAdmin: true }, "sessao", "7d"));
    expect(await getSession()).toBeNull();
  });

  it("selo com sid inventado não abre", async () => {
    pote.set("sigpat_session", await selar({ sid: "123456789", userId: u.usuario.id, orgId: c.org.id }, "sessao", "7d"));
    expect(await getSession()).toBeNull();
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("SEC-02 — limitador e uso único no banco", () => {
  const k = () => `teste:${Date.now()}:${Math.random()}`;

  it("conta dentro da janela e bloqueia ao passar do limite", async () => {
    const chave = k();
    for (let i = 0; i < 3; i++) expect((await consumir(chave, 3, 60_000)).bloqueado).toBe(false);
    const r = await consumir(chave, 3, 60_000);
    expect(r.bloqueado).toBe(true);
    expect(r.esperaSeg).toBeGreaterThan(0);
    expect((await contagem(chave)).total).toBe(4);
    await liberar(chave);
    expect((await contagem(chave)).total).toBe(0);
  });

  it("tentativas simultâneas não se perdem (operação atômica)", async () => {
    const chave = k();
    await Promise.all(Array.from({ length: 10 }, () => consumir(chave, 100, 60_000)));
    expect((await contagem(chave)).total).toBe(10);
  });

  it("janela vencida recomeça do 1", async () => {
    const chave = k();
    await consumir(chave, 1, 1);
    await new Promise((r) => setTimeout(r, 20));
    expect((await consumir(chave, 1, 60_000)).bloqueado).toBe(false);
  });

  it("uso único: só a primeira de várias chamadas simultâneas passa", async () => {
    const chave = k();
    const r = await Promise.all(Array.from({ length: 5 }, () => usarUmaVez(chave, 60_000)));
    expect(r.filter(Boolean)).toHaveLength(1);
    expect(await usarUmaVez(chave, 60_000)).toBe(false);
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("SEC-04 — a resposta da entrada não revela a conta", () => {
  it("e-mail inexistente, senha errada e conta bloqueada respondem igual", async () => {
    const c = await criarCenario("Entidade da Enumeração");
    const u = await criarUsuarioComPapel(c.org.id, "Enumeração");
    await db.update(users).set({ passwordHash: await hash(SENHA) }).where(eq(users.id, u.usuario.id));

    const inexistente = await conferirSenha(`ninguem-${Date.now()}@teste.local`, "x", null, "10.2.2.2", null);
    const errada = await conferirSenha(u.usuario.email, "errada", c.org.id, "10.2.2.2", null);
    for (let i = 1; i < MAX_FALHAS_CONTA; i++) await conferirSenha(u.usuario.email, "errada", c.org.id, "10.2.2.2", null);
    const bloqueada = await conferirSenha(u.usuario.email, SENHA, c.org.id, "10.2.2.2", null);

    for (const r of [inexistente, errada, bloqueada]) expect(r).toEqual({ tipo: "erro", erro: ERRO_DE_ENTRADA });
  });
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("V2-MFA-01 — plataforma só com autenticador", () => {
  let c: Cenario;
  let u: Awaited<ReturnType<typeof criarUsuarioComPapel>>;

  beforeAll(async () => {
    c = await criarCenario("Entidade da Plataforma");
    u = await criarUsuarioComPapel(c.org.id, "Plataforma");
    await db.update(users).set({ isSuperAdmin: true, twoFactorEnabled: false, twoFactorSecret: null })
      .where(eq(users.id, u.usuario.id));
  });
  beforeEach(() => pote.clear());

  it("conta da plataforma sem autenticador age como usuário comum, sem ficar trancada", async () => {
    await createSession({ ...u.sessao, isSuperAdmin: true }, { ip: "10.3.3.3", userAgent: "teste" });
    const s = await getSession();
    expect(s).toMatchObject({ userId: u.usuario.id, isSuperAdmin: false, superAdminSemMfa: true });

    const { exigirPlataforma } = await import("@/lib/guarda");
    await expect(exigirPlataforma()).rejects.toThrow(/plataforma/);
    const { decidirTela } = await import("@/lib/porteiro");
    const token = pote.get("sigpat_session");
    expect(await decidirTela("/config/organizacoes", token)).toEqual({ tipo: "cadastrar-mfa" });
    expect(await decidirTela("/config/backups", token)).toEqual({ tipo: "cadastrar-mfa" });
    // a tela onde se cadastra o autenticador continua aberta
    expect(await decidirTela("/config/seguranca", token)).toEqual({ tipo: "seguir" });
  });

  it("com o autenticador ligado, volta a ser da plataforma na mesma sessão", async () => {
    await createSession({ ...u.sessao, isSuperAdmin: true }, { ip: "10.3.3.4", userAgent: "teste" });
    await db.update(users).set({ twoFactorEnabled: true, twoFactorSecret: "JBSWY3DPEHPK3PXP" })
      .where(eq(users.id, u.usuario.id));
    const s = await getSession();
    expect(s?.isSuperAdmin).toBe(true);
    expect(s?.superAdminSemMfa).toBeUndefined();
    const { decidirTela } = await import("@/lib/porteiro");
    expect(await decidirTela("/config/organizacoes", pote.get("sigpat_session"))).toEqual({ tipo: "seguir" });
  });

  it("ligado sem segredo gravado não conta como autenticador", async () => {
    await db.update(users).set({ twoFactorEnabled: true, twoFactorSecret: null }).where(eq(users.id, u.usuario.id));
    await createSession({ ...u.sessao, isSuperAdmin: true }, { ip: "10.3.3.5", userAgent: "teste" });
    expect((await getSession())?.isSuperAdmin).toBe(false);
  });
});
