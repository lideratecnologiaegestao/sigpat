import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { ABAS_CONTABEIS } from "./abas";

/**
 * Guarda do módulo. Com a contabilidade desligada nada aqui deve ser
 * alcançável — nem por link direto — então a rota devolve para as preferências
 * explicando o porquê, em vez de mostrar uma tela vazia.
 */
export default async function ContabilLayout({ children }: { children: ReactNode }) {
  const s = await requireUser();
  const cfg = await getOrgSettings(s.orgId);
  if (!cfg.contabilAtivo) {
    redirect("/config/preferencias?erro=" + encodeURIComponent(
      "O módulo contábil está desabilitado. Marque “Módulo contábil” abaixo para habilitá-lo.",
    ));
  }
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Contabilidade" className="flex flex-wrap gap-1 border-b pb-2 text-sm">
        {ABAS_CONTABEIS.map((t) => (
          <Link key={t.href} href={t.href} className="rounded-md px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
            {t.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
