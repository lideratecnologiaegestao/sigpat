import { NextResponse, type NextRequest } from "next/server";
import { apiAuth } from "@/lib/api-auth";
import { resolveCode } from "@/modules/scan";

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const auth = await apiAuth(req, "bens:ler");
  if (!auth) return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  const { code } = await params;
  const item = await resolveCode(auth.orgId, decodeURIComponent(code));
  return NextResponse.json({ found: Boolean(item), item });
}
