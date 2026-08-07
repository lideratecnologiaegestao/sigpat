import { NextResponse, type NextRequest } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { inventorySessions, assets, kits } from "@/db/schema";
import { getSession } from "@/lib/session";
import { uploadsRoot } from "@/lib/uploads";

const TIPOS: Record<string, string> = {
  png: "image/png", webp: "image/webp", gif: "image/gif", jpg: "image/jpeg", jpeg: "image/jpeg",
};

/**
 * Confere se o arquivo pedido pertence à organização de quem está logado.
 * Estar autenticado não basta: os caminhos são previsíveis, então sem esta
 * checagem um usuário leria as fotos de inventário de outra organização.
 */
async function podeVer(parts: string[], orgId: number): Promise<boolean> {
  const [pasta, id] = parts;

  if (pasta === "inventory") {
    const sessionId = Number(id);
    if (!sessionId) return false;
    const [sess] = await db.select({ id: inventorySessions.id }).from(inventorySessions)
      .where(and(eq(inventorySessions.id, sessionId), eq(inventorySessions.organizationId, orgId)));
    return Boolean(sess);
  }

  // fotos de entrega/devolução: a pasta é o id do bem
  if (pasta === "loans") {
    const assetId = Number(id);
    if (!assetId) return false;
    const [a] = await db.select({ id: assets.id }).from(assets)
      .where(and(eq(assets.id, assetId), eq(assets.organizationId, orgId)));
    return Boolean(a);
  }

  // fotos de entrega/devolução de kit: a pasta é o id do kit
  if (pasta === "kits") {
    const kitId = Number(id);
    if (!kitId) return false;
    const [k] = await db.select({ id: kits.id }).from(kits)
      .where(and(eq(kits.id, kitId), eq(kits.organizationId, orgId)));
    return Boolean(k);
  }

  return false; // pasta desconhecida: nega por padrão
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const session = await getSession();
  if (!session) return new NextResponse("Não autenticado", { status: 401 });

  const { path: parts } = await params;
  if (!parts?.length) return new NextResponse("Não encontrado", { status: 404 });

  const ROOT = uploadsRoot();
  const abs = path.resolve(ROOT, ...parts);
  // path.relative é confiável para detectar fuga da raiz; startsWith aceitaria
  // um irmão de nome parecido (…/uploads-outro) como se estivesse dentro.
  const rel = path.relative(ROOT, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return new NextResponse("Proibido", { status: 403 });

  const ext = abs.split(".").pop()?.toLowerCase() ?? "";
  if (!TIPOS[ext]) return new NextResponse("Proibido", { status: 403 });

  if (!(await podeVer(parts, session.orgId))) return new NextResponse("Não encontrado", { status: 404 });

  try {
    const buf = await fs.readFile(abs);
    return new NextResponse(new Uint8Array(buf), {
      headers: { "Content-Type": TIPOS[ext], "Cache-Control": "private, max-age=3600" },
    });
  } catch {
    return new NextResponse("Não encontrado", { status: 404 });
  }
}
