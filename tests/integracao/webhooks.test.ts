import { describe, it, expect, beforeAll } from "vitest";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { webhooks } from "@/db/schema";
import { getResource } from "@/config/registry";
import { createRow, updateRow } from "@/config/crud";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * A conferência de destino precisa estar ligada ao caminho real de gravação,
 * e não só existir como função solta: é aí que a proteção vale.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("cadastro de webhook", () => {
  let c: Cenario;
  const def = getResource("webhooks")!;

  beforeAll(async () => {
    c = await criarCenario("Entidade dos Webhooks");
    delete process.env.WEBHOOK_PERMITIR_REDE_INTERNA;
  });

  const quantos = async () => (await db.select({ id: webhooks.id }).from(webhooks)
    .where(and(eq(webhooks.organizationId, c.org.id), isNull(webhooks.deletedAt)))).length;

  it("recusa endereço da rede interna na criação", async () => {
    await expect(createRow(def, c.ctx, {
      name: "Banco", url: "http://127.0.0.1:5432/", active: true,
    })).rejects.toThrow(/rede interna/i);

    expect(await quantos()).toBe(0);
  });

  it("recusa metadados da nuvem", async () => {
    await expect(createRow(def, c.ctx, {
      name: "Metadados", url: "http://169.254.169.254/latest/meta-data/", active: true,
    })).rejects.toThrow(/rede interna/i);
  });

  it("recusa protocolo que não seja http nem https", async () => {
    await expect(createRow(def, c.ctx, {
      name: "Arquivo", url: "file:///etc/passwd", active: true,
    })).rejects.toThrow(/http/i);
  });

  it("aceita destino externo e depois recusa a troca por um interno", async () => {
    const id = await createRow(def, c.ctx, {
      name: "Integração", url: "https://exemplo.org/hooks/sigpat", active: true,
    });
    expect(await quantos()).toBe(1);

    await expect(updateRow(def, c.ctx, id, {
      name: "Integração", url: "http://10.0.0.5/hook", active: true,
    })).rejects.toThrow(/rede interna/i);

    const [guardado] = await db.select({ url: webhooks.url }).from(webhooks).where(eq(webhooks.id, id));
    expect(guardado.url).toBe("https://exemplo.org/hooks/sigpat");
  });
});
