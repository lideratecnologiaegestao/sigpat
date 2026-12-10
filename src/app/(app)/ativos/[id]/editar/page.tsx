import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { requireUserComEscopo } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { modoDoItem } from "@/modules/escopo";
import { assetFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { contextoAtivo } from "@/modules/contexto";
import { AssetForm } from "@/components/asset-form";
import { Alert, Button } from "@/components/ui";
import { updateAssetAction } from "../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarAtivoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const [asset] = await db.select().from(assets)
    .where(and(eq(assets.id, Number(id)), eq(assets.organizationId, s.orgId)));
  if (!asset) notFound();

  // A ficha esconde o bem de fora da área; a edição precisa esconder também,
  // senão bastaria o id para ler o cadastro inteiro pelo formulário.
  const modo = modoDoItem(abrangencia, asset);
  if (modo === "fora") notFound();
  if (modo === "outra-area" || !(await can(s, "asset:update"))) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <Link href={`/ativos/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft size={14} /> {asset.name}
          </Link>
          <h1 className="text-xl font-bold">Editar ativo</h1>
        </div>
        <Alert tone="info">
          {modo === "outra-area"
            ? "Você pode consultar, mas não alterar: este bem é de outra área. Quem altera é a área responsável por ele."
            : "Seu acesso permite consultar este bem, mas não alterá-lo."}
        </Alert>
        <div>
          <Button asChild variant="outline" size="sm"><Link href={`/ativos/${id}`}>Voltar à ficha</Link></Button>
        </div>
      </div>
    );
  }

  const [options, settings, contexto] = await Promise.all([
    assetFormOptions(s.orgId, abrangencia), getOrgSettings(s.orgId), contextoAtivo(s),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/ativos/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {asset.name}
        </Link>
        <h1 className="text-xl font-bold">Editar ativo</h1>
      </div>
      <AssetForm action={updateAssetAction} options={options} asset={asset} submitLabel="Salvar alterações"
        showValues={settings.showValues} contabil={settings.contabilAtivo} contexto={contexto} />
    </div>
  );
}
