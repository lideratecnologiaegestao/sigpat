import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { situacaoDoSegundoFator } from "@/modules/two-factor";
import { SegundoFatorPainel } from "./painel";

export const metadata = { title: "Segurança da conta" };

export default async function SegurancaPage() {
  const s = await requireUser();
  const situacao = await situacaoDoSegundoFator(s.userId);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Configurações
        </Link>
        <h1 className="text-xl font-bold">Segurança da conta</h1>
        <p className="text-sm text-muted-foreground">
          Ajustes da sua própria conta — {s.email}.
        </p>
      </div>

      <SegundoFatorPainel ativo={situacao.ativo} codigosRestantes={situacao.codigosRestantes} />
    </div>
  );
}
