import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { generateTermPdf } from "@/modules/pdf-term";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return new NextResponse("Não autenticado", { status: 401 });
  const { id } = await params;
  const pdf = await generateTermPdf(session.orgId, Number(id));
  if (!pdf) return new NextResponse("Termo não encontrado", { status: 404 });
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="termo-${id}.pdf"`,
    },
  });
}
