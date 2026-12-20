import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";

vi.mock("@/lib/rate-limit", () => ({ consumir: vi.fn(async () => ({ bloqueado: false, esperaSeg: 0 })) }));

import { middleware } from "@/middleware";
import { TEMA_INICIAL, HASH_DO_TEMA } from "@/lib/tema-inicial";
import { POST } from "@/app/api/csp-relatorio/route";
import { consumir } from "@/lib/rate-limit";

const RO = "content-security-policy-report-only";
const CSP = "content-security-policy";
const pedido = (caminho: string, cabecalhos: Record<string, string> = {}) =>
  new NextRequest(new URL(caminho, "https://sigpat.exemplo"), { headers: cabecalhos });

/** Diretivas de uma política, por nome. */
function diretivas(politica: string): Map<string, string> {
  return new Map(politica.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
    const [nome, ...resto] = d.split(/\s+/);
    return [nome, resto.join(" ")];
  }));
}

describe("CSP sem unsafe-inline, valendo (V2-CSP-01)", () => {
  beforeEach(() => vi.stubEnv("NODE_ENV", "production"));
  afterEach(() => vi.unstubAllEnvs());

  it("o hash do script do tema é o do texto que o layout põe na página", () => {
    const esperado = createHash("sha256").update(TEMA_INICIAL, "utf8").digest("base64");
    expect(HASH_DO_TEMA).toBe(`'sha256-${esperado}'`);
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    expect(layout).toContain("dangerouslySetInnerHTML={{ __html: TEMA_INICIAL }}");
    // nenhum outro script inline escrito à mão no app: ele precisaria de hash próprio
    const fontes: string[] = [];
    const varrer = (d: string) => readdirSync(d).forEach((n) => {
      const p = join(d, n);
      if (statSync(p).isDirectory()) varrer(p); else if (/\.tsx$/.test(n)) fontes.push(p);
    });
    varrer("src");
    const comScript = fontes.filter((f) => /<script[\s>]/.test(readFileSync(f, "utf8")));
    expect(comScript.map((f) => f.replace(/\\/g, "/"))).toEqual(["src/app/layout.tsx"]);
  });

  it("a tela sai com a política que BLOQUEIA, nonce novo a cada pedido e o mesmo nonce para o Next", async () => {
    const a = await middleware(pedido("/login"));
    const b = await middleware(pedido("/login"));
    const pa = a.headers.get(CSP)!;
    const pb = b.headers.get(CSP)!;
    expect(pa).toBeTruthy();
    const nonceA = /'nonce-([^']+)'/.exec(pa)?.[1];
    const nonceB = /'nonce-([^']+)'/.exec(pb)?.[1];
    expect(nonceA).toBeTruthy();
    expect(nonceA).not.toBe(nonceB);
    // o Next lê o nonce do cabeçalho da REQUISIÇÃO repassada pelo middleware
    expect(a.headers.get(`x-middleware-request-${CSP}`)).toBe(pa);
    const d = diretivas(pa);
    expect(d.get("script-src")).not.toContain("unsafe-inline");
    expect(d.get("script-src")).not.toContain("unsafe-eval");
    expect(d.get("script-src")).toContain("'strict-dynamic'");
    expect(d.get("script-src")).toContain(HASH_DO_TEMA);
    expect(d.get("object-src")).toBe("'none'");
    expect(d.get("base-uri")).toBe("'self'");
    expect(d.get("frame-ancestors")).toBe("'none'");
    expect(d.get("report-uri")).toBe("/api/csp-relatorio");
    // não sobra política em relatório nem a antiga
    expect(a.headers.get(RO)).toBeNull();
  });

  it("a política que o cliente mandar na requisição não chega ao Next", async () => {
    const r = await middleware(pedido("/login", {
      [RO]: "script-src 'nonce-escolhidopelocliente'",
      [CSP]: "script-src 'nonce-escolhidopelocliente'",
    }));
    expect(r.headers.get(`x-middleware-request-${CSP}`)).not.toContain("escolhidopelocliente");
    expect(r.headers.get(`x-middleware-request-${RO}`)).toBeNull();
  });

  it("vale também para quem não entrou e é mandado ao login", async () => {
    const r = await middleware(pedido("/bens"));
    expect(r.status).toBe(307);
    expect(r.headers.get(CSP)).toContain("'nonce-");
  });

  it("CSP_MODO=relatorio volta ao arranjo anterior: vale a antiga e a nova só relata", async () => {
    vi.stubEnv("CSP_MODO", "relatorio");
    const r = await middleware(pedido("/login"));
    const valer = diretivas(r.headers.get(CSP)!);
    const relatar = diretivas(r.headers.get(RO)!);
    expect(valer.get("script-src")).toBe("'self' 'unsafe-inline'");
    expect(relatar.get("script-src")).toContain("'nonce-");
    expect(r.headers.get(`x-middleware-request-${RO}`)).toBe(r.headers.get(RO));
    expect(r.headers.get(`x-middleware-request-${CSP}`)).toBeNull();
    // fora script-src e report-uri, as duas são a mesma política
    for (const [nome, valor] of valer) if (nome !== "script-src") expect(relatar.get(nome), nome).toBe(valor);
  });

  it("fora da produção vale a política do desenvolvimento (eval e websocket do hot reload)", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const r = await middleware(pedido("/login"));
    expect(r.headers.get(CSP)).toContain("'unsafe-eval'");
    expect(r.headers.get(CSP)).toContain("ws:");
    expect(r.headers.get(RO)).toBeNull();
  });

  it("o next.config só põe política nos estáticos, sem unsafe-inline nos scripts", async () => {
    const { default: config } = await import("../next.config.mjs");
    const regras = await config.headers!();
    const comCsp = regras.filter((r) => r.headers.some((h) => h.key.toLowerCase() === CSP));
    expect(comCsp.map((r) => r.source)).not.toContain("/:path*");
    expect(comCsp.length).toBeGreaterThanOrEqual(2);
    for (const r of comCsp) {
      const v = r.headers.find((h) => h.key.toLowerCase() === CSP)!.value;
      expect(diretivas(v).get("script-src"), r.source).toBe("'self'");
    }
  });
});

