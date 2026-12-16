import "server-only";
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { consumir, contagem } from "@/lib/rate-limit";

/**
 * Autenticação de serviço para a API v1 (usada pelo MCP de domínio).
 * Aceita `Authorization: Bearer <MCP_API_TOKEN>` e resolve a organização (MCP_ORG_ID).
 *
 * Endurecida em 16/12/2026:
 *  - comparação em tempo constante (a de `!==` vazava, pelo tempo, quantos
 *    caracteres do início acertavam);
 *  - token curto (< 32) é recusado: a API desliga em vez de aceitar um fraco;
 *  - `MCP_ORG_ID` é obrigatório — antes, sem ele, o token caía na
 *    organização 1, que é de outro cliente numa instalação compartilhada;
 *  - 20 tokens errados por minuto por endereço, contados no banco.
 *
 * Continua sendo UM token por instalação, com a organização inteira de
 * alcance (sem recorte de grupo): o substituto é a tabela de tokens com escopo
 * por organização (risco residual R-API-01, docs/security/SECURITY_AUDIT.md).
 */
const MINIMO = 32;
const MAX_FALHAS_POR_IP = 20;

function resumo(v: string) {
  return crypto.createHash("sha256").update(v).digest();
}

export async function apiAuth(req: NextRequest): Promise<{ orgId: number } | null> {
  const token = process.env.MCP_API_TOKEN;
  const orgId = Number(process.env.MCP_ORG_ID);
  if (!token || token.length < MINIMO || !Number.isInteger(orgId) || orgId <= 0) return null;

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  if ((await contagem(`api-v1:${ip}`)).total >= MAX_FALHAS_POR_IP) return null;

  const auth = req.headers.get("authorization") ?? "";
  const provided = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  // resumos de tamanho fixo: o timingSafeEqual exige o mesmo comprimento
  const ok = provided.length > 0 && crypto.timingSafeEqual(resumo(provided), resumo(token));
  if (!ok) {
    await consumir(`api-v1:${ip}`, MAX_FALHAS_POR_IP, 60_000);
    return null;
  }
  return { orgId };
}
