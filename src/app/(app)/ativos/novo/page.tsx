import Link from "next/link";
import { requireUserComEscopo } from "@/lib/auth";
import { assetFormOptions } from "@/modules/lookups";
import { getOrgSettings } from "@/modules/org-settings";
import { contextoAtivo } from "@/modules/contexto";
import { AssetForm } from "@/components/asset-form";
import { createAssetAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovoAtivoPage() {
  const { s, escopo: abrangencia } = await requireUserComEscopo();
  const [options, settings, contexto] = await Promise.all([
    assetFormOptions(s.orgId, abrangencia), getOrgSettings(s.orgId), contextoAtivo(s),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/ativos" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Ativos
        </Link>
        <h1 className="text-xl font-bold">Novo ativo</h1>
      </div>
      <AssetForm action={createAssetAction} options={options} submitLabel="Criar ativo"
        showValues={settings.showValues} contabil={settings.contabilAtivo} contexto={contexto} />
    </div>
  );
}
