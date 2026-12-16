import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { permissions, rolePermissions, assets } from "@/db/schema";
import { criarCenario, criarUsuarioComPapel, type Cenario } from "../fabrica";

/**
 * As rotas de API conferem permissão, origem e cache (SEC-18, SEC-22, SEC-24,
 * SEC-26, SEC-37), chamadas como o navegador chamaria: cookie de sessão de
 * verdade, gravado no banco.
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

const { createSession } = await import("@/lib/session");
const buscar = await import("@/app/api/buscar/bens/route");
const scan = await import("@/app/api/scan/route");
const relatorio = await import("@/app/api/relatorios/[key]/route");

async function conceder(roleId: number, chaves: string[]) {
  for (const chave of chaves) {
    const [resource, action] = chave.split(":");
    let [p] = await db.select({ id: permissions.id }).from(permissions)
      .where(and(eq(permissions.resource, resource), eq(permissions.action, action)));
    if (!p) [p] = await db.insert(permissions).values({ resource, action, label: chave }).returning({ id: permissions.id });
    await db.insert(rolePermissions).values({ roleId, permissionId: p.id });
  }
}

const HOST = "sigpat.teste";
const get = (caminho: string) => new NextRequest(`http://${HOST}${caminho}`, { headers: { host: HOST } });
const post = (caminho: string, corpo: unknown, origem = `https://${HOST}`) => new NextRequest(`http://${HOST}${caminho}`, {
  method: "POST", body: JSON.stringify(corpo),
  headers: { host: HOST, origin: origem, "content-type": "application/json" },
});

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("rotas de API: permissão, origem e cache", () => {
  let c: Cenario;
  let colaborador: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let leitor: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let exportador: Awaited<ReturnType<typeof criarUsuarioComPapel>>;
  let tag: string;

  beforeAll(async () => {
    c = await criarCenario("Rotas de API");
    colaborador = await criarUsuarioComPapel(c.org.id, "Colaborador");
    leitor = await criarUsuarioComPapel(c.org.id, "Leitor");
    await conceder(leitor.papel.id, ["asset:view", "report:view"]);
    exportador = await criarUsuarioComPapel(c.org.id, "Exportador");
    await conceder(exportador.papel.id, ["asset:view", "report:view", "report:export"]);
    tag = `API-${Date.now()}`;
    await db.insert(assets).values({
      organizationId: c.org.id, assetTag: tag, name: "=HYPERLINK(\"http://x\")",
      locationId: c.locais.matriz.id, statusId: c.status.disponivel.id,
    });
  });
  beforeEach(() => pote.clear());

  const como = (u: typeof leitor) => createSession(u.sessao, { ip: "10.9.9.9", userAgent: "teste" });

  it("SEC-26: a busca de bens pede asset:view", async () => {
    await como(colaborador);
    expect((await buscar.GET(get("/api/buscar/bens?q=API&todos=1"))).status).toBe(403);
    pote.clear();
    await como(leitor);
    const r = await buscar.GET(get("/api/buscar/bens?q=API&todos=1"));
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toContain("no-store");
  });

  it("SEC-26/SEC-24: a leitura de etiqueta pede asset:view e a própria origem", async () => {
    await como(colaborador);
    expect((await scan.POST(post("/api/scan", { code: tag }))).status).toBe(403);
    pote.clear();
    await como(leitor);
    expect((await scan.POST(post("/api/scan", { code: tag }, "https://atacante.exemplo"))).status).toBe(403);
    const ok = await scan.POST(post("/api/scan", { code: tag }));
    expect(ok.status).toBe(200);
    expect((await ok.json()).found).toBe(true);
    expect((await scan.POST(post("/api/scan", { code: "x".repeat(129) }))).status).toBe(400);
  });

  it("SEC-22: baixar o relatório pede report:export; o CSV sai sem fórmula e sem cache", async () => {
    await como(leitor);
    const params = { params: Promise.resolve({ key: "inventario-geral" }) };
    expect((await relatorio.GET(get("/api/relatorios/inventario-geral?format=csv"), params)).status).toBe(403);
    pote.clear();
    await como(exportador);
    const r = await relatorio.GET(get("/api/relatorios/inventario-geral?format=csv"), { params: Promise.resolve({ key: "inventario-geral" }) });
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toContain("no-store");
    const texto = await r.text();
    expect(texto).toContain(`"'=HYPERLINK(""http://x"")"`);
  });

  it("SEC-37: chave do protótipo não é relatório (404, não 500)", async () => {
    await como(exportador);
    const r = await relatorio.GET(get("/api/relatorios/constructor"), { params: Promise.resolve({ key: "constructor" }) });
    expect(r.status).toBe(404);
  });
});