describe("rota que recebe os relatos", () => {
  const avisos: string[] = [];
  beforeEach(() => {
    avisos.length = 0;
    vi.spyOn(console, "warn").mockImplementation((m: string) => { avisos.push(m); });
    vi.mocked(consumir).mockResolvedValue({ bloqueado: false, esperaSeg: 0 });
  });
  afterEach(() => vi.restoreAllMocks());

  const enviar = (corpo: string, cab: Record<string, string> = {}) =>
    POST(new NextRequest("https://sigpat.exemplo/api/csp-relatorio", {
      method: "POST", body: corpo, headers: { "content-type": "application/csp-report", ...cab },
    }));

  it("registra diretiva, recurso e página sem a consulta da URL", async () => {
    const r = await enviar(JSON.stringify({ "csp-report": {
      "document-uri": "https://sigpat.exemplo/bens/12?cpf=12345678900#x",
      "blocked-uri": "inline",
      "effective-directive": "script-src-elem",
    } }));
    expect(r.status).toBe(204);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain("diretiva=script-src-elem");
    expect(avisos[0]).toContain("pagina=https://sigpat.exemplo/bens/12");
    expect(avisos[0]).not.toContain("cpf");
    expect(avisos[0]).not.toContain("#x");
  });

  it("entende o formato novo (Reporting API) e limita a cinco por envio", async () => {
    const um = { type: "csp-violation", body: { documentURL: "https://sigpat.exemplo/a?t=1", blockedURL: "eval", effectiveDirective: "script-src" } };
    const r = await enviar(JSON.stringify(Array(9).fill(um)));
    expect(r.status).toBe(204);
    expect(avisos).toHaveLength(5);
    expect(avisos[0]).not.toContain("t=1");
  });

  it("ignora corpo grande, corpo inválido e quem estourou o teto, sempre com 204", async () => {
    expect((await enviar("x".repeat(9000))).status).toBe(204);
    expect((await enviar("{não é json")).status).toBe(204);
    vi.mocked(consumir).mockResolvedValueOnce({ bloqueado: true, esperaSeg: 60 });
    expect((await enviar(JSON.stringify({ "csp-report": { "blocked-uri": "inline" } }))).status).toBe(204);
    expect(avisos).toHaveLength(0);
  });
});

describe("o limitador devolve um objeto: testar `!` nele nunca bloqueia (V2-ARQ-02)", () => {
  it("nenhum chamador testa o resultado de consumir() sem ler .bloqueado", () => {
    const fontes: string[] = [];
    const varrer = (d: string) => readdirSync(d).forEach((n) => {
      const p = join(d, n);
      if (statSync(p).isDirectory()) varrer(p); else if (/\.tsx?$/.test(n)) fontes.push(p);
    });
    varrer("src");
    const errados = fontes.flatMap((f) => readFileSync(f, "utf8").split("\n")
      .map((l, i) => ({ l, onde: `${f}:${i + 1}` }))
      .filter(({ l }) => /(!\s*\(?\s*await\s+consumir\(|if\s*\(\s*await\s+consumir\()/.test(l))
      .map(({ onde }) => onde));
    expect(errados).toEqual([]);
  });
});
