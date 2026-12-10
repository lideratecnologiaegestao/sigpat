import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ChevronLeft, ShieldAlert } from "lucide-react";
import { dbAuditoria } from "@/db/auditoria";
import { requireUserComEscopo } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import {
  trilha, abrangenciaDaTrilha, condicoesDaConsulta, comNomes, diferencas,
  ROTULO_ACAO, COR_ACAO, rotuloTabela,
} from "@/modules/auditoria";
import { Badge, Card } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Evento da trilha" };

export default async function EventoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { s, escopo } = await requireUserComEscopo();
  await assertCan(s, "audit:view");

  // A mesma condição da listagem: quem não alcança o registro não abre o
  // evento dele pela URL.
  if (!/^\d+$/.test(id)) notFound();
  const abrangencia = await abrangenciaDaTrilha(s.orgId, escopo);
  const [achado] = await dbAuditoria().select({
    id: trilha.id, acao: trilha.action, tabela: trilha.tableName, registro: trilha.recordId,
    antes: trilha.oldData, depois: trilha.newData, campos: trilha.changedFields,
    actorId: trilha.actorId, ip: trilha.actorIp, agente: trilha.actorUserAgent,
    requisicao: trilha.requestId, quando: trilha.occurredAt,
  })
    .from(trilha)
    .where(and(eq(trilha.id, Number(id)), condicoesDaConsulta(s.orgId, abrangencia, {})));

  if (!achado) notFound();
  const [evento] = await comNomes([achado]);

  const linhas = diferencas(
    evento.antes as Record<string, unknown> | null,
    evento.depois as Record<string, unknown> | null,
    evento.campos,
  );

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <div>
        <Link href="/auditoria" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Trilha de auditoria
        </Link>
        <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold">
          <Badge color={COR_ACAO[evento.acao] ?? "#6b7280"}>{ROTULO_ACAO[evento.acao] ?? evento.acao}</Badge>
          {rotuloTabela(evento.tabela)}
          {evento.registro != null && <span className="font-mono text-base text-muted-foreground">#{evento.registro}</span>}
        </h1>
      </div>

      <Card className="p-4">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Quem fez</dt>
            <dd className="font-medium">{evento.ator ?? "sistema"}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Quando</dt>
            <dd className="font-medium">{formatDateTime(evento.quando)}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Origem</dt>
            <dd className="font-mono text-xs">{evento.ip ?? "—"}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Requisição</dt>
            <dd className="font-mono text-xs">{evento.requisicao ?? "—"}</dd></div>
          {evento.agente && (
            <div className="sm:col-span-4"><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Aparelho</dt>
              <dd className="break-all font-mono text-xs text-muted-foreground">{evento.agente}</dd></div>
          )}
        </dl>
      </Card>

      <div className="flex items-start gap-2.5 rounded-lg border border-amber-600/40 bg-amber-500/10 px-3 py-2.5 text-sm">
        <ShieldAlert size={17} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
        <p className="text-amber-900 dark:text-amber-200">
          Documento, RG, e-mail, telefone e habilitação aparecem <strong>parcialmente</strong> — o
          bastante para conferir a alteração, não para copiar o dado. Senhas, segredos e assinaturas
          nunca são exibidos.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-bold">Campo</th>
                <th scope="col" className="px-3 py-2 font-bold">Antes</th>
                <th scope="col" className="px-3 py-2 font-bold">Depois</th>
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 && (
                <tr><td colSpan={3} className="px-3 py-8 text-center text-muted-foreground">
                  Este evento não registra alteração de campo.
                </td></tr>
              )}
              {linhas.map((l) => (
                <tr key={l.campo} className="border-b align-top last:border-0">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs font-semibold">{l.campo}</td>
                  <td className="px-3 py-2 text-muted-foreground"><span className="break-all">{l.antes}</span></td>
                  <td className="px-3 py-2"><span className="break-all font-medium">{l.depois}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
