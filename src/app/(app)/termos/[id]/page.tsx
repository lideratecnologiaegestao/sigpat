import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { checkoutAcceptances, assets, people, organizations, movements } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { recusaDoTermo } from "@/lib/guarda";
import { ehMeuTermo, identidadeDe } from "@/modules/comigo";
import { Button, Card } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { formatDateTime } from "@/lib/utils";
import { DEFAULT_TERM } from "@/lib/term";
import { sendTermAction } from "./actions";
import { ChevronLeft, FileDown, Mail } from "lucide-react";

export default async function TermoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ enviado?: string; erro?: string }> }) {
  const { id } = await params;
  const { enviado, erro } = await searchParams;
  const s = await requireUser();

  const [acc] = await db.select().from(checkoutAcceptances)
    .where(and(eq(checkoutAcceptances.id, Number(id)), eq(checkoutAcceptances.organizationId, s.orgId)));
  if (!acc) notFound();
  // só o dono do termo, ou quem enxerga o item (PERF-06): o termo traz documento e telefone
  if (await recusaDoTermo(s, acc.id)) notFound();
  const deOutro = !(await ehMeuTermo(s.orgId, acc.id, await identidadeDe(s.orgId, s.userId)));

  const [[asset], [person], [org], [mov]] = await Promise.all([
    db.select({ name: assets.name, tag: assets.assetTag, serial: assets.serial }).from(assets).where(and(eq(assets.id, acc.itemId), eq(assets.organizationId, s.orgId))),
    acc.assignedToId ? db.select({ name: people.name, document: people.document, phone: people.phone }).from(people).where(and(eq(people.id, acc.assignedToId), eq(people.organizationId, s.orgId))) : Promise.resolve([undefined]),
    db.select({ name: organizations.name, document: organizations.document }).from(organizations).where(eq(organizations.id, s.orgId)),
    acc.movementId ? db.select({ expected: movements.expectedReturn }).from(movements).where(and(eq(movements.id, acc.movementId), eq(movements.organizationId, s.orgId))) : Promise.resolve([undefined]),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 py-2">
      <div className="no-print flex items-center gap-3">
        <div>
          <Link href={deOutro ? `/ativos/${acc.itemId}` : "/comigo"} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft size={14} /> Voltar</Link>
          <h1 className="text-xl font-bold">Termo de Responsabilidade</h1>
        </div>
        <div className="ml-auto flex gap-2">
          <Button asChild variant="outline" size="sm"><a href={`/api/termos/${id}/pdf`} target="_blank" rel="noopener noreferrer"><FileDown size={14} /> Baixar PDF</a></Button>
          <form action={sendTermAction}><input type="hidden" name="id" value={id} /><Button variant="outline" size="sm" type="submit"><Mail size={14} /> Enviar por e-mail</Button></form>
          <PrintButton />
        </div>
      </div>

      {enviado && (
        <div className="no-print rounded-md bg-green-600/10 px-3 py-2 text-sm text-green-700">
          {enviado === "smtp" ? "Termo enviado por e-mail ao responsável." : "E-mail preparado (modo log — configure SMTP para envio real)."}
        </div>
      )}
      {erro && (
        <div className="no-print rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Não foi possível enviar: {erro === "sem%20e-mail" || erro === "sem e-mail" ? "o responsável não tem e-mail cadastrado." : erro}
        </div>
      )}

      <div className="print-area">
        <Card className="mx-auto max-w-[190mm] p-8 text-sm leading-relaxed">
          <div className="mb-6 text-center">
            <div className="text-lg font-bold">{org?.name}</div>
            {org?.document && <div className="text-xs text-muted-foreground">CNPJ: {org.document}</div>}
            <h2 className="mt-4 text-base font-bold uppercase tracking-wide">Termo de Responsabilidade / Empréstimo de Bem</h2>
          </div>

          <table className="mb-5 w-full border-collapse text-sm">
            <tbody>
              <tr><td className="w-40 border px-3 py-1.5 font-medium">Responsável</td><td className="border px-3 py-1.5">{person?.name ?? "—"}</td></tr>
              {person?.document && <tr><td className="border px-3 py-1.5 font-medium">CPF</td><td className="border px-3 py-1.5">{person.document}</td></tr>}
              {person?.phone && <tr><td className="border px-3 py-1.5 font-medium">Telefone</td><td className="border px-3 py-1.5">{person.phone}</td></tr>}
              <tr><td className="border px-3 py-1.5 font-medium">Bem</td><td className="border px-3 py-1.5">{asset?.name} — etiqueta {asset?.tag}{asset?.serial ? ` — série ${asset.serial}` : ""}</td></tr>
              <tr><td className="border px-3 py-1.5 font-medium">Data de entrega</td><td className="border px-3 py-1.5">{formatDateTime(acc.acceptedAt)}</td></tr>
              {mov?.expected && <tr><td className="border px-3 py-1.5 font-medium">Devolução prevista</td><td className="border px-3 py-1.5">{formatDateTime(mov.expected)}</td></tr>}
            </tbody>
          </table>

          <p className="mb-6 whitespace-pre-line text-justify">{acc.eulaSnapshot || DEFAULT_TERM}</p>

          <div className="mt-10 flex flex-col items-center gap-1">
            {acc.signatureUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={acc.signatureUrl} alt="Assinatura" className="h-24 object-contain" />
              : <div className="h-24" />}
            <div className="w-64 border-t border-neutral-800 pt-1 text-center text-xs">{person?.name ?? "Responsável"}</div>
            <div className="text-[10px] text-muted-foreground">Assinado em {formatDateTime(acc.acceptedAt)}</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
