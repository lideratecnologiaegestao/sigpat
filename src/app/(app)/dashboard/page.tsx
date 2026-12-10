import Link from "next/link";
import { SlidersHorizontal, Tv } from "lucide-react";
import { requireUserComEscopo } from "@/lib/auth";
import { painelDe, carregarPainel, nomeDoPerfil } from "@/modules/painel";
import { PainelAoVivo } from "@/components/painel-ao-vivo";
import { Button } from "@/components/ui";

export const metadata = { title: "Painel" };

export default async function DashboardPage() {
  const { s, escopo } = await requireUserComEscopo();
  const painel = await painelDe(s);

  const cartoes = await carregarPainel(s, escopo, painel);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Olá, {s.name.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">
            {!painel.padrao
              ? "Seu painel, do seu jeito."
              : painel.perfis.length
                ? `Painel pronto do seu perfil (${painel.perfis.map(nomeDoPerfil).join(", ")}). Você pode montar o seu.`
                : "Este é o painel do seu grupo. Você pode montar o seu."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/tv"><Tv size={15} /> Modo TV</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/personalizar"><SlidersHorizontal size={15} /> Personalizar</Link>
          </Button>
        </div>
      </div>

      {cartoes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Seu painel está vazio. Use <Link href="/dashboard/personalizar" className="font-semibold text-primary hover:underline">Personalizar</Link> para
          escolher o que aparece aqui.
        </p>
      ) : (
        <PainelAoVivo inicial={cartoes} />
      )}
    </div>
  );
}
