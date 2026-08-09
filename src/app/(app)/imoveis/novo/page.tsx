import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { assetFormOptions } from "@/modules/lookups";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { getOrgSettings } from "@/modules/org-settings";
import { RealEstateForm } from "@/components/real-estate-form";
import { opcoesDeVarios, rotulosDeVarios } from "@/modules/tipos";
import { createRealEstateAction } from "../actions";
import { ChevronLeft } from "lucide-react";

export default async function NovoImovelPage() {
  const s = await requireUser();
  const DOMINIOS = ["real_estate_kind", "occupancy_type"];
  const [tipos, rotulos, opts] = await Promise.all([
    opcoesDeVarios(s.orgId, DOMINIOS), rotulosDeVarios(s.orgId, DOMINIOS), assetFormOptions(s.orgId),
  ]);
  const categorias = await arvoreDeCategorias(s.orgId, "real_estate");
  const settings = await getOrgSettings(s.orgId);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/imoveis" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Bens imóveis
        </Link>
        <h1 className="text-xl font-bold">Novo imóvel</h1>
      </div>
      <RealEstateForm tipos={tipos} rotulos={rotulos} locais={opts.locations} categorias={categorias} action={createRealEstateAction} submitLabel="Criar imóvel" showValues={settings.showValues} />
    </div>
  );
}
