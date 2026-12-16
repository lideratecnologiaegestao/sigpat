"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auditContextFrom } from "@/lib/auth";
import { autorizarGeral } from "@/lib/guarda";
import { destinoDe } from "@/lib/acao";
import { assertCan } from "@/lib/rbac";
import { importarCsv, TIPOS, RECURSO_DA_IMPORTACAO, type TipoImportacao } from "@/modules/importer";

export async function importarAction(formData: FormData) {
  const tipo = String(formData.get("tipo") ?? "") as TipoImportacao;
  if (!Object.hasOwn(TIPOS, tipo)) redirect(`/importar?erro=${encodeURIComponent("Escolha o que deseja importar.")}`);

  // A planilha cria e atualiza cadastros sem área conferida linha a linha: só
  // quem altera a organização inteira importa, e com a permissão de criar
  // AQUELE cadastro — e de alterá-lo, quando pede para atualizar os que já
  // existem (SEC-27).
  const recurso = RECURSO_DA_IMPORTACAO[tipo];
  const { s } = await autorizarGeral(`${recurso}:create`);
  const atualizar = formData.get("atualizar") != null;
  if (atualizar) await assertCan(s, `${recurso}:update`);

  const arquivo = formData.get("arquivo");
  const colado = String(formData.get("csv") ?? "").trim();
  let conteudo = colado;

  if (arquivo instanceof File && arquivo.size > 0) {
    if (arquivo.size > 5 * 1024 * 1024) {
      redirect(`/importar?tipo=${tipo}&erro=${encodeURIComponent("Arquivo acima de 5 MB.")}`);
    }
    conteudo = await arquivo.text();
  }
  if (!conteudo) redirect(`/importar?tipo=${tipo}&erro=${encodeURIComponent("Envie um arquivo CSV ou cole o conteúdo.")}`);

  const ctx = await auditContextFrom(s);

  const destino = await destinoDe(
    async () => {
      const r = await importarCsv(ctx, tipo, conteudo, atualizar);
      for (const p of ["/ativos", "/pessoas", "/almoxarifado", "/licencas", "/auditoria", "/dashboard"]) revalidatePath(p);
      const partes = [
        `${r.criados} criado(s)`,
        r.atualizados ? `${r.atualizados} atualizado(s)` : "",
        r.ignorados ? `${r.ignorados} ignorado(s)` : "",
        r.erros.length ? `${r.erros.length} com erro` : "",
      ].filter(Boolean);
      const detalhe = r.erros.length
        ? ` — primeiros erros: ${r.erros.slice(0, 3).map((e) => `linha ${e.linha}: ${e.motivo}`).join(" · ")}`
        : "";
      return `/importar?tipo=${tipo}&ok=${encodeURIComponent(partes.join(", ") + detalhe)}`;
    },
    (erro) => `/importar?tipo=${tipo}&erro=${encodeURIComponent(erro)}`,
  );

  redirect(destino); // fora do try: o sinal do Next precisa subir
}
