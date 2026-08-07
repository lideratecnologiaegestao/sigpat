import "server-only";
import type { NextRequest } from "next/server";

/**
 * Autenticação de serviço para a API v1 (usada pelo MCP de domínio).
 * Aceita `Authorization: Bearer <MCP_API_TOKEN>` e resolve a organização (MCP_ORG_ID).
 * Em produção, trocar por tabela de tokens com escopo por organização.
 */
export function apiAuth(req: NextRequest): { orgId: number } | null {
  const token = process.env.MCP_API_TOKEN;
  if (!token) return null;
  const auth = req.headers.get("authorization") ?? "";
  const provided = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (provided !== token) return null;
  return { orgId: Number(process.env.MCP_ORG_ID ?? "1") };
}
