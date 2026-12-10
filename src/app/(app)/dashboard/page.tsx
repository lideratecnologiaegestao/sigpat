import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { requireUserComEscopo } from "@/lib/auth";
import { painelDe, carregarCartao, CARTAO_POR_CHAVE, nomeDoPerfil } from "@/modules/painel";
import { CartaoView } from "@/components/painel-cartoes";
import { Button } from "@/components/ui";

export const metadata = { title: "Painel" };

export default async function DashboardPage() {
  const { s, escopo } = await requireUserComEscopo();
  const painel = await painelDe(s);

  // Um cartão lento não deve segurar os outros: todos carregam juntos.
  const cartoes = await Promise.all(
    painel.cartoes.map(async (chave) => {
      const def = CARTAO_POR_CHAVE.get(chave);
      if (!def) return null;
      return { def, dados: await carregarCartao(chave, s, escopo, painel.atalhos) };
    }),
  );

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
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/personalizar"><SlidersHorizontal size={15} /> Personalizar</Link>
        </Button>
      </div>

      {cartoes.filter(Boolean).length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Seu painel está vazio. Use <Link href="/dashboard/personalizar" className="font-semibold text-primary hover:underline">Personalizar</Link> para
          escolher o que aparece aqui.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {cartoes.map((c, i) => (c ? <CartaoView key={`${c.def.chave}-${i}`} def={c.def} dados={c.dados} /> : null))}
        </div>
      )}
    </div>
  );
}
