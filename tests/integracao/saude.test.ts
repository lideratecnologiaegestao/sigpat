import { describe, it, expect, afterAll } from "vitest";
import { NextRequest } from "next/server";
import { fecharAuditoria } from "@/db/auditoria";
import { prontidao, metricas, TEMPO_DA_SONDA_MS } from "@/lib/saude";
import { GET as vivo } from "@/app/api/saude/route";
import { GET as pronto } from "@/app/api/saude/pronto/route";
import { GET as metricasRota } from "@/app/api/saude/metricas/route";

/** Sondas de saúde e métricas (V2-RES). */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO || !process.env.SIGPAT_TESTE_AUDITORIA)("saúde do processo", () => {
  afterAll(async () => { await fecharAuditoria(); });

  const pedido = (caminho: string, segredo?: string) => new NextRequest(`http://localhost${caminho}`, {
    headers: segredo ? { "x-cron-secret": segredo } : {},
  });

  it("liveness responde ok sem nada além disso", async () => {
    const r = vivo();
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("ok");
  });

  it("readiness e métricas exigem o segredo do cron", async () => {
    expect((await pronto(pedido("/api/saude/pronto"))).status).toBe(401);
    expect((await pronto(pedido("/api/saude/pronto", "errado"))).status).toBe(401);
    expect((await metricasRota(pedido("/api/saude/metricas"))).status).toBe(401);
  });

  it("com os dois bancos de pé, está pronto", async () => {
    const r = await pronto(pedido("/api/saude/pronto", process.env.CRON_SECRET));
    expect(r.status).toBe(200);
    const p = await r.json();
    expect(p.principal.ok).toBe(true);
    expect(p.auditoria.ok).toBe(true);
  });

  it("métricas em texto do Prometheus, sem dado de organização", async () => {
    const r = await metricasRota(pedido("/api/saude/metricas", process.env.CRON_SECRET));
    const t = await r.text();
    expect(r.headers.get("content-type")).toContain("text/plain");
    expect(t).toMatch(/^sigpat_pronto 1$/m);
    expect(t).toMatch(/^sigpat_processo_memoria_rss_bytes \d+$/m);
    expect(t).toMatch(/^sigpat_event_loop_atraso_p99_ms [\d.]+$/m);
    expect(await metricas()).not.toMatch(/organiza|@|cpf/i);
  });

  it("banco de auditoria fora: não está pronto, e responde dentro do tempo da sonda", async () => {
    const url = process.env.AUDIT_DATABASE_URL;
    await fecharAuditoria();
    process.env.AUDIT_DATABASE_URL = "postgres://ninguem:nada@10.255.255.1:5432/nada"; // endereço que não responde
    try {
      const t0 = Date.now();
      const p = await prontidao();
      expect(p.pronto).toBe(false);
      expect(p.auditoria.ok).toBe(false);
      expect(p.principal.ok).toBe(true);
      expect(Date.now() - t0).toBeLessThan(TEMPO_DA_SONDA_MS + 1500);
    } finally {
      // não espera fechar: a conexão pendente com o endereço mudo só cai no
      // connect_timeout do cliente; a sonda já respondeu
      void fecharAuditoria().catch(() => {});
      process.env.AUDIT_DATABASE_URL = url;
    }
  });
});
