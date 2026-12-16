import { describe, it, expect, beforeAll } from "vitest";
import { and, desc, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { apiTokens, auditOutbox } from "@/db/schema";
import { emitirToken, revogarToken, conferirToken } from "@/modules/api-tokens";
import { apiAuth } from "@/lib/api-auth";
import { GET as resumo } from "@/app/api/v1/summary/route";
import { criarCenario, type Cenario } from "../fabrica";

/**
 * SEC-48: tokens da API v1 por organização, com escopo, validade e revogação.
 */
describe.skipIf(!process.env.SIGPAT_TESTE_BANCO)("tokens da API v1 (SEC-48)", () => {
  let a: Cenario;
  let b: Cenario;
  let seq = 0;
  /** Cada chamada de outro "endereço", para o limite de falhas por IP não interferir. */
  const pedido = (token: string | null) => new NextRequest("http://sigpat.teste/api/v1/summary", {
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), "x-forwarded-for": `203.0.113.${++seq % 250}` },
  });

  beforeAll(async () => {
    a = await criarCenario("Tokens A");
    b = await criarCenario("Tokens B");
  });

  it("emite, guarda só o hash e confere pelo escopo", async () => {
    const { id, token } = await emitirToken(a.ctx, { nome: "Painel", escopos: ["resumo:ler"], dias: 30 });
    expect(token).toMatch(/^sgp_[A-Za-z0-9_-]{43}$/);

    const [linha] = await db.select().from(apiTokens).where(eq(apiTokens.id, id));
    expect(linha.tokenHash).not.toContain(token);
    expect(JSON.stringify(linha)).not.toContain(token);

    expect(await conferirToken(token, "resumo:ler", null)).toEqual({ orgId: a.org.id, tokenId: id });
    expect(await conferirToken(token, "bens:ler", null)).toBeNull();
    expect(await conferirToken(`${token}x`, "resumo:ler", null)).toBeNull();
  });

  it("a rota da API responde com o token certo e recusa sem ele", async () => {
    const { token } = await emitirToken(a.ctx, { nome: "Resumo", escopos: ["resumo:ler"], dias: 30 });
    expect((await resumo(pedido(token))).status).toBe(200);
    expect((await resumo(pedido(null))).status).toBe(401);
    const { token: soBens } = await emitirToken(a.ctx, { nome: "Só bens", escopos: ["bens:ler"], dias: 30 });
    expect((await resumo(pedido(soBens))).status).toBe(401);
    // o token único da instalação não vale mais
    process.env.MCP_API_TOKEN = "x".repeat(40);
    process.env.MCP_ORG_ID = String(a.org.id);
    expect(await apiAuth(pedido("x".repeat(40)), "resumo:ler")).toBeNull();
    delete process.env.MCP_API_TOKEN;
    delete process.env.MCP_ORG_ID;
  });

  it("vencido não vale", async () => {
    const { id, token } = await emitirToken(a.ctx, { nome: "Vence", escopos: ["resumo:ler"], dias: 30 });
    await db.update(apiTokens).set({ expiraEm: new Date(Date.now() - 1000) }).where(eq(apiTokens.id, id));
    expect(await conferirToken(token, "resumo:ler", null)).toBeNull();
  });

  it("revogado não vale, e outra organização não revoga", async () => {
    const { id, token } = await emitirToken(a.ctx, { nome: "Revogar", escopos: ["resumo:ler"], dias: 30 });
    await expect(revogarToken(b.ctx, id)).rejects.toThrow(/não encontrado/);
    expect(await conferirToken(token, "resumo:ler", null)).not.toBeNull();

    await revogarToken(a.ctx, id);
    expect(await conferirToken(token, "resumo:ler", null)).toBeNull();
    await revogarToken(a.ctx, id); // de novo: não muda nada
  });

  it("recusa emissão sem escopo, com escopo desconhecido ou validade fora da lista", async () => {
    await expect(emitirToken(a.ctx, { nome: "X", escopos: [], dias: 30 })).rejects.toThrow(/escopo/);
    await expect(emitirToken(a.ctx, { nome: "X", escopos: ["tudo:fazer"], dias: 30 })).rejects.toThrow(/desconhecido/);
    await expect(emitirToken(a.ctx, { nome: "X", escopos: ["resumo:ler"], dias: 3650 })).rejects.toThrow(/Validade/);
    await expect(emitirToken(a.ctx, { nome: "  ", escopos: ["resumo:ler"], dias: 30 })).rejects.toThrow(/nome/);
  });

  it("a trilha registra a emissão sem o hash do token", async () => {
    const { id } = await emitirToken(a.ctx, { nome: "Trilha", escopos: ["bens:ler"], dias: 90 });
    const [r] = await db.select().from(auditOutbox)
      .where(and(eq(auditOutbox.tableName, "api_tokens"), eq(auditOutbox.recordId, id)))
      .orderBy(desc(auditOutbox.id));
    expect(r.action).toBe("INSERT");
    expect((r.newData as Record<string, unknown>).token_hash).toBe("[sigiloso]");
    expect((r.newData as Record<string, unknown>).nome).toBe("Trilha");
  });
});
