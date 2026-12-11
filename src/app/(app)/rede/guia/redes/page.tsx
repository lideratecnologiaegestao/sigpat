import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { matrizDoNucleo } from "@/modules/guia";
import { NUCLEO_DO_GUIA, PLATAFORMAS_DE_REDE } from "@/conteudo/guia/nucleo";
import { NAO_SE_APLICA } from "@/conteudo/guia/redes";
import { nomeDaPlataformaDoGuia } from "@/conteudo/guia/categorias";
import { Card } from "@/components/ui";
import { CheckCircle2, ChevronLeft, Network } from "lucide-react";
import { COR_DO_RISCO } from "../selo";

/**
 * O núcleo de redes lado a lado (FR-05): "como criar VLAN" em cada plataforma
 * do parque. Cada célula leva à entrada; o traço diz que a plataforma não tem
 * o equivalente na linha de comando (o motivo aparece ao passar o mouse).
 */
export default async function NucleoDeRedesPage() {
  const s = await requireUser();
  const celulas = await matrizDoNucleo(s.orgId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/rede/guia" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Guia de consulta
        </Link>
        <h1 className="flex items-center gap-2 text-xl font-bold"><Network size={20} /> Redes: o mesmo assunto em cada equipamento</h1>
        <p className="text-sm text-muted-foreground">
          As tarefas do dia a dia — VLAN, porta, tronco, PoE, MAC, salvar e backup — em cada plataforma do parque.
          A cor é o risco; <CheckCircle2 size={12} className="inline text-green-600" /> é o que a sua equipe já conferiu.
        </p>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[56rem] text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left">
              <th className="sticky left-0 bg-muted px-3 py-2 font-medium">Tarefa</th>
              {PLATAFORMAS_DE_REDE.map((p) => (
                <th key={p} className="px-2 py-2 text-xs font-medium">
                  <Link href={`/rede/guia?plataforma=${p}`} className="hover:underline">{nomeDaPlataformaDoGuia(p)}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {NUCLEO_DO_GUIA.map((t) => (
              <tr key={t.id} className="border-b last:border-0">
                <td className="sticky left-0 bg-background px-3 py-1.5">{t.titulo}</td>
                {PLATAFORMAS_DE_REDE.map((p) => {
                  const c = celulas.get(`${t.id}|${p}`);
                  if (!c) {
                    const motivo = NAO_SE_APLICA[p]?.[t.id];
                    return (
                      <td key={p} className="px-2 py-1.5 text-center text-muted-foreground" title={motivo ?? "Ainda não há entrada"}>
                        {motivo ? "—" : "?"}
                      </td>
                    );
                  }
                  return (
                    <td key={p} className="px-2 py-1.5 text-center">
                      <Link href={`/rede/guia/${c.id}`} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted"
                        title="Abrir o comando">
                        <span className="h-2 w-2 rounded-full" style={{ background: COR_DO_RISCO[c.risk] }} aria-hidden />
                        <span className="sr-only">abrir</span>
                        {c.conferido && <CheckCircle2 size={12} className="text-green-600" aria-label="conferido" />}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="text-xs text-muted-foreground">
        “—” = sem equivalente na linha de comando dessa plataforma (passe o mouse para ver o motivo e onde se faz pela web).
      </p>
    </div>
  );
}
