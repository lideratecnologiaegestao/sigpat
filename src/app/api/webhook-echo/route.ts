import { NextResponse } from "next/server";

/**
 * Receptor de teste para validar o disparo de webhooks em desenvolvimento.
 * Em produção (e no HML, que roda como produção) não existe: era um ponto
 * aberto, sem autenticação, que aceitava qualquer POST (R-19).
 */
export async function POST() {
  if (process.env.NODE_ENV === "production") return new NextResponse(null, { status: 404 });
  return NextResponse.json({ ok: true });
}
