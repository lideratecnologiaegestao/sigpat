import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { contarCatalogo, arvoreDeCategorias } from "@/modules/catalogo";
import { CATEGORIAS_PADRAO, FABRICANTES_PADRAO } from "@/db/catalogo-padrao";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { instalarCatalogoAction } from "./actions";
import { ChevronLeft, Library, Download } from "lucide-react";

export const dynamic = "force-dynamic";

const TIPOS: Record<string, string> = {
  asset: "Bens móveis", vehicle: "Veículos", real_estate: "Imóveis",
  consumable: "Almoxarifado", accessory: "Acessórios", component: "Componentes", license: "Licenças",
};

export default async function CatalogoPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { ok, erro } = await searchParams;
  const s = await requireUser();
  const [contagem, arvore] = await Promise.all([contarCatalogo(s.orgId), arvoreDeCategorias(s.orgId)]);
  const totalPadrao = CATEGORIAS_PADRAO.reduce((n, c) => n + 1 + c.subcategorias.length, 0);

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alert tone="error">{erro}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <Link href="/config" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Configurações
          </Link>
          <h1 className="text-xl font-bold">Catálogo padrão</h1>
          <p className="text-sm text-muted-foreground">
            Hoje: <b>{contagem.categorias}</b> categoria(s), <b>{contagem.subcategorias}</b> subcategoria(s) e <b>{contagem.fabricantes}</b> fabricante(s).
          </p>
        </div>
        <form action={instalarCatalogoAction} className="ml-auto">
          <Button type="submit"><Download size={16} /> Instalar catálogo padrão</Button>
        </form>
      </div>

      <Card className="p-4">
        <p className="text-sm text-muted-foreground">
          O catálogo traz <b>{totalPadrao}</b> categorias/subcategorias e <b>{FABRICANTES_PADRAO.length}</b> marcas comuns
          em igrejas, escolas e empresas. É seguro rodar mais de uma vez: o que já existe com o mesmo nome
          é preservado — nada é duplicado nem sobrescrito. Depois você pode editar, desativar ou acrescentar
          o que quiser em <Link href="/config/categories" className="text-primary hover:underline">Categorias</Link> e{" "}
          <Link href="/config/manufacturers" className="text-primary hover:underline">Fabricantes</Link>.
        </p>
      </Card>

      {arvore.length > 0 && (
        <Card className="overflow-hidden p-0">
          <h2 className="border-b px-4 py-3 text-sm font-semibold">Categorias desta organização</h2>
          <ul className="divide-y">
            {arvore.map((c) => (
              <li key={c.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Library size={15} className="text-muted-foreground" aria-hidden />
                  <span className="font-medium">{c.name}</span>
                  <Badge color="#6b7280">{TIPOS[c.kind] ?? c.kind}</Badge>
                  <span className="text-xs text-muted-foreground">{c.subcategorias.length} subcategoria(s)</span>
                </div>
                {c.subcategorias.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
                    {c.subcategorias.map((sub) => (
                      <span key={sub.id} className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">{sub.name}</span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
