import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { client, db } from "@/db";
import { assets, vehicles } from "@/db/schema";
import { CANAL_DO_PAINEL } from "@/lib/painel-avisos";
import { assinarMudancas } from "@/lib/painel-ao-vivo";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * O aviso do banco (PERF-08): sai da audit_outbox quando a transação confirma,
 * leva só "<organização>:<tabela>" e chega a quem está inscrito na organização.
 */
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function ate(condicao: () => boolean, limiteMs = 8_000) {
  const inicio = Date.now();
  while (!condicao() && Date.now() - inicio < limiteMs) await espera(50);
}

describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("aviso do painel ao vivo", () => {
  let c: Cenario;
  let outra: Cenario;
  const avisos: string[] = [];
  let parar: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    c = await criarCenario("Entidade Ao Vivo");
    outra = await criarCenario("Vizinha Ao Vivo");
    const escuta = await client.listen(CANAL_DO_PAINEL, (p) => avisos.push(p));
    parar = escuta.unlisten;
  });

  afterAll(async () => { await parar?.(); });

  it("a alteração confirmada vira um aviso sem dado nenhum", async () => {
    await db.insert(assets).values({
      organizationId: c.org.id, assetTag: "AV-SEGREDO", name: "Notebook do Segredo",
      locationId: c.locais.filialA.id, statusId: c.status.disponivel.id,
    });
    await ate(() => avisos.includes(`${c.org.id}:assets`));

    const desta = avisos.filter((a) => a.startsWith(`${c.org.id}:`));
    expect(desta).toContain(`${c.org.id}:assets`);
    for (const a of desta) {
      expect(a).toMatch(/^\d+:[a-z_]+$/);
      expect(a).not.toContain("Segredo");
      expect(a).not.toContain("AV-");
    }
  });

  it("transação desfeita não avisa ninguém", async () => {
    await db.transaction(async (tx) => {
      await tx.insert(vehicles).values({ organizationId: c.org.id, plate: "AVV1A11", odometer: 0 });
      tx.rollback();
    }).catch(() => {});
    await espera(1_000);
    expect(avisos).not.toContain(`${c.org.id}:vehicles`);
  });

  it("o inscrito recebe, agrupado, só o que mudou na organização dele", async () => {
    const recebidas: Set<string>[] = [];
    const { sair, pronta } = assinarMudancas(c.org.id, (t) => recebidas.push(t));
    await pronta;
    try {
      // a vizinha altera: nada chega aqui
      await db.insert(vehicles).values({ organizationId: outra.org.id, plate: "AVO1B11", odometer: 0 });
      await espera(3_000);
      expect(recebidas).toEqual([]);

      await db.insert(vehicles).values({ organizationId: c.org.id, plate: "AVC1C11", odometer: 0 });
      await ate(() => recebidas.some((t) => t.has("vehicles")));
      expect(recebidas.some((t) => t.has("vehicles"))).toBe(true);
      expect(recebidas.flatMap((t) => [...t]).every((t) => /^[a-z_]+$/.test(t))).toBe(true);
    } finally {
      sair();
    }
  });

  it("depois de sair, não recebe mais", async () => {
    const recebidas: Set<string>[] = [];
    const { sair, pronta } = assinarMudancas(c.org.id, (t) => recebidas.push(t));
    await pronta;
    sair();
    await db.insert(vehicles).values({ organizationId: c.org.id, plate: "AVS1D11", odometer: 0 });
    await espera(3_000);
    expect(recebidas).toEqual([]);
  });
});
