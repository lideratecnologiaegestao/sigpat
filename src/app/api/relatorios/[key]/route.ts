import { NextResponse, type NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { getSession } from "@/lib/session";
import { escopoDe } from "@/modules/escopo";
import { getReport } from "@/reports/registry";

function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const session = await getSession();
  if (!session) return new NextResponse("Não autenticado", { status: 401 });

  const { key } = await params;
  const def = getReport(key);
  if (!def) return new NextResponse("Relatório não encontrado", { status: 404 });

  const { columns, rows } = await def.run(session.orgId, await escopoDe(session));
  const format = req.nextUrl.searchParams.get("format") ?? "csv";

  if (format === "xlsx") {
    const data = rows.map((r) => Object.fromEntries(columns.map((c) => [c.label, r[c.key]])));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Relatorio");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${key}.xlsx"`,
      },
    });
  }

  const header = columns.map((c) => csvCell(c.label)).join(";");
  const lines = rows.map((r) => columns.map((c) => csvCell(r[c.key])).join(";"));
  const csv = "﻿" + [header, ...lines].join("\r\n"); // BOM p/ Excel abrir UTF-8
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${key}.csv"`,
    },
  });
}
