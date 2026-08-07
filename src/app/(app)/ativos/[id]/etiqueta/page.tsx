import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, organizations } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { qrSvg, barcodeSvg } from "@/lib/labels";
import { Card } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { NfcWriter } from "@/components/nfc-writer";
import { ChevronLeft } from "lucide-react";

export default async function EtiquetaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const [a] = await db
    .select({ id: assets.id, tag: assets.assetTag, name: assets.name, org: organizations.name })
    .from(assets).leftJoin(organizations, eq(organizations.id, assets.organizationId))
    .where(and(eq(assets.id, Number(id)), eq(assets.organizationId, s.orgId)));
  if (!a) notFound();

  const base = process.env.APP_URL ?? "http://localhost:3000";
  // sem tombamento não há etiqueta para imprimir
  const qr = a.tag ? await qrSvg(`${base}/p/${a.tag}`) : null;
  const barcode = a.tag ? await barcodeSvg(a.tag) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex items-center gap-3">
        <div>
          <Link href={`/ativos/${a.id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> {a.name}
          </Link>
          <h1 className="text-xl font-bold">Etiqueta</h1>
        </div>
        <div className="ml-auto"><PrintButton /></div>
      </div>

      {!a.tag ? (
        <Card className="max-w-md p-5">
          <p className="text-sm">
            Este bem ainda <b>não tem número de tombamento</b>, então não há etiqueta para imprimir.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Gere a numeração em <Link href="/ativos/lote" className="text-primary hover:underline">Cadastro em lote → Gerar tombamentos pendentes</Link>,
            ou edite o bem e informe o número manualmente.
          </p>
        </Card>
      ) : (
        <>
          {/* Etiqueta imprimível */}
          <div className="print-area">
            <Card className="flex w-[320px] items-center gap-3 border-2 p-3">
              {qr && <div className="h-[110px] w-[110px] shrink-0" dangerouslySetInnerHTML={{ __html: qr }} />}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{a.name}</div>
                <div className="font-mono text-lg font-bold tracking-wide">{a.tag}</div>
                {barcode && <div className="mt-1 h-[38px] w-full [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: barcode }} />}
                <div className="mt-0.5 truncate text-[10px] text-muted-foreground">{a.org}</div>
              </div>
            </Card>
          </div>

          <p className="no-print text-xs text-muted-foreground">
            O QR leva à ficha do bem (pede login); o código de barras (Code128) contém a etiqueta <b>{a.tag}</b> para leitores comuns.
          </p>

          <div className="no-print max-w-md">
            <NfcWriter conteudo={a.tag} rotulo={a.name} />
          </div>
        </>
      )}
    </div>
  );
}
