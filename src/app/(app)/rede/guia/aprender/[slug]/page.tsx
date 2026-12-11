import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { guiaDoManual, titulosDosGuias } from "@/modules/guia";
import { NIVEIS_DO_APRENDER, nomeDaSecao } from "@/conteudo/guia/categorias";
import { Alert, Badge, Card } from "@/components/ui";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { TextoDoGuia } from "../texto";
import { CartaoDeConferencia } from "../../conferencia";

export default async function GuiaPage({
  params, searchParams,
}: { params: Promise<{ slug: string }>; searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  if (!/^[\w.-]{1,120}$/.test(slug)) notFound();
  const s = await requireUser();
  const [achado, titulos] = await Promise.all([guiaDoManual(s.orgId, slug), titulosDosGuias(s.orgId)]);
  if (!achado) notFound();
  const { guia: g, conferencia, historico } = achado;
  const podeConferir = await can(s, "network:execute");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede/guia/aprender" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Guias
        </Link>
        <h1 className="text-xl font-bold">{g.title}</h1>
        <p className="text-sm text-muted-foreground">{g.summary}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge>{nomeDaSecao(g.section)}</Badge>
          <Badge>{NIVEIS_DO_APRENDER[g.level] ?? g.level}</Badge>
          {conferencia.conferido
            ? <Badge color="#16a34a"><CheckCircle2 size={12} /> Conferido</Badge>
            : <Badge color="#9ca3af">Requer conferência</Badge>}
        </div>
      </div>

      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      {sp.ok && <Alert tone="success">Conferência registrada.</Alert>}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <TextoDoGuia corpo={g.body} titulos={titulos} />
        </Card>
        <div className="flex flex-col gap-4">
          <Card className="p-5 text-sm text-muted-foreground">
            Os comandos vêm traduzidos e adaptados. Antes de usar num equipamento, confira o modelo e a
            versão — o guia de comandos diz a base de cada um.
          </Card>
          <CartaoDeConferencia alvo="guia" id={g.id} slug={slug} conferencia={conferencia} historico={historico}
            hashAtual={g.contentHash} podeConferir={podeConferir} oQue="o guia" />
        </div>
      </div>
    </div>
  );
}
