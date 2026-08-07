import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { lerCaptura, receberFoto } from "@/modules/capture";

/**
 * Consulta se a foto já chegou. Usada pelo formulário no computador, que
 * pergunta de tempos em tempos — sem recarregar a página e sem perder o que foi digitado.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { token } = await params;
  const s = await lerCaptura(token);
  if (!s) return NextResponse.json({ expirada: true });
  return NextResponse.json({
    expirada: false,
    pronto: s.itens.length ? s.fotos.length >= s.itens.length : Boolean(s.photoPath),
    caminho: s.photoPath,
    itens: s.itens,
    fotos: s.fotos,
  });
}

/**
 * Recebe a foto do celular.
 * Autorizado pelo próprio token — o aparelho que lê o QR normalmente não tem
 * sessão aberta. O token é aleatório, vale poucos minutos e aceita um único envio.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  try {
    const form = await req.formData();
    const arquivo = form.get("foto");
    if (!(arquivo instanceof File)) {
      return NextResponse.json({ error: "Nenhuma imagem recebida." }, { status: 400 });
    }
    const bruto = form.get("ordem");
    const ordem = bruto != null && String(bruto) !== "" ? Number(bruto) : undefined;
    const { path, faltam } = await receberFoto(token, arquivo, ordem);
    return NextResponse.json({ ok: true, caminho: path, faltam });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
