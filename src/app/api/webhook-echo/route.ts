import { NextResponse } from "next/server";

// Receptor de teste para validar o disparo de webhooks (retorna 200).
export async function POST() {
  return NextResponse.json({ ok: true });
}
