import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { lerFaixa, situacaoDaFaixa } from "@/modules/assets";

/**
 * Situação de uma faixa de tombamento.
 *
 * O cadastro em campo pergunta daqui qual é o próximo número livre do bloco —
 * é o que permite à pessoa cadastrar cem bens sem digitar tombo nenhum.
 */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return new NextResponse("Não autenticado", { status: 401 });
  if (!(await can(session, "asset:create"))) return new NextResponse("Sem permissão", { status: 403 });

  const p = req.nextUrl.searchParams;
  const leitura = lerFaixa({
    prefixo: p.get("prefixo"), inicio: p.get("de"), fim: p.get("ate"), digitos: p.get("digitos"),
  });
  if (!leitura.ok) return NextResponse.json({ erro: leitura.erro }, { status: 400 });

  return NextResponse.json(await situacaoDaFaixa(session.orgId, leitura.faixa));
}
