import { NextResponse, type NextRequest } from "next/server";
import { createReadStream } from "node:fs";
import { promises as fs } from "node:fs";
import { Readable } from "node:stream";
import { getSession } from "@/lib/session";
import { registrarEvento } from "@/db/evento";
import { db } from "@/db";
import { caminhoSeguro } from "@/modules/backup";

/**
 * Download de um backup. O arquivo é o banco INTEIRO (todas as organizações):
 * só a administração da plataforma baixa (SEC-11), e cada download vai para a
 * trilha.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ nome: string }> }) {
  const session = await getSession();
  if (!session) return new NextResponse("Não autenticado", { status: 401 });
  if (!session.isSuperAdmin) return new NextResponse("Sem permissão", { status: 403 });

  const { nome } = await params;
  let abs: string;
  try { abs = caminhoSeguro(decodeURIComponent(nome)); }
  catch { return new NextResponse("Nome inválido", { status: 400 }); }

  try {
    const st = await fs.stat(abs);
    await registrarEvento(db, {
      organizationId: session.orgId, tableName: "backups", action: "EXPORT",
      newData: { arquivo: decodeURIComponent(nome), bytes: st.size },
      actorId: session.userId,
      actorIp: _req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      actorUserAgent: _req.headers.get("user-agent"),
    });
    // envia em fluxo: o dump pode ser grande demais para carregar inteiro na memória.
    // Readable.toWeb converte o stream do Node para o formato que a resposta espera.
    const stream = Readable.toWeb(createReadStream(abs)) as ReadableStream;
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(st.size),
        "Content-Disposition": `attachment; filename="${decodeURIComponent(nome)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new NextResponse("Não encontrado", { status: 404 });
  }
}
