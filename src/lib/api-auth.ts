import "server-only";
import type { NextRequest } from "next/server";
import { consumir, contagem } from "@/lib/rate-limit";
import { conferirToken, type EscopoDaApi } from "@/modules/api-tokens";

/**
 * Autenticação da API v1 (integrações e o MCP de domínio).
 *
 * Aceita `Authorization: Bearer sgp_…` — um token emitido em
 * Configurações › Tokens da API, de UMA organização, com escopos, validade e
 * revogação próprios (SEC-48, 16/12/2026). Cada rota pede o seu escopo.
 *
 * O token único da instalação (`MCP_API_TOKEN` + `MCP_ORG_ID`) deixou de
 * valer: tinha a organização inteira de alcance, sem prazo e sem como revogar
 * um só. Ninguém o usava nas instalações publicadas (as duas sem a variável).
 *
 * Tentativas erradas: 20 por minuto por endereço, contadas no banco.
 */
const MAX_FALHAS_POR_IP = 20;

export async function apiAuth(req: NextRequest, escopo: EscopoDaApi): Promise<{ orgId: number; tokenId: number } | null> {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  if ((await contagem(`api-v1:${ip}`)).total >= MAX_FALHAS_POR_IP) return null;

  const auth = req.headers.get("authorization") ?? "";
  const apresentado = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const ok = apresentado ? await conferirToken(apresentado, escopo, ip === "desconhecido" ? null : ip) : null;
  if (!ok) {
    await consumir(`api-v1:${ip}`, MAX_FALHAS_POR_IP, 60_000);
    return null;
  }
  return ok;
}
