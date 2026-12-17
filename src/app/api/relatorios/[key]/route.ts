import { NextResponse, type NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { headers } from "next/headers";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { escopoDe } from "@/modules/escopo";
import { getReport } from "@/reports/registry";
import { registrarConsulta } from "@/modules/auditoria";
import { formatBRL } from "@/lib/utils";
import { semCache } from "@/lib/resposta-api";
import { csvCell } from "@/lib/csv";
import { registrarEvento } from "@/db/evento";
import { db } from "@/db";


export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const session = await getSession();
  if (!session) return semCache(new NextResponse("Não autenticado", { status: 401 }));

  const { key } = await params;
  const def = getReport(key);
  if (!def) return new NextResponse("Relatório não encontrado", { status: 404 });

  // Baixar o arquivo é EXPORTAR: além da permissão do relatório, pede
  // `report:export` — a permissão existia nos perfis e nunca era conferida, e
  // o "Agente patrimonial setorial", de propósito sem ela, baixava tudo (SEC-22).
  if (!(await can(session, def.permissao ?? "report:view")) || !(await can(session, "report:export"))) {
    return semCache(new NextResponse("Sem permissão", { status: 403 }));
  }

  const { columns, rows } = await def.run(session.orgId, await escopoDe(session));
  const format = req.nextUrl.searchParams.get("format") ?? "csv";

  // Exportar tira dado (muitas vezes pessoal) do sistema: fica registrado,
  // sempre — a trilha com o próprio registro de consulta, os demais com um
  // evento EXPORT na trilha da organização. Registra depois de montar o
  // relatório para levar o número de linhas: é por ele que o alerta de
  // exportação volumosa decide (V2-AUD-02).
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  if (key === "auditoria") {
    await registrarConsulta(session, { ip, agente: h.get("user-agent"), filtro: {}, acao: "EXPORT" });
  } else {
    await registrarEvento(db, {
      organizationId: session.orgId, tableName: "relatorios", action: "EXPORT",
      newData: { relatorio: key, formato: format, linhas: rows.length },
      actorId: session.userId, actorIp: ip, actorUserAgent: h.get("user-agent"),
    });
  }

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
        "Cache-Control": "no-store, private",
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
      "Cache-Control": "no-store, private",
    },
  });
}
