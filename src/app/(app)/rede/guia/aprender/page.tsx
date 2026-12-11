import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listarGuias } from "@/modules/guia";
import { NIVEIS_DO_APRENDER, SECOES_DO_APRENDER } from "@/conteudo/guia/categorias";
import { Alert, Badge, Card } from "@/components/ui";
import { CheckCircle2, ChevronLeft, GraduationCap } from "lucide-react";

/**
 * Guias de aprendizado do Manual de TI (FR-06): textos curtos por assunto —
 * primeiros passos, fundamentos de redes, tarefas nos switches, Linux, bancos
 * de dados, resolver problemas e glossário.
 */
export default async function GuiasPage() {
  const s = await requireUser();
  const guias = await listarGuias(s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede/guia" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Manual de TI
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><GraduationCap size={20} /> Guias</h1>
        <p className="text-sm text-muted-foreground">
          {guias.length} textos curtos para aprender e para consultar no dia a dia — do “o que é VLAN” ao
          “o banco não sobe”. Os comandos dos guias são os mesmos do guia de comandos, por plataforma.
        </p>
      </div>

      {guias.length === 0 && <Alert tone="info">Os guias ainda não foram carregados nesta instalação (npm run db:guia).</Alert>}

      {SECOES_DO_APRENDER.map((secao) => {
        const daSecao = guias.filter((g) => g.section === secao.id);
        if (!daSecao.length) return null;
        return (
          <section key={secao.id} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold">{secao.nome}</h2>
            <div className="grid gap-2 md:grid-cols-2">
              {daSecao.map((g) => (
                <Card key={g.id} className="flex flex-col gap-1 p-4">
                  <div className="flex flex-wrap items-start gap-2">
                    <Link href={`/rede/guia/aprender/${g.slug}`} className="font-medium hover:underline">{g.title}</Link>
                    <div className="ml-auto flex gap-1.5">
                      <Badge>{NIVEIS_DO_APRENDER[g.level] ?? g.level}</Badge>
                      {g.conferencia.conferido && <Badge color="#16a34a"><CheckCircle2 size={12} /> Conferido</Badge>}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{g.summary}</p>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
