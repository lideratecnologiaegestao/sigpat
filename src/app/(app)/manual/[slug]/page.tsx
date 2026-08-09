import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { capitulosVisiveis, capituloPorSlug } from "@/conteudo/manual";
import { SecaoView } from "@/components/manual-conteudo";
import { Card } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = capituloPorSlug(slug);
  return { title: c ? `${c.titulo} — Manual` : "Manual" };
}

export default async function CapituloPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await requireUser();
  const settings = await getOrgSettings(s.orgId);

  const capitulos = capitulosVisiveis({ contabil: settings.contabilAtivo });
  const capitulo = capitulos.find((c) => c.slug === slug);
  if (!capitulo) notFound();

  const i = capitulos.indexOf(capitulo);
  const anterior = capitulos[i - 1];
  const proximo = capitulos[i + 1];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/manual" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Manual do sistema
        </Link>
        <h1 className="text-xl font-bold">{capitulo.titulo}</h1>
        <p className="text-sm text-muted-foreground">{capitulo.resumo}</p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Índice do capítulo — some no celular, onde rolar é mais rápido que navegar */}
        <nav aria-label="Neste capítulo" className="hidden w-56 shrink-0 lg:sticky lg:top-16 lg:block">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Neste capítulo</p>
          <ul className="flex flex-col gap-1 border-l">
            {capitulo.secoes.map((sec) => (
              <li key={sec.id}>
                <a href={`#${sec.id}`} className="-ml-px block border-l border-transparent py-1 pl-3 text-sm text-muted-foreground hover:border-primary hover:text-foreground">
                  {sec.titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Card className="min-w-0 flex-1 p-5">
          <div className="flex flex-col gap-7">
            {capitulo.secoes.map((sec) => <SecaoView key={sec.id} s={sec} />)}
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        {anterior ? (
          <Link href={`/manual/${anterior.slug}`} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> {anterior.titulo}
          </Link>
        ) : <span />}
        {proximo && (
          <Link href={`/manual/${proximo.slug}`} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
            {proximo.titulo} <ChevronRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}
