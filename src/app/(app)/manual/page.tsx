import Link from "next/link";
import {
  BookOpen, Compass, Building2, Package, Car, Boxes, ClipboardList, Contact,
  Landmark, FileBarChart, ShieldCheck, Settings, HelpCircle, Layers,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrgSettings } from "@/modules/org-settings";
import { capitulosVisiveis } from "@/conteudo/manual";
import { Card } from "@/components/ui";

const ICONES: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  "primeiros-passos": Compass,
  estrutura: Building2,
  "bens-moveis": Package,
  frota: Car,
  "imoveis-licencas-kits": Layers,
  estoque: Boxes,
  operacao: ClipboardList,
  pessoas: Contact,
  contabilidade: Landmark,
  relatorios: FileBarChart,
  acessos: ShieldCheck,
  administracao: Settings,
  duvidas: HelpCircle,
};

export const metadata = { title: "Manual do sistema" };

export default async function ManualPage() {
  const s = await requireUser();
  const settings = await getOrgSettings(s.orgId);
  const capitulos = capitulosVisiveis({ contabil: settings.contabilAtivo });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BookOpen size={20} />
        </span>
        <div>
          <h1 className="text-xl font-bold">Manual do sistema</h1>
          <p className="text-sm text-muted-foreground">
            Como usar o SIGPAT, do primeiro acesso à prestação de contas. Escrito para quem opera, não para quem programa.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {capitulos.map((c, i) => {
          const Icon = ICONES[c.slug] ?? BookOpen;
          return (
            <Link key={c.slug} href={`/manual/${c.slug}`} className="group">
              <Card className="h-full p-4 transition-colors group-hover:border-primary/40 group-hover:bg-accent/40">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground group-hover:text-primary">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground/70">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-medium">{c.titulo}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{c.resumo}</p>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        O mesmo conteúdo está em <code className="rounded bg-muted px-1 py-0.5 font-mono">docs/manual/</code> no
        repositório, em Markdown, para imprimir ou distribuir.
        {" "}O SIGPAT usa código aberto de terceiros: veja as <Link href="/manual/licencas" className="underline">licenças de terceiros</Link>.
      </p>
    </div>
  );
}
