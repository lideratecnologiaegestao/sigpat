"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { autorizar, recusaDeArea } from "@/lib/guarda";
import { escopoDe } from "@/modules/escopo";
import { tentar } from "@/lib/acao";
import {
  salvarPerfil, removerPerfil, previaDaImportacao, importarPerfis,
  type LinhaDaPrevia, type Situacao, type ResultadoDaImportacao,
} from "@/modules/rede";
import { lerArquivoDeRede, decodificar, MAX_BYTES, type FormatoDeArquivo } from "@/lib/rede/importar";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v == null || v === "" || Number.isNaN(n) ? null : n;
};
const str = (v: FormDataEntryValue | null) => String(v ?? "");

/** Perfil de rede do bem: cria ou altera. Pede `network:manage` e a área do bem. */
export async function salvarPerfilAction(formData: FormData) {
  const assetId = Number(formData.get("assetId"));
  if (!assetId) return;
  const { s, escopo } = await autorizar("network:manage", { tipo: "asset", id: assetId });
  const trocada = str(formData.get("credentialRotatedAt")).trim();
  const ctx = await auditContextFrom(s);
  // Só os campos abaixo são lidos: um "password" enfiado no formulário é ignorado.
  const erro = await tentar(() => salvarPerfil(ctx, escopo, assetId, {
    platform: str(formData.get("platform")),
    host: str(formData.get("host")),
    protocol: str(formData.get("protocol")),
    port: str(formData.get("port")),
    serialBaud: str(formData.get("serialBaud")),
    username: str(formData.get("username")),
    hostKeyFingerprint: str(formData.get("hostKeyFingerprint")),
    legacyAlgorithms: formData.get("legacyAlgorithms") != null,
    readOnly: formData.get("readOnly") != null,
    credentialRef: str(formData.get("credentialRef")),
    notes: str(formData.get("notes")),
    jumpProfileId: num(formData.get("jumpProfileId")),
    credentialOwnerId: num(formData.get("credentialOwnerId")),
    credentialRotatedAt: trocada ? new Date(`${trocada}T12:00:00`) : null,
  }));
  if (erro) redirect(`/ativos/${assetId}/rede?erro=${encodeURIComponent(erro)}`);
  revalidatePath(`/ativos/${assetId}`);
  revalidatePath("/rede");
  redirect(`/ativos/${assetId}?ok=${encodeURIComponent("Perfil de rede salvo.")}`);
}

export async function removerPerfilAction(formData: FormData) {
  const assetId = Number(formData.get("assetId"));
  if (!assetId) return;
  const { s } = await autorizar("network:manage", { tipo: "asset", id: assetId });
  const ctx = await auditContextFrom(s);
  const erro = await tentar(() => removerPerfil(ctx, assetId));
  if (erro) redirect(`/ativos/${assetId}/rede?erro=${encodeURIComponent(erro)}`);
  revalidatePath(`/ativos/${assetId}`);
  revalidatePath("/rede");
  redirect(`/ativos/${assetId}?ok=${encodeURIComponent("Perfil de rede retirado. O histórico continua na auditoria.")}`);
}

// ----------------------------------------------------------- importação

export type EstadoDaImportacao =
  | { etapa: "inicio"; erro?: string }
  | {
    etapa: "previa"; nome: string; texto: string; atualizar: boolean;
    formato: FormatoDeArquivo; avisos: string[]; erros: string[];
    linhas: LinhaDaPrevia[]; contagem: Partial<Record<Situacao, number>>;
  }
  | { etapa: "feito"; resultado: ResultadoDaImportacao };

async function lerEnvio(formData: FormData): Promise<{ nome: string; texto: string } | string> {
  const arquivo = formData.get("arquivo");
  if (arquivo instanceof File && arquivo.size > 0) {
    if (arquivo.size > MAX_BYTES) return `Arquivo grande demais (limite de ${MAX_BYTES / 1024} KB). Divida em partes.`;
    return { nome: arquivo.name, texto: decodificar(new Uint8Array(await arquivo.arrayBuffer())) };
  }
  const texto = str(formData.get("texto"));
  if (!texto.trim()) return "Escolha um arquivo ou cole a lista.";
  if (texto.length > MAX_BYTES) return `Conteúdo grande demais (limite de ${MAX_BYTES / 1024} KB). Divida em partes.`;
  return { nome: str(formData.get("nome")) || "colado.txt", texto };
}

/** Lê e mostra o que vai acontecer com cada linha. Não grava nada. */
export async function previaDaImportacaoAction(_: EstadoDaImportacao, formData: FormData): Promise<EstadoDaImportacao> {
  const s = await requireUser();
  await assertCan(s, "network:manage");
  const escopo = await escopoDe(s);
  const envio = await lerEnvio(formData);
  if (typeof envio === "string") return { etapa: "inicio", erro: envio };
  const atualizar = formData.get("atualizar") != null;
  const leitura = lerArquivoDeRede(envio.nome, envio.texto);
  const previa = leitura.erros.length
    ? { linhas: [], contagem: {} }
    : await previaDaImportacao(s.orgId, escopo, leitura, { atualizar });
  return {
    etapa: "previa", nome: envio.nome, texto: envio.texto, atualizar,
    formato: leitura.formato, avisos: leitura.avisos, erros: leitura.erros,
    linhas: previa.linhas, contagem: previa.contagem,
  };
}

/**
 * Grava. Lê o arquivo de novo e refaz a prévia no servidor: a da tela só
 * informa. Cada bem passa pelo guarda de área antes de receber o perfil.
 */
export async function importarAction(_: EstadoDaImportacao, formData: FormData): Promise<EstadoDaImportacao> {
  const s = await requireUser();
  await assertCan(s, "network:manage");
  const escopo = await escopoDe(s);
  const envio = await lerEnvio(formData);
  if (typeof envio === "string") return { etapa: "inicio", erro: envio };
  const leitura = lerArquivoDeRede(envio.nome, envio.texto);
  if (leitura.erros.length) return { etapa: "inicio", erro: leitura.erros.join(" ") };
  const ctx = await auditContextFrom(s);
  let resultado: ResultadoDaImportacao | null = null;
  const erro = await tentar(async () => {
    resultado = await importarPerfis(ctx, escopo, leitura, { atualizar: formData.get("atualizar") != null },
      (assetId) => recusaDeArea(s, escopo, { tipo: "asset", id: assetId }));
  });
  if (erro || !resultado) return { etapa: "inicio", erro: erro ?? "Não foi possível importar." };
  revalidatePath("/rede");
  return { etapa: "feito", resultado };
}
