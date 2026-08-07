import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Destino dos QR Codes impressos nas etiquetas.
 * Já foi uma consulta aberta; hoje exige login e leva à ficha do bem — assim
 * nenhum dado de patrimônio fica exposto, e as etiquetas já impressas continuam valendo.
 */
export default async function EtiquetaResolverPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const s = await requireUser();

  const [a] = await db.select({ id: assets.id })
    .from(assets)
    .where(and(
      eq(assets.organizationId, s.orgId),
      eq(assets.assetTag, decodeURIComponent(tag)),
      isNull(assets.deletedAt),
    ))
    .limit(1);

  if (!a) redirect(`/ativos?erro=${encodeURIComponent(`Etiqueta "${decodeURIComponent(tag)}" não encontrada nesta organização.`)}`);
  redirect(`/ativos/${a.id}`);
}
