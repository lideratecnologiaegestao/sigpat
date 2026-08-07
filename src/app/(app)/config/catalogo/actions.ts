"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, auditContextFrom } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { destinoDe } from "@/lib/acao";
import { instalarCatalogoPadrao } from "@/modules/catalogo";

export async function instalarCatalogoAction() {
  const s = await requireUser();
  await assertCan(s, "org:manage");
  const ctx = await auditContextFrom(s);

  const destino = await destinoDe(
    async () => {
      const r = await instalarCatalogoPadrao(ctx);
      for (const p of ["/config/catalogo", "/config/categories", "/config/manufacturers", "/ativos/novo"]) revalidatePath(p);
      const msg = `${r.categoriasCriadas} categoria(s), ${r.subcategoriasCriadas} subcategoria(s) e ${r.fabricantesCriados} fabricante(s) adicionados. ${r.jaExistiam} já existiam e foram preservados.`;
      return `/config/catalogo?ok=${encodeURIComponent(msg)}`;
    },
    (erro) => `/config/catalogo?erro=${encodeURIComponent(erro)}`,
  );

  redirect(destino); // fora do try: o sinal do Next precisa subir
}
