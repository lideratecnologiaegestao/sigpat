import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { realEstate } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { assetFormOptions } from "@/modules/lookups";
import { arvoreDeCategorias } from "@/modules/catalogo";
import { getOrgSettings } from "@/modules/org-settings";
import { RealEstateForm } from "@/components/real-estate-form";
import { opcoesDeVarios, rotulosDeVarios } from "@/modules/tipos";
import { updateRealEstateAction } from "../../actions";
import { ChevronLeft } from "lucide-react";

export default async function EditarImovelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser();
  const DOMINIOS = ["real_estate_kind", "occupancy_type"];
  const [tipos, rotulos, opts] = await Promise.all([
    opcoesDeVarios(s.orgId, DOMINIOS), rotulosDeVarios(s.orgId, DOMINIOS), assetFormOptions(s.orgId),
  ]);
  const categorias = await arvoreDeCategorias(s.orgId, "real_estate");
  const [r] = await db.select().from(realEstate).where(and(eq(realEstate.id, Number(id)), eq(realEstate.organizationId, s.orgId)));
  if (!r) notFound();
  const settings = await getOrgSettings(s.orgId);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href={`/imoveis/${id}`} className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> {r.name}
        </Link>
        <h1 className="text-xl font-bold">Editar imóvel</h1>
      </div>
      <RealEstateForm tipos={tipos} rotulos={rotulos} locais={opts.locations} categorias={categorias} action={updateRealEstateAction} item={r} submitLabel="Salvar alterações" showValues={settings.showValues} />
    </div>
  );
}
