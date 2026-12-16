import { NextResponse, type NextRequest } from "next/server";
import { apiAuth } from "@/lib/api-auth";
import { getReport } from "@/reports/registry";

export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const auth = await apiAuth(req);
  if (!auth) return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  const { key } = await params;
  const def = getReport(key);
  if (!def) return NextResponse.json({ error: "relatório não encontrado" }, { status: 404 });
  // Token de integração não pertence a nenhum grupo, então não tem recorte:
  // o relatório sai com a organização inteira. Quem emite o token decide
  // esse alcance ao emiti-lo.
  const { columns, rows } = await def.run(auth.orgId);
  return NextResponse.json({ report: def.label, columns, rows, count: rows.length });
}
