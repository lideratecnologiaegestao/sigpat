import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { escopoDe } from "@/modules/escopo";
import { contextoAtivo, locaisDaFilial } from "@/modules/contexto";
import { buscarBens } from "@/modules/busca-bens";
import { can } from "@/lib/rbac";
import { semCache } from "@/lib/resposta-api";

/**
 * Busca de bens do modal "Buscar".
 *
 * Responde sempre dentro da abrangência de quem pergunta — a busca é a porta
 * mais fácil de esquecer, e uma consulta sem recorte devolveria em JSON o que a
 * tela esconde.
 */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return semCache(new NextResponse("Não autenticado", { status: 401 }));
  // a lista de bens pede a mesma permissão da tela de bens (SEC-26): antes
  // qualquer conta logada — até a da TV — listava o acervo
  if (!(await can(session, "asset:view"))) return semCache(NextResponse.json({ itens: [] }, { status: 403 }));

  const p = req.nextUrl.searchParams;
  const escopo = await escopoDe(session);

  // Por padrão a busca fica na unidade do cabeçalho; `todos=1` amplia para toda
  // a área de atuação da pessoa.
  let unidade: number[] | null = null;
  if (p.get("todos") !== "1") {
    const ctx = await contextoAtivo(session, escopo);
    if (ctx.locationId) unidade = (await locaisDaFilial(session.orgId, ctx.locationId)).map((l) => l.id);
  }

  const numero = (chave: string) => {
    const v = Number(p.get(chave));
    return Number.isFinite(v) && v > 0 ? v : null;
  };

  const itens = await buscarBens(session.orgId, escopo, {
    termo: p.get("q")?.slice(0, 120) ?? null,
    categoriaId: numero("categoria"),
    localId: numero("local"),
    statusId: numero("status"),
    somenteLivres: p.get("livres") === "1",
    limite: 40,
  }, unidade);

  return semCache(NextResponse.json({ itens }));
}
