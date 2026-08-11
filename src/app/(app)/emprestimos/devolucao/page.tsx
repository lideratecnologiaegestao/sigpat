import Link from "next/link";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { contextoAtivo, locaisDaFilial } from "@/modules/contexto";
import { FiltroDeUnidade } from "@/components/filtro-unidade";
import { bensEmprestados, nomeDoResponsavel, termoEmAberto } from "@/modules/loans";
import { consumableFormOptions } from "@/modules/lookups";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { Field, Select, Textarea } from "@/components/form";
import { formatDateTime } from "@/lib/utils";
import { PhotoCapture } from "@/components/photo-capture";
import { devolverAction } from "../actions";
import { ChevronLeft, Undo2, FileText, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

const ESTADOS: [string, string][] = [
  ["good", "Bom — sem avarias"],
  ["fair", "Regular — desgaste de uso"],
  ["damaged", "Danificado"],
  ["repair", "Precisa de reparo"],
  ["discard", "Para descarte"],
];

type Params = { bem?: string; erro?: string; ok?: string; todas?: string };

export default async function DevolucaoPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const bemId = sp.bem ? Number(sp.bem) : null;

  if (bemId) {
    const [bem] = await db.select({
      id: assets.id, tag: assets.assetTag, name: assets.name,
      assignedId: assets.assignedToId, saiuEm: assets.lastCheckout, previsto: assets.expectedCheckin,
    })
      .from(assets)
      .where(and(eq(assets.id, bemId), eq(assets.organizationId, s.orgId), isNull(assets.deletedAt)));

    const [opcoes, termoId] = await Promise.all([consumableFormOptions(s.orgId), termoEmAberto(s.orgId, bemId)]);
    const atrasado = bem?.previsto ? new Date(bem.previsto) < new Date() : false;

    return (
      <div className="flex flex-col gap-4">
        {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
        <div>
          <Link href="/emprestimos/devolucao" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> Escolher outro bem
          </Link>
          <h1 className="text-xl font-bold">Registrar devolução</h1>
        </div>

        {!bem ? (
          <Alert tone="error">Bem não encontrado nesta organização.</Alert>
        ) : !bem.assignedId ? (
          <Alert tone="error">Este bem não está emprestado.</Alert>
        ) : (
          <Card className="max-w-2xl p-5">
            <div className="mb-4 border-b pb-4">
              <div className="text-lg font-bold">{bem.name}</div>
              <div className="font-mono text-sm text-muted-foreground">{bem.tag}</div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {bem.saiuEm && <span>Saiu em {formatDateTime(bem.saiuEm)}</span>}
                {bem.previsto && (
                  <span className={atrasado ? "inline-flex items-center gap-1 font-medium text-destructive" : undefined}>
                    {atrasado && <AlertTriangle size={13} />}Previsto {formatDateTime(bem.previsto)}
                  </span>
                )}
              </div>
            </div>

            <form action={devolverAction} className="flex flex-col gap-4">
              <input type="hidden" name="assetId" value={bem.id} />

              <Field label="Estado do bem na devolução" htmlFor="condition" required>
                <Select id="condition" name="condition" required defaultValue="">
                  <option value="" disabled>Selecione…</option>
                  {ESTADOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </Select>
              </Field>

              <Field label="Devolver ao local" htmlFor="locationId" hint="Opcional — atualiza onde o bem fica guardado.">
                <Select id="locationId" name="locationId" defaultValue="">
                  <option value="">Manter o local atual</option>
                  {opcoes.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </Select>
              </Field>

              <Field label="Observações" htmlFor="note" hint="Avarias, faltas de acessório, o que for relevante.">
                <Textarea id="note" name="note" rows={3} />
              </Field>

              <PhotoCapture destino={`loans/${bem.id}`} rotulo={`Devolução — ${bem.tag} ${bem.name}`} />

              <div className="flex flex-wrap gap-2">
                <Button type="submit"><Undo2 size={16} /> Confirmar devolução</Button>
                {termoId && (
                  <Button asChild variant="outline">
                    <a href={`/api/termos/${termoId}/pdf`} target="_blank" rel="noopener noreferrer">
                      <FileText size={16} /> Ver termo da entrega
                    </a>
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                A devolução é escrita <b>no mesmo termo</b> da entrega — um único documento serve para os dois atos.
              </p>
            </form>
          </Card>
        )}
      </div>
    );
  }

  // Devolução também é balcão: o que voltou está na unidade de quem recebe.
  const contexto = await contextoAtivo(s, abrangencia);
  const soDaUnidade = sp.todas !== "1" && contexto.locationId != null;
  const unidade = soDaUnidade
    ? (await locaisDaFilial(s.orgId, contexto.locationId!)).map((l) => l.id)
    : null;
  const emprestados = await bensEmprestados(s.orgId, { escopo: abrangencia, unidade });

  return (
    <div className="flex flex-col gap-4">
      {sp.erro && <Alert tone="error">{sp.erro}</Alert>}
      <div>
        <Link href="/emprestimos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Empréstimos
        </Link>
        <h1 className="text-xl font-bold">Devolução</h1>
        <p className="text-sm text-muted-foreground">{emprestados.length} bem(ns) em poder de responsáveis.</p>
      </div>

      <FiltroDeUnidade unidade={contexto.localNome} ativo={soDaUnidade} caminho="/emprestimos/devolucao" />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Patrimônio</th>
                <th scope="col" className="px-3 py-2 font-medium">Bem</th>
                <th scope="col" className="px-3 py-2 font-medium">Com quem está</th>
                <th scope="col" className="px-3 py-2 font-medium">Saiu em</th>
                <th scope="col" className="px-3 py-2 font-medium">Previsto</th>
                <th scope="col" className="px-3 py-2 font-medium text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {emprestados.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">
                  <Undo2 className="mx-auto mb-2 opacity-50" /> Nenhum bem emprestado no momento.
                </td></tr>
              )}
              {emprestados.map((r) => {
                const atrasado = r.previsto ? new Date(r.previsto) < new Date() : false;
                return (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono text-xs">{r.tag}</td>
                    <td className="px-3 py-2 font-medium">{r.name}</td>
                    <td className="px-3 py-2">{nomeDoResponsavel(r) ?? "—"}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{r.saiuEm ? formatDateTime(r.saiuEm) : "—"}</td>
                    <td className="px-3 py-2 text-xs">
                      {r.previsto
                        ? <span className={atrasado ? "font-medium text-destructive" : "text-muted-foreground"}>{formatDateTime(r.previsto)}</span>
                        : <Badge color="#6b7280">sem prazo</Badge>}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button asChild size="sm"><Link href={`/emprestimos/devolucao?bem=${r.id}`}>Devolver</Link></Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
