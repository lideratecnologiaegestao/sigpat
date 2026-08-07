"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { checkoutAsset, checkinAsset } from "@/modules/assets";
import { resolveTermForAsset } from "@/modules/term-service";
import { sendTermEmail } from "@/modules/mail-term";
import { saveUpload } from "@/lib/uploads";
import { tentar } from "@/lib/acao";

const MAX_FOTO = 8 * 1024 * 1024;


/**
 * Resolve a foto do ato, venha de onde vier:
 *  - `fotoPath`: já foi enviada pelo celular via QR Code e está no disco;
 *  - `fotoData`: capturada pela câmera do computador (data URL);
 *  - `foto`: arquivo escolhido no seletor.
 * Devolve o caminho relativo, ou null quando não há foto.
 */
async function guardarFoto(formData: FormData, assetId: number, momento: string) {
  const jaEnviada = String(formData.get("fotoPath") ?? "").trim();
  if (jaEnviada) {
    // só aceita caminho dentro da pasta deste bem — o campo vem do navegador
    if (!new RegExp(`^loans/${assetId}/[\\w.-]+$`).test(jaEnviada)) {
      throw new Error("Caminho de foto inválido.");
    }
    return jaEnviada;
  }

  const dataUrl = String(formData.get("fotoData") ?? "");
  if (dataUrl.startsWith("data:image/")) {
    const b64 = dataUrl.split(",")[1] ?? "";
    const bytes = Buffer.from(b64, "base64");
    if (bytes.length > MAX_FOTO) throw new Error("Foto acima de 8 MB. Tente novamente com menos qualidade.");
    const tipo = dataUrl.slice(5, dataUrl.indexOf(";")) || "image/jpeg";
    const arquivo = new File([new Uint8Array(bytes)], `camera.${tipo.split("/")[1] ?? "jpg"}`, { type: tipo });
    return saveUpload(arquivo, `loans/${assetId}`, `${momento}-${Date.now()}`);
  }

  const f = formData.get("foto");
  if (!(f instanceof File) || f.size === 0) return null;
  if (f.size > MAX_FOTO) throw new Error("Foto acima de 8 MB. Envie uma imagem menor.");
  return saveUpload(f, `loans/${assetId}`, `${momento}-${Date.now()}`);
}

export async function emprestarAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:checkout");

  const id = Number(formData.get("assetId"));
  const alvo = String(formData.get("target") ?? "");
  const m = alvo.match(/^(person|user|location|department):(\d+)$/);
  if (!id) redirect(`/emprestimos/novo?erro=${encodeURIComponent("Escolha o bem a emprestar.")}`);
  if (!m) redirect(`/emprestimos/novo?bem=${id}&erro=${encodeURIComponent("Escolha para quem será o empréstimo.")}`);

  const exp = String(formData.get("expectedReturn") ?? "");
  const assinatura = String(formData.get("signature") ?? "").trim() || null;
  const term = await resolveTermForAsset(s.orgId, id);

  if (m[1] === "person" && term.required && !assinatura) {
    redirect(`/emprestimos/novo?bem=${id}&erro=${encodeURIComponent("Esta categoria exige assinatura do responsável.")}`);
  }

  let foto: string | null = null;
  try { foto = await guardarFoto(formData, id, "saida"); }
  catch (e) { redirect(`/emprestimos/novo?bem=${id}&erro=${encodeURIComponent((e as Error).message)}`); }

  const ctx = await auditContextFrom(s);
  let acceptanceId: number | null = null;
  const erro = await tentar(async () => {
    acceptanceId = await checkoutAsset(ctx, {
      assetId: id,
      toType: m![1] as "person" | "user" | "location" | "department",
      toId: Number(m![2]),
      expectedReturn: exp ? new Date(exp) : null,
      note: String(formData.get("note") ?? "").trim() || null,
      signature: assinatura,
      termText: assinatura ? term.termText : null,
      photoPath: foto,
    });
  });
  if (erro) redirect(`/emprestimos/novo?bem=${id}&erro=${encodeURIComponent(erro)}`);

  if (acceptanceId && m[1] === "person") await sendTermEmail(s.orgId, acceptanceId).catch(() => {});

  for (const p of ["/emprestimos", "/ativos", `/ativos/${id}`, "/movimentacoes", "/dashboard", "/auditoria"]) revalidatePath(p);
  redirect(acceptanceId
    ? `/emprestimos?ok=${encodeURIComponent("Empréstimo registrado.")}&termo=${acceptanceId}`
    : `/emprestimos?ok=${encodeURIComponent("Empréstimo registrado.")}`);
}

export async function devolverAction(formData: FormData) {
  const s = await requireUser();
  await assertCan(s, "asset:checkin");

  const id = Number(formData.get("assetId"));
  if (!id) redirect(`/emprestimos/devolucao?erro=${encodeURIComponent("Escolha o bem a devolver.")}`);

  let foto: string | null = null;
  try { foto = await guardarFoto(formData, id, "devolucao"); }
  catch (e) { redirect(`/emprestimos/devolucao?bem=${id}&erro=${encodeURIComponent((e as Error).message)}`); }

  const ctx = await auditContextFrom(s);
  let termoId: number | null = null;
  const erro = await tentar(async () => {
    termoId = (await checkinAsset(ctx, {
      assetId: id,
      locationId: Number(formData.get("locationId")) || null,
      note: String(formData.get("note") ?? "").trim() || null,
      condition: String(formData.get("condition") ?? "").trim() || null,
      photoPath: foto,
    })) as number | null;
  });
  if (erro) redirect(`/emprestimos/devolucao?bem=${id}&erro=${encodeURIComponent(erro)}`);

  for (const p of ["/emprestimos", "/ativos", `/ativos/${id}`, "/movimentacoes", "/dashboard", "/auditoria"]) revalidatePath(p);
  redirect(termoId
    ? `/emprestimos?vista=encerrados&ok=${encodeURIComponent("Devolução registrada no mesmo termo.")}&termo=${termoId}`
    : `/emprestimos?vista=encerrados&ok=${encodeURIComponent("Devolução registrada.")}`);
}
