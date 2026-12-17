import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { lerCaptura, receberFoto } from "@/modules/capture";
import { consumir } from "@/lib/rate-limit";
import { semCache, mensagemSegura } from "@/lib/resposta-api";

/** Envios de foto por endereço em 15 minutos, somados todos os QR Codes. */
const ENVIOS_POR_IP = 60;

/**
 * Consulta se a foto já chegou. Usada pelo formulário no computador, que
 * pergunta de tempos em tempos — sem recarregar a página e sem perder o que foi digitado.
 * Só quem abriu a captura, na organização dela, enxerga as fotos (SEC-25).
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const session = await getSession();
  if (!session) return semCache(NextResponse.json({ error: "Não autenticado" }, { status: 401 }));

  const { token } = await params;
  const s = await lerCaptura(token);
  if (!s || s.organizationId !== session.orgId || s.createdBy !== session.userId) {
    return semCache(NextResponse.json({ expirada: true }));
  }
  return semCache(NextResponse.json({
    expirada: false,
    pronto: s.itens.length ? s.fotos.length >= s.itens.length : Boolean(s.photoPath),
    caminho: s.photoPath,
    itens: s.itens,
    fotos: s.fotos,
  }));
}

/**
 * Recebe a foto do celular.
 * Autorizado pelo próprio token — o aparelho que lê o QR normalmente não tem
 * sessão aberta. O token é aleatório, vale poucos minutos e aceita um número
 * limitado de envios; o endereço também tem teto.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
  if ((await consumir(`captura-ip:${ip}`, ENVIOS_POR_IP, 15 * 60_000)).bloqueado) {
    return semCache(NextResponse.json({ error: "Muitos envios. Aguarde alguns minutos." }, { status: 429 }));
  }
  try {
    const form = await req.formData();
    const arquivo = form.get("foto");
    if (!(arquivo instanceof File)) {
      return semCache(NextResponse.json({ error: "Nenhuma imagem recebida." }, { status: 400 }));
    }
    const bruto = form.get("ordem");
    const ordem = bruto != null && String(bruto) !== "" ? Number(bruto) : undefined;
    const { path, faltam } = await receberFoto(token, arquivo, ordem);
    return semCache(NextResponse.json({ ok: true, caminho: path, faltam }));
  } catch (e) {
    return semCache(NextResponse.json({ error: mensagemSegura(e) }, { status: 400 }));
  }
}
