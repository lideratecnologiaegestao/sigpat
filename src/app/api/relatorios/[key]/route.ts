import { NextResponse, type NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { headers } from "next/headers";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { escopoDe } from "@/modules/escopo";
import { getReport } from "@/reports/registry";
import { registrarConsulta } from "@/modules/auditoria";
import { formatBRL } from "@/lib/utils";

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

  if (!(await can(session, def.permissao ?? "report:view"))) {
    return new NextResponse("Sem permissão", { status: 403 });
  }

  // Exportar a trilha tira dado pessoal do sistema. Fica registrado, sempre —
  // aqui não há janela de silêncio como na consulta em tela.
  if (key === "auditoria") {
    const h = await headers();
    await registrarConsulta(session, {
      ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      agente: h.get("user-agent"),
      filtro: {},
      acao: "EXPORT",
    });
  }

  const { columns, rows } = await def.run(session.orgId, await escopoDe(session));
  const format = req.nextUrl.searchParams.get("format") ?? "csv";

  const ehDinheiro = (chave: string) => def.moeda?.includes(chave) ?? false;

  if (format === "xlsx") {
    // No XLSX o dinheiro vai como **número**, com máscara de moeda: assim o
    // Excel mostra "R$ 1.234,56" no formato de quem abre e continua somando a
    // coluna. Texto formatado ficaria bonito e não somaria.
    const data = rows.map((r) => Object.fromEntries(columns.map((c) => [
      c.label,
      ehDinheiro(c.key) && r[c.key] != null ? Number(r[c.key]) : r[c.key],
    ])));
    const ws = XLSX.utils.json_to_sheet(data);

    const colunasDinheiro = columns
      .map((c, i) => (ehDinheiro(c.key) ? i : -1))
      .filter((i) => i >= 0);
    for (const i of colunasDinheiro) {
      for (let linha = 2; linha <= rows.length + 1; linha++) {
        const celula = ws[XLSX.utils.encode_cell({ c: i, r: linha - 1 })];
        if (celula && typeof celula.v === "number") {
          celula.t = "n";
          celula.z = 'R$ #,##0.00';
        }
      }
    }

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

  // CSV separado por ponto e vírgula e com vírgula decimal: é o que o Excel em
  // português abre sem perguntar nada.
  const header = columns.map((c) => csvCell(c.label)).join(";");
  const lines = rows.map((r) => columns.map((c) => csvCell(
    ehDinheiro(c.key) ? formatBRL(r[c.key] as string | number | null, "") : r[c.key],
  )).join(";"));
  const csv = "﻿" + [header, ...lines].join("\r\n"); // BOM p/ Excel abrir UTF-8
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${key}.csv"`,
    },
  });
}
