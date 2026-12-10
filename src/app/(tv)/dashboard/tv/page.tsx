import { eq } from "drizzle-orm";
import { requireUserComEscopo } from "@/lib/auth";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { painelDe, carregarPainel, ehContaDeTv } from "@/modules/painel";
import { opcoesDaTv } from "@/lib/modo-tv";
import { PainelTv } from "@/components/painel-tv";

export const metadata = { title: "Painel na TV" };
export const dynamic = "force-dynamic";

/**
 * Modo TV (PERF-09, `docs/21` §7.3): o painel da pessoa em tela cheia, sem
 * menu, letras grandes e cartões em rodízio. Fica fora do grupo `(app)` para
 * não herdar o menu; a sessão é a normal, e os cartões são os mesmos do painel,
 * com a permissão e o recorte de quem entrou.
 */
export default async function TvPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { s, escopo } = await requireUserComEscopo();
  const [painel, contaDeTv, [org]] = await Promise.all([
    painelDe(s),
    ehContaDeTv(s),
    db.select({ name: organizations.name }).from(organizations).where(eq(organizations.id, s.orgId)),
  ]);
  const cartoes = await carregarPainel(s, escopo, painel);
  const { segundos, porTela } = opcoesDaTv(await searchParams);

  return (
    <PainelTv
      inicial={cartoes}
      organizacao={org?.name ?? "SIGPAT"}
      segundos={segundos}
      porTela={porTela}
      contaDeTv={contaDeTv}
    />
  );
}
