import { NextResponse, type NextRequest } from "next/server";
import { apiAuth } from "@/lib/api-auth";
import { getReport } from "@/reports/registry";
import { registrarEvento } from "@/db/evento";
import { db } from "@/db";
import { semCache } from "@/lib/resposta-api";

export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const auth = await apiAuth(req, "relatorios:ler");
  if (!auth) return semCache(NextResponse.json({ error: "não autorizado" }, { status: 401 }));
  const { key } = await params;
  const def = getReport(key);
  if (!def) return semCache(NextResponse.json({ error: "relatório não encontrado" }, { status: 404 }));
  // Relatório com permissão própria (a trilha de auditoria, com IP e autor de
  // cada ato) não sai pelo token de integração, que não tem papel nem recorte
  // (SEC-23). Os demais saem com a organização inteira — quem emite o token
  // decide esse alcance ao emiti-lo — e cada exportação fica na trilha.
  if (def.permissao) return semCache(NextResponse.json({ error: "relatório indisponível pela integração" }, { status: 403 }));
  const { columns, rows } = await def.run(auth.orgId);
  await registrarEvento(db, {
    organizationId: auth.orgId, tableName: "relatorios", action: "EXPORT",
    newData: { relatorio: key, via: "api-v1", token_id: auth.tokenId, linhas: rows.length },
    actorIp: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    actorUserAgent: req.headers.get("user-agent"),
  });
  return semCache(NextResponse.json({ report: def.label, columns, rows, count: rows.length }));
}
